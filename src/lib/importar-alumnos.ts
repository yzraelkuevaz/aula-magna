import Papa from "papaparse";

export interface DatosAlumno {
  nombre: string;
  nombre_pila: string;
  apellido_paterno: string;
  apellido_materno: string;
  curp: string | null;
  fecha_nacimiento: string | null;
  sexo: string | null;
}

export const COLUMNAS_ALUMNOS = ["nombre", "apellido paterno", "apellido materno", "curp", "fecha de nacimiento", "sexo"];
const normaliza = (s: string) => s.replace(/^\uFEFF/, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/_/g, " ").trim().toLowerCase();

export function datosAlumno(valores: string[]): DatosAlumno {
  const [nombre = "", paterno = "", materno = "", curp = "", fecha = "", sexo = ""] = valores.map((v) => v.trim());
  if (!nombre) throw new Error("El nombre es obligatorio");
  const nacimiento = fecha.replace(/^(\d{2})\/(\d{2})\/(\d{4})$/, "$3-$2-$1");
  if (nacimiento) {
    const d = new Date(`${nacimiento}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nacimiento) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== nacimiento) {
      throw new Error("Fecha de nacimiento inválida; usa AAAA-MM-DD o DD/MM/AAAA");
    }
  }
  if (curp && !/^[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]\d$/.test(curp.toUpperCase())) throw new Error("La CURP debe tener 18 caracteres válidos");
  return { nombre: [nombre, paterno, materno].filter(Boolean).join(" "), nombre_pila: nombre, apellido_paterno: paterno, apellido_materno: materno, curp: curp.toUpperCase() || null, fecha_nacimiento: nacimiento || null, sexo: sexo || null };
}

export function parseAlumnosCSV(texto: string): { alumnos: DatosAlumno[]; errores: string[] } {
  const result = Papa.parse<string[]>(texto.trim(), { skipEmptyLines: "greedy" });
  const cabecera = result.data[0]?.map(normaliza) ?? [];
  const indices = COLUMNAS_ALUMNOS.map((c) => cabecera.indexOf(c));
  if (indices.some((i) => i < 0)) return { alumnos: [], errores: [`Faltan columnas: ${COLUMNAS_ALUMNOS.filter((_, i) => (indices[i] ?? -1) < 0).join(", ")}`] };
  const alumnos: DatosAlumno[] = [];
  const errores = result.errors.filter((e) => e.code !== "UndetectableDelimiter").map((e) => e.message);
  const vistos = new Set<string>();
  result.data.slice(1).forEach((fila, i) => {
    try {
      const alumno = datosAlumno(indices.map((col) => fila[col] ?? ""));
      const clave = alumno.curp || normaliza(alumno.nombre);
      if (vistos.has(clave)) throw new Error("Alumno duplicado en el archivo");
      vistos.add(clave);
      alumnos.push(alumno);
    } catch (error) { errores.push(`Fila ${i + 2}: ${error instanceof Error ? error.message : "Datos inválidos"}`); }
  });
  return { alumnos, errores };
}

/** Compatibilidad con listas de nombres existentes. */
export function parseNombresAlumnos(texto: string): string[] {
  const vistos = new Set<string>();
  const nombres: string[] = [];
  for (const linea of texto.split(/\r?\n/)) {
    const primera = linea.split(/[,;\t]/)[0]?.replace(/^"|"$/g, "").replace(/^\d+[.)-]?\s+/, "").trim() ?? "";
    if (!primera || /^nombre/i.test(primera)) continue;
    const clave = primera.toLowerCase();
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    nombres.push(primera);
  }
  return nombres;
}
