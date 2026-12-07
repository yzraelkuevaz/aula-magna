import { useState } from "react";
import { Download, FileUp, Loader2, ListPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { COLUMNAS_ALUMNOS, parseAlumnosCSV, type DatosAlumno } from "@/lib/importar-alumnos";
import type { AlumnoBasico } from "@/lib/perfil";

export function ImportarAlumnos({ userId, existentes, onChanged }: { userId: string; existentes: AlumnoBasico[]; onChanged: () => void }) {
  const [texto, setTexto] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<DatosAlumno[]>([]);
  const [errores, setErrores] = useState<string[]>([]);
  const revisar = (fuente: string) => {
    setTexto(fuente);
    const parsed = parseAlumnosCSV(fuente);
    const repetidos = parsed.alumnos.filter((a) => existentes.some((e) => a.curp ? e.curp === a.curp : e.nombre.trim().toLowerCase() === a.nombre.toLowerCase()));
    setPreview(parsed.alumnos);
    setErrores([...parsed.errores, ...repetidos.map((a) => `${a.nombre}: ya está registrado; no se reemplazará`)]);
  };
  const importar = async () => {
    if (!preview.length || errores.length) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.from("alumnos").insert(preview.map((a) => ({ ...a, user_id: userId }))).select("id");
      if (error) throw error;
      if (data.length !== preview.length) throw new Error("No se confirmó la carga completa");
      toast.success(`${data.length} alumno(s) registrados`);
      setTexto(""); setPreview([]); setErrores([]); onChanged();
    } catch { toast.error("No se pudo cargar la lista; no vuelvas a intentarlo sin revisar tus alumnos"); }
    finally { setBusy(false); }
  };
  const plantilla = () => {
    const url = URL.createObjectURL(new Blob(["\uFEFF" + COLUMNAS_ALUMNOS.join(",") + "\r\n"], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "alumnos-sied-mx.csv"; a.click(); URL.revokeObjectURL(url);
  };
  return <section className="py-6 border-b border-border space-y-4">
    <h2 className="font-serif text-xl text-ink">Cargar lista de alumnos</h2>
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" className="max-w-full whitespace-normal h-auto min-h-9" onClick={plantilla}><Download /> Descargar plantilla CSV</Button>
      <Button asChild variant="outline"><label className="cursor-pointer"><FileUp /> Subir CSV<input aria-label="Subir CSV de alumnos" type="file" accept=".csv,.cvs,text/csv" className="hidden" disabled={busy} onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) { try { revisar(await f.text()); } catch { toast.error("No se pudo leer el archivo seleccionado"); } } }} /></label></Button>
    </div>
    <textarea aria-label="Lista de alumnos" disabled={busy} value={texto} onChange={(e) => revisar(e.target.value)} rows={4} placeholder={COLUMNAS_ALUMNOS.join(",")} className="w-full p-3 rounded-lg bg-background border border-border text-sm text-ink" />
    {errores.length > 0 && <ul role="alert" className="text-sm text-destructive space-y-1">{errores.map((error, i) => <li key={i}>{error}</li>)}</ul>}
    {preview.length > 0 && <div className="overflow-x-auto"><table className="w-full text-xs text-left"><thead><tr>{COLUMNAS_ALUMNOS.map((c) => <th key={c} className="p-2 border-b border-border whitespace-nowrap">{c}</th>)}</tr></thead><tbody>{preview.map((a, i) => <tr key={i}>{[a.nombre_pila, a.apellido_paterno, a.apellido_materno, a.curp, a.fecha_nacimiento, a.sexo].map((v, j) => <td key={j} className="p-2 border-b border-border whitespace-nowrap">{v || "—"}</td>)}</tr>)}</tbody></table></div>}
    <Button disabled={busy || !preview.length || errores.length > 0} onClick={() => void importar()}>{busy ? <Loader2 className="animate-spin" /> : <ListPlus />} Agregar lista{preview.length ? ` (${preview.length})` : ""}</Button>
  </section>;
}
