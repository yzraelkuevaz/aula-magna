import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ select: vi.fn(), eq: vi.fn(), borrar: vi.fn(), from: vi.fn(), remove: vi.fn(), bucket: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mocks.from, storage: { from: mocks.bucket } } }));
import { eliminarGrupo } from "./eliminar-grupo";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.from.mockReturnValue({ delete: mocks.borrar });
  mocks.borrar.mockReturnValue({ eq: mocks.eq });
  mocks.eq.mockReturnValue({ select: mocks.select });
  mocks.bucket.mockReturnValue({ remove: mocks.remove });
  mocks.remove.mockResolvedValue({ error: null });
});

describe("Eliminar grupo", () => {
  it("elimina exclusivamente alumnos del docente y conserva el perfil y archivos", async () => {
    mocks.select.mockResolvedValue({ data: [{ id: "alumno", foto_path: null }], error: null });
    expect(await eliminarGrupo("docente-A")).toEqual({ eliminados: 1, fotosPendientes: false });
    expect(mocks.eq).toHaveBeenCalledWith("user_id", "docente-A");
    expect(mocks.from.mock.calls).toEqual([["alumnos"]]);
  });
  it("limpia solo fotos devueltas que pertenecen al docente", async () => {
    mocks.select.mockResolvedValue({ data: [{ id: "1", foto_path: "docente-A/1.jpg" }, { id: "2", foto_path: "docente-B/2.jpg" }], error: null });
    await eliminarGrupo("docente-A");
    expect(mocks.bucket).toHaveBeenCalledWith("alumnos-fotos");
    expect(mocks.remove).toHaveBeenCalledWith(["docente-A/1.jpg"]);
  });
  it("no limpia fotos cuando falla la eliminación", async () => {
    mocks.select.mockResolvedValue({ data: null, error: new Error("denegado") });
    await expect(eliminarGrupo("docente-A")).rejects.toThrow("denegado");
    expect(mocks.remove).not.toHaveBeenCalled();
  });
  it("no informa éxito si la licencia o sesión impide eliminar filas", async () => {
    mocks.select.mockResolvedValue({ data: [], error: null });
    await expect(eliminarGrupo("docente-A")).rejects.toThrow("No se eliminó ningún alumno");
  });
  it("rechaza una cuenta vacía antes de acceder a los datos", async () => {
    await expect(eliminarGrupo("")).rejects.toThrow("iniciar sesión");
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("distingue la eliminación completada de una limpieza de fotos fallida", async () => {
    mocks.select.mockResolvedValue({ data: [{ id: "1", foto_path: "docente-A/1.jpg" }], error: null });
    mocks.remove.mockRejectedValue(new Error("red"));
    expect(await eliminarGrupo("docente-A")).toEqual({ eliminados: 1, fotosPendientes: true });
  });
});