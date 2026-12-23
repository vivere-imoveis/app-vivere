/* mudou.js — o app mudou de endereço (rodada 5 da varredura, dez/2026).
   No endereço antigo (GitHub Pages), cada página abre a mesma página no endereço novo, com tudo o que vier depois do
   nome (?t=, ?liberar=, ?ver=, #...). No endereço novo este arquivo não faz nada. Aberto pelo ícone instalado no
   celular, em vez de pular sozinho, vai para mudou.html, que explica como instalar de novo. */
(function () {
  'use strict';
  if (location.hostname !== 'vivere-imoveis.github.io' || window.top !== window) return;
  var destino = 'https://app.viverenapraia.com.br/' + location.pathname.replace(/^\/app-vivere\/?/, '') + location.search + location.hash;
  var instalado = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  location.replace(instalado ? '/app-vivere/mudou.html#' + encodeURIComponent(destino) : destino);
})();
