import { supabase } from "@/integrations/supabase/client";

/** One atomic roster delete; existing FKs preserve logs/files and cascade attendance. */
export async function eliminarGrupo(userId: string) {
  if (!userId) throw new Error("Necesitas iniciar sesión para eliminar el grupo.");
  const { data, error } = await supabase.from("alumnos").delete().eq("user_id", userId).select("id, foto_path");
  if (error) throw error;
  if (!data?.length) throw new Error("No se eliminó ningún alumno. Revisa tu sesión y licencia e inténtalo de nuevo.");
  const fotos = data.flatMap((a) => a.foto_path?.startsWith(`${userId}/`) ? [a.foto_path] : []);
  let fotosPendientes = false;
  if (fotos.length) {
    try {
      const resultado = await supabase.storage.from("alumnos-fotos").remove(fotos);
      fotosPendientes = Boolean(resultado.error);
    } catch { fotosPendientes = true; }
  }
  return { eliminados: data.length, fotosPendientes };
}