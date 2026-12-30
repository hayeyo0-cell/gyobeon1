// 교번앱·휴가앱 푸시 알림 받기용 (버전 5 - 알림이 오면 열려 있는 앱에 "다시 읽어"라고 알려줘요)
// 교번앱 저장소(gyobeon1) 맨 위 폴더, app.js·index.html과 같은 곳에 덮어써서 올려주세요.
// 알림이 오면 "항상" 직접 화면에 띄워요. (안 띄우면 크롬이 알림 등록을 끊어버릴 수 있어요)

const APP_LINK = "https://hayeyo0-cell.github.io/gyobeon1/";
const DBG_URL_BASE = "https://firestore.googleapis.com/v1/projects/vacation-31f9f/databases/(default)/documents/push_tokens/dbg_sw";
const DBG_KEY = "AIzaSyBrBlZXbA-Tt68cnXk2XKQYms7wI3owCVI";

// 🔎 진단 기록 - 알림을 받았는지, 크롬이 등록을 바꿨는지 push_tokens/dbg_sw 문서에 남겨요
function dbg(fields) {
  try {
    const f = {};
    Object.keys(fields).forEach((k) => { f[k] = { stringValue: String(fields[k]) }; });
    const mask = Object.keys(f).map((k) => "updateMask.fieldPaths=" + encodeURIComponent(k)).join("&");
    return fetch(DBG_URL_BASE + "?" + mask + "&key=" + DBG_KEY, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields: f }) }).catch(() => {});
  } catch (_) { return Promise.resolve(); }
}

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(Promise.all([self.clients.claim(), dbg({ swActivatedAt: new Date().toISOString(), swVersion: "5" })])));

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
  event.waitUntil(Promise.all([
    self.registration.showNotification(title, { body: body, tag: "gyobeon-fill-" + Date.now(), renotify: true, data: { link: link } }),
    dbg({ lastPushAt: new Date().toISOString(), lastPushTitle: title + " | " + body }),
    // 열려 있는(뒤에 있는) 교번앱에 알려서, 돌아오면 충당표를 바로 다시 읽게 해요
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => list.forEach((c) => { try { c.postMessage({ type: "gyobeon-push" }); } catch (_) {} })).catch(() => {})
  ]));
});

// 크롬이 알림 등록을 새로 바꾸거나 끊었을 때 기록
self.addEventListener("pushsubscriptionchange", (event) => {
  const oldEp = event.oldSubscription ? event.oldSubscription.endpoint.slice(-12) : "";
  const newEp = event.newSubscription ? event.newSubscription.endpoint.slice(-12) : "";
  event.waitUntil(dbg({ subChangeAt: new Date().toISOString(), subChange: oldEp + " → " + (newEp || "없음") }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const link = (event.notification.data && event.notification.data.link) || APP_LINK;
  event.waitUntil((async () => {
    // 알림에 들어 있는 주소의 앱(교번앱 /gyobeon1/ 또는 휴가앱 /vacation/ 등)이 열려 있으면 그 창을, 없으면 새로 열어요
    let base = APP_LINK;
    try { const u = new URL(link); base = u.origin + u.pathname; } catch (_) {}
    const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of list) {
      if (c.url.indexOf(base) === 0 && "focus" in c) { try { c.postMessage({ type: "gyobeon-open" }); } catch (_) {} return c.focus(); }
    }
    return self.clients.openWindow(link);
  })());
});
