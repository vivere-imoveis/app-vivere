/* mudou-tela.js — põe no botão a mesma página que a pessoa ia abrir (só endereço do app novo) e o passo de cada celular */
(function () {
  'use strict';
  var NOVO = 'https://app.viverenapraia.com.br/', d = '';
  try { d = decodeURIComponent(location.hash.slice(1)); } catch (e) { }
  if (d.indexOf(NOVO) === 0) document.getElementById('ir').href = d;
  document.getElementById('passo').textContent = /iPhone|iPad|iPod/.test(navigator.userAgent || '')
    ? 'No Safari, toque em Compartilhar e em "Adicionar à Tela de Início".' : 'No menu do navegador (⋮), toque em "Instalar app".';
})();
