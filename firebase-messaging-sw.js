// 교번앱 푸시 알림 받기용 (버전 2)
// 교번앱 저장소(gyobeon1) 맨 위 폴더, app.js·index.html과 같은 곳에 덮어써서 올려주세요.
// 알림이 오면 "항상" 직접 화면에 띄워요. (안 띄우면 크롬이 알림 등록을 끊어버릴 수 있어요)

const APP_LINK = "https://hayeyo0-cell.github.io/gyobeon1/";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (_) {
    d = { notification: { title: "📢 교번앱", body: event.data ? event.data.text() : "" } };
  }
  const data = d.data || {};
  const n = d.notification || {};
  const title = data.title || n.title || "📢 교번앱";
  const body = data.body || n.body || "";
  const link = data.link || (d.fcmOptions && d.fcmOptions.link) || n.click_action || APP_LINK;
  event.waitUntil(self.registration.showNotification(title, {
    body: body,
    tag: "gyobeon-fill-" + Date.now(),
    renotify: true,
    data: { link: link }
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const link = (event.notification.data && event.notification.data.link) || APP_LINK;
  event.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of list) {
      if (c.url.indexOf("/gyobeon1") !== -1 && "focus" in c) return c.focus();
    }
    return self.clients.openWindow(link);
  })());
});
