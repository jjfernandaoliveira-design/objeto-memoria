/* Objeto Memória — service worker (offline)
   Arquivos do próprio app: busca a versão nova na rede (até 3 s) e guarda uma cópia; sem internet, usa a cópia.
   Fontes e outros arquivos de fora: usa a cópia guardada e atualiza em segundo plano.
   Para forçar todos os aparelhos a descartar as cópias antigas, troque o número da versão abaixo. */
const VERSION = 'v10';
const CACHE = 'objeto-memoria-' + VERSION;
const CORE = [
  './', './index.html', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png',
  './css/app.css', './css/tailwind.css',
  './data/calendario.js', './data/trilha-ingles.js', './data/modelo.js',
  './js/config.js', './js/logica.js', './js/estado.js', './js/armazenamento.js', './js/sincronizacao.js',
  './js/interface.js', './js/calma.js', './js/mapa.js', './js/planejador.js', './js/inbox.js', './js/paineis.js',
  './js/busca.js', './js/hoje.js', './js/ingles.js', './js/prazos.js', './js/identidade.js', './js/formacao.js', './js/sonhos.js', './js/gestos.js', './js/acoes.js', './js/inicio.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => Promise.all(CORE.map((url) => cache.add(url).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('objeto-memoria-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function fetchWithTimeout(request, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    fetch(request).then((r) => { clearTimeout(t); resolve(r); }, (e) => { clearTimeout(t); reject(e); });
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !/^https?:/.test(req.url)) return;
  const url = new URL(req.url);

  // Sincronização com o GitHub precisa sempre da versão mais nova: nunca passa pelo cache
  if (url.hostname === 'api.github.com' || url.hostname.endsWith('githubusercontent.com')) return;

  // Arquivos do app (mesma origem): rede primeiro, cópia guardada sem internet
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetchWithTimeout(req, 3000)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            const key = req.mode === 'navigate' ? './index.html' : req;
            caches.open(CACHE).then((c) => c.put(key, copy));
          }
          return res;
        })
        .catch(() => caches.match(req.mode === 'navigate' ? './index.html' : req, { ignoreSearch: true })
          .then((r) => r || caches.match('./')))
    );
    return;
  }

  // Fontes e outros arquivos de fora: usa o guardado e atualiza em segundo plano
  event.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(req).then((cached) => {
        const network = fetch(req)
          .then((res) => {
            if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
            return res;
          })
          .catch(() => cached);
        return cached || network;
      })
    )
  );
});
