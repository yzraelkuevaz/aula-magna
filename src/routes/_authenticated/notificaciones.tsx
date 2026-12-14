import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { CentroNotificaciones } from "@/components/notificaciones/CentroNotificaciones";
import { centroNotificacionesQuery } from "@/lib/notificaciones.queries";
export const Route = createFileRoute("/_authenticated/notificaciones")({
  ssr: false,
  head: () => ({ meta: [
    { title: "Centro de Notificaciones — SIED MX" },
    { name: "description", content: "Administra los dispositivos y avisos de tu espacio docente en SIED MX." },
    { property: "og:title", content: "Centro de Notificaciones — SIED MX" },
    { property: "og:description", content: "Tus dispositivos, pruebas y el historial privado de avisos docentes." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(centroNotificacionesQuery),
  component: CentroNotificaciones,
  errorComponent: ({ error }: ErrorComponentProps) => <main className="p-8 text-foreground"><h1 className="text-xl">No se pudieron cargar tus avisos</h1><p>{error.message}</p><Link to="/app">Volver a mi espacio</Link></main>,
  notFoundComponent: () => <Link to="/app">Volver a mi espacio docente</Link>,
});