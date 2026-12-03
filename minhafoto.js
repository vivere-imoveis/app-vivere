/* minhafoto.js — "Minha foto" no app e no painel da Vivere (30/11/2026, pedido do Cleiton).
   Cada corretor e diretor põe a própria foto; ela aparece nos anúncios dele no site (nome e foto do corretor) e na página
   Sobre. A foto é cortada em quadrado e reduzida no próprio aparelho (600 × 600, JPEG), vai ao bucket público
   equipe-fotos/<corretor_id>/<data>.jpg e é ligada ao cadastro pela função minha_foto_gravar, que confere no banco se a pasta
   é da própria pessoa. A anterior é apagada depois que a nova vale. O site se atualiza sozinho (aviso de montagem).
   window.MINHAFOTO.tela(raiz, ctx) — ctx = { sb, esc, toast, titulo } */
(function () {
  'use strict';
  var VERSAO = 'minhafoto 2026-12-03.2'; // .2: vale também dentro do painel (#app-nativo .form ganhava pela especificidade) · .1: .3: o cartão sai da grade genérica do .form (repeat auto-fit 150px), que espalhava título, seletor, texto e foto em colunas e jogava as dicas para fora no notebook · // .2: cartão mais largo e dicas sem espremer (bug visual no painel do gestor) · // .12-02.1: ajustar o enquadramento da foto atual (sem nova foto) e o gestor escolhe de quem é a foto (equipe_foto_ler/gravar)
  var LADO = 600, BALDE = 'equipe-fotos';
  var escP = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var S = { alvo: '', lista: null, raiz: null, ctx: null, eu: null, previa: null, blob: null, ocupado: '', msg: '', erro: '', zoom: 1, dx: 0, dy: 0, img: null };
  var MOTIVO = { sem_cadastro: 'O seu login não está ligado a um cadastro de corretor. Fale com a diretoria.', caminho_invalido: 'O arquivo foi para uma pasta errada. Tente de novo.', arquivo_nao_encontrado: 'O envio da foto não terminou. Tente de novo.' };

  function estilo() {
    if (document.getElementById('css-minhafoto')) return;
    var st = document.createElement('style'); st.id = 'css-minhafoto';
    st.textContent = '.form.minhafoto,#app-nativo .form.minhafoto{display:block;max-width:760px;width:100%}.form.minhafoto>h2{margin-bottom:12px}' /* 02/12/2026: cartão mais largo, as dicas não espremem */
      + '.mf-grade{display:grid;grid-template-columns:200px minmax(0,1fr);gap:24px;align-items:start}.mf-grade>div{min-width:0}.mf-dicas,.minhafoto p{text-align:left;hyphens:none;overflow-wrap:normal}'
      + '.mf-foto{width:200px;height:200px;border-radius:50%;object-fit:cover;display:block;border:1px solid var(--line);background:var(--panel)}'
      + '.mf-sem{width:200px;height:200px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:600 64px/1 var(--body,inherit);color:var(--muted);border:1px dashed var(--line)}'
      + '.mf-dicas{margin:6px 0 0;padding-left:20px}.mf-dicas li{margin:3px 0}'
      + '.mf-ajuste{display:grid;gap:8px;margin-top:10px;max-width:320px}.mf-ajuste label{display:grid;gap:2px;font-size:13px}'
      + '.mf-arquivo{margin-top:12px}'
      + '@media (max-width:599px){.mf-grade{grid-template-columns:1fr;justify-items:center}.mf-grade>div{width:100%}.mf-foto,.mf-sem{width:160px;height:160px;margin:0 auto}.mf-sem{font-size:52px}}';
    document.head.appendChild(st);
  }

  async function carregar() {
    var r = S.alvo ? await S.ctx.sb.rpc('equipe_foto_ler', { p_alvo: S.alvo }) : await S.ctx.sb.rpc('minha_foto');
    if (r.error) throw new Error(r.error.message || 'o banco recusou');
    S.eu = r.data || {};
    if (S.lista === null) {  // gestor: lista da equipe para escolher de quem é a foto (outros recebem null)
      try { var g = await S.ctx.sb.rpc('equipe_fotos_gestor'); S.lista = (!g.error && Array.isArray(g.data)) ? g.data : false; } catch (e) { S.lista = false; }
    }
  }
  // ajustar o enquadramento da foto que já está no site, sem escolher outra (02/12/2026)
  function ajustarAtual() {
    var u = S.eu && S.eu.url; if (!u) return;
    S.erro = ''; S.msg = '';
    var img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = function () { S.img = img; S.zoom = 1; S.dx = 0; S.dy = 0; desenhar(); atualizarPrevia(); };
    img.onerror = function () { S.erro = 'Não deu para abrir a foto atual. Escolha o arquivo de novo.'; desenhar(); };
    img.src = u + (u.indexOf('?') < 0 ? '?' : '&') + 'ajuste=' + Date.now();
  }

  // corta em quadrado (centro + zoom + deslocamento) e reduz para LADO × LADO
  function recortar() {
    var img = S.img; if (!img) return null;
    var lado = Math.min(img.naturalWidth, img.naturalHeight) / S.zoom;
    var cx = img.naturalWidth / 2 + S.dx * (img.naturalWidth - lado) / 2, cy = img.naturalHeight / 2 + S.dy * (img.naturalHeight - lado) / 2;
    var x = Math.max(0, Math.min(img.naturalWidth - lado, cx - lado / 2)), y = Math.max(0, Math.min(img.naturalHeight - lado, cy - lado / 2));
    var c = document.createElement('canvas'); c.width = LADO; c.height = LADO;
    var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, x, y, lado, lado, 0, 0, LADO, LADO);
    return c;
  }
  function atualizarPrevia() {
    var c = recortar(); if (!c) return;
    S.previa = c.toDataURL('image/jpeg', 0.86);
    var el = S.raiz.querySelector('[data-mf-previa]'); if (el) el.src = S.previa;
  }
  function lerArquivo(arq) {
    S.erro = ''; S.msg = '';
    if (!arq) return;
    if (!/^image\//.test(arq.type || '') && !/\.(jpe?g|png|webp|heic|heif)$/i.test(arq.name || '')) { S.erro = 'Escolha uma foto (JPG, PNG ou do celular).'; return desenhar(); }
    if (arq.size > 25 * 1024 * 1024) { S.erro = 'Foto grande demais (mais de 25 MB). Escolha outra.'; return desenhar(); }
    var url = URL.createObjectURL(arq), img = new Image();
    img.onload = function () {
      if (img.naturalWidth < 200 || img.naturalHeight < 200) { URL.revokeObjectURL(url); S.erro = 'Foto pequena demais. Use uma com pelo menos 400 × 400 pixels.'; return desenhar(); }
      URL.revokeObjectURL(url); S.img = img; S.zoom = 1; S.dx = 0; S.dy = 0; desenhar(); atualizarPrevia();
    };
    img.onerror = function () { URL.revokeObjectURL(url); S.erro = 'Este aparelho não abriu a foto. Tente tirar um print dela ou escolher outra.'; desenhar(); };
    img.src = url;
  }

  async function salvar() {
    var c = recortar(); if (!c || S.ocupado) return;
    S.ocupado = 'salvar'; S.erro = ''; desenhar();
    try {
      var blob = await new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', 0.86); });
      if (!blob) throw new Error('não deu para preparar a foto');
      var id = S.eu && S.eu.corretor_id; if (!id) throw new Error(MOTIVO.sem_cadastro);
      var caminho = id + '/' + Date.now() + '.jpg';
      var up = await S.ctx.sb.storage.from(BALDE).upload(caminho, blob, { contentType: 'image/jpeg', upsert: false, cacheControl: '31536000' });
      if (up.error) throw new Error(up.error.message || 'o envio falhou');
      var r = S.alvo ? await S.ctx.sb.rpc('equipe_foto_gravar', { p_caminho: caminho, p_alvo: S.alvo }) : await S.ctx.sb.rpc('minha_foto_gravar', { p_caminho: caminho });
      if (r.error) throw new Error(r.error.message || 'o banco recusou');
      if (!r.data || !r.data.ok) { try { await S.ctx.sb.storage.from(BALDE).remove([caminho]); } catch (e) { } throw new Error(MOTIVO[r.data && r.data.motivo] || 'não gravou'); }
      if (r.data.antigo) { try { await S.ctx.sb.storage.from(BALDE).remove([r.data.antigo]); } catch (e) { } }
      S.img = null; S.previa = null; S.msg = 'Foto salva. Ela aparece nos anúncios e na página Sobre do site em até 10 minutos.';
      if (S.ctx.toast) S.ctx.toast('Foto salva.');
      await carregar();
    } catch (e) { S.erro = 'Não deu certo: ' + (e && e.message || e); }
    S.ocupado = ''; desenhar();
  }
  async function remover() {
    if (S.ocupado) return;
    S.ocupado = 'remover'; S.erro = ''; desenhar();
    try {
      var r = await S.ctx.sb.rpc('minha_foto_remover');
      if (r.error) throw new Error(r.error.message || 'o banco recusou');
      if (r.data && r.data.antigo) { try { await S.ctx.sb.storage.from(BALDE).remove([r.data.antigo]); } catch (e) { } }
      S.msg = 'Foto removida. No site, volta a aparecer a inicial do seu nome.';
      await carregar();
    } catch (e) { S.erro = 'Não deu certo: ' + (e && e.message || e); }
    S.ocupado = ''; desenhar();
  }

  function desenhar() {
    var raiz = S.raiz, esc = S.ctx.esc || escP, eu = S.eu || {};
    if (S.ctx.titulo) S.ctx.titulo('Minha foto');
    var nome = eu.nome || '', dis = S.ocupado ? ' disabled' : '';
    var atual = eu.url ? '<img class="mf-foto" src="' + esc(eu.url) + '" alt="Sua foto atual">' : '<span class="mf-sem" aria-hidden="true">' + esc(nome.charAt(0) || '?') + '</span>';
    var editor = S.img
      ? '<div class="mf-grade" style="margin-top:14px"><img class="mf-foto" data-mf-previa alt="Prévia da foto nova" src="' + esc(S.previa || '') + '">' +
        '<div><p class="s" style="margin:0">Assim ela vai aparecer. Ajuste o enquadramento se precisar:</p><div class="mf-ajuste">' +
        '<label>Aproximar<input type="range" min="1" max="3" step="0.05" value="' + S.zoom + '" data-mf-zoom' + dis + '></label>' +
        '<label>Para os lados<input type="range" min="-1" max="1" step="0.02" value="' + S.dx + '" data-mf-dx' + dis + '></label>' +
        '<label>Para cima e para baixo<input type="range" min="-1" max="1" step="0.02" value="' + S.dy + '" data-mf-dy' + dis + '></label></div>' +
        '<div class="linha-acoes" style="margin-top:12px"><button class="btn pri" type="button" data-mf-salvar' + dis + '>' + (S.ocupado === 'salvar' ? 'Salvando…' : 'Salvar no site') + '</button>' +
        '<button class="btn" type="button" data-mf-cancelar' + dis + '>Cancelar</button></div></div></div>'
      : '';
    var escolha = S.lista ? '<label class="s" style="display:grid;gap:4px;max-width:340px;margin:0 0 12px">De quem é a foto (gestor)<select data-mf-alvo' + dis + '><option value="">A minha</option>' +
      S.lista.map(function (c) { return '<option value="' + esc(c.id) + '"' + (S.alvo === c.id ? ' selected' : '') + '>' + esc(c.nome) + (c.url ? '' : ' · sem foto') + '</option>'; }).join('') + '</select></label>' : '';
    raiz.innerHTML = '<div class="form cartao minhafoto"><h2>' + (S.alvo ? 'Foto de ' + esc(nome) : 'Minha foto') + '</h2>' + escolha +
      '<p class="s" style="margin:0 0 12px">Esta foto aparece nos seus anúncios no site da Vivere, junto do seu nome, e na página Sobre.</p>' +
      '<div class="mf-grade"><div>' + atual + '</div><div><b>Dicas para uma boa foto</b><ul class="mf-dicas s">' +
      '<li>Rosto e ombros, de frente, sorrindo.</li><li>Luz natural, de dia, sem sombra no rosto.</li>' +
      '<li>Fundo liso e claro, sem outras pessoas.</li><li>Roupa social ou esporte fino. Nada de óculos escuros.</li>' +
      '<li>Sem filtro, sem logotipo e sem texto na foto.</li></ul>' +
      (eu.atualizado_em ? '<p class="s">Foto atual enviada em ' + esc(eu.atualizado_em) + '.</p>' : '') + '</div></div>' +
      (S.erro ? '<div class="msg erro" style="margin-top:12px">' + esc(S.erro) + '</div>' : '') +
      (S.msg ? '<div class="msg ok" style="margin-top:12px">' + esc(S.msg) + '</div>' : '') +
      editor +
      (S.img ? '' : '<div class="linha-acoes mf-arquivo"><label class="btn pri" style="cursor:pointer">' + (eu.url ? 'Trocar a foto' : 'Escolher a foto') +
        '<input type="file" accept="image/*" data-mf-arquivo hidden' + dis + '></label>' +
        (eu.url ? '<button class="btn" type="button" data-mf-ajustar' + dis + '>Ajustar o enquadramento</button>' : '') +
        (eu.url && !S.alvo ? '<button class="btn" type="button" data-mf-remover' + dis + '>' + (S.ocupado === 'remover' ? 'Removendo…' : 'Remover a foto') + '</button>' : '') + '</div>') +
      '<p class="s" style="margin-top:16px">' + VERSAO + '</p></div>';
    var arq = raiz.querySelector('[data-mf-arquivo]'); if (arq) arq.onchange = function () { lerArquivo(arq.files && arq.files[0]); };
    var rm = raiz.querySelector('[data-mf-remover]'); if (rm) rm.onclick = remover;
    var aj = raiz.querySelector('[data-mf-ajustar]'); if (aj) aj.onclick = ajustarAtual;
    var al = raiz.querySelector('[data-mf-alvo]'); if (al) al.onchange = async function () {
      S.alvo = al.value; S.img = null; S.previa = null; S.msg = ''; S.erro = '';
      try { await carregar(); } catch (e) { S.erro = 'Não deu para abrir: ' + (e && e.message || e); }
      desenhar();
    };
    var sv = raiz.querySelector('[data-mf-salvar]'); if (sv) sv.onclick = salvar;
    var ca = raiz.querySelector('[data-mf-cancelar]'); if (ca) ca.onclick = function () { S.img = null; S.previa = null; desenhar(); };
    [['data-mf-zoom', 'zoom'], ['data-mf-dx', 'dx'], ['data-mf-dy', 'dy']].forEach(function (p) {
      var el = raiz.querySelector('[' + p[0] + ']'); if (el) el.oninput = function () { S[p[1]] = Number(el.value); atualizarPrevia(); };
    });
  }

  async function tela(raiz, ctx) {
    S.raiz = raiz; S.ctx = ctx; S.msg = ''; S.erro = ''; S.img = null; S.previa = null; S.ocupado = '';
    estilo();
    raiz.innerHTML = '<div class="form cartao"><div class="vazio">Carregando…</div></div>';
    try { await carregar(); } catch (e) { raiz.innerHTML = '<div class="form cartao"><div class="msg erro">Não deu para abrir a sua foto agora: ' + escP(e && e.message || e) + '</div></div>'; return; }
    desenhar();
  }

  window.MINHAFOTO = { versao: VERSAO, tela: tela, sair: function () { S.img = null; S.previa = null; S.raiz = null; } };
})();
