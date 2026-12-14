// Handle the click before Firebase installs its own handler.
self.addEventListener('notificationclick', (event) => {
  event.stopImmediatePropagation();
  event.notification.close();
  const allowed = ['asistencia', 'evaluaciones', 'biblioteca', 'agenda', 'bitacoras', 'evidencias', 'escritorio'];
  const requested = event.notification.data?.FCM_MSG?.data?.destino;
  const destino = allowed.includes(requested) ? requested : 'escritorio';
  const url = new URL(`/app?aviso=${destino}`, self.location.origin).href;
  event.waitUntil((async () => {
    const tabs = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const tab = tabs.find((t) => new URL(t.url).origin === self.location.origin);
    if (tab) { await tab.navigate(url); await tab.focus(); }
    else await clients.openWindow(url);
  })());
});
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js');
firebase.initializeApp(Object.fromEntries(new URL(self.location).searchParams));
firebase.messaging();
// FCM displays the notification payload itself; do not display a second copy.