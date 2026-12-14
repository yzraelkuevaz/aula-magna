import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Bell, ArrowLeft, Send, Smartphone, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { centroNotificacionesQuery } from "@/lib/notificaciones.queries";
import { probarNotificacion } from "@/lib/notificaciones.functions";
import type { PushStatus } from "@/lib/notificaciones.client";

const messages: Record<PushStatus, string> = {
  registered: "Avisos activados en este dispositivo.",
  "open-in-new-tab": "Abre SIED MX en su propia pestaña o usa la app publicada para activar los avisos.",
  unsupported: "Este navegador no admite avisos. En iPhone usa iOS 16.4 o posterior y abre SIED MX desde su icono en la pantalla de inicio.",
  denied: "El permiso está bloqueado. Permite las notificaciones desde la configuración de este sitio en tu navegador.",
  "not-configured": "Actualiza la conexión de Firebase y selecciona Include web push.",
};
export function CentroNotificaciones() {
  const { data } = useSuspenseQuery(centroNotificacionesQuery);
  const queryClient = useQueryClient();
  const send = useServerFn(probarNotificacion);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [nombre, setNombre] = useState("");
  const refresh = () => queryClient.invalidateQueries({ queryKey: centroNotificacionesQuery.queryKey });
  const activar = async () => {
    setBusy(true);
    try {
      const { activarPush } = await import("@/lib/notificaciones.client");
      const result = await activarPush();
      setNotice(messages[result.status]);
      if (result.status !== "registered" || !result.token) return;
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Inicia sesión para guardar este dispositivo.");
      const { error } = await supabase.from("notificaciones_dispositivos").upsert({ user_id: auth.user.id, token: result.token, nombre: nombre.trim() || `${navigator.platform || "Dispositivo"} · ${/Firefox/.test(navigator.userAgent) ? "Firefox" : /Edg/.test(navigator.userAgent) ? "Edge" : /Chrome/.test(navigator.userAgent) ? "Chrome" : "Safari / navegador"}`, activo: true, updated_at: new Date().toISOString() }, { onConflict: "token" });
      if (error) throw new Error("No se pudo registrar el dispositivo. Si ya está asociado a otra cuenta, elimínalo desde esa cuenta primero.");
      await refresh();
      toast.success("Dispositivo registrado");
    } catch (e) { setNotice(e instanceof Error ? e.message : "No se pudieron activar los avisos."); }
    finally { setBusy(false); }
  };
  const probar = async () => {
    setBusy(true);
    try {
      const result = await send();
      setNotice(`Firebase aceptó ${result.enviados} envío(s); ${result.fallidos} fallaron. Confirma la recepción en tu dispositivo.${result.historialGuardado ? "" : " No se pudo guardar el historial."}`);
      await refresh();
    } catch (e) { setNotice(e instanceof Error ? e.message : "No se pudo enviar la prueba."); }
    finally { setBusy(false); }
  };
  const eliminar = async (id: string) => {
    if (!confirm("¿Dejar de enviar avisos a este dispositivo?")) return;
    setBusy(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return;
      const { error } = await supabase.from("notificaciones_dispositivos").delete().eq("id", id).eq("user_id", auth.user.id);
      if (error) throw error;
      await refresh();
    } catch { toast.error("No se pudo eliminar el dispositivo."); }
    finally { setBusy(false); }
  };
  return <main className="min-h-screen bg-background text-foreground px-5 py-8 sm:px-10">
    <div className="mx-auto max-w-4xl space-y-8">
      <Button variant="ghost" asChild><Link to="/app"><ArrowLeft /> Mi espacio docente</Link></Button>
      <header className="space-y-2"><Bell className="h-8 w-8 text-primary" /><h1 className="font-serif text-3xl text-ink">Centro de Notificaciones</h1><p className="text-ink-soft">SIED MX · Tus dispositivos y avisos</p></header>
      <section className="space-y-4 border-y border-border py-6">
        <h2 className="font-serif text-xl text-ink">Activar avisos en este celular</h2>
        <input aria-label="Nombre del dispositivo" value={nombre} maxLength={80} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre del dispositivo (opcional)" className="h-11 w-full max-w-md rounded-md border border-border bg-background px-3 text-foreground" />
        <div className="flex flex-wrap gap-3"><Button onClick={() => void activar()} disabled={busy}><Smartphone /> Activar avisos</Button><Button variant="outline" onClick={() => void probar()} disabled={busy || !data.devices.some((d) => d.activo)}><Send /> Enviar prueba a mis dispositivos</Button>{busy && <Loader2 className="h-5 w-5 animate-spin" />}</div>
        {notice && <p role="status" className="text-sm text-ink-soft break-words">{notice}</p>}
      </section>
      <section className="space-y-4"><h2 className="font-serif text-xl text-ink">Mis dispositivos</h2>
        {!data.devices.length ? <p className="text-sm text-ink-soft">No hay dispositivos registrados.</p> : <ul className="divide-y divide-border">{data.devices.map((d) => <li key={d.id} className="flex items-center gap-3 py-4"><Smartphone className="h-5 w-5 shrink-0 text-primary" /><div className="flex-1 min-w-0"><p className="break-words text-ink">{d.nombre}</p><p className="text-xs text-ink-soft">{d.activo ? "Activo" : "Necesita reactivarse"} · {new Date(d.updated_at).toLocaleDateString("es-MX")}</p></div><Button variant="ghost" size="icon" title="Eliminar dispositivo" aria-label={`Eliminar dispositivo ${d.nombre}`} disabled={busy} onClick={() => void eliminar(d.id)}><Trash2 /></Button></li>)}</ul>}
      </section>
      <section className="space-y-4 border-t border-border pt-6"><h2 className="font-serif text-xl text-ink">Historial de avisos</h2>{!data.history.length ? <p className="text-sm text-ink-soft">Aún no hay envíos registrados.</p> : <ul className="divide-y divide-border">{data.history.map((h) => <li key={h.id} className="py-4 space-y-1"><div className="flex flex-wrap gap-2 justify-between"><h3 className="font-medium text-ink">{h.titulo}</h3><span className="text-xs text-ink-soft">{h.estado} · {new Date(h.created_at).toLocaleString("es-MX")}</span></div><p className="text-sm text-ink-soft">{h.mensaje}</p><p className="text-xs text-ink-soft">Aceptados por Firebase: {h.enviados} · Fallidos: {h.fallidos}</p></li>)}</ul>}</section>
    </div>
  </main>;
}