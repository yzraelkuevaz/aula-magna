import { describe, expect, it } from "vitest";
import { destinoSeguro, tokenCaducado } from "./notificaciones";
describe("seguridad de avisos", () => {
  it("abre asistencia cuando el aviso corresponde a lista", () => expect(destinoSeguro("asistencia")).toBe("asistencia"));
  it("rechaza destinos externos", () => expect(destinoSeguro("https://malicioso.test")).toBe("escritorio"));
  it("desactiva tokens que Firebase declara no registrados", () => expect(tokenCaducado(JSON.stringify({ error: { details: [{ errorCode: "UNREGISTERED" }] } }))).toBe(true));
  it("no desactiva dispositivos por errores de permisos", () => expect(tokenCaducado(JSON.stringify({ error: { details: [{ errorCode: "PERMISSION_DENIED" }] } }))).toBe(false));
});