/* sw.js — app instalável da Vivere (12/12/2026, pedido do Cleiton: "app instalável de celular ... sempre atualizado").
   Rede primeiro: com internet, cada abertura confere no servidor e traz a versão mais nova (sem esperar o cache de 10 min
   do GitHub Pages); sem internet, mostra a última cópia. Só arquivos do próprio app: nada do Supabase passa por aqui,
   e o endereço das páginas fica guardado sem os parâmetros (o código do link da Vivian não vai para o cache). */
var CACHE = 'vivere-app-1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); })
    .then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  var pagina = r.mode === 'navigate', chave = pagina ? u.origin + u.pathname : r;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(function (res) {
    if (res && res.ok && res.type === 'basic') { var copia = res.clone(); caches.open(CACHE).then(function (c) { return c.put(chave, copia); }); }
    return res;
  }, function (erro) {
    return caches.match(chave).then(function (m) { if (m) return m; throw erro; });
  }));
});
