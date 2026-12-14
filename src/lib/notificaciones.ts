// Public Firebase web configuration supplied by the project owner.
export const firebaseConfig = {
  apiKey: "AIzaSyCCkQvdztnpvSWjtKtQDaCWZUh5jFE65Fg",
  projectId: "sied-mx",
  appId: "1:781778685998:web:ea3dd276edc36534870fbf",
  messagingSenderId: "781778685998",
};
export const vapidKey = "BJa4ThbikfryMldD4QXsclXIDVfRtXB03SmT4XZvNN101Ze5BGgB_CbMddUGcZIliw_LkkpiowY-H1tKeYu9lEM";
export const destinosNotificacion = ["asistencia", "evaluaciones", "biblioteca", "agenda", "bitacoras", "evidencias", "escritorio"] as const;
export function destinoSeguro(value: unknown): string {
  return typeof value === "string" && destinosNotificacion.some((d) => d === value) ? value : "escritorio";
}
export function tokenCaducado(body: string): boolean {
  try {
    const parsed = JSON.parse(body) as { error?: { details?: { errorCode?: string }[] } };
    return parsed.error?.details?.some((d) => d.errorCode === "UNREGISTERED") ?? false;
  } catch { return false; }
}