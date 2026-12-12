/* liberar.js — Confirmação da Vivian no app (12/12/2026, issue #1 do agente-whatsapp; decisão do Cleiton de 11/12, 22h58).
   A Vivian manda um link ?liberar=<código> quando um diretor ou o mestre pede uma ação sensível pelo WhatsApp
   (mandar mensagem a outros, decidir pedido, gravar no HUB, listas completas…). Aqui, já logado com o autenticador,
   um toque em "Sou eu" libera essas ações por um tempo (8 h, no controle). O código vale uma vez e por 15 minutos;
   o banco (public.vivian_liberar) confere o login com o código do autenticador e se o link é da própria pessoa.
   window.LIBERAR.tela(raiz, ctx, codigo)  (ctx = { sb, eu, esc, toast, titulo }) */
(function () {
  'use strict';
  var ERROS = {
    sem_login: 'Entre no app de novo e abra o link outra vez.',
    sem_codigo: 'Esta entrada no app ainda não passou pelo código do autenticador. Saia, entre de novo com o código e abra o link outra vez.',
    sem_acesso: 'Este login não tem acesso ativo ao app da Vivere. Fale com o Cleiton.',
    link_invalido: 'Este link não é válido. Peça de novo à Vivian.',
    outra_pessoa: 'Este link foi gerado para outra pessoa da diretoria. Se não foi você quem pediu, avise o Cleiton.',
    link_usado: 'Este link já foi usado.',
    link_vencido: 'Este link venceu (vale 15 minutos). Peça de novo à Vivian.'
  };
  function hora(iso) { var d = new Date(iso); return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + (d.toDateString() !== new Date().toDateString() ? ' de ' + d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : ''); }
  function aparelho() { var u = navigator.userAgent || ''; return (/iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : 'Outro') + ' · ' + u.slice(0, 150); }

  function liberado(raiz, ctx, ate, nota) {
    raiz.innerHTML = '<div class="form cartao"><h2>🔐 Confirmação da Vivian</h2>' +
      '<div class="msg ok">Liberado até <strong>' + ctx.esc(hora(ate)) + '</strong>.</div>' +
      '<p class="s">' + ctx.esc(nota || 'Volte ao WhatsApp e peça de novo à Vivian.') + '</p></div>';
  }

  async function tela(raiz, ctx, codigo) {
    ctx.titulo('Confirmação da Vivian');
    var esc = ctx.esc;
    if (!codigo) {   /* aberto sem código: só mostra a situação */
      raiz.innerHTML = '<div class="form cartao"><div class="vazio">Carregando…</div></div>';
      var s = await ctx.sb.rpc('vivian_minha_liberacao').then(function (x) { return x; }, function () { return {}; });
      var ate = s && s.data && s.data.liberado_ate;
      if (ate) return liberado(raiz, ctx, ate, 'As ações sensíveis da Vivian estão liberadas para você.');
      raiz.innerHTML = '<div class="form cartao"><h2>🔐 Confirmação da Vivian</h2><p class="s">Nenhuma liberação ativa agora. Quando a Vivian pedir, ela manda o link.</p></div>';
      return;
    }
    raiz.innerHTML = '<div class="form cartao"><h2>🔐 Confirmação da Vivian</h2>' +
      '<p>A Vivian recebeu, pelo seu WhatsApp, um pedido de ação sensível (mandar mensagem a outras pessoas, decidir pedido, gravar no HUB ou ver listas completas).</p>' +
      '<p class="s">Foi você? Ao tocar em <strong>Sou eu</strong>, essas ações ficam liberadas pela Vivian (a tela mostra até quando).</p>' +
      '<div id="libMsg"></div>' +
      '<button class="btn pri" type="button" id="libSim">Sou eu</button>' +
      '<button class="btn perigo" type="button" id="libNao">Não fui eu</button></div>';
    var msg = raiz.querySelector('#libMsg');
    raiz.querySelector('#libNao').onclick = function () {
      raiz.innerHTML = '<div class="form cartao"><h2>🔐 Confirmação da Vivian</h2><div class="msg aviso">Nada foi liberado. Se não foi você quem pediu, avise o Cleiton agora: alguém pode estar usando o seu WhatsApp.</div></div>';
    };
    raiz.querySelector('#libSim').onclick = async function () {
      var b = this; b.disabled = true; msg.innerHTML = '';
      var r = await ctx.sb.rpc('vivian_liberar', { p_token: codigo, p_aparelho: aparelho() }).then(function (x) { return x; }, function (e) { return { error: e }; });
      var d = r && r.data;
      if (d && d.ok) { ctx.toast('Liberado'); return liberado(raiz, ctx, d.liberado_ate); }
      if (d && d.erro === 'link_usado' && d.liberado_ate && Date.parse(d.liberado_ate) > Date.now()) return liberado(raiz, ctx, d.liberado_ate, 'Este link já tinha sido usado. Volte ao WhatsApp e peça de novo à Vivian.');
      b.disabled = false;
      msg.innerHTML = '<div class="msg erro">' + esc((d && ERROS[d.erro]) || 'Não consegui confirmar agora. Tente de novo em instantes.') + '</div>';
    };
  }

  window.LIBERAR = { tela: tela };
})();
