import { describe, expect, it } from "vitest";
import { datosAlumno, parseAlumnosCSV, parseNombresAlumnos } from "./importar-alumnos";

describe("parseNombresAlumnos", () => {
  it("toma la primera columna y omite encabezado", () => {
    expect(parseNombresAlumnos("Nombre,Edad\nAna López,8\nLuis Pérez,9")).toEqual(["Ana López", "Luis Pérez"]);
  });
  it("quita numeración y duplicados", () => {
    expect(parseNombresAlumnos("1. Ana\n2) Ana\n3 Beto")).toEqual(["Ana", "Beto"]);
  });
});

describe("Altas con las seis columnas solicitadas", () => {
  it("conserva nombre, ambos apellidos, CURP, nacimiento y sexo", () => {
    const resultado = parseAlumnosCSV("nombre,apellido paterno,apellido materno,curp,fecha de nacimiento,sexo\nAna,López,García,LOGA100101MDFPRN09,01/01/2010,Mujer");
    expect(resultado.errores).toEqual([]);
    expect(resultado.alumnos[0]).toEqual({ nombre: "Ana López García", nombre_pila: "Ana", apellido_paterno: "López", apellido_materno: "García", curp: "LOGA100101MDFPRN09", fecha_nacimiento: "2010-01-01", sexo: "Mujer" });
  });
  it("exige las seis cabeceras y reconoce su orden", () => {
    expect(parseAlumnosCSV("nombre,sexo\nAna,Mujer").errores.length).toBeGreaterThan(0);
    expect(parseAlumnosCSV("sexo;fecha de nacimiento;curp;apellido materno;apellido paterno;nombre\nMujer;2010-01-01;;García;López;Ana").alumnos[0]?.nombre).toBe("Ana López García");
  });
  it("rechaza fechas inexistentes y CURP mal formada", () => {
    expect(() => datosAlumno(["Ana", "López", "García", "", "2020-02-31", "Mujer"])).toThrow();
    expect(() => datosAlumno(["Ana", "López", "García", "ABC", "", "Mujer"])).toThrow();
  });
  it("interpreta CSV con comillas y detecta duplicados", () => {
    const csv = 'nombre,apellido paterno,apellido materno,curp,fecha de nacimiento,sexo\n"Ana, María",López,García,,,Mujer\n"Ana, María",López,García,,,Mujer';
    expect(parseAlumnosCSV(csv).alumnos).toHaveLength(1);
    expect(parseAlumnosCSV(csv).errores[0]).toContain("duplicado");
  });
});
