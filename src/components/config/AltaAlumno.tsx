import { useState } from "react";
import { UserPlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { datosAlumno } from "@/lib/importar-alumnos";

export function AltaAlumno({ userId, onChanged }: { userId: string; onChanged: () => void }) {
  const [valores, setValores] = useState<string[]>(["", "", "", "", "", ""]);
  const [busy, setBusy] = useState(false);
  const cambiar = (i: number, valor: string) => setValores((prev) => prev.map((v, j) => j === i ? valor : v));
  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const alumno = datosAlumno(valores);
      const { error } = await supabase.from("alumnos").insert({ ...alumno, user_id: userId });
      if (error) throw error;
      setValores(["", "", "", "", "", ""]);
      toast.success("Alumno registrado");
      onChanged();
    } catch (err) { toast.error(err instanceof Error ? err.message : "No se pudo registrar al alumno"); }
    finally { setBusy(false); }
  };
  return <form onSubmit={guardar} className="space-y-4">
    <h3 className="font-medium text-ink">Alta individual</h3>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {["Nombre", "Apellido paterno", "Apellido materno", "CURP", "Fecha de nacimiento"].map((label, i) => <label key={label} className="text-xs text-ink-soft space-y-1 block">
        <span>{label}</span><input aria-label={label} value={valores[i] ?? ""} required={i === 0} type={i === 4 ? "date" : "text"} maxLength={i === 3 ? 18 : undefined} onChange={(e) => cambiar(i, i === 3 ? e.target.value.toUpperCase() : e.target.value)} className="w-full h-11 px-3 rounded-lg bg-background border border-border text-ink" />
      </label>)}
      <label className="text-xs text-ink-soft space-y-1 block"><span>Sexo</span><select aria-label="Sexo" value={valores[5] ?? ""} onChange={(e) => cambiar(5, e.target.value)} className="w-full h-11 px-3 rounded-lg bg-background border border-border text-ink"><option value="">Sin especificar</option><option>Mujer</option><option>Hombre</option></select></label>
    </div>
    <Button type="submit" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <UserPlus />} Agregar alumno</Button>
  </form>;
}
