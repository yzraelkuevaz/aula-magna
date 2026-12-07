import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogHeader, AlertDialogFooter, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { eliminarGrupo } from "@/lib/eliminar-grupo";

export function EliminarGrupo({ userId, total, onChanged }: { userId: string; total: number; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmacion, setConfirmacion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const eliminar = async () => {
    if (busy || confirmacion !== "ELIMINAR") return;
    setBusy(true); setError(null);
    try {
      const resultado = await eliminarGrupo(userId);
      toast.success(`Grupo eliminado: ${resultado.eliminados} alumno(s)`);
      if (resultado.fotosPendientes) toast.warning("Los alumnos se eliminaron, pero algunas fotos no pudieron retirarse del almacenamiento.");
      setOpen(false); setConfirmacion(""); onChanged();
    } catch { setError("No se pudo eliminar el grupo. Revisa tu conexión y licencia antes de volver a intentarlo."); }
    finally { setBusy(false); }
  };
  return <>
    <Button variant="destructive" disabled={total === 0} onClick={() => { setConfirmacion(""); setError(null); setOpen(true); }}><Trash2 /> Eliminar grupo</Button>
    <AlertDialog open={open} onOpenChange={(v) => { if (!busy) setOpen(v); }}>
      <AlertDialogContent className="max-w-[calc(100%-2rem)] sm:max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar los alumnos del grupo?</AlertDialogTitle>
          <AlertDialogDescription>Se eliminarán los {total} alumnos de tu cuenta, sus fotos y su asistencia. Las bitácoras y los archivos de evaluación se conservarán, sin vínculo al alumno. Tu perfil, grado, grupo, avatar, logo y licencia no cambiarán. Esta acción no se puede deshacer.</AlertDialogDescription>
        </AlertDialogHeader>
        <label className="text-sm text-ink space-y-2"><span className="block">Escribe ELIMINAR para confirmar</span><input aria-label="Confirmar eliminación del grupo" value={confirmacion} disabled={busy} onChange={(e) => setConfirmacion(e.target.value)} className="w-full h-11 px-3 rounded-lg bg-background border border-border" /></label>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Cancelar</AlertDialogCancel>
          <Button variant="destructive" disabled={busy || confirmacion !== "ELIMINAR"} onClick={() => void eliminar()}>{busy ? <Loader2 className="animate-spin" /> : <Trash2 />} Eliminar definitivamente</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>;
}