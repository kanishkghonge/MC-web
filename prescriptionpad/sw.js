/* The pad moved to /clinicmate/. Phones that opened the old address still have the old offline
   worker; when it checks for updates it gets this file, which removes itself and its caches and
   sends open windows to ClinicMate. Patient data (IndexedDB) is not touched. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^(rxpad|mcrx)-/.test(k)) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(new URL('../clinicmate/', self.registration.scope).href);
})()));
