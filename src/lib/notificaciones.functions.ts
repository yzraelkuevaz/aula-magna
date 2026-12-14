import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const cargarCentroNotificaciones = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [devices, history] = await Promise.all([
      context.supabase.from("notificaciones_dispositivos").select("id,nombre,activo,updated_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(50),
      context.supabase.from("notificaciones_envios").select("id,titulo,mensaje,estado,enviados,fallidos,created_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(50),
    ]);
    if (devices.error || history.error) throw new Error("No se pudo cargar el Centro de Notificaciones.");
    return { devices: devices.data ?? [], history: history.data ?? [] };
  });

export const probarNotificacion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: licensed, error: licenseError } = await context.supabase.rpc("tiene_licencia_activa");
    if (licenseError || !licensed) throw new Error("Necesitas una licencia activa para enviar avisos.");
    const { data: devices, error } = await context.supabase.from("notificaciones_dispositivos")
      .select("id, token").eq("user_id", context.userId).eq("activo", true).order("created_at", { ascending: false }).limit(20);
    if (error) throw new Error("No se pudieron consultar tus dispositivos.");
    if (!devices?.length) throw new Error("Activa los avisos en al menos un dispositivo.");
    const key = process.env["FIREBASE_MESSAGING_API_KEY"];
    const lovableKey = process.env["LOVABLE_API_KEY"];
    if (!key || !lovableKey) throw new Error("La conexión de notificaciones no está disponible.");
    const { tokenCaducado } = await import("./notificaciones");
    let enviados = 0;
    let fallidos = 0;
    const errors: string[] = [];
    for (const device of devices) {
      try {
        const response = await fetch("https://connector-gateway.lovable.dev/firebase_messaging/v1/projects/_/messages:send", {
          method: "POST",
          headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": key, "Content-Type": "application/json" },
          body: JSON.stringify({ message: { token: device.token, notification: { title: "SIED MX · Prueba de aviso", body: "Las notificaciones están activas en este dispositivo." }, data: { destino: "asistencia" }, webpush: { notification: { tag: "sied-prueba", icon: "/favicon.ico" } } } }),
          signal: AbortSignal.timeout(15000),
        });
        if (response.ok) { enviados += 1; continue; }
        const body = await response.text();
        // Remove device tokens before logging the provider's response.
        const safeBody = body.split(device.token).join("[dispositivo]");
        console.error(`FCM [${response.status}]: ${safeBody}`);
        errors.push(`[${response.status}] ${safeBody}`);
        if (tokenCaducado(body)) await context.supabase.from("notificaciones_dispositivos").update({ activo: false }).eq("id", device.id).eq("user_id", context.userId);
        fallidos += 1;
      } catch { fallidos += 1; errors.push("No fue posible contactar al servicio de notificaciones."); }
    }
    // The owner and recipients are fixed by authenticated identity, never user input.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: logError } = await supabaseAdmin.from("notificaciones_envios").insert({ user_id: context.userId, titulo: "Prueba de aviso", mensaje: "Las notificaciones están activas en este dispositivo.", destino: "asistencia", estado: fallidos ? (enviados ? "parcial" : "fallido") : "enviado", enviados, fallidos, detalle: errors.join("\n").slice(0, 4000) || null });
    return { enviados, fallidos, historialGuardado: !logError };
  });