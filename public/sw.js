const CACHE_NAME = 'nexus-os-v3';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon.svg',
  './src/styles/themes.css',
  './src/styles/main.css',
  './src/app.js',
  './src/data/cyberCorpus.js',
  './src/data/proceduralCode.js',
  './src/data/technobabble.js',
  './src/data/worldMap.js',
  './src/engine/backdropEngine.js',
  './src/engine/director.js',
  './src/engine/globeCanvas.js',
  './src/engine/overlays.js',
  './src/engine/promptPopups.js',
  './src/engine/sound.js',
  './src/engine/themeManager.js',
  './src/engine/windowManager.js',
  './src/windows/analyticsGraphs.js',
  './src/windows/bioAuth.js',
  './src/windows/codeTerminal.js',
  './src/windows/hexMemory.js',
  './src/windows/networkTopology.js',
  './src/windows/orbitalTelemetry.js',
  './src/windows/packetInspector.js',
  './src/windows/radarSweep.js',
  './src/windows/registry.js',
  './src/windows/signalWaterfall.js',
  './src/windows/systemDiagram.js',
  './src/windows/systemLogs.js',
  './src/windows/telemetryGraphs.js',
  './src/windows/wireframe3d.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        const urls = CORE_ASSETS.map((p) => new URL(p, self.registration.scope).toString());
        return cache.addAll(urls);
      })
      .catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.pathname.startsWith('/api/')) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (req.mode === 'navigate') {
          return caches.match(new URL('./index.html', self.registration.scope).toString());
        }
        return undefined;
      })
  );
});
