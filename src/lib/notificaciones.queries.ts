import { queryOptions } from "@tanstack/react-query";
import { cargarCentroNotificaciones } from "./notificaciones.functions";
export const centroNotificacionesQuery = queryOptions({ queryKey: ["centro-notificaciones"], queryFn: () => cargarCentroNotificaciones() });