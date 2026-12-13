// Day Tracks service worker. It only exists so the page can show notifications
// (iPhone Home Screen apps and Android need one). It deliberately caches nothing,
// so you always get the latest published version.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const action = e.action, data = e.notification.data || {};
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(list => {
    // "Started now" / "Snooze 5 min" buttons: hand them to the open page, which logs or reschedules
    if (action && data.id) {
      if (list.length) { list[0].postMessage({type: 'notif-action', action, data}); return action === 'start' && 'focus' in list[0] ? list[0].focus() : undefined; }
      return self.clients.openWindow(`./?na=${encodeURIComponent(action)}&k=${encodeURIComponent(data.k)}&id=${encodeURIComponent(data.id)}`);
    }
    for (const c of list) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow('./');
  }));
});
