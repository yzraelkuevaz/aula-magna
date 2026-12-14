import { firebaseConfig, vapidKey } from "./notificaciones";

export type PushStatus = "registered" | "unsupported" | "open-in-new-tab" | "denied" | "not-configured";
export async function activarPush(): Promise<{ status: PushStatus; token?: string }> {
  if (window.top !== window.self) return { status: "open-in-new-tab" };
  if (!("Notification" in window) || !("serviceWorker" in navigator)) return { status: "unsupported" };
  // Request permission directly from the user gesture, before loading the SDK.
  const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (permission !== "granted") return { status: "denied" };
  const { getMessaging, getToken, isSupported } = await import("firebase/messaging");
  if (!(await isSupported())) return { status: "unsupported" };
  const { initializeApp, getApps } = await import("firebase/app");
  const registration = await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${new URLSearchParams(firebaseConfig)}`);
  const app = getApps().find((a) => a.name === "sied-push") ?? initializeApp(firebaseConfig, "sied-push");
  const token = await getToken(getMessaging(app), { vapidKey, serviceWorkerRegistration: registration });
  return token ? { status: "registered", token } : { status: "denied" };
}

export async function escucharPush(callback: (title: string, body: string, destination: string) => void) {
  if (!("Notification" in window) || Notification.permission !== "granted") return () => {};
  const { isSupported, getMessaging, onMessage } = await import("firebase/messaging");
  if (!(await isSupported())) return () => {};
  const { initializeApp, getApps } = await import("firebase/app");
  const app = getApps().find((a) => a.name === "sied-push") ?? initializeApp(firebaseConfig, "sied-push");
  return onMessage(getMessaging(app), (payload) => callback(payload.notification?.title ?? "SIED MX", payload.notification?.body ?? "", payload.data?.["destino"] ?? "escritorio"));
}