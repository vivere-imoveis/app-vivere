/* seguranca.js — "Segurança da conta" (2FA) e a tela do código no login do app da Vivere (23/11/2026, fatia 1 do plano
   claude/seguranca/PLANO_2FA_BLOQUEIO_2026-11-22.md). Autenticador por QR Code (Google Authenticator), pelo
   Supabase Auth (TOTP). Nenhum código, segredo ou QR é guardado: o QR fica só na tela enquanto a pessoa cadastra.
   window.SEGURANCA.precisaCodigo(sb) → true se a conta tem 2FA e a sessão ainda não passou pelo código
   window.SEGURANCA.telaCodigo(raiz, ctx, aoEntrar)  — login: pede os 6 dígitos (ctx = { sb, esc, titulo, sair })
   window.SEGURANCA.tela(raiz, ctx)                 — Minha conta › Segurança da conta (ctx = { sb, esc, toast, titulo }) */
(function () {
  'use strict';
  var escP = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var soDigitos = function (v) { return String(v || '').replace(/\D/g, '').slice(0, 6); };
  var dataBR = function (iso) { if (!iso) return ''; var d = new Date(iso); return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  function campoCodigo(nome) {
    return '<label>Código de 6 dígitos<input name="' + nome + '" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required class="campo-codigo" placeholder="000000"></label>';
  }
  function msgErro(e) {
    var m = String((e && (e.message || e.msg)) || e || '');
    if (/invalid|incorrect|expired|não confere/i.test(m)) return 'Código não confere. Use o código que está na tela agora e confira se a hora do celular está automática.';
    if (/rate|too many|limit/i.test(m)) return 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.';
    if (/aal2|AAL2/.test(m)) return 'Para mexer nisso, entre de novo usando o código do autenticador.';
    if (/fetch|network|Failed/i.test(m)) return 'Sem conexão agora. Tente de novo em instantes.';
    return 'Não deu certo: ' + m;
  }

  /* ---------- Aparelho de confiança (23/11/2026, decisão do Cleiton) ----------
     Caixa "Lembrar este aparelho por 15 dias" no login e na tela do código, para todos (com ou sem 2FA).
     Marcada: o aparelho fica conectado 15 dias (abre app, painel e HUB sem senha e sem código) e o e-mail fica lembrado;
     no 16º dia pede tudo de novo. Desmarcada: a conexão vale só enquanto o navegador estiver aberto (cookie de sessão).
     "Sair" sempre exige senha (e código) de novo. A senha nunca fica com o app: fica com o "Salvar senha" do aparelho.
     localStorage 'vivere-lembrar' = { ate: ms } (ate 0 = escolheu não lembrar ou saiu); 'vivere-email'; cookie vivere_sessao. */
  var DIAS = 15, CHAVE = 'vivere-lembrar', CHAVE_EMAIL = 'vivere-email', ESCOLHA = 'vivere-lembrar-escolha';
  function lerLembrar() { try { return JSON.parse(localStorage.getItem(CHAVE) || 'null'); } catch (e) { return null; } }
  function gravarLembrar(v) { try { localStorage.setItem(CHAVE, JSON.stringify(v)); } catch (e) { } }
  function cookieSessao(ligar) {
    try { document.cookie = 'vivere_sessao=' + (ligar ? '1' : '') + '; path=/; SameSite=Strict; Secure' + (ligar ? '' : '; Max-Age=0'); } catch (e) { }
  }
  var aparelho = {
    /* sessão pode continuar neste aparelho? (quem já estava conectado antes desta mudança ganha os 15 dias uma vez) */
    valido: function () {
      var l = lerLembrar();
      if (l === null) { gravarLembrar({ ate: Date.now() + DIAS * 864e5, migrado: true }); return true; }
      if (l.ate && l.ate > Date.now()) return true;
      return /(?:^|;\s*)vivere_sessao=1(?:;|$)/.test(document.cookie || '');
    },
    expirou: function () { var l = lerLembrar(); return !!(l && l.ate && l.ate <= Date.now()); },
    /* login com senha deu certo (ou chegou pelo link do e-mail): vale enquanto o navegador estiver aberto */
    abrirSessao: function () { cookieSessao(true); },
    /* escolha da caixa, aplicada só depois da entrada completa (com o código, para quem tem 2FA) */
    guardarEscolha: function (marcada, email) { try { sessionStorage.setItem(ESCOLHA, JSON.stringify({ m: !!marcada, e: String(email || '') })); } catch (e) { } },
    escolha: function () { try { return JSON.parse(sessionStorage.getItem(ESCOLHA) || 'null'); } catch (e) { return null; } },
    aplicar: function (marcada, email) {
      var esc = aparelho.escolha() || {};
      if (marcada === undefined) marcada = !!esc.m;
      email = email || esc.e || '';
      try { sessionStorage.removeItem(ESCOLHA); } catch (e) { }
      cookieSessao(true);
      if (marcada) { gravarLembrar({ ate: Date.now() + DIAS * 864e5 }); try { if (email) localStorage.setItem(CHAVE_EMAIL, email); } catch (e) { } }
      else { gravarLembrar({ ate: 0 }); try { localStorage.removeItem(CHAVE_EMAIL); } catch (e) { } }
    },
    pendente: function () { return !!aparelho.escolha(); },
    /* chegou pelo link do e-mail num aparelho sem a chave: não é quem já estava conectado, então não ganha os 15 dias */
    semMigracao: function () { if (lerLembrar() === null) gravarLembrar({ ate: 0 }); },
    esquecer: function () { gravarLembrar({ ate: 0 }); cookieSessao(false); try { sessionStorage.removeItem(ESCOLHA); } catch (e) { } },
    email: function () { try { return localStorage.getItem(CHAVE_EMAIL) || ''; } catch (e) { return ''; } },
    lembrado: function () { var l = lerLembrar(); return !!(l && l.ate && l.ate > Date.now() && !l.migrado); },
    caixa: function (marcada) {
      return '<label class="lembrar"><input type="checkbox" name="lembrar"' + (marcada ? ' checked' : '') + '> Lembrar este aparelho por ' + DIAS + ' dias</label>' +
        '<p class="s lembrar-dica">Só em aparelho seu. Para não digitar a senha, deixe o celular ou o navegador salvá-la.</p>';
    },
    DIAS: DIAS
  };

  async function precisaCodigo(sb) {
    try {
      var r = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      if (!(r && r.data && r.data.nextLevel === 'aal2' && r.data.currentLevel !== 'aal2')) return false;
      /* 02/12/2026 (caso William): a sessão guardada no aparelho lembra o autenticador mesmo depois que o gestor zera o 2FA.
         Confere no servidor; sem autenticador confirmado, renova a sessão e segue para o cadastro do autenticador novo. */
      try {
        var u = await sb.auth.getUser(), us = u && u.data && u.data.user;
        if (us && !(us.factors || []).some(function (f) { return f.status === 'verified'; })) {
          try { await sb.auth.refreshSession(); } catch (x) { }
          return false;
        }
      } catch (x) { }
      return true;
    } catch (e) { return false; }
  }

  /* 30/11/2026 (decisão do Cleiton): 2FA obrigatório para todos. Conta sem autenticador confirmado → precisaCadastro = true,
     e o app (app.js) e o painel (ponte.js, que volta ao início) só abrem depois do cadastro. Desligar: OBRIGATORIO = false. */
  var OBRIGATORIO = true;
  async function precisaCadastro(sb) {
    try {
      var r = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      if (r && r.data && (r.data.nextLevel === 'aal2' || r.data.currentLevel === 'aal2')) return false;
      var L = await fatores(sb);
      return !L.some(function (f) { return f.status === 'verified'; });
    } catch (e) { return false; }   /* sem resposta do servidor: não tranca ninguém fora */
  }

  async function fatores(sb) {
    var r = await sb.auth.mfa.listFactors();
    if (r.error) throw r.error;
    return (r.data && r.data.totp) || [];
  }

  /* ---------- Login: o código depois da senha ---------- */
  var vezCodigo = 0;
  async function telaCodigo(raiz, ctx, aoEntrar) {
    var esc = ctx.esc || escP, minha = ++vezCodigo;   /* o app pode desenhar duas vezes seguidas: só a última chamada desenha */
    if (ctx.titulo) ctx.titulo('Código do autenticador');
    if (raiz.querySelector('form.tela-codigo')) return;   /* já está na tela: não apaga o que a pessoa digitou */
    raiz.innerHTML = '<div class="form cartao"><div class="vazio">Carregando…</div></div>';
    var L = [];
    try { L = await fatores(ctx.sb); } catch (e) { }
    if (minha !== vezCodigo) return;
    var escolha = L.length > 1 ? '<label>Aparelho<select name="fator">' + L.map(function (f) { return '<option value="' + esc(f.id) + '">' + esc(f.friendly_name || 'Autenticador') + '</option>'; }).join('') + '</select></label>' : '';
    raiz.innerHTML = '<form class="form cartao tela-codigo" novalidate><h2>Código do autenticador</h2>' +
      '<p class="s">Esta conta tem a verificação em duas etapas ligada. Abra o aplicativo autenticador no celular e digite o código da Vivere.</p>' +
      escolha + campoCodigo('codigo') + aparelho.caixa(((aparelho.escolha() || {}).m) || aparelho.lembrado()) + '<div class="msg-cod" role="status" aria-live="polite"></div>' +
      '<button class="btn pri" type="submit">Confirmar</button>' +
      '<details class="s" style="margin-top:10px"><summary>Perdi o celular ou troquei de aparelho</summary><p>Se você cadastrou um 2º aparelho, use o código dele. Se não, mande à Vivian "perdi o autenticador" ou fale com o Cleiton: ele zera o seu 2FA e você entra só com a senha para cadastrar de novo. O código aparece só no aplicativo autenticador; não chega por e-mail nem SMS.</p></details>' +
      '<button class="link" type="button" data-sair>Sair</button></form>';
    var f = raiz.querySelector('form'), m = raiz.querySelector('.msg-cod'), cod = f.codigo;
    cod.addEventListener('input', function () { var v = soDigitos(cod.value); if (cod.value !== v) cod.value = v; if (v.length === 6) f.requestSubmit ? f.requestSubmit() : f.onsubmit(new Event('submit')); });
    raiz.querySelector('[data-sair]').onclick = function () { if (ctx.sair) ctx.sair(); };
    setTimeout(function () { try { cod.focus(); } catch (e) { } }, 50);
    var enviando = false;
    f.onsubmit = async function (e) {
      if (e && e.preventDefault) e.preventDefault();
      if (enviando) return;
      var v = soDigitos(cod.value);
      if (v.length !== 6) { m.innerHTML = '<div class="msg erro">Digite os 6 dígitos.</div>'; return; }
      var id = f.fator ? f.fator.value : (L[0] && L[0].id);
      if (!id) { m.innerHTML = '<div class="msg erro">Não achei o autenticador desta conta. Saia e entre de novo.</div>'; return; }
      enviando = true; var b = f.querySelector('button[type=submit]'); b.disabled = true;
      var r;
      try { r = await ctx.sb.auth.mfa.challengeAndVerify({ factorId: id, code: v }); } catch (x) { r = { error: x }; }
      enviando = false; b.disabled = false; cod.value = '';
      if (r.error) { m.innerHTML = '<div class="msg erro">' + esc(msgErro(r.error)) + '</div>'; cod.focus(); return; }
      aparelho.aplicar(!!(f.lembrar && f.lembrar.checked));
      if (aoEntrar) aoEntrar();
    };
  }

  /* ---------- Minha conta › Segurança da conta ---------- */
  var ativo = { raiz: null, ctx: null, cadastro: null };

  async function tela(raiz, ctx) {
    ativo.raiz = raiz; ativo.ctx = ctx; ativo.cadastro = null;
    return desenhar();
  }

  /* 03/12/2026 (Renata): o QR do 2FA é um endereço otpauth://. Lido pela câmera do celular SEM autenticador instalado, o celular
     procura na loja "qualquer app que abra esse endereço" e oferece outros autenticadores. Por isso a tela indica o Google
     Authenticator com o link direto da loja: botão no celular (Android ou iPhone) e QR de download no computador. */
  var LOJA_GA = { android: "https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2", iphone: "https://apps.apple.com/app/google-authenticator/id388497605" };
  var QR_LOJA = { android: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"164\" height=\"164\" class=\"segno\"><path transform=\"scale(4)\" class=\"qrline\" stroke=\"#000\" d=\"M2 2.5h7m2 0h1m2 0h1m1 0h2m3 0h5m1 0h1m2 0h1m1 0h7m-37 1h1m5 0h1m2 0h2m2 0h2m1 0h3m5 0h5m1 0h1m5 0h1m-37 1h1m1 0h3m1 0h1m1 0h2m1 0h1m3 0h1m3 0h4m1 0h1m1 0h2m2 0h1m1 0h3m1 0h1m-37 1h1m1 0h3m1 0h1m1 0h1m2 0h3m1 0h1m1 0h4m1 0h1m2 0h3m2 0h1m1 0h3m1 0h1m-37 1h1m1 0h3m1 0h1m1 0h1m1 0h1m1 0h1m1 0h2m2 0h6m1 0h1m2 0h1m1 0h1m1 0h3m1 0h1m-37 1h1m5 0h1m1 0h2m3 0h1m1 0h2m4 0h1m3 0h4m1 0h1m5 0h1m-37 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-29 1h2m1 0h1m1 0h2m3 0h1m2 0h1m1 0h1m4 0h1m-29 1h1m1 0h5m4 0h3m1 0h1m1 0h1m4 0h2m1 0h2m3 0h5m-35 1h1m2 0h2m2 0h2m1 0h1m1 0h1m2 0h1m1 0h7m4 0h1m2 0h1m3 0h1m-36 1h2m1 0h2m1 0h1m2 0h1m5 0h1m1 0h1m2 0h3m2 0h3m2 0h4m1 0h2m-37 1h2m1 0h1m1 0h1m3 0h1m1 0h1m1 0h2m5 0h2m2 0h1m1 0h1m1 0h1m1 0h2m1 0h1m2 0h1m-33 1h1m1 0h2m7 0h3m2 0h1m1 0h1m1 0h3m2 0h4m1 0h3m-37 1h1m3 0h2m2 0h4m1 0h2m1 0h6m1 0h2m3 0h1m2 0h1m-32 1h4m2 0h1m3 0h4m1 0h1m2 0h1m7 0h4m1 0h3m1 0h2m-37 1h1m2 0h1m3 0h1m1 0h1m1 0h2m1 0h3m4 0h2m5 0h2m1 0h2m2 0h2m-37 1h1m2 0h4m2 0h2m1 0h2m2 0h2m5 0h5m1 0h2m1 0h1m1 0h1m-33 1h3m2 0h1m2 0h1m1 0h1m1 0h1m3 0h3m2 0h1m1 0h2m4 0h1m2 0h2m-36 1h10m3 0h1m1 0h1m6 0h1m1 0h1m1 0h4m2 0h1m2 0h2m-37 1h1m3 0h2m1 0h3m2 0h3m3 0h1m2 0h3m3 0h2m1 0h3m3 0h1m-36 1h1m4 0h4m3 0h3m1 0h1m1 0h2m1 0h6m1 0h2m1 0h3m-32 1h1m1 0h1m3 0h3m2 0h1m1 0h1m1 0h3m1 0h2m4 0h1m4 0h1m-33 1h1m1 0h1m2 0h3m1 0h4m1 0h4m1 0h1m1 0h1m2 0h1m1 0h1m1 0h1m1 0h3m1 0h2m-36 1h5m3 0h2m1 0h2m1 0h1m5 0h1m1 0h1m4 0h2m1 0h2m2 0h1m-35 1h1m2 0h3m3 0h1m1 0h3m1 0h2m4 0h5m2 0h2m1 0h1m1 0h2m-36 1h3m1 0h1m3 0h3m2 0h1m2 0h1m1 0h4m1 0h2m3 0h1m4 0h1m-34 1h1m1 0h2m1 0h5m1 0h1m2 0h3m7 0h1m1 0h2m2 0h2m2 0h3m-37 1h1m2 0h2m2 0h1m2 0h1m1 0h2m2 0h1m3 0h2m4 0h7m3 0h1m-37 1h1m2 0h4m5 0h3m2 0h1m4 0h1m1 0h2m2 0h9m-29 1h1m1 0h2m4 0h1m2 0h3m1 0h1m1 0h1m1 0h2m3 0h2m1 0h1m-36 1h7m3 0h2m1 0h1m1 0h2m1 0h1m1 0h2m3 0h2m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m-37 1h1m5 0h1m1 0h1m1 0h2m2 0h2m3 0h6m1 0h3m3 0h2m1 0h1m-36 1h1m1 0h3m1 0h1m1 0h1m6 0h1m1 0h1m1 0h2m1 0h1m1 0h9m1 0h1m1 0h1m-37 1h1m1 0h3m1 0h1m1 0h4m1 0h2m1 0h1m2 0h5m1 0h1m3 0h2m1 0h1m1 0h3m-37 1h1m1 0h3m1 0h1m1 0h8m4 0h3m2 0h5m4 0h3m-37 1h1m5 0h1m4 0h1m3 0h2m1 0h1m1 0h3m1 0h1m2 0h4m1 0h1m3 0h1m-37 1h7m1 0h1m1 0h3m1 0h2m1 0h1m5 0h4m2 0h1m2 0h5\"/></svg>", iphone: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"148\" height=\"148\" class=\"segno\"><path transform=\"scale(4)\" class=\"qrline\" stroke=\"#000\" d=\"M2 2.5h7m2 0h1m1 0h1m1 0h1m2 0h6m1 0h1m2 0h7m-33 1h1m5 0h1m4 0h1m1 0h4m1 0h1m1 0h3m1 0h1m1 0h1m5 0h1m-33 1h1m1 0h3m1 0h1m1 0h3m2 0h1m2 0h1m1 0h4m1 0h1m2 0h1m1 0h3m1 0h1m-33 1h1m1 0h3m1 0h1m1 0h1m5 0h1m2 0h4m1 0h2m2 0h1m1 0h3m1 0h1m-33 1h1m1 0h3m1 0h1m1 0h4m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m2 0h1m1 0h3m1 0h1m-33 1h1m5 0h1m1 0h3m2 0h3m5 0h1m4 0h1m5 0h1m-33 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-25 1h3m1 0h1m1 0h2m5 0h2m1 0h1m-25 1h1m1 0h5m2 0h7m1 0h3m2 0h1m1 0h1m1 0h5m-30 1h3m3 0h1m2 0h3m3 0h1m1 0h3m1 0h3m1 0h2m1 0h2m1 0h1m-28 1h2m4 0h1m3 0h2m3 0h1m1 0h1m2 0h1m2 0h1m1 0h1m-30 1h1m1 0h1m3 0h4m3 0h1m1 0h1m1 0h2m1 0h5m2 0h4m-32 1h1m1 0h1m1 0h3m1 0h1m2 0h2m2 0h1m1 0h2m1 0h1m1 0h1m1 0h2m1 0h3m1 0h1m-31 1h2m2 0h1m1 0h2m1 0h1m1 0h1m1 0h2m1 0h1m1 0h1m1 0h3m2 0h1m2 0h1m1 0h2m-31 1h1m2 0h2m1 0h2m1 0h1m1 0h1m1 0h3m2 0h2m3 0h3m1 0h3m-32 1h2m1 0h1m3 0h2m2 0h1m1 0h4m2 0h1m1 0h1m1 0h8m-31 1h1m2 0h4m1 0h2m1 0h5m1 0h1m4 0h1m2 0h1m1 0h2m3 0h1m-33 1h1m2 0h1m3 0h3m1 0h1m1 0h1m2 0h8m2 0h2m1 0h2m1 0h1m-32 1h2m2 0h3m2 0h1m2 0h4m1 0h1m5 0h5m1 0h2m-30 1h4m3 0h2m1 0h1m1 0h1m1 0h1m2 0h3m2 0h1m1 0h5m-29 1h1m3 0h3m2 0h4m1 0h5m3 0h2m1 0h3m1 0h2m-33 1h2m1 0h1m3 0h3m1 0h4m4 0h1m1 0h1m1 0h1m1 0h2m3 0h1m1 0h1m-33 1h1m3 0h3m1 0h3m4 0h1m2 0h1m2 0h1m5 0h1m1 0h3m-32 1h1m2 0h3m1 0h2m3 0h1m2 0h1m4 0h2m2 0h2m3 0h4m-33 1h1m1 0h2m2 0h1m1 0h1m1 0h1m1 0h4m1 0h1m4 0h8m2 0h1m-25 1h2m1 0h3m5 0h1m3 0h2m3 0h1m1 0h1m1 0h1m-33 1h7m5 0h1m1 0h2m1 0h1m2 0h1m1 0h3m1 0h1m1 0h1m1 0h2m-32 1h1m5 0h1m1 0h1m1 0h2m1 0h3m4 0h5m3 0h5m-33 1h1m1 0h3m1 0h1m1 0h5m1 0h5m3 0h1m1 0h6m1 0h1m-32 1h1m1 0h3m1 0h1m1 0h2m1 0h3m5 0h2m3 0h2m2 0h5m-33 1h1m1 0h3m1 0h1m1 0h1m1 0h1m1 0h1m1 0h2m2 0h1m1 0h3m1 0h4m1 0h2m-31 1h1m5 0h1m6 0h1m2 0h1m1 0h1m2 0h1m3 0h1m2 0h3m-31 1h7m1 0h1m2 0h1m3 0h3m1 0h1m2 0h3m2 0h1m1 0h1m1 0h1\"/></svg>" };
  function sistemaCelular() {
    var u = (navigator && navigator.userAgent) || '';
    if (/Android/i.test(u)) return 'android';
    if (/iPhone|iPad|iPod/i.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return 'iphone';
    return '';
  }
  function blocoBaixar() {
    var so = sistemaCelular();
    if (so) return '<div class="baixar-ga"><a class="btn pri" href="' + LOJA_GA[so] + '" target="_blank" rel="noopener">Baixar o Google Authenticator ' + (so === 'android' ? '(Play Store)' : '(App Store)') + '</a></div>';
    var fig = function (k, rot) {
      return '<figure><img alt="QR Code para baixar o Google Authenticator: ' + rot + '" width="140" height="140" src="data:image/svg+xml;charset=utf-8,' + encodeURIComponent(QR_LOJA[k]) + '">' +
        '<figcaption>' + rot + '<br><a href="' + LOJA_GA[k] + '" target="_blank" rel="noopener">abrir o link</a></figcaption></figure>';
    };
    return '<p class="s">Para baixar, aponte a câmera do celular para o QR do seu aparelho: abre direto o Google Authenticator na loja.</p>' +
      '<div class="baixar-ga">' + fig('android', 'Android (Play Store)') + fig('iphone', 'iPhone (App Store)') + '</div>';
  }

  var vezTela = 0;
  async function desenhar() {
    var raiz = ativo.raiz, ctx = ativo.ctx, esc = ctx.esc || escP, minha = ++vezTela;
    if (ctx.titulo) ctx.titulo('Segurança da conta');
    if (ativo.cadastro) return desenharCadastro();
    raiz.innerHTML = '<div class="form cartao"><div class="vazio">Carregando…</div></div>';
    var L, nivel = null;
    try { L = await fatores(ctx.sb); } catch (e) { raiz.innerHTML = '<div class="form cartao"><div class="msg erro">' + esc(msgErro(e)) + '</div></div>'; return; }
    try { var a = await ctx.sb.auth.mfa.getAuthenticatorAssuranceLevel(); nivel = a && a.data && a.data.currentLevel; } catch (e) { }
    if (minha !== vezTela || ativo.raiz !== raiz) return;
    var lista = L.map(function (f) {
      return '<li class="fator"><span><b>' + esc(f.friendly_name || 'Autenticador') + '</b><span class="s">cadastrado em ' + esc(dataBR(f.created_at)) + '</span></span>' +
        '<button class="btn perigo" type="button" data-tirar="' + esc(f.id) + '" data-nome="' + esc(f.friendly_name || 'Autenticador') + '">Remover</button></li>';
    }).join('');
    raiz.innerHTML = '<div class="form cartao seg2fa"><h2>Verificação em duas etapas</h2>' +
      (L.length
        ? '<div class="msg ok">Ligada. No login, depois da senha, o app pede o código do autenticador.</div><ul class="fatores">' + lista + '</ul>' +
          '<p class="s">Recomendado: cadastre também um 2º aparelho (outro celular, tablet ou o autenticador de outra pessoa de confiança) para não ficar sem acesso se perder o celular.</p>' +
          '<div class="linha-acoes"><button class="btn pri" type="button" id="seg-trocar">Trocar de celular</button><button class="btn" type="button" id="seg-add">Cadastrar outro aparelho</button></div>' +
          '<p class="s">Trocar de celular: cadastra o autenticador do aparelho novo e, ao confirmar o código, apaga o antigo. Faça com o celular antigo ainda em mãos.</p>'
        : (ctx.obrigatorio ? '<div class="msg aviso">A partir de agora, a verificação em duas etapas é obrigatória para todos na Vivere. Ative abaixo para continuar: leva um minuto.</div>' : '') +
          '<p>Com ela ligada, o app pede, além da senha, o código de 6 dígitos que só o seu celular mostra.</p>' +
          '<ol class="passos s"><li>Instale no celular o <b>Google Authenticator</b> (grátis), pelo link abaixo.</li><li>Toque em Ativar, abra o Google Authenticator, toque em <b>+</b> › <b>Ler código QR</b> e leia o QR Code da Vivere.</li><li>Digite o código de 6 dígitos que aparecer.</li></ol>' +
          blocoBaixar() +
          '<button class="btn pri" type="button" id="seg-add">Ativar</button>' + (ctx.obrigatorio && ctx.sair ? ' <button class="link" type="button" data-sair>Sair</button>' : '')) +
      '<div class="msg-seg" role="status" aria-live="polite"></div></div>';
    var bs = raiz.querySelector('[data-sair]'); if (bs) bs.onclick = function () { ctx.sair(); };
    if (ctx.obrigatorio && L.length && ctx.aoConcluir) { var fim = ctx.aoConcluir; ativo.ctx = null; ativo.raiz = null; return fim(); }
    raiz.querySelector('#seg-add').onclick = function () { iniciarCadastro(false); };
    var btT = raiz.querySelector('#seg-trocar'); if (btT) btT.onclick = function () { iniciarCadastro(true); };
    raiz.querySelectorAll('[data-tirar]').forEach(function (b) {
      b.onclick = function () {
        var box = raiz.querySelector('.msg-seg');
        if (L.length === 1) box.innerHTML = '<div class="confirmar">Remover o único aparelho desliga a verificação em duas etapas desta conta. Confirma?<div class="linha-acoes"><button class="btn perigo" type="button" data-ok>Sim, remover</button><button class="btn" type="button" data-nao>Cancelar</button></div></div>';
        else box.innerHTML = '<div class="confirmar">Remover "' + esc(b.dataset.nome) + '"? Ele deixa de gerar códigos válidos.<div class="linha-acoes"><button class="btn perigo" type="button" data-ok>Sim, remover</button><button class="btn" type="button" data-nao>Cancelar</button></div></div>';
        box.querySelector('[data-nao]').onclick = function () { box.innerHTML = ''; };
        box.querySelector('[data-ok]').onclick = async function () {
          this.disabled = true;
          var r; try { r = await ctx.sb.auth.mfa.unenroll({ factorId: b.dataset.tirar }); } catch (x) { r = { error: x }; }
          if (r.error) { box.innerHTML = '<div class="msg erro">' + esc(msgErro(r.error)) + '</div>'; return; }
          try { await ctx.sb.auth.refreshSession(); } catch (x) { }
          if (ctx.toast) ctx.toast('Aparelho removido.');
          desenhar();
        };
      };
    });
    if (L.length && nivel !== 'aal2') raiz.querySelector('.msg-seg').innerHTML = '<div class="msg aviso">Para cadastrar ou remover aparelhos, saia e entre de novo usando o código.</div>';
  }

  async function iniciarCadastro(troca) {
    var ctx = ativo.ctx, raiz = ativo.raiz, esc = ctx.esc || escP, box = raiz.querySelector('.msg-seg');
    var L = []; try { L = await fatores(ctx.sb); } catch (e) { }
    troca = troca === true && L.length > 0;
    try {   /* cadastro abandonado (sem Cancelar) deixa autenticador não confirmado: some antes de começar outro */
      var t = await ctx.sb.auth.mfa.listFactors(), soltos = ((t && t.data && t.data.all) || []).filter(function (f) { return f.status !== 'verified'; });
      for (var i = 0; i < soltos.length; i++) { try { await ctx.sb.auth.mfa.unenroll({ factorId: soltos[i].id }); } catch (e) { } }
    } catch (e) { }
    var nome = (troca ? 'Celular novo' : L.length ? 'Aparelho ' + (L.length + 1) : 'Celular') + ' · ' + new Date().toLocaleDateString('pt-BR') + ' ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    var r; try { r = await ctx.sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: nome, issuer: 'Vivere' }); } catch (x) { r = { error: x }; }
    if (r.error || !r.data || !r.data.totp) { if (box) box.innerHTML = '<div class="msg erro">' + esc(msgErro(r.error || 'sem QR Code')) + '</div>'; return; }
    ativo.cadastro = { id: r.data.id, qr: r.data.totp.qr_code, segredo: r.data.totp.secret, nome: nome, antigos: troca ? L.map(function (f) { return f.id; }) : [] };
    desenharCadastro();
  }

  function desenharCadastro() {
    var raiz = ativo.raiz, ctx = ativo.ctx, esc = ctx.esc || escP, c = ativo.cadastro;
    /* o Supabase devolve "data:image/svg+xml;utf-8,<svg…>" sem codificar: refaz o endereço codificado para a imagem abrir sempre */
    var svg = String(c.qr || ''), i = svg.indexOf('<svg');
    var qr = i >= 0 ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.slice(i)) : svg;
    var grupos = String(c.segredo || '').replace(/(.{4})/g, '$1 ').trim();
    raiz.innerHTML = '<form class="form cartao seg2fa" novalidate><h2>Ler o QR Code</h2>' +
      '<p class="s">Abra o <b>Google Authenticator</b>, toque em <b>+</b> (Adicionar) › <b>Ler código QR</b> e aponte para a imagem. Leia pelo próprio aplicativo: pela câmera do celular, sem o Google Authenticator instalado, a loja oferece outros autenticadores.</p>' +
      '<details class="s"><summary>Ainda não tenho o Google Authenticator</summary>' + blocoBaixar() + '</details>' +
      '<div class="qr-caixa"><img alt="QR Code para o aplicativo autenticador" width="200" height="200"></div>' +
      '<details class="s"><summary>Não consigo ler o QR (estou no próprio celular)</summary><p>No aplicativo, escolha <b>Inserir chave de configuração</b> e digite esta chave (tipo: baseada em tempo):</p><p class="chave-2fa" data-sens>' + esc(grupos) + '</p></details>' +
      campoCodigo('codigo') + '<div class="msg-cad" role="status" aria-live="polite"></div>' +
      '<div class="linha-acoes"><button class="btn pri" type="submit">Confirmar e ativar</button><button class="btn" type="button" data-cancelar>Cancelar</button></div></form>';
    raiz.querySelector('.qr-caixa img').src = qr;
    var f = raiz.querySelector('form'), m = raiz.querySelector('.msg-cad'), cod = f.codigo;
    cod.addEventListener('input', function () { var v = soDigitos(cod.value); if (cod.value !== v) cod.value = v; });
    raiz.querySelector('[data-cancelar]').onclick = async function () {
      var id = c.id; ativo.cadastro = null;
      try { await ctx.sb.auth.mfa.unenroll({ factorId: id }); } catch (e) { }   /* fator não confirmado: some sem deixar rastro */
      desenhar();
    };
    f.onsubmit = async function (e) {
      e.preventDefault();
      var v = soDigitos(cod.value);
      if (v.length !== 6) { m.innerHTML = '<div class="msg erro">Digite os 6 dígitos que o aplicativo mostra.</div>'; return; }
      var b = f.querySelector('button[type=submit]'); b.disabled = true;
      var r; try { r = await ctx.sb.auth.mfa.challengeAndVerify({ factorId: c.id, code: v }); } catch (x) { r = { error: x }; }
      b.disabled = false; cod.value = '';
      if (r.error) { m.innerHTML = '<div class="msg erro">' + esc(msgErro(r.error)) + '</div>'; return; }
      ativo.cadastro = null;   /* o QR e a chave saem da memória da tela */
      var falhou = 0;   /* troca de celular: com o novo confirmado (sessão aal2), apaga os autenticadores antigos */
      for (var k = 0; k < (c.antigos || []).length; k++) { var u; try { u = await ctx.sb.auth.mfa.unenroll({ factorId: c.antigos[k] }); } catch (x) { u = { error: x }; } if (u && u.error) falhou++; }
      if ((c.antigos || []).length) { try { await ctx.sb.auth.refreshSession(); } catch (x) { } }
      if (ctx.toast) ctx.toast(falhou ? 'Celular novo ativado, mas o antigo não foi apagado: use Remover.' : (c.antigos || []).length ? 'Celular trocado: o autenticador antigo foi apagado.' : 'Verificação em duas etapas ativada.');
      if (ctx.obrigatorio && ctx.aoConcluir) { try { aparelho.aplicar(); } catch (x) { } var fim = ctx.aoConcluir; ativo.ctx = null; ativo.raiz = null; return fim(); }
      desenhar();
    };
  }

  window.SEGURANCA = { OBRIGATORIO: OBRIGATORIO, precisaCadastro: precisaCadastro, aparelho: aparelho, precisaCodigo: precisaCodigo, telaCodigo: telaCodigo, tela: tela, sair: function () { ativo.cadastro = null; ativo.raiz = null; } };
})();
