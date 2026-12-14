import { useEffect } from "react";
import { toast } from "sonner";
import { destinoSeguro } from "@/lib/notificaciones";
export function AvisosPrimerPlano({ onNavigate }: { onNavigate: (destino: string) => void }) {
  useEffect(() => {
    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    void import("@/lib/notificaciones.client").then(({ escucharPush }) => escucharPush((titulo, mensaje, destino) => {
      if (!disposed) toast(titulo, { description: mensaje, action: { label: "Abrir", onClick: () => onNavigate(destinoSeguro(destino)) } });
    })).then((off) => { if (disposed) off(); else unsubscribe = off; }).catch(() => {});
    return () => { disposed = true; unsubscribe?.(); };
  }, [onNavigate]);
  return null;
}