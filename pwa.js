/* pwa.js — app instalável da Vivere (12/12/2026). Registra o sw.js (sempre a versão mais nova com internet) e, na central
   (script com data-instalar), mostra o botão "📲 Instalar" quando o celular permite: Android instala direto; no iPhone o
   botão explica o caminho pelo Safari. Some quando o app já está instalado. */
(function () {
  'use strict';
  var eu = document.currentScript;
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') reg.update().catch(function () { }); });
      }).catch(function () { });
    });
  }
  if (!eu || !eu.hasAttribute('data-instalar')) return;
  var instalado = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (instalado) return;
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent || '');
  var pedido = null;
  function botao() {
    var tema = document.getElementById('btnTema'); if (!tema || document.getElementById('btnInstalar')) return;
    var b = document.createElement('button'); b.className = 'btn-tema'; b.id = 'btnInstalar'; b.type = 'button'; b.textContent = '📲 Instalar';
    b.setAttribute('aria-label', 'Instalar o app da Vivere no celular');
    b.onclick = function () {
      if (pedido) { pedido.prompt(); pedido.userChoice.then(function (c) { if (c && c.outcome === 'accepted') b.remove(); pedido = null; }); return; }
      var t = document.getElementById('toast');
      var msg = ios ? 'No Safari, toque em Compartilhar (quadrado com seta) e depois em "Adicionar à Tela de Início".' : 'No menu do navegador (⋮), toque em "Instalar app" ou "Adicionar à tela inicial".';
      if (t) { t.textContent = msg; t.hidden = false; clearTimeout(botao.t); botao.t = setTimeout(function () { t.hidden = true; }, 9000); } else alert(msg);
    };
    tema.parentNode.insertBefore(b, tema);
  }
  window.addEventListener('beforeinstallprompt', function (ev) { ev.preventDefault(); pedido = ev; botao(); });
  window.addEventListener('appinstalled', function () { var b = document.getElementById('btnInstalar'); if (b) b.remove(); });
  if (ios) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', botao); else botao(); }
})();
