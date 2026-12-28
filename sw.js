/* ============================================================
   Service worker: deixa o app funcionando offline e como app.

   Estratégia: "cache primeiro, verifica atualização uma vez por dia".
   O app abre na hora, direto do cache, sem buscar nada na rede. Só ao
   abrir a página (navegação) é que, em segundo plano, ele confere se
   faz mais de 1 dia desde a última checagem; se fizer, baixa os
   arquivos de novo e atualiza o cache para a próxima abertura.

   IMPORTANTE ao publicar mudanças:
   - Editou arquivos existentes? Aumente VERSION.
   - Criou um arquivo NOVO que o app precisa? Coloque-o em PRECACHE
     e aumente VERSION.
   ============================================================ */

var VERSION = 'v19';
var CACHE_PREFIX = 'trilha-';
var CACHE = CACHE_PREFIX + VERSION;
var CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
var LAST_CHECK_KEY = new Request('__sw-last-check__');

var PRECACHE = [
  './',
  'index.html',
  'css/tokens.css',
  'css/app.css',
  'js/util.js',
  'js/storage.js',
  'js/nav.js',
  'js/dados/modulos.js',
  'js/estado.js',
  'js/motor-questoes.js',
  'js/geradores/util-questao.js',
  'js/geradores/numeros.js',
  'js/geradores/soma.js',
  'js/geradores/partes.js',
  'js/geradores/padroes.js',
  'js/geradores/medir.js',
  'js/geradores/graficos.js',
  'js/geradores/registro.js',
  'js/componentes/folha-inferior.js',
  'js/componentes/confetti.js',
  'js/componentes/sons.js',
  'js/componentes/musica.js',
  'js/lua-revisao.js',
  'js/telas/mundos.js',
  'js/telas/trilha.js',
  'js/telas/painel.js',
  'js/telas/licao.js',
  'js/app.js',
  'js/pwa.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) {
        return cache.addAll(PRECACHE.map(function (path) {
          return new Request(path, { cache: 'no-store' });
        }));
      })
      .then(function () { return markChecked(); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys
          .filter(function (k) { return k.startsWith(CACHE_PREFIX) && k !== CACHE; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

function markChecked() {
  return caches.open(CACHE).then(function (cache) {
    return cache.put(LAST_CHECK_KEY, new Response(String(Date.now())));
  });
}

function maybeCheckForUpdate() {
  return caches.open(CACHE).then(function (cache) {
    return cache.match(LAST_CHECK_KEY).then(function (marker) {
      return marker ? marker.text() : '0';
    }).then(function (lastText) {
      var last = Number(lastText);
      if (Date.now() - last < CHECK_INTERVAL_MS) return;

      return markChecked().then(function () {
        return Promise.all(PRECACHE.map(function (path) {
          return fetch(path, { cache: 'no-store' }).then(function (res) {
            if (res && res.ok) return cache.put(path, res);
          }).catch(function () { /* sem internet agora */ });
        }));
      });
    });
  });
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      if (cached) {
        if (req.mode === 'navigate') event.waitUntil(maybeCheckForUpdate());
        return cached;
      }
      return fetch(req).catch(function () {
        if (req.mode === 'navigate') return caches.match('index.html');
      });
    })
  );
});
