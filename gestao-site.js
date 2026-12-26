/* Gestão do site no app da Vivere (fatia 1, 28/11/2026).
   Pedido do Cleiton: uma aba/módulo do app onde toda a diretoria (o William, que não tem Claude, inclusive) faz à mão as
   alterações dos anúncios do site, ligadas à base do HUB: dados da ficha, valor (com o valor do m² recalculado), tirar do site
   ou voltar com o motivo e trocar o agenciador. Decisões (cartões de 28/11/2026): aba Site no app; o diretor publica sozinho,
   com registro de quem fez; 1ª versão = imóveis completos (fotos e imóvel novo vêm nas fatias 2 e 3).
   Lê e grava só pelas funções site_gestao_listar, site_gestao_ler e site_gestao_aplicar, que conferem no banco se quem pede é
   da diretoria e usam as mesmas regras do Claude e da Vivian (privado.imovel_aplicar e privado.agc_definir). Nenhum dado de
   proprietário passa por aqui. O site, a Vivian, os painéis e o HUB se atualizam sozinhos pela base (5 a 10 minutos no site). */
(function () {
  'use strict';
  var VERSAO = 'gestao-site 2026-12-26.2'; // ajuda: alterar ou tirar do site com um OK só // .1: valor e proprietário também se completam em Aprovar e publicar // 23.2 .2: as fotos da pasta do Drive do cadastro entram sozinhas em Aprovar e publicar // // .12-21.2: Bairro no site (ocultar o bairro a pedido do agenciador; o site mostra só a região) // .12-21.1: Aprovar e publicar cadastro de imóvel novo sem a Vivian (completar bairro/condomínio/unidade, aprovar, fotos com capa e marca, publicar; função site_gestao_publicar) // .12-08.1: Portais · Canal Pro (lista com nota, situação, no ar desde, visitas por dia e contatos; tirar, trocar e pôr com motivo; destaque com trava de 15/2; CEP obrigatório e só a rua; candidatos do site; tudo pela diretoria, sem o OK do Cleiton) // .12-02.1: Renomear código (só o gestor; função imovel-renomear: confere, move as fotos, troca em tudo e o código antigo continua abrindo no site) // .30.2: resumo dos cadastros dos corretores na tela principal (abrir cadastros e pedidos em destaque) e guia Como fazer com o passo a passo manual de tudo o que o Claude e a Vivian fazem no site (pedido do Cleiton: o William não tem Claude) // .30.1: aba Cadastros e pedidos dos corretores (ficha, fotos, Drive, estúdio, pedidos do site; cobrar o corretor e pedir ao Claude) // .9: miniatura do tamanho pronto (_tam 480), sem a cota de transformação // .8: coluna Cadastro (data original do Imobibrasil) // .7: miniaturas leves da lista vindas do Storage (também fora do site) // .5: estúdio pelo app (pranchas, aprovar, ajuste; fotos pelo estúdio) e cadastro de imóvel novo // .3: fotos do anúncio (enviar, ordenar, capa, tirar) · .2: aviso de mudança de valor acima de 30%
  var G = { itens: [], corretores: [], carregado: false, erro: '', q: '', sit: '', fin: '', pg: 0, por: 50,
    ordem: { k: '', d: 1 }, aberto: '', det: null, detErro: '', ocupado: '', conf: null };
  var C = null; // { sb, eu, esc, toast, titulo }
  try { var p0 = Number(localStorage.getItem('gestaoSite.por')); if (p0 === 50 || p0 === 100) G.por = p0; } catch (e) { }

  var CAMPOS = [ // [chave da ficha, rótulo, tipo]
    ['bairro_oculto', 'Bairro no site', 'oculto'], // 2026-12-21: ocultar o bairro a pedido do agenciador (no site vai só a região)
    ['dormitorios', 'Dormitórios', 'int'], ['suites', 'Suítes', 'int'], ['banheiros', 'Banheiros', 'int'], ['garagem', 'Vagas', 'int'],
    ['privativa', 'Área privativa (m²)', 'area'], ['total', 'Área total (m²)', 'area'], ['terreno', 'Terreno (m²)', 'area'],
    ['condominio', 'Condomínio (R$/mês)', 'money'], ['iptu', 'IPTU (R$/ano)', 'money'],
    ['edificio', 'Edifício / condomínio', 'text'], ['anoconstrucao', 'Ano de construção', 'int'], ['numeroandar', 'Andar', 'text'],
    ['mobiliado', 'Mobília (Sim, Semimobiliado ou Não; vazio = não sabemos)', 'mobilia'], ['emcondominio', 'Em condomínio', 'simnao'],
    ['cep', 'CEP', 'text'], ['logradouro', 'Rua', 'text'], ['numero', 'Número', 'text'], ['complemento', 'Complemento', 'text']];
  var SEO = [['seo_title', 'Título para o Google'], ['seo_description', 'Descrição para o Google']];
  var MOTIVO_AG = [['correcao', 'Correção do cadastro'], ['redistribuicao', 'Redistribuição'], ['heranca', 'Herança (corretor saiu)']];

  function esc(v) { return C.esc(v); }
  var brl = function (v) { return v == null || v === '' || isNaN(Number(v)) ? '—' : 'R$ ' + Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 0 }); };
  var dataBR = function (s) { if (!s) return ''; var t = String(s); if (/^\d{4}-\d{2}-\d{2}$/.test(t)) t += 'T12:00:00'; var d = new Date(t); return isNaN(d) ? '' : d.toLocaleDateString('pt-BR'); };
  var norm = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); };
  var finDe = function (x) { return /tempor/i.test(x.finalidade || '') ? 'Temporada' : /loca|alug/i.test(x.finalidade || '') ? 'Locação' : 'Venda'; };
  var link = function (u) { return /^https?:\/\//i.test(String(u || '')) ? u : ''; };
  // número no padrão brasileiro: "1.600,00", "68", "R$ 1.980.000" → 1600, 68, 1980000
  function numBR(s) {
    var t = String(s == null ? '' : s).replace(/[R$\s]/g, '');
    if (!t) return NaN;
    if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
    else if ((t.match(/\./g) || []).length > 1 || /^\d{1,3}\.\d{3}$/.test(t)) t = t.replace(/\./g, '');
    return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
  }
  var fmt2 = function (n) { return Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

  // descrição: só parágrafo, quebra, negrito, itálico e lista (o resto vira texto)
  var TAGS_OK = { P: 'p', BR: 'br', STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', UL: 'ul', OL: 'ol', LI: 'li', DIV: 'p' };
  function limparHtml(html) {
    var tpl = document.createElement('template'); tpl.innerHTML = String(html || '');
    function percorre(no) {
      var out = '';
      no.childNodes.forEach(function (n) {
        if (n.nodeType === 3) { out += esc(n.nodeValue); return; }
        if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEMPLATE|IFRAME|OBJECT|NOSCRIPT)$/.test(n.tagName)) return;
        var t = TAGS_OK[n.tagName], dentro = percorre(n);
        if (!t) { out += dentro; return; }
        if (t === 'br') { out += '<br>'; return; }
        if (t === 'p' && !dentro.replace(/<br>|&nbsp;|\s/g, '')) { out += '<p><br></p>'; return; }
        out += '<' + t + '>' + dentro + '</' + t + '>';
      });
      return out;
    }
    return percorre(tpl.content).replace(/(<p><br><\/p>)+$/, '').replace(/&amp;nbsp;/g, ' ').trim();
  }
  var mesmoTexto = function (a, b) { return limparHtml(a).replace(/\s+/g, ' ') === limparHtml(b).replace(/\s+/g, ' '); };

  function estilo() {
    if (document.getElementById('css-gestao-site')) return;
    var st = document.createElement('style'); st.id = 'css-gestao-site';
    st.textContent =
      '.gs-topo{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;margin-bottom:14px}.gs-topo h3{margin:0}.gs-topo p{margin:2px 0 0}'
      + '.gs-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}'
      + '.gs-pt{display:inline-block;border-radius:999px;padding:2px 10px;font-size:12px;white-space:nowrap;border:1px solid var(--line);color:var(--muted)}'
      + '.gs-pt.ok{border-color:var(--ok,#2e7d4f);color:var(--ok,#2e7d4f)}.gs-pt.warn{border-color:var(--warn,#b26a00);color:var(--warn,#b26a00)}'
      + '.gs-pt.bad{border-color:var(--erro,#b3261e);color:var(--erro,#b3261e)}.gs-pt.dest{border-color:var(--brass,#765f3c);color:var(--brass,#765f3c);font-weight:600}'
      + '.lista-acessos table.ac td a:not(.btn){color:var(--ink);text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:3px}'
      + '.gs-pt-cota{display:flex;flex-wrap:wrap;gap:8px}.gs-pt-cota span{border:1px solid var(--line);border-radius:10px;padding:6px 12px;font-size:14px;white-space:nowrap}'
      + '.gs-pt-campos{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:8px;margin:8px 0}.gs-pt-filtro{grid-template-columns:minmax(0,1fr)}'
      + '#gsPtForm .gs-lin{display:flex;flex-direction:column;gap:6px;margin:8px 0}#gsPtForm .gs-chips{margin:4px 0 0}'
      + '.gs-pt-hist{margin-top:4px;font-size:12px}.gs-pt-hist summary{cursor:pointer;color:var(--muted)}.gs-pt-hist .s{display:block;max-width:46ch;white-space:normal}.gs-pt-aviso{color:var(--warn,#b26a00)}'
      + '@media (max-width:600px){.gs-pt-campos{grid-template-columns:minmax(0,1fr)}}'
      + '.gs-chip{border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:999px;padding:5px 12px;font:13px var(--body);cursor:pointer}'
      + '.gs-chip[aria-pressed="true"]{background:var(--ink);color:var(--panel);border-color:var(--ink)}'
      + '.gs-filtros{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) auto;gap:8px;margin-bottom:10px}'
      + '.gs-filtros input,.gs-filtros select{font:14px var(--body);color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:9px 12px;min-width:0}'
      + '.gs-por{display:inline-flex;gap:6px;align-items:center;margin-left:auto;white-space:nowrap}'
      + 'table.ac td.c-acoes .linha-acoes{flex-wrap:nowrap}'
      + '@media (max-width:559px){.gs-filtros{grid-template-columns:minmax(0,1fr) auto}.gs-filtros #gsBusca{grid-column:1/-1}}'
      + '.gs-nome{display:flex;gap:12px;align-items:center}.gs-nome>div{min-width:0}.gs-nome .s{display:block}'
      + '.gs-th{width:72px;height:54px;flex:none;object-fit:cover;border-radius:8px;background:var(--line);display:grid;place-items:center;color:var(--muted);font-size:20px}'
      + '.gs-sit{display:inline-block;border-radius:999px;padding:2px 10px;font-size:12px;white-space:nowrap;border:1px solid var(--line)}'
      + '.gs-sit.no{border-color:var(--ok,#2e7d4f);color:var(--ok,#2e7d4f)}.gs-sit.fora{border-color:var(--warn,#b26a00);color:var(--warn,#b26a00)}'
      + '.gs-ed{display:grid;gap:14px}.gs-ed .cartao h3{margin:0 0 10px}'
      + '.gs-cab{display:grid;grid-template-columns:160px minmax(0,1fr);gap:16px;align-items:center}'
      + '.gs-cab img,.gs-cab .gs-sem{width:160px;height:110px;object-fit:cover;border-radius:10px;background:var(--line);display:grid;place-items:center;color:var(--muted)}'
      + '.gs-cab h2{margin:0 0 4px}.gs-cab .linha-acoes{margin-top:10px}'
      + '.gs-campos{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px 12px}'
      + '.gs-campos label,.gs-lin label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--muted);min-width:0}'
      + '.gs-campos input,.gs-lin input,.gs-lin select,.gs-lin textarea{font:14px var(--body);color:var(--ink);background:var(--bg,var(--panel));border:1px solid var(--line);border-radius:8px;padding:8px 10px;min-width:0;width:100%;box-sizing:border-box}'
      + '.gs-campos input.mudou,.gs-lin input.mudou,.gs-lin textarea.mudou,.gs-desc.mudou{border-color:var(--accent,#b08d57);box-shadow:0 0 0 1px var(--accent,#b08d57)}'
      + '.gs-lin{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px;margin-top:10px}.gs-lin .inteira{grid-column:1/-1}'
      + '.gs-barra{display:flex;gap:6px;margin:12px 0 6px;align-items:center;flex-wrap:wrap}.gs-barra .s{margin-left:auto}'
      + '.gs-desc{min-height:180px;max-height:480px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:10px 14px;background:var(--bg,var(--panel));text-align:justify;line-height:1.5}'
      + '.gs-desc p{margin:0 0 10px}.gs-desc:focus{outline:2px solid var(--accent,#b08d57);outline-offset:1px}'
      + '.gs-conf{border:1px solid var(--accent,#b08d57);border-radius:10px;padding:12px 14px;margin-top:12px}'
      + '.gs-conf ul{margin:6px 0 10px;padding-left:18px}.gs-conf li{margin:2px 0;overflow-wrap:anywhere}'
      + '.gs-valor{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px 16px;align-items:end}'
      + '.gs-valor .s{font-size:13px}'
      + '.gs-fotos{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}'
      + '.gs-ft{position:relative;margin:0;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--line)}'
      + '.gs-ft img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}.gs-ft.sai img{opacity:.35;filter:grayscale(1)}'
      + '.gs-n{position:absolute;top:6px;left:6px;padding:1px 8px;border-radius:999px;font-size:12px;font-weight:700;background:var(--panel);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.25)}'
      + '.gs-ft.sai .gs-n{background:var(--warn,#b26a00);color:#fff}'
      + '.gs-fa{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:6px;background:var(--panel)}.gs-fa .btn{padding:4px 0;justify-content:center;text-align:center;min-width:0}'
      + '.gs-envio{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin-top:14px;padding-top:12px;border-top:1px solid var(--line)}'
      + '.gs-arq{position:relative;overflow:hidden;display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:8px;padding:7px 14px;cursor:pointer;font-size:14px;background:var(--panel)}'
      + '.gs-arq input{position:absolute;inset:0;opacity:0;cursor:pointer}.gs-envio .gs-chk{display:inline-flex;flex-direction:row;gap:8px;align-items:center;font-size:13px;color:var(--ink);margin:0;flex:1 1 260px}.gs-envio .gs-chk input{width:auto;height:auto;flex:none;margin:0}'
      + '.msg.ok{border:1px solid var(--ok,#2e7d4f);color:var(--ok,#2e7d4f);border-radius:8px;padding:8px 12px}'
      + '@media (max-width:559px){.gs-fotos{grid-template-columns:repeat(2,minmax(0,1fr))}}'
      + '.gs-prancha{display:block;width:100%;max-width:1100px;border-radius:10px;border:1px solid var(--line);margin:6px 0}'
      + '.gs-leg{white-space:pre-wrap;font:13px/1.5 var(--body);background:var(--bg,var(--panel));border:1px solid var(--line);border-radius:8px;padding:10px 12px;margin:8px 0 0;max-height:260px;overflow:auto}'
      + '.gs-envio .gs-chk b{font-weight:700}'
      + '.gs-pb-passo h3{display:flex;gap:10px;align-items:center;margin:0 0 6px}.gs-pb-n{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;border:1px solid var(--line);font-size:13px;font-weight:700;flex:none}'
      + '.gs-pb-passo.ok .gs-pb-n{background:var(--ok,#2e7d4f);border-color:var(--ok,#2e7d4f);color:#fff}.gs-pb-passo{margin-bottom:12px}.gs-falta{color:var(--warn,#8a6100);font-weight:500}'
      + '.gs-pb-sem{display:grid;place-items:center;aspect-ratio:4/3;font-size:13px;color:var(--muted);text-align:center}'
      + '.gs-pb-esc{display:flex;justify-content:space-between;gap:6px;padding:6px 8px;background:var(--panel)}.gs-pb-esc .gs-chk{display:inline-flex;gap:6px;align-items:center;font-size:13px;margin:0}.gs-pb-esc input{width:auto;height:auto;margin:0}'
      + '.gs-hist{font-size:13px;color:var(--muted);margin:6px 0 0;overflow-wrap:anywhere}'
      + '.gs-pc{margin-bottom:12px}.gs-pc h3{margin:0;display:flex;flex-wrap:wrap;gap:8px;align-items:center}'
      + '.gs-pc-cab{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 16px}.gs-pc-cab p{margin:2px 0 0}.gs-pc-quem{text-align:right}.gs-pc-quem .s{display:block}'
      + '.gs-pc-grade{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px 16px;margin-top:12px}.gs-pc-grade>div{min-width:0}.gs-pc-grade .s{display:block}.gs-pc-grade b{font-weight:600;overflow-wrap:anywhere}'
      + '.gs-pc-falt{margin-top:10px}.gs-pc-falt ul{margin:6px 0 0;padding-left:18px;columns:2;column-gap:24px}.gs-pc-falt li{font-size:13px}.gs-pd-res{overflow-wrap:anywhere}.gs-pd-res details{margin-top:4px}'
      + '.gs-resumo{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;margin-bottom:14px;border-left:4px solid var(--brass,#765f3c)}.gs-resumo b{display:block}.gs-resumo .s{display:block;margin:2px 0 0}'
      + '.gs-guia h3{margin:0 0 6px}.gs-guia ol,.gs-guia ul{margin:6px 0 0;padding-left:20px}.gs-guia li{margin:4px 0;text-align:justify}.gs-guia p{text-align:justify;margin:6px 0 0}.gs-guia .s{display:block}'
      + '.gs-guia-grade{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.gs-guia-grade>.cartao{margin:0;min-width:0}.gs-guia-ind{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 14px}'
      + '@media (max-width:899px){.gs-guia-grade{grid-template-columns:1fr}}'
      + '@media (max-width:559px){.gs-guia li,.gs-guia p{text-align:left}}'
      + '@media (max-width:899px){.gs-pc-grade{grid-template-columns:repeat(2,minmax(0,1fr))}}'
      + '@media (max-width:559px){.gs-pc-quem{text-align:left}.gs-pc-falt ul{columns:1}}'
      + '@media (max-width:899px){.gs-campos{grid-template-columns:repeat(2,minmax(0,1fr))}}'
      + '@media (max-width:559px){.gs-cab{grid-template-columns:96px minmax(0,1fr);gap:10px}.gs-cab img,.gs-cab .gs-sem{width:96px;height:72px}'
      + '.gs-lin{grid-template-columns:1fr}.gs-valor{grid-template-columns:1fr}.gs-cab h2{font-size:18px}}';
    // 23/12/2026 (rodada 3): celular com a busca no alto e os botões menos usados recolhidos; tabela sem passar do cartão no PC
    st.textContent += '.gs-mais-b{display:none}.gs-lista .lista-acessos,.gs-larg.lista-acessos{overflow-x:auto}'
      + '.gs-aviso{border-left:4px solid var(--warn,#b26a00)}.gs-ped-ac{display:flex;flex-direction:column;gap:6px}.gs-ped-ac .s{display:block;max-width:44ch}.gs-ped-ac .linha-acoes{flex-wrap:wrap!important}td.gs-pd-res,.gs-ped-form td{grid-column:1/-1}.gs-larg .gs-sit{white-space:normal}'
      + '@media (min-width:560px){.gs-lista table.ac th,.gs-lista table.ac td{padding-left:8px;padding-right:8px}.gs-lista table.ac td.c-acoes .linha-acoes{justify-content:flex-end}}@media (min-width:560px) and (max-width:1339px){.gs-lista table.ac td.c-acoes .linha-acoes{flex-wrap:wrap}}'
      + '@media (max-width:559px){.gs-lista{display:flex;flex-direction:column}.gs-lista>.gs-topo{order:1;margin-bottom:10px}.gs-lista>.msg,.gs-lista>#gsRenomear{order:2}.gs-lista>.gs-filtros{order:3}.gs-lista>.gs-chips{order:4}.gs-lista>.gs-resumo{order:5;margin-bottom:10px}.gs-lista>*{order:6}'
      + '.gs-lista .gs-topo p{display:none}.gs-lista .gs-mais-b{display:inline-flex}.gs-lista .gs-topo:not(.aberto) .gs-2{display:none!important}'
      + '.gs-lista .gs-resumo .gs-so-pc{display:none}.gs-lista table.ac td.gs-so-pc{display:none!important}}';
    document.head.appendChild(st);
  }

  /* ---------- dados ---------- */
  async function carregar() {
    G.erro = '';
    try {
      var r = await C.sb.rpc('site_gestao_listar');
      if (r.error) throw new Error(r.error.message || 'o banco recusou');
      G.itens = (r.data && r.data.itens) || []; G.corretores = (r.data && r.data.corretores) || []; G.carregado = true;
    } catch (e) { G.erro = 'Não foi possível carregar os anúncios: ' + (e && e.message || e); }
  }
  var ORIGEM_FOTO = 'https://jucnlzznbwjthlqqgdlz.supabase.co/storage/';
  // miniatura: o tamanho pronto de 480 px (imoveis/_tam/<pasta>/<nome>-480.webp), sem a transformação de imagem do Supabase
  // (cota de 100 por ciclo); se ainda não existir, a foto inteira entra no lugar (miniaturaReserva).
  var FOTO_OBJ = ORIGEM_FOTO + 'v1/object/public/imoveis/';
  function capa(x, cls) {
    var c = x && x.capa ? String(x.capa) : '', i = c.indexOf('/');
    if (i < 1) return '<span class="' + cls + '" aria-hidden="true">⌂</span>';
    var pasta = c.slice(0, i), nome = c.slice(i + 1), stem = nome.replace(/\.[^.]+$/, '');
    var enc = function (t) { return t.split('/').map(encodeURIComponent).join('/'); };
    return '<img class="' + cls + '" src="' + esc(FOTO_OBJ + '_tam/' + enc(pasta) + '/' + encodeURIComponent(stem) + '-480.webp') + '" data-orig="' + esc(FOTO_OBJ + enc(c)) + '" alt="" loading="lazy" decoding="async">';
  }
  function miniaturaReserva(main) {
    if (main.__gsMini) return; main.__gsMini = true;
    main.addEventListener('error', function (ev) {
      var t = ev.target;
      if (t && t.tagName === 'IMG' && t.dataset && t.dataset.orig && t.src !== t.dataset.orig) { var o = t.dataset.orig; t.removeAttribute('data-orig'); t.src = o; }
    }, true);
  }

  /* ---------- lista ---------- */
  function filtrados() {
    var q = norm(G.q);
    var L = G.itens.filter(function (x) {
      if (G.sit === 'no' && !x.ativo) return false;
      if (G.sit === 'fora' && x.ativo) return false;
      if (G.fin && finDe(x) !== G.fin) return false;
      return !q || norm([x.ref, x.tipo, x.bairro, x.cidade, x.edificio, x.corretor, finDe(x)].join(' ')).indexOf(q) >= 0;
    });
    var o = G.ordem; if (!o.k) return L;
    return L.slice().sort(function (a, b) {
      var va = a[o.k], vb = b[o.k];
      if (o.k === 'ativo') { va = a.ativo ? 1 : 0; vb = b.ativo ? 1 : 0; }
      if (va == null || va === '') return 1; if (vb == null || vb === '') return -1;
      if (o.k === 'valor' || o.k === 'ativo') return (Number(va) - Number(vb)) * o.d;
      return String(va).localeCompare(String(vb), 'pt-BR', { numeric: true }) * o.d;
    });
  }
  var COLS = [['ref', 'Anúncio'], ['bairro', 'Bairro'], ['valor', 'Valor'], ['corretor', 'Agenciador'], ['ativo', 'Situação'], ['cadastrado_em', 'Cadastro'], ['atualizado_em', 'Atualizado']];
  function seta(k) { return G.ordem.k === k ? (G.ordem.d === 1 ? ' ▲' : ' ▼') : ' ↕'; }
  function sitHtml(x) { return x.ativo ? '<span class="gs-sit no">No site</span>' : '<span class="gs-sit fora">Fora do site</span>'; }

  function desenharLista(main, links) {
    var L = filtrados(), nPg = Math.max(1, Math.ceil(L.length / G.por));
    if (G.pg > nPg - 1) G.pg = nPg - 1;
    var nNo = G.itens.filter(function (x) { return x.ativo; }).length;
    var chips = [['', 'Todos', G.itens.length], ['no', 'No site', nNo], ['fora', 'Fora do site', G.itens.length - nNo]].map(function (c) {
      return '<button type="button" class="gs-chip" data-gs-sit="' + c[0] + '" aria-pressed="' + (G.sit === c[0]) + '">' + c[1] + ' · ' + c[2] + '</button>';
    }).join('');
    var nav = L.length > 50 ? '<div class="linha-acoes" style="margin:8px 0;align-items:center"><button class="btn" data-gs-pg="-1"' + (G.pg ? '' : ' disabled') + '>‹ Anterior</button>' +
      '<span class="s" style="display:inline">' + (G.pg * G.por + 1) + '–' + Math.min(L.length, (G.pg + 1) * G.por) + ' de ' + L.length + '</span>' +
      '<button class="btn" data-gs-pg="1"' + (G.pg < nPg - 1 ? '' : ' disabled') + '>Próxima ›</button>' +
      '<label class="s gs-por">Por página <select data-gs-por>' + [50, 100].map(function (n) { return '<option' + (G.por === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label></div>' : '';
    var linhas = L.slice(G.pg * G.por, (G.pg + 1) * G.por).map(function (x) {
      var sub = [x.tipo, finDe(x)].filter(Boolean).join(' · ');
      return '<tr' + (x.ativo ? '' : ' class="desligado"') + '><td class="c-nome"><div class="gs-nome">' + capa(x, 'gs-th') + '<div><b>' + esc(x.ref || x.id) + '</b><span class="s">' + esc(sub) + '</span></div></div></td>' +
        '<td data-r="Bairro">' + esc([x.bairro, x.cidade].filter(Boolean).join(' · ') || '—') + (x.edificio ? '<span class="s" style="display:block">' + esc(x.edificio) + '</span>' : '') + '</td>' +
        '<td data-r="Valor" class="num">' + brl(x.valor) + '</td><td data-r="Agenciador">' + esc(x.corretor || '—') + '</td>' +
        '<td data-r="Situação">' + sitHtml(x) + '</td><td data-r="Cadastro" class="gs-so-pc">' + (dataBR(x.cadastrado_em) || '—') + '</td><td data-r="Atualizado" class="gs-so-pc">' + (dataBR(x.atualizado_em) || '—') + '</td>' +
        '<td class="c-acoes"><div class="linha-acoes">' + (link(x.link_site) && x.ativo ? '<a class="btn" href="' + esc(link(x.link_site)) + '" target="_blank" rel="noopener noreferrer">Ver no site</a>' : '') +
        '<button class="btn pri" data-gs-abre="' + esc(x.id) + '">Editar</button></div></td></tr>';
    }).join('');
    main.innerHTML =
      '<div class="gs-lista"><div class="cartao gs-topo' + (G.mais ? ' aberto' : '') + '"><div><h3>Gestão do site</h3><p class="s">Edite os anúncios do site: dados, valor, situação e agenciador. Tudo fica registrado com o seu nome e muda no site em 5 a 10 minutos.</p></div>' +
      '<div class="linha-acoes">' + botaoNovo() + '<button class="btn gs-mais-b" data-gs-mais aria-expanded="' + !!G.mais + '">' + (G.mais ? 'Menos opções' : 'Mais opções') + '</button>' +
        (gestor() ? '<button class="btn gs-2" data-gs-renomear>Renomear código</button>' : '') + '<button class="btn gs-2" data-gs-estudio>Estúdio · pranchas' + (E.pendentes != null ? ' · ' + E.pendentes : '') + '</button>' + '<button class="btn gs-2" data-gs-pedidos>Cadastros e pedidos' + (P.contados != null ? ' · ' + P.contados : '') + '</button>' + '<button class="btn gs-2" data-gs-portais>Portais · Canal Pro</button>' + '<button class="btn gs-2" data-gs-guia>Como fazer</button>' + links.replace(/class="btn"/g, 'class="btn gs-2"') + '</div></div>' +
      (G.erro ? '<div class="msg erro" style="margin-bottom:10px">' + esc(G.erro) + '</div>' : '') +
      (RN.aberto ? '<div class="cartao" id="gsRenomear">' + renomearHtml() + '</div>' : '') +
      '<div class="cartao gs-resumo" id="gsResumoCad">' + resumoCadHtml() + '</div>' +
      '<div class="gs-chips" role="group" aria-label="Situação no site">' + chips + '</div>' +
      '<div class="gs-filtros"><input id="gsBusca" type="search" placeholder="Código, bairro, edifício, agenciador…" value="' + esc(G.q) + '" aria-label="Buscar anúncio">' +
      '<select id="gsFin" aria-label="Finalidade"><option value="">Todas as finalidades</option>' + ['Venda', 'Locação', 'Temporada'].map(function (f) { return '<option' + (G.fin === f ? ' selected' : '') + '>' + f + '</option>'; }).join('') + '</select>' +
      '<button class="btn" id="gsAtualizar">Atualizar</button></div>' +
      '<p class="s">' + L.length + ' anúncio' + (L.length === 1 ? '' : 's') + ' neste filtro.</p>' + nav +
      '<div class="lista-acessos"><div class="ordenar">Ordenar por: ' + COLS.map(function (c) { return '<button type="button" data-gs-ord="' + c[0] + '">' + c[1] + seta(c[0]) + '</button>'; }).join('') + '</div>' +
      '<table class="ac"><thead><tr>' + COLS.map(function (c) { return '<th><button type="button" data-gs-ord="' + c[0] + '">' + c[1] + seta(c[0]) + '</button></th>'; }).join('') + '<th></th></tr></thead><tbody>' +
      (linhas || '<tr><td colspan="8">Nenhum anúncio neste filtro.</td></tr>') + '</tbody></table></div>' + nav +
      '<p class="s" style="margin-top:16px">' + VERSAO + '</p></div>';
    var mb = main.querySelector('[data-gs-mais]'); if (mb) mb.onclick = function () { G.mais = !G.mais; desenhar(main); };
    var bu = main.querySelector('#gsBusca'), t = null;
    bu.oninput = function () { clearTimeout(t); t = setTimeout(function () { G.q = bu.value; G.pg = 0; desenhar(main); var n = main.querySelector('#gsBusca'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); };
    main.querySelector('#gsFin').onchange = function (e) { G.fin = e.target.value; G.pg = 0; desenhar(main); };
    main.querySelector('#gsAtualizar').onclick = function () { abrir(main, true); };
    main.querySelectorAll('[data-gs-sit]').forEach(function (b) { b.onclick = function () { G.sit = b.dataset.gsSit; G.pg = 0; desenhar(main); }; });
    main.querySelectorAll('[data-gs-ord]').forEach(function (b) { b.onclick = function () { var k = b.dataset.gsOrd; G.ordem = G.ordem.k === k ? { k: k, d: -G.ordem.d } : { k: k, d: k === 'valor' || k === 'atualizado_em' || k === 'cadastrado_em' ? -1 : 1 }; G.pg = 0; desenhar(main); }; });
    main.querySelectorAll('[data-gs-pg]').forEach(function (b) { b.onclick = function () { G.pg = Math.max(0, G.pg + Number(b.dataset.gsPg)); desenhar(main); window.scrollTo(0, 0); }; });
    main.querySelectorAll('[data-gs-por]').forEach(function (s) { s.onchange = function () { G.por = Number(s.value); G.pg = 0; try { localStorage.setItem('gestaoSite.por', String(G.por)); } catch (e) { } desenhar(main); }; });
    main.querySelectorAll('[data-gs-abre]').forEach(function (b) { b.onclick = function () { abrirImovel(main, b.dataset.gsAbre); }; });
    var be = main.querySelector('[data-gs-estudio]'); if (be) be.onclick = function () { abrirEstudio(main); };
    var bp = main.querySelector('[data-gs-pedidos]'); if (bp) bp.onclick = function () { abrirPedidos(main); };
    ligarResumo(main);
    ligarRenomear(main);
    var bg = main.querySelector('[data-gs-guia]'); if (bg) bg.onclick = function () { abrirGuia(main); };
    var bpt = main.querySelector('[data-gs-portais]'); if (bpt) bpt.onclick = function () { abrirPortais(main); };
    contarPendentes(main);
  }
  /* ---------- renomear código (02/12/2026, pedido do Cleiton: fim do -NOVO) ----------
     Só o gestor. A função imovel-renomear confere se o código novo está livre, move as fotos, troca o código em todas as
     tabelas vivas e deixa o código antigo como apelido (o link antigo continua abrindo o anúncio). */
  var RN = { aberto: false, antigo: '', novo: '', conf: null, msg: '', erro: '', ocupado: false };
  function gestor() { return !!(C && C.eu && C.eu.papel === 'gestor'); }
  function renomearHtml() {
    var c = RN.conf, pronto = c && c.ok && c.antigo === RN.antigo.toUpperCase() && c.novo === RN.novo.toUpperCase();
    var info = '';
    if (c && !c.ok) info = '<div class="msg erro">' + esc(c.erro || (!c.antigo_existe ? 'o código atual não foi encontrado' : 'o código novo já está em uso: ' + (c.novo_ocupado_em || []).join(', '))) + '</div>';
    if (pronto) info = '<div class="msg ok">Pode renomear: ' + esc(c.antigo) + ' → ' + esc(c.novo) + ' · ' + (c.arquivos || 0) + ' arquivos de foto mudam de pasta.</div>';
    return '<h3>Renomear código</h3><p class="s">Troca o código no site, no HUB, nos painéis e na Vivian. O código antigo continua abrindo o anúncio. Confira antes de renomear.</p>' +
      '<div class="gs-filtros"><input id="gsRnA" placeholder="Código atual (ex.: AP429-NOVO)" value="' + esc(RN.antigo) + '" aria-label="Código atual">' +
      '<input id="gsRnN" placeholder="Código novo (ex.: AP429)" value="' + esc(RN.novo) + '" aria-label="Código novo">' +
      '<button class="btn" data-gs-rnconf' + (RN.ocupado ? ' disabled' : '') + '>Conferir</button>' +
      '<button class="btn pri" data-gs-rnfaz' + (pronto && !RN.ocupado ? '' : ' disabled') + '>Renomear</button>' +
      '<button class="btn" data-gs-rnfecha>Fechar</button></div>' + info +
      (RN.erro ? '<div class="msg erro">' + esc(RN.erro) + '</div>' : '') + (RN.msg ? '<div class="msg ok">' + esc(RN.msg) + '</div>' : '') +
      (RN.ocupado ? '<p class="s">Trabalhando… (mover as fotos leva alguns segundos)</p>' : '');
  }
  async function chamarRenomear(acao) {
    var r = await C.sb.functions.invoke('imovel-renomear', { body: { acao: acao, antigo: RN.antigo, novo: RN.novo } });
    var d = r.data;
    if (!d && r.error && r.error.context && r.error.context.json) { try { d = await r.error.context.json(); } catch (e) { } }
    if (!d) throw new Error((r.error && r.error.message) || 'sem resposta');
    return d;
  }
  function ligarRenomear(main) {
    var b = main.querySelector('[data-gs-renomear]'); if (b) b.onclick = function () { RN.aberto = !RN.aberto; desenhar(main); };
    var box = main.querySelector('#gsRenomear'); if (!box) return;
    var ler = function () { RN.antigo = box.querySelector('#gsRnA').value.trim(); RN.novo = box.querySelector('#gsRnN').value.trim(); };
    box.querySelector('[data-gs-rnfecha]').onclick = function () { RN.aberto = false; RN.conf = null; RN.msg = ''; RN.erro = ''; desenhar(main); };
    box.querySelector('[data-gs-rnconf]').onclick = async function () {
      ler(); RN.erro = ''; RN.msg = ''; RN.conf = null; RN.ocupado = true; desenhar(main);
      try { var d = await chamarRenomear('conferir'); if (d.conferencia) RN.conf = d.conferencia; else RN.erro = d.erro || 'não foi possível conferir'; }
      catch (e) { RN.erro = 'Não foi possível conferir: ' + (e && e.message || e); }
      RN.ocupado = false; desenhar(main);
    };
    box.querySelector('[data-gs-rnfaz]').onclick = async function () {
      ler(); RN.erro = ''; RN.msg = ''; RN.ocupado = true; desenhar(main);
      try {
        var d = await chamarRenomear('renomear');
        if (d.ok) { RN.msg = d.antigo + ' agora é ' + d.novo + ': ' + (d.arquivos || 0) + ' arquivos e ' + ((d.dados && d.dados.linhas) || 0) + ' registros trocados. O site atualiza em 5 a 10 minutos.'; RN.conf = null; RN.antigo = ''; RN.novo = ''; G.carregado = false; }
        else { RN.erro = d.erro || (d.conferencia ? 'a conferência mudou; confira de novo' : 'não foi possível renomear'); RN.conf = d.conferencia || null; }
      } catch (e) { RN.erro = 'Não foi possível renomear: ' + (e && e.message || e); }
      RN.ocupado = false;
      if (!G.carregado) { await carregar(); }
      desenhar(main);
    };
  }

  // Cadastro de imóvel novo: dentro do painel, o botão com id novoImovel abre o formulário do painel (o mesmo da Vivian e dos
  // corretores, com a escolha do agenciador para a diretoria); fora dele, leva ao painel.
  function botaoNovo() {
    return window.VIVERE_PONTE ? '<button class="btn pri" type="button" id="novoImovel">+ Cadastrar imóvel novo</button>'
      : '<a class="btn pri" href="painel.html" title="O cadastro de imóvel novo é feito no painel">+ Cadastrar imóvel novo (no painel)</a>';
  }

  /* ---------- edição de um imóvel ---------- */
  async function abrirImovel(main, id, fotosPorSalvar) {
    G.aberto = id; G.det = null; G.detErro = ''; G.conf = null; desenhar(main); window.scrollTo(0, 0);
    try {
      var r = await C.sb.rpc('site_gestao_ler', { p_doc: id });
      if (r.error) throw new Error(r.error.message || 'o banco recusou');
      if (!r.data || !r.data.ok) throw new Error('anúncio não encontrado na base');
      G.det = r.data;
    } catch (e) { G.detErro = 'Não foi possível abrir o anúncio: ' + (e && e.message || e); }
    if (G.aberto === id) desenhar(main);
    if (G.det && G.aberto === id && fotosPorSalvar) { F = fotosPorSalvar; redesenharFotos(main); } // ordem e fotos escolhidas continuam na tela
    else if (G.det && G.aberto === id) await carregarFotos(main);
  }

  /* ---------- fotos do anúncio (fatia 2, 28/11/2026) ----------
     Lê e grava só por site_gestao_fotos (listar, publicar, remover, ordenar, avisar, resultado). Publicar, tirar e reordenar
     vão à função site-fotos-publicar pelo banco, uma chamada por vez; o app acompanha cada uma pelo número (resultado).
     A foto enviada é convertida aqui para JPEG (lado maior até 2560 px) e sobe para pedidos-anexos/painel/<painel>/<32 hex>;
     a marca d'água VIVERE e o tamanho do site são aplicados na publicação. Nada se apaga: a foto tirada vai para _anterior. */
  var F = null; // { ref, lista: [{nome,url}], ordem: [nomes], sai: {nome:true}, espelho, max, erro, msg, ocupado, prog }
  async function rpcFotos(acao, dados) {
    var r = await C.sb.rpc('site_gestao_fotos', { p_ref: F.ref, p_acao: acao, p_dados: dados || {} });
    if (r.error) throw new Error(r.error.message || 'o banco recusou');
    if (!r.data || !r.data.ok) throw new Error(MSGF[r.data && r.data.motivo] || (r.data && r.data.motivo) || 'o banco recusou');
    return r.data;
  }
  var MSGF = { foto_nao_encontrada: 'a foto não chegou ao servidor', caminho_invalido: 'envio inválido', limite_de_fotos: 'o anúncio já tem o máximo de fotos',
    foto_nao_esta_no_anuncio: 'a foto já não está no anúncio (recarregue)', ordem_nao_confere: 'as fotos mudaram enquanto você editava (recarregue)', imovel_nao_encontrado: 'anúncio não encontrado' };
  // espera as chamadas terminarem (até 2 min); devolve os resultados
  async function esperar(ids) {
    var fim = Date.now() + 120000, itens = [];
    while (Date.now() < fim) {
      await new Promise(function (ok) { setTimeout(ok, 1500); });
      var d = await rpcFotos('resultado', { ids: ids }); itens = d.itens || [];
      if (itens.length >= ids.length && itens.every(function (x) { return x.pronto; })) return itens;
    }
    throw new Error('o servidor demorou demais para responder; confira as fotos em alguns minutos');
  }
  async function carregarFotos(main) {
    var ref = G.det && G.det.imovel && G.det.imovel.ref; if (!ref) return;
    F = { ref: ref, lista: [], ordem: [], sai: {}, carregando: true, erro: '', msg: F && F.ref === ref ? F.msg : '', ocupado: '', prog: '', arquivos: [], ajuste: F && F.ref === ref ? F.ajuste !== false : true, modo: F && F.ref === ref ? F.modo : 'auto' };
    redesenharFotos(main);
    try {
      var d = await rpcFotos('listar');
      F.lista = d.fotos || []; F.ordem = F.lista.map(function (x) { return x.nome; }); F.espelho = !!d.espelho; F.max = d.max || 40;
    } catch (e) { F.erro = 'Não foi possível ler as fotos: ' + (e && e.message || e); }
    F.carregando = false; redesenharFotos(main);
  }
  function fotosMudou() { return Object.keys(F.sai).length > 0 || F.ordem.join('|') !== F.lista.map(function (x) { return x.nome; }).join('|'); }
  function fotosHtml() {
    if (!F || !G.det || F.ref !== (G.det.imovel || {}).ref) return '<div class="cartao" id="gsFotos"><h3>Fotos do site</h3><div class="vazio">Carregando as fotos…</div></div>';
    var url = {}; F.lista.forEach(function (x) { url[x.nome] = x.url; });
    var dis = F.ocupado ? ' disabled' : '', ficam = F.ordem.filter(function (n) { return !F.sai[n]; });
    var itens = F.ordem.map(function (n, i) {
      var sai = !!F.sai[n], pos = sai ? '' : String(ficam.indexOf(n) + 1);
      return '<figure class="gs-ft' + (sai ? ' sai' : '') + '"><img src="' + esc(url[n]) + '" alt="Foto ' + (i + 1) + '" loading="lazy" decoding="async">' +
        '<span class="gs-n">' + (sai ? 'sai' : pos === '1' ? '1 · capa' : pos) + '</span><figcaption class="gs-fa">' +
        '<button type="button" class="btn" data-gs-fmov="' + i + '" data-d="-1" title="Uma posição antes" aria-label="Foto ' + (i + 1) + ' uma posição antes"' + (i === 0 || sai ? ' disabled' : dis) + '>←</button>' +
        '<button type="button" class="btn" data-gs-fmov="' + i + '" data-d="1" title="Uma posição depois" aria-label="Foto ' + (i + 1) + ' uma posição depois"' + (i === F.ordem.length - 1 || sai ? ' disabled' : dis) + '>→</button>' +
        '<button type="button" class="btn" data-gs-fcapa="' + i + '" title="Pôr como capa" aria-label="Pôr a foto ' + (i + 1) + ' como capa"' + (i === 0 || sai ? ' disabled' : dis) + '>⭐</button>' +
        '<button type="button" class="btn" data-gs-fsai="' + esc(n) + '" title="' + (sai ? 'Manter a foto' : 'Tirar do anúncio') + '" aria-label="' + (sai ? 'Manter' : 'Tirar') + ' a foto ' + (i + 1) + '"' + dis + '>' + (sai ? '↺' : '✕') + '</button>' +
        '</figcaption></figure>';
    }).join('');
    var mudou = fotosMudou();
    return '<div class="cartao" id="gsFotos"><h3>Fotos do site · ' + ficam.length + '</h3>' +
      '<p class="s" style="margin:0 0 10px">A 1ª é a capa. Use ← → para mudar a ordem, ⭐ para pôr como capa e ✕ para tirar. A marca d\'água entra sozinha.' + (F.espelho ? ' O imóvel tem venda e locação: a mudança vale nos dois anúncios.' : '') + '</p>' +
      (F.erro ? '<div class="msg erro" style="margin-bottom:10px">' + esc(F.erro) + '</div>' : '') +
      (F.msg ? '<div class="msg ok" style="margin-bottom:10px">' + esc(F.msg) + '</div>' : '') +
      (F.carregando ? '<div class="vazio">Carregando as fotos…</div>' : (itens ? '<div class="gs-fotos">' + itens + '</div>' : '<p class="s">Este anúncio ainda não tem fotos no site.</p>')) +
      (mudou && F.pedir && !F.ocupado ? '<div class="gs-conf" role="alert"><b>O anúncio vai ficar com ' + ficam.length + ' foto' + (ficam.length === 1 ? '' : 's') + '</b><p class="s" style="margin:4px 0 10px">Anúncio com menos de 5 fotos recebe bem menos contato. As que saem ficam guardadas no arquivo.</p>' +
        '<div class="linha-acoes"><button class="btn pri" data-gs-fsalvar>Tirar mesmo assim</button><button class="btn" data-gs-fnao>Continuar editando</button></div></div>'
      : mudou ? '<div class="linha-acoes" style="margin-top:10px"><button class="btn pri" data-gs-fsalvar' + dis + '>' + (F.ocupado === 'salvar' ? 'Salvando… ' + esc(F.prog) : 'Salvar ordem e remoções') + '</button><button class="btn" data-gs-fdesfaz' + dis + '>Desfazer</button></div>' : '') +
      '<div class="gs-envio"><b style="font-size:14px">Enviar fotos novas</b>' +
      '<label class="gs-arq">Escolher fotos<input type="file" accept="image/*" multiple data-gs-arquivos' + dis + '></label>' +
      '<label class="gs-chk"><input type="radio" name="gsModo" value="auto" data-gs-modo' + (F.modo !== 'estudio' ? ' checked' : '') + dis + '><span>Direto no anúncio, entram no fim</span></label>' +
      '<label class="gs-chk"><input type="radio" name="gsModo" value="estudio" data-gs-modo' + (F.modo === 'estudio' ? ' checked' : '') + dis + '><span>Pelo estúdio: escolhe, limpa e acerta a cor; você aprova a prancha e ela <b>substitui todas</b> as fotos</span></label>' +
      (F.modo !== 'estudio' ? '<label class="gs-chk"><input type="checkbox" data-gs-ajuste' + (F.ajuste !== false ? ' checked' : '') + dis + '><span>Ajuste automático de cor (desmarque se a foto já foi editada)</span></label>' : '') +
      '<span class="s" data-gs-escolhidas>' + (F.ocupado === 'enviar' ? esc(F.prog) : escolhidasTxt()) + '</span>' +
      '<button class="btn pri" data-gs-fenviar' + (F.arquivos.length && !F.ocupado ? '' : ' disabled') + '>Enviar</button></div></div>';
  }
  function escolhidasTxt() { var n = F.arquivos.length; return n ? n + ' foto' + (n === 1 ? '' : 's') + ' escolhida' + (n === 1 ? '' : 's') + '.' : 'Entram no fim da lista; depois é só reordenar.'; }
  function redesenharFotos(main) {
    var box = main.querySelector('#gsFotos'); if (!box || !G.aberto) return;
    var tmp = document.createElement('div'); tmp.innerHTML = fotosHtml(); box.replaceWith(tmp.firstChild); ligarFotos(main);
  }
  function ligarFotos(main) {
    var box = main.querySelector('#gsFotos'); if (!box || !F) return;
    box.querySelectorAll('[data-gs-fmov]').forEach(function (b) { b.onclick = function () {
      var i = Number(b.dataset.gsFmov), j = i + Number(b.dataset.d); if (j < 0 || j >= F.ordem.length) return;
      var t = F.ordem[i]; F.ordem[i] = F.ordem[j]; F.ordem[j] = t; F.msg = ''; redesenharFotos(main); }; });
    box.querySelectorAll('[data-gs-fcapa]').forEach(function (b) { b.onclick = function () {
      var i = Number(b.dataset.gsFcapa), t = F.ordem.splice(i, 1)[0]; F.ordem.unshift(t); F.msg = ''; redesenharFotos(main); }; });
    box.querySelectorAll('[data-gs-fsai]').forEach(function (b) { b.onclick = function () {
      var n = b.dataset.gsFsai; if (F.sai[n]) delete F.sai[n]; else F.sai[n] = true; F.msg = ''; F.pedir = false; F.erro = ''; redesenharFotos(main); }; });
    var dz = box.querySelector('[data-gs-fdesfaz]'); if (dz) dz.onclick = function () { F.ordem = F.lista.map(function (x) { return x.nome; }); F.sai = {}; F.pedir = false; redesenharFotos(main); };
    var fn = box.querySelector('[data-gs-fnao]'); if (fn) fn.onclick = function () { F.pedir = false; redesenharFotos(main); };
    var sv = box.querySelector('[data-gs-fsalvar]'); if (sv) sv.onclick = function () { salvarFotos(main); };
    var arq = box.querySelector('[data-gs-arquivos]'), env = box.querySelector('[data-gs-fenviar]'), info = box.querySelector('[data-gs-escolhidas]');
    if (arq) arq.onchange = function () {
      F.arquivos = Array.prototype.slice.call(arq.files || []); if (env) env.disabled = !F.arquivos.length || !!F.ocupado;
      if (info && !F.ocupado) info.textContent = escolhidasTxt();
    };
    var aj = box.querySelector('[data-gs-ajuste]'); if (aj) aj.onchange = function () { F.ajuste = aj.checked; };
    box.querySelectorAll('[data-gs-modo]').forEach(function (r) { r.onchange = function () { if (r.checked) { F.modo = r.value; redesenharFotos(main); } }; });
    if (env) env.onclick = function () { var L = F.arquivos.slice(); F.arquivos = []; if (F.modo === 'estudio') enviarEstudio(main, L); else enviarFotos(main, L, F.ajuste !== false); };
  }
  async function salvarFotos(main) {
    if (F.ocupado || !fotosMudou()) return;
    var sai = Object.keys(F.sai), ordem = F.ordem.filter(function (n) { return !F.sai[n]; });
    // 23/12/2026 (rodada 3, G14): nunca zera o anúncio e confirma quando sobram menos de 5
    if (sai.length && !ordem.length) { F.pedir = false; F.erro = 'O anúncio não pode ficar sem foto. Mantenha pelo menos uma ou envie as novas antes de tirar as antigas.'; redesenharFotos(main); return; }
    if (sai.length && ordem.length < 5 && !F.pedir) { F.pedir = true; F.erro = ''; redesenharFotos(main); return; }
    F.pedir = false;
    var mudaOrdem = ordem.join('|') !== F.lista.map(function (x) { return x.nome; }).filter(function (n) { return !F.sai[n]; }).join('|');
    F.ocupado = 'salvar'; F.erro = ''; F.msg = ''; F.prog = ''; redesenharFotos(main);
    try {
      if (sai.length) { F.prog = '(tirando ' + sai.length + ')'; redesenharFotos(main); conferir(await esperar((await rpcFotos('remover', { nomes: sai })).ids)); }
      var ign = false;
      if (mudaOrdem && ordem.length) { F.prog = '(reordenando)'; redesenharFotos(main); var o = await rpcFotos('ordenar', { ordem: ordem }); ign = !!o.espelho_ignorado; conferir(await esperar(o.ids)); }
      await rpcFotos('avisar');
      F.ocupado = ''; await carregarFotos(main);
      F.msg = 'Fotos salvas. O site se atualiza em 5 a 10 minutos.' + (sai.length ? ' As fotos tiradas ficam guardadas no arquivo (nada se apaga).' : '') + (ign ? ' Atenção: o anúncio de locação tem fotos diferentes e a ordem dele não mudou.' : ''); redesenharFotos(main);
      C.toast('Fotos salvas.');
    } catch (e) { var m = 'Não foi possível salvar as fotos: ' + (e && e.message || e); F.ocupado = ''; await carregarFotos(main); F.erro = m; redesenharFotos(main); }
  }
  function conferir(itens) {
    var ruins = itens.filter(function (x) { return !x.ok; });
    if (ruins.length) throw new Error(ruins.map(function (x) { return x.erro || ('código ' + x.status); }).join('; '));
  }
  // converte qualquer foto que o navegador abre (JPG, PNG, WEBP; HEIC no iPhone) em JPEG de até 2560 px
  async function paraJpeg(arquivo) {
    var img;
    try { img = await createImageBitmap(arquivo, { imageOrientation: 'from-image' }); }
    catch (e) {
      img = await new Promise(function (ok, erro) { var u = URL.createObjectURL(arquivo), i = new Image();
        i.onload = function () { URL.revokeObjectURL(u); ok(i); }; i.onerror = function () { URL.revokeObjectURL(u); erro(new Error('formato não suportado neste navegador (use JPG)')); }; i.src = u; });
    }
    var w = img.width, h = img.height, k = Math.min(1, 2560 / Math.max(w, h));
    var cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); if (img.close) img.close();
    var b = await new Promise(function (ok) { cv.toBlob(ok, 'image/jpeg', 0.92); });
    if (!b) throw new Error('não deu para converter a foto');
    return b;
  }
  function hex32() { var a = new Uint8Array(16); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  async function enviarFotos(main, arquivos, ajuste) {
    if (F.ocupado || !arquivos.length) return;
    var painel = C.eu && C.eu.painel;
    if (!painel) { F.erro = 'Não achei o seu painel para enviar as fotos. Saia e entre de novo no app.'; redesenharFotos(main); return; }
    if (F.lista.length + arquivos.length > (F.max || 40)) { var cabem = Math.max(0, (F.max || 40) - F.lista.length);
      F.erro = 'O anúncio pode ter até ' + (F.max || 40) + ' fotos e hoje tem ' + F.lista.length + '. ' + (cabem ? 'Neste envio cabem ' + cabem + ': escolha de novo com até ' + cabem + '.' : 'Tire algumas antes de enviar outras.') + ' A ordem e as remoções funcionam normalmente.'; redesenharFotos(main); return; }
    F.ocupado = 'enviar'; F.erro = ''; F.msg = ''; F.pedir = false; var ok = 0, falhas = [];
    for (var i = 0; i < arquivos.length; i++) {
      F.prog = 'Enviando ' + (i + 1) + ' de ' + arquivos.length + '…'; redesenharFotos(main);
      try {
        var jpg = await paraJpeg(arquivos[i]), cam = 'painel/' + painel + '/' + hex32();
        var up = await C.sb.storage.from('pedidos-anexos').upload(cam, jpg, { contentType: 'image/jpeg', upsert: false });
        if (up.error) throw new Error(up.error.message || 'falha no envio');
        conferir(await esperar((await rpcFotos('publicar', { caminho: cam, ajuste: ajuste })).ids));
        ok++;
      } catch (e) { falhas.push((arquivos[i].name || ('foto ' + (i + 1))) + ': ' + (e && e.message || e)); }
    }
    try { if (ok) await rpcFotos('avisar'); } catch (e) { }
    F.ocupado = ''; await carregarFotos(main);
    F.msg = ok ? ok + ' foto' + (ok === 1 ? '' : 's') + ' no anúncio. O site se atualiza em 5 a 10 minutos.' : '';
    F.erro = falhas.length ? 'Não entraram: ' + falhas.join(' · ') : '';
    redesenharFotos(main); if (ok) C.toast(ok + ' foto' + (ok === 1 ? '' : 's') + ' enviada' + (ok === 1 ? '' : 's') + '.');
  }

  function opcoesAgenciador(atual) {
    return '<option value="">Escolha o novo agenciador…</option><option value="vivere">Vivere (diretoria)</option>' +
      G.corretores.map(function (c) { return '<option value="' + esc(c.id) + '"' + (c.nome === atual ? ' disabled' : '') + '>' + esc(c.nome) + (c.nome === atual ? ' (atual)' : '') + '</option>'; }).join('');
  }

  /* ---------- o que foi digitado e não salvo (23/12/2026, rodada 3, G03) ----------
     RASC guarda, por imóvel, só os campos diferentes do que veio do banco. Salvar um cartão apaga os dele e devolve os outros à
     tela; Voltar e Recarregar avisam antes de descartar; sair pelo menu e voltar recupera (memória da página, nada no aparelho). */
  var RASC = {}, BASE = null;
  var CARTAO = { gsMotTirar: 'situacao', gsMotVoltar: 'situacao', gsValor: 'valor', gsAgDest: 'agenciador', gsAgMot: 'agenciador', gsAgObs: 'agenciador' };
  var CARTAO_ROT = { situacao: 'Situação', valor: 'Valor', agenciador: 'Agenciador', dados: 'Dados do anúncio', fotos: 'Fotos' };
  function cartaoDe(k) { return CARTAO[k] || 'dados'; }
  function mudados(main) {
    var r = rascunho(main), m = {}; if (!BASE || BASE.id !== G.aberto) return m;
    Object.keys(r).forEach(function (k) { if (r[k] !== BASE.r[k]) m[k] = r[k]; });
    return m;
  }
  function anotar(main) { if (!G.det || !BASE || BASE.id !== G.aberto || !main.querySelector('#gsValor')) return; var m = mudados(main); if (Object.keys(m).length) RASC[G.aberto] = m; else delete RASC[G.aberto]; }
  function abertos(main) { // nomes dos cartões com mudança por salvar
    anotar(main); var v = {}; Object.keys(RASC[G.aberto] || {}).forEach(function (k) { v[cartaoDe(k)] = 1; });
    if (F && G.det && F.ref === (G.det.imovel || {}).ref && !F.carregando && (fotosMudou() || F.arquivos.length)) v.fotos = 1;
    return Object.keys(CARTAO_ROT).filter(function (k) { return v[k]; }).map(function (k) { return CARTAO_ROT[k]; });
  }
  function sairDaEdicao(main, acao, rotulo) {
    var L = abertos(main); if (!L.length) { acao(); return; }
    var velho = main.querySelector('#gsSair'); if (velho) velho.remove();
    var cx = document.createElement('div'); cx.id = 'gsSair'; cx.className = 'cartao gs-aviso'; cx.setAttribute('role', 'alert'); cx.style.marginBottom = '12px';
    cx.innerHTML = '<b>Há mudanças que você ainda não salvou</b><p class="s" style="margin:4px 0 10px">Em: ' + esc(L.join(', ')) + '.</p>' +
      '<div class="linha-acoes"><button class="btn pri" data-gs-ficar>Continuar editando</button><button class="btn" data-gs-descartar>' + esc(rotulo) + '</button></div>';
    var topo = main.querySelector('.linha-acoes'); topo.parentNode.insertBefore(cx, topo.nextSibling);
    cx.querySelector('[data-gs-ficar]').onclick = function () { cx.remove(); };
    cx.querySelector('[data-gs-descartar]').onclick = function () { delete RASC[G.aberto]; if (F) { F.sai = {}; F.ordem = F.lista.map(function (x) { return x.nome; }); F.arquivos = []; } acao(); };
    cx.scrollIntoView({ block: 'center' });
  }
  window.addEventListener('beforeunload', function (e) { if (G.main && G.aberto && document.body.contains(G.main) && G.main.querySelector('#gsValor') && abertos(G.main).length) { e.preventDefault(); e.returnValue = ''; } });

  function desenharImovel(main) {
    if (G.det && main.querySelector('#gsValor')) anotar(main); // redesenho com a edição na tela: não perde nada
    if (!G.det) {
      main.innerHTML = '<div class="linha-acoes" style="margin-bottom:12px"><button class="btn" data-gs-volta>‹ Voltar à lista</button></div>' +
        (G.detErro ? '<div class="msg erro">' + esc(G.detErro) + '</div>' : '<div class="vazio">Abrindo o anúncio…</div>');
      main.querySelector('[data-gs-volta]').onclick = function () { fechar(main); };
      return;
    }
    var im = G.det.imovel || {}, c = G.det.campos || {}, site = G.det.site || {};
    var priv = numBR(c.privativa), dis = G.ocupado ? ' disabled' : '';
    var hist = String(im.motivo_inativacao || '').split(' | ').filter(Boolean);
    var capaH = site.capa && String(site.capa).indexOf(ORIGEM_FOTO) === 0 ? '<img src="' + esc(site.capa) + '" alt="Capa do anúncio">' : '<span class="gs-sem" aria-hidden="true">⌂</span>';
    var campos = CAMPOS.map(function (f) {
      var v = c[f[0]] == null ? '' : String(c[f[0]]);
      if (f[2] === 'oculto') { // o bairro continua no HUB, nos painéis e aqui; o site mostra só a região
        var oc = /^(sim|true|s|1)$/i.test(v.trim());
        return '<label class="inteira">' + f[1] + (im.bairro ? ' (bairro: ' + esc(im.bairro) + ')' : '') +
          '<select data-gs-campo="' + f[0] + '"' + dis + '><option value=""' + (oc ? '' : ' selected') + '>Mostrar o bairro</option>' +
          '<option value="Sim"' + (oc ? ' selected' : '') + '>Ocultar o bairro: o site mostra só a região</option></select></label>';
      }
      var modo = f[2] === 'int' ? ' inputmode="numeric"' : f[2] === 'area' || f[2] === 'money' ? ' inputmode="decimal"' : '';
      var lista = f[2] === 'simnao' ? ' list="gsSimNao"' : f[2] === 'mobilia' ? ' list="gsMobilia"' : '';
      return '<label>' + f[1] + '<input data-gs-campo="' + f[0] + '" value="' + esc(v) + '"' + modo + lista + dis + '></label>';
    }).join('');
    main.innerHTML =
      '<div class="linha-acoes" style="margin-bottom:12px"><button class="btn" data-gs-volta>‹ Voltar à lista</button></div>' +
      '<div class="gs-ed">' +
      '<div class="cartao gs-cab">' + capaH + '<div><h2>' + esc(im.ref || G.det.id) + '</h2>' +
        '<div class="s">' + esc([im.tipo, finDe(im), [im.bairro, im.cidade].filter(Boolean).join(' · ')].filter(Boolean).join(' · ')) + '</div>' +
        '<div style="margin-top:6px">' + sitHtml(im) + ' <span class="s">' + brl(im.valor) + (c.valor_m2 ? ' · R$ ' + esc(c.valor_m2) + '/m²' : '') + (site.fotos ? ' · ' + site.fotos + ' fotos' : '') + '</span></div>' +
        (im.cadastrado_em ? '<div class="s" style="margin-top:4px">Cadastrado em ' + dataBR(im.cadastrado_em) + '</div>' : '') +
        '<div class="linha-acoes">' + (link(im.link_site) && im.ativo ? '<a class="btn" href="' + esc(link(im.link_site)) + '" target="_blank" rel="noopener noreferrer">Ver no site</a>' : '') +
        '<button class="btn" data-gs-reler' + dis + '>Recarregar</button></div></div></div>' +
      (G.erro ? '<div class="msg erro">' + esc(G.erro) + '</div>' : '') +
      fotosHtml() +

      // situação
      '<div class="cartao"><h3>Situação no site</h3>' +
        (im.ativo ? '<p class="s" style="margin:0 0 8px">O anúncio está no site. Para tirar (vendido, alugado, proprietário desistiu…), diga o motivo.</p>' +
          '<div class="gs-lin"><label class="inteira">Motivo de tirar do site (obrigatório)<input id="gsMotTirar" placeholder="Ex.: vendido pela Vivere em 28/11"' + dis + '></label></div>' +
          '<div class="linha-acoes" style="margin-top:10px"><button class="btn" data-gs-sitacao="tirar"' + dis + '>Tirar do site</button></div>'
        : '<p class="s" style="margin:0 0 8px">O anúncio está fora do site' + (im.inativado_em ? ' desde ' + dataBR(im.inativado_em) : '') + '.</p>' +
          '<div class="gs-lin"><label class="inteira">Motivo de voltar (opcional)<input id="gsMotVoltar" placeholder="Ex.: proprietário reativou a venda"' + dis + '></label></div>' +
          '<div class="linha-acoes" style="margin-top:10px"><button class="btn pri" data-gs-sitacao="voltar"' + dis + '>Voltar ao site</button></div>') +
        (hist.length ? '<p class="gs-hist">Histórico: ' + hist.slice(-3).map(esc).join(' · ') + '</p>' : '') + confHtml('situacao') + '</div>' +

      // valor
      '<div class="cartao"><h3>Valor</h3><div class="gs-valor">' +
        '<label class="gs-lin" style="margin:0;display:block"><span style="display:block;font-size:12px;color:var(--muted);margin-bottom:4px">Novo valor (R$)</span><input id="gsValor" inputmode="decimal" value="' + esc(im.valor == null ? '' : Number(im.valor).toLocaleString('pt-BR')) + '"' + dis + '></label>' +
        '<div class="s">Valor do m² hoje: <b>' + (c.valor_m2 ? 'R$ ' + esc(c.valor_m2) : '—') + '</b><br><span id="gsM2Novo">' + (priv > 0 ? 'Área privativa ' + esc(c.privativa) + ' m²' : '⚠️ Sem área privativa na ficha: o valor do m² não muda.') + '</span></div></div>' +
        '<div class="linha-acoes" style="margin-top:10px"><button class="btn pri" data-gs-valor' + dis + '>Salvar o valor</button></div>' + confHtml('valor') + '</div>' +

      // agenciador
      '<div class="cartao"><h3>Agenciador</h3><p class="s" style="margin:0 0 4px">Hoje: <b>' + esc(im.corretor || 'sem agenciador') + '</b>. A troca vale no site, na Vivian, nos painéis e no HUB.</p>' +
        '<div class="gs-lin"><label>Novo agenciador<select id="gsAgDest"' + dis + '>' + opcoesAgenciador(im.corretor) + '</select></label>' +
        '<label>Motivo<select id="gsAgMot"' + dis + '>' + MOTIVO_AG.map(function (m) { return '<option value="' + m[0] + '">' + m[1] + '</option>'; }).join('') + '</select></label>' +
        '<label class="inteira">Observação (opcional)<input id="gsAgObs" placeholder="Ex.: a Kamilly assumiu o agenciamento"' + dis + '></label></div>' +
        '<div class="linha-acoes" style="margin-top:10px"><button class="btn pri" data-gs-ag' + dis + '>Trocar o agenciador</button></div>' + confHtml('agenciador') + '</div>' +

      // dados
      '<div class="cartao"><h3>Dados do anúncio</h3><div class="gs-campos">' + campos + '</div>' +
        '<datalist id="gsSimNao"><option value="Sim"><option value="Não"></datalist>' +
        '<datalist id="gsMobilia"><option value="Sim"><option value="Semimobiliado"><option value="Não"></datalist>' +
        '<div class="gs-barra"><b style="font-size:14px">Descrição</b><button type="button" class="btn" data-gs-negrito title="Negrito (Ctrl+B)"' + dis + '><b>N</b> Negrito</button>' +
        '<span class="s">Enter abre um parágrafo novo.</span></div>' +
        '<div class="gs-desc" id="gsDesc" contenteditable="' + (G.ocupado ? 'false' : 'true') + '" role="textbox" aria-multiline="true" aria-label="Descrição do anúncio">' + limparHtml(c.descricao) + '</div>' +
        '<div class="gs-lin">' + SEO.map(function (s) {
          var v = c[s[0]] == null ? '' : String(c[s[0]]);
          return s[0] === 'seo_description' ? '<label class="inteira">' + s[1] + '<textarea data-gs-campo="' + s[0] + '" rows="2"' + dis + '>' + esc(v) + '</textarea></label>' : '<label class="inteira">' + s[1] + '<input data-gs-campo="' + s[0] + '" value="' + esc(v) + '"' + dis + '></label>';
        }).join('') + '<label class="inteira">Observação da alteração (opcional)<input id="gsDadosObs" placeholder="Ex.: corretor informou o condomínio novo"' + dis + '></label></div>' +
        '<div class="linha-acoes" style="margin-top:10px"><button class="btn pri" data-gs-dados' + dis + '>Revisar e salvar os dados</button></div>' + confHtml('dados') + '</div>' +
      '</div>';
    BASE = { id: G.aberto, r: rascunho(main) };
    ligarImovel(main);
    encher(main);
    if (RASC[G.aberto]) restaurar(main, RASC[G.aberto]);
    main.querySelector('.gs-ed').addEventListener('input', function () { anotar(main); });
  }

  // confirmação no próprio cartão (sem janela do navegador): o antes → depois e os botões
  function confHtml(onde) {
    if (!G.conf || G.conf.onde !== onde) return '';
    var dis = G.ocupado ? ' disabled' : '';
    return '<div class="gs-conf" role="alert"><b>Confira antes de salvar</b><ul>' + G.conf.linhas.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul>' +
      '<div class="linha-acoes"><button class="btn pri" data-gs-confirma' + dis + '>' + (G.ocupado ? 'Salvando…' : 'Confirmar e salvar') + '</button><button class="btn" data-gs-cancela' + dis + '>Cancelar</button></div></div>';
  }

  function ligarImovel(main) {
    main.querySelector('[data-gs-volta]').onclick = function () { sairDaEdicao(main, function () { fechar(main); }, 'Descartar e voltar'); };
    ligarFotos(main);
    var rl = main.querySelector('[data-gs-reler]'); if (rl) rl.onclick = function () { sairDaEdicao(main, function () { abrirImovel(main, G.aberto); }, 'Descartar e recarregar'); };
    var im = G.det.imovel || {}, c = G.det.campos || {};
    // valor: prévia do m² novo
    var iv = main.querySelector('#gsValor'), m2 = main.querySelector('#gsM2Novo'), priv = numBR(c.privativa);
    if (iv && m2 && priv > 0) iv.oninput = function () { var n = numBR(iv.value); m2.innerHTML = 'Área privativa ' + esc(c.privativa) + ' m² · novo valor do m²: <b>' + (n > 0 ? 'R$ ' + fmt2(n / priv) : '—') + '</b>'; };
    // marcar o que mudou
    main.querySelectorAll('[data-gs-campo]').forEach(function (el) {
      el.addEventListener('input', function () { el.classList.toggle('mudou', String(el.value).trim() !== String(c[el.dataset.gsCampo] == null ? '' : c[el.dataset.gsCampo]).trim()); });
    });
    var de = main.querySelector('#gsDesc');
    if (de) {
      try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) { }
      de.addEventListener('input', function () { de.classList.toggle('mudou', !mesmoTexto(de.innerHTML, c.descricao)); });
      de.addEventListener('paste', function (e) { // colar só como texto, sem formatação de outro lugar
        var t = (e.clipboardData || window.clipboardData).getData('text/plain'); if (t == null) return;
        e.preventDefault(); try { document.execCommand('insertText', false, t); } catch (x) { }
      });
    }
    var ng = main.querySelector('[data-gs-negrito]'); if (ng) ng.onmousedown = function (e) { e.preventDefault(); try { document.execCommand('bold'); } catch (x) { } if (de) de.dispatchEvent(new Event('input')); };

    var st = main.querySelector('[data-gs-sitacao]');
    if (st) st.onclick = function () {
      if (st.dataset.gsSitacao === 'tirar') {
        var m = main.querySelector('#gsMotTirar').value.trim();
        if (m.length < 3) { C.toast('Escreva o motivo de tirar do site.'); main.querySelector('#gsMotTirar').focus(); return; }
        pedir(main, 'situacao', ['<b>Tirar do site</b> o ' + esc(im.ref) + '.', 'Motivo: ' + esc(m)], { ativo: false }, m);
      } else {
        var mv = main.querySelector('#gsMotVoltar').value.trim();
        pedir(main, 'situacao', ['<b>Voltar ao site</b> o ' + esc(im.ref) + '.', mv ? 'Motivo: ' + esc(mv) : 'Sem motivo informado.'], { ativo: true }, mv || 'reativado pela diretoria no app');
      }
    };
    var bv = main.querySelector('[data-gs-valor]');
    if (bv) bv.onclick = function () {
      var n = numBR(iv.value);
      if (!(n > 0)) { C.toast('Valor inválido. Use só números, ex.: 1.850.000'); iv.focus(); return; }
      if (Number(im.valor) === n) { C.toast('O valor já é este no site.'); return; }
      var dif = Number(im.valor) > 0 ? Math.abs(n - Number(im.valor)) / Number(im.valor) : 0;
      pedir(main, 'valor', ['Valor: ' + brl(im.valor) + ' → <b>' + brl(n) + '</b>' + (dif > 0.3 ? ' <span style="color:var(--warn,#b26a00)">⚠️ mudança de ' + Math.round(dif * 100) + '%: confira os zeros</span>' : ''),
        priv > 0 ? 'Valor do m²: ' + (c.valor_m2 ? 'R$ ' + esc(c.valor_m2) : '—') + ' → <b>R$ ' + fmt2(n / priv) + '</b>' : '⚠️ Sem área privativa: o valor do m² não muda.'], { valor: n }, null);
    };
    var ba = main.querySelector('[data-gs-ag]');
    if (ba) ba.onclick = function () {
      var d = main.querySelector('#gsAgDest'), mo = main.querySelector('#gsAgMot'), ob = main.querySelector('#gsAgObs').value.trim();
      if (!d.value) { C.toast('Escolha o novo agenciador.'); d.focus(); return; }
      var nomeNovo = d.options[d.selectedIndex].text;
      pedir(main, 'agenciador', ['Agenciador: ' + esc(im.corretor || 'sem agenciador') + ' → <b>' + esc(nomeNovo) + '</b>', 'Motivo: ' + esc(mo.options[mo.selectedIndex].text) + (ob ? ' · ' + esc(ob) : '')],
        { agenciador: { destino: d.value, motivo: mo.value } }, ob || null);
    };
    var bd = main.querySelector('[data-gs-dados]');
    if (bd) bd.onclick = function () {
      var mud = {}, linhas = [], erro = '';
      main.querySelectorAll('[data-gs-campo]').forEach(function (el) {
        var k = el.dataset.gsCampo, antes = c[k] == null ? '' : String(c[k]), v = String(el.value).trim();
        if (v === antes.trim()) return;
        var f = CAMPOS.find(function (x) { return x[0] === k; }), tipo = f ? f[2] : 'text', rot = f ? f[1] : (SEO.find(function (s) { return s[0] === k; }) || [k, k])[1];
        if (v && (tipo === 'int')) { var n = numBR(v); if (!(n >= 0) || Math.round(n) !== n) { erro = rot + ': use um número inteiro.'; return; } v = String(n); }
        if (v && (tipo === 'area' || tipo === 'money')) { var nm = numBR(v); if (!(nm >= 0)) { erro = rot + ': número inválido.'; return; } v = fmt2(nm); }
        if (v === antes.trim()) return;
        if (tipo === 'oculto') {
          if (/^(sim|true|s|1)$/i.test(antes.trim()) === Boolean(v)) return;
          mud[k] = v; linhas.push('Bairro no site: <b>' + (v ? 'oculto (aparece só a região; endereço da página, título e mapa sem o bairro)' : 'visível de novo') + '</b>');
          return;
        }
        mud[k] = v; linhas.push(esc(rot) + ': ' + (antes ? esc(antes) : '—') + ' → <b>' + (v ? esc(v) : '(vazio)') + '</b>');
      });
      if (erro) { C.toast(erro); return; }
      if (de && !mesmoTexto(de.innerHTML, c.descricao)) {
        var nova = limparHtml(de.innerHTML);
        if (!nova.replace(/<[^>]+>|\s/g, '')) { C.toast('A descrição não pode ficar vazia.'); return; }
        mud.descricao = nova; linhas.push('Descrição: <b>alterada</b> (' + nova.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().length + ' caracteres)');
      }
      if (!linhas.length) { C.toast('Nada mudou nos dados.'); return; }
      if (mud.privativa && Number(im.valor) > 0) { var p = numBR(mud.privativa); if (p > 0) linhas.push('Valor do m² recalculado: <b>R$ ' + fmt2(Number(im.valor) / p) + '</b>'); }
      var ob = main.querySelector('#gsDadosObs').value.trim();
      if (ob) linhas.push('Observação: ' + esc(ob));
      pedir(main, 'dados', linhas, { campos: mud }, ob || null);
    };
    var bc = main.querySelector('[data-gs-confirma]'); if (bc) bc.onclick = function () { gravar(main); };
    var bx = main.querySelector('[data-gs-cancela]'); if (bx) bx.onclick = function () { G.conf = null; desenhar(main); };
  }

  // guarda o que foi digitado (campos e descrição) para a confirmação não apagar nada da tela
  function rascunho(main) {
    var r = {};
    main.querySelectorAll('input[id],select[id],textarea[id],[data-gs-campo]').forEach(function (el) { r[el.id || ('c:' + el.dataset.gsCampo)] = el.value; });
    var de = main.querySelector('#gsDesc'); if (de) r.desc = de.innerHTML;
    return r;
  }
  function restaurar(main, r) {
    if (!r) return;
    main.querySelectorAll('input[id],select[id],textarea[id],[data-gs-campo]').forEach(function (el) {
      var k = el.id || ('c:' + el.dataset.gsCampo); if (k in r && el.value !== r[k]) { el.value = r[k]; el.dispatchEvent(new Event('input')); }
    });
    var de = main.querySelector('#gsDesc'); if (de && 'desc' in r && de.innerHTML !== r.desc) { de.innerHTML = r.desc; de.dispatchEvent(new Event('input')); }
  }

  function pedir(main, onde, linhas, mud, motivo) {
    var r = rascunho(main);
    G.conf = { onde: onde, linhas: linhas, mud: mud, motivo: motivo, rascunho: r };
    desenhar(main); restaurar(main, r);
    var box = main.querySelector('.gs-conf'); if (box) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  var MSG = { motivo_obrigatorio_para_tirar_do_site: 'Escreva o motivo de tirar do site.', valor_invalido: 'Valor inválido.',
    campo_nao_permitido: 'Esse campo não pode ser mudado por aqui.', campo_da_ficha_nao_permitido: 'Esse campo da ficha não pode ser mudado por aqui.',
    imovel_nao_encontrado: 'O anúncio não foi encontrado na base.', agenciador_recusado: 'A troca do agenciador foi recusada.', nada_a_mudar: 'Nada a mudar.' };

  async function gravar(main) {
    if (!G.conf || G.ocupado) return;
    var cf = G.conf, r0 = cf.rascunho; G.ocupado = cf.onde; G.erro = ''; desenhar(main); restaurar(main, r0);
    try {
      var r = await C.sb.rpc('site_gestao_aplicar', { p_doc: G.aberto, p_mud: cf.mud, p_motivo: cf.motivo });
      if (r.error) throw new Error(r.error.message || 'o banco recusou');
      if (!r.data || !r.data.ok) throw new Error(r.data ? (MSG[r.data.motivo] || r.data.motivo || 'o banco recusou') + (r.data.erro ? ' (' + r.data.erro + ')' : '') : 'o banco recusou');
      G.conf = null; G.ocupado = '';
      anotar(main); var id = G.aberto, sobra = {}; // só o cartão salvo sai do rascunho; o digitado nos outros volta para a tela
      Object.keys(RASC[id] || {}).forEach(function (k) { if (cartaoDe(k) !== cf.onde) sobra[k] = RASC[id][k]; });
      if (Object.keys(sobra).length) RASC[id] = sobra; else delete RASC[id];
      var ft = F && F.ref === (G.det.imovel || {}).ref && !F.carregando && (fotosMudou() || F.arquivos.length) ? F : null;
      C.toast('Salvo. O site se atualiza em 5 a 10 minutos.');
      await abrirImovel(main, id, ft);
      atualizarItem();
    } catch (e) {
      G.ocupado = ''; G.erro = 'Não foi possível salvar: ' + (e && e.message || e); desenhar(main); restaurar(main, r0);
    }
  }
  function atualizarItem() { // a lista reflete a mudança sem reler tudo
    if (!G.det) return;
    var im = G.det.imovel || {}, x = G.itens.find(function (i) { return i.id === G.det.id; }); if (!x) return;
    x.valor = im.valor; x.ativo = !!im.ativo; x.corretor = im.corretor; x.link_site = im.link_site; x.atualizado_em = im.atualizado_em;
    if (G.det.campos) { x.edificio = G.det.campos.edificio; x.privativa = G.det.campos.privativa; x.dormitorios = G.det.campos.dormitorios; }
  }

  // grade dos campos sem buraco no fim da linha: o último campo estica até a borda
  function encher(main) {
    main.querySelectorAll('.gs-campos').forEach(function (g) {
      var k = g.children, cols = getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
      for (var i = 0; i < k.length; i++) k[i].style.gridColumn = '';
      var sobra = k.length % cols; if (sobra && k.length) k[k.length - 1].style.gridColumn = 'span ' + (cols - sobra + 1);
    });
  }
  var tRes = null;
  window.addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(function () { if (G.main && G.aberto && document.body.contains(G.main)) encher(G.main); }, 150); });

  /* ---------- estúdio pelo app (fatia 3, 28/11/2026) ----------
     Pranchas abertas do estúdio (cadastros -NOVO da Vivian e lotes do app), com aprovar e pedir ajuste pelo número; e fotos
     novas de imóvel já no site passando pelo estúdio (o aprovar substitui o conjunto; as antigas vão para o arquivo).
     Só pela função site_gestao_estudio (diretoria). */
  var E = { aberto: false, lista: null, lote: '', sit: null, erro: '', msg: '', ocupado: '', pendentes: null, pedido: null, tPoll: null, prog: '' };
  async function rpcEst(acao, dados) {
    var r = await C.sb.rpc('site_gestao_estudio', { p_acao: acao, p_dados: dados || {} });
    if (r.error) throw new Error(r.error.message || 'o banco recusou');
    if (!r.data || !r.data.ok) throw new Error(MSGE[r.data && r.data.motivo] || (r.data && (r.data.erro || r.data.motivo)) || 'o estúdio recusou');
    return r.data;
  }
  var MSGE = { de_1_a_20_fotos: 'mande de 1 a 20 fotos por vez', ja_ha_lote_aberto: 'já há fotos deste imóvel no estúdio; termine ou cancele a prancha aberta',
    lote_fechado: 'este lote já foi enviado', nao_esta_aguardando: 'a prancha não está esperando OK (talvez outro diretor já aprovou)', nao_pode_cancelar: 'não dá mais para cancelar',
    lote_nao_encontrado: 'prancha não encontrada', imovel_nao_encontrado: 'anúncio não encontrado' };
  var ETAPA = { enviando: 'enviando as fotos', processar: 'preparando as fotos', triagem: 'escolhendo as melhores', limpar: 'limpando (pessoas e objetos)', tom: 'acertando luz e cor',
    prancha: 'montando a prancha', ajustando: 'refazendo a prancha', aguardando_ok: 'esperando o seu OK', publicar: 'publicando no site', publicando: 'publicando no site',
    publicado: 'no site', erro: 'parou com erro', parado: 'parou', cancelado: 'cancelado', rodando: 'em andamento' };
  async function contarPendentes(main) {
    if (E.contando) return; E.contando = true;
    try { var d = await rpcEst('pendentes'); var n = (d.itens || []).filter(function (x) { return x.situacao === 'aguardando_ok'; }).length; if (E.pendentes !== n) { E.pendentes = n; var b = main.querySelector('[data-gs-estudio]'); if (b) b.textContent = 'Estúdio · pranchas · ' + n; } }
    catch (e) { } E.contando = false;
  }
  function pararPoll() { clearTimeout(E.tPoll); E.tPoll = null; }
  async function abrirEstudio(main, lote) {
    E.aberto = true; E.erro = ''; E.msg = ''; E.lote = lote || ''; E.sit = null; pararPoll(); desenhar(main); window.scrollTo(0, 0);
    if (lote) return lerLote(main);
    try { var d = await rpcEst('pendentes'); E.lista = d.itens || []; } catch (e) { E.erro = 'Não foi possível ler as pranchas: ' + (e && e.message || e); }
    if (E.aberto && !E.lote) desenhar(main);
  }
  async function lerLote(main) {
    var lote = E.lote;
    try { E.sit = await rpcEst('situacao', { lote_id: lote }); E.erro = ''; } catch (e) { E.erro = 'Não foi possível ler a prancha: ' + (e && e.message || e); }
    if (!E.aberto || E.lote !== lote) return;
    desenhar(main);
    var et = E.sit && E.sit.etapa;
    pararPoll();
    if (!E.pollDesde || E.pollLote !== lote) { E.pollDesde = Date.now(); E.pollLote = lote; }
    var vivo = function () { return E.aberto && E.lote === lote && !!main.querySelector('.gs-est[data-lote="' + lote + '"]') && Date.now() - E.pollDesde < 1800000; };
    if (et && ['aguardando_ok', 'publicado', 'erro', 'parado', 'cancelado'].indexOf(et) < 0) E.tPoll = setTimeout(function () { if (vivo()) lerLote(main); }, 6000);
  }
  function desenharEstudio(main) {
    var volta = '<div class="linha-acoes" style="margin-bottom:12px"><button class="btn" data-gs-evolta>‹ ' + (E.lote ? 'Pranchas do estúdio' : 'Voltar à lista') + '</button></div>';
    var topo = (E.erro ? '<div class="msg erro" style="margin-bottom:10px">' + esc(E.erro) + '</div>' : '') + (E.msg ? '<div class="msg ok" style="margin-bottom:10px">' + esc(E.msg) + '</div>' : '');
    if (!E.lote) {
      var L = E.lista;
      main.innerHTML = volta + '<div class="cartao"><h3>Estúdio · pranchas</h3><p class="s" style="margin:0 0 10px">Fotos que passam pelo estúdio da Vivere: cadastros novos (Vivian) e fotos enviadas aqui. Abra para ver a prancha, aprovar ou pedir ajuste pelo número.</p>' + topo +
        (L == null ? '<div class="vazio">Carregando…</div>' : !L.length ? '<p class="s">Nenhuma prancha aberta agora.</p>' :
          '<div class="lista-acessos"><table class="ac"><thead><tr><th>Anúncio</th><th>Origem</th><th>Situação</th><th>Criado</th><th></th></tr></thead><tbody>' +
          L.map(function (x) {
            return '<tr><td class="c-nome"><b>' + esc(x.ref) + '</b>' + (x.teste ? ' <span class="gs-sit">teste</span>' : '') + '</td><td data-r="Origem">' + (x.origem === 'app' ? 'App' + (x.por ? ' · ' + esc(String(x.por).split(' ')[0]) : '') : 'Cadastro (Vivian)') + '</td>' +
              '<td data-r="Situação">' + (x.situacao === 'aguardando_ok' ? '<span class="gs-sit fora">esperando OK</span>' : esc(ETAPA[x.situacao] || x.situacao || '—')) + (x.aprovado_por ? '<span class="s" style="display:block">aprovada por ' + esc(x.aprovado_por) + '</span>' : '') + '</td>' +
              '<td data-r="Criado">' + (dataBR(x.criado_em) || '—') + '</td><td class="c-acoes"><div class="linha-acoes"><button class="btn pri" data-gs-elote="' + esc(x.lote_id) + '">Abrir</button></div></td></tr>';
          }).join('') + '</tbody></table></div>') + '</div>';
    } else {
      var s = E.sit, et = s && s.etapa, dis = E.ocupado ? ' disabled' : '';
      var pr = s && s.prancha && s.prancha.url && /^https:\/\/jucnlzznbwjthlqqgdlz\.supabase\.co\//.test(s.prancha.url) ? s.prancha : null;
      // 23/12/2026 (rodada 3, G18): sem a prancha na tela não se aprova nada; o botão só libera depois que a imagem carrega
      var chPr = pr ? E.lote + '|' + (pr.em || pr.url) : '', vista = !!pr && E.vista === chPr;
      var andamento = et && ['aguardando_ok', 'publicado', 'erro', 'parado', 'cancelado'].indexOf(et) < 0;
      main.innerHTML = volta + '<div class="cartao gs-est" data-lote="' + esc(E.lote) + '"><h3>' + (s ? esc(s.ref) : 'Prancha') + ' · ' + esc(ETAPA[et] || et || 'carregando') + (andamento ? ' <span class="s">(atualiza sozinho)</span>' : '') + '</h3>' + topo +
        (s && s.origem === 'cadastro' && s.direto ? '<p class="s" style="margin:0 0 8px">Cadastro novo: o estúdio publica sozinho depois de conferir a capa. Aqui você confere e pede ajuste pelo número.</p>' : '') +
        (s && s.origem === 'app' ? '<p class="s" style="margin:0 0 8px">Ao aprovar, estas fotos <b>substituem todas</b> as do anúncio; as antigas ficam guardadas no arquivo.</p>' : '') +
        (pr ? '<a href="' + esc(pr.url) + '" target="_blank" rel="noopener noreferrer"><img class="gs-prancha" src="' + esc(pr.url) + '" alt="Prancha numerada das fotos" data-gs-prancha="' + esc(chPr) + '"></a>' + (pr.legenda ? '<pre class="gs-leg">' + esc(pr.legenda) + '</pre>' : '') : (s ? '<div class="vazio">' + (andamento ? 'O estúdio está trabalhando: ' + esc(ETAPA[et] || et) + '…' : 'Sem prancha ainda.') + '</div>' : '<div class="vazio">Carregando a prancha…</div>')) +
        (et === 'aguardando_ok' ? '<div class="gs-lin"><label class="inteira">Pedir ajuste pelo número (ex.: "3 mais clara", "tira a 2", "capa a 7", "tira o balde da 5")<input id="gsAjTxt" maxlength="300" value="' + esc(E.ajTxt || '') + '"' + dis + '></label></div>' +
          '<div class="linha-acoes" style="margin-top:10px"><button class="btn pri" data-gs-eaprovar' + (vista ? dis : ' disabled') + '>' + (E.ocupado === 'aprovar' ? 'Aprovando…' : 'Aprovar e publicar') + '</button><button class="btn" data-gs-eajuste' + dis + '>' + (E.ocupado === 'ajuste' ? 'Enviando… ' + esc(E.prog) : 'Pedir ajuste') + '</button>' +
          '</div><p class="gs-falta" data-gs-semprancha' + (vista ? ' hidden' : '') + '>' + (pr ? (E.falhou === chPr ? 'A imagem da prancha não abriu. Toque em Voltar e abra de novo; sem ver as fotos não dá para aprovar.' : 'Carregando a imagem da prancha…') : 'A prancha está sem imagem: não dá para aprovar. Peça ajuste ou cancele este envio.') + '</p>' : '') +
        (s && s.origem === 'app' && !s.aprovado_por && ['publicar', 'publicando', 'publicado', 'cancelado'].indexOf(et) < 0 ? '<div class="linha-acoes" style="margin-top:10px"><button class="btn" data-gs-ecancelar' + dis + '>Cancelar este envio ao estúdio</button></div>' : '') +
        (et === 'publicado' ? '<p class="s" style="margin-top:10px">✅ Publicado no site' + (s.aprovado_por ? ' · aprovado por ' + esc(s.aprovado_por) : '') + '. O site se atualiza em 5 a 10 minutos.</p>' : '') +
        (s && s.registro && s.registro.length ? '<details style="margin-top:10px"><summary class="s">Histórico do estúdio</summary><ul class="gs-hist">' + s.registro.map(function (r) { return '<li>' + esc((r.em || '').slice(11, 16)) + ' · ' + esc(r.o_que || '') + '</li>'; }).join('') + '</ul></details>' : '') +
        '</div>';
    }
    ligarEstudio(main);
  }
  function ligarEstudio(main) {
    var im = main.querySelector('[data-gs-prancha]');
    if (im) {
      var viu = function () { E.vista = im.dataset.gsPrancha; var b = main.querySelector('[data-gs-eaprovar]'), av = main.querySelector('[data-gs-semprancha]'); if (b && !E.ocupado) b.disabled = false; if (av) av.hidden = true; };
      var falhou = function () { E.falhou = im.dataset.gsPrancha; E.vista = ''; var b = main.querySelector('[data-gs-eaprovar]'), av = main.querySelector('[data-gs-semprancha]'); if (b) b.disabled = true;
        if (av) { av.hidden = false; av.textContent = 'A imagem da prancha não abriu. Toque em Voltar e abra de novo; sem ver as fotos não dá para aprovar.'; } };
      if (im.complete) { if (im.naturalWidth) viu(); else falhou(); } else { im.addEventListener('load', viu); im.addEventListener('error', falhou); }
    }
    var tx = main.querySelector('#gsAjTxt'); if (tx) tx.oninput = function () { E.ajTxt = tx.value; };
    var v = main.querySelector('[data-gs-evolta]'); if (v) v.onclick = function () { pararPoll(); E.ajTxt = ''; if (E.lote) { E.lote = ''; E.sit = null; abrirEstudio(main); } else { E.aberto = false; desenhar(main); } };
    main.querySelectorAll('[data-gs-elote]').forEach(function (b) { b.onclick = function () { abrirEstudio(main, b.dataset.gsElote); }; });
    var ap = main.querySelector('[data-gs-eaprovar]'); if (ap) ap.onclick = async function () {
      if (E.ocupado) return; E.ocupado = 'aprovar'; E.erro = ''; desenhar(main);
      try { await rpcEst('aprovar', { lote_id: E.lote }); E.msg = 'Aprovada. As fotos estão indo ao site na ordem da prancha, capa em 1º.'; C.toast('Prancha aprovada.'); }
      catch (e) { E.erro = 'Não foi possível aprovar: ' + (e && e.message || e); }
      E.ocupado = ''; lerLote(main);
    };
    var aj = main.querySelector('[data-gs-eajuste]'); if (aj) aj.onclick = async function () {
      var t = (main.querySelector('#gsAjTxt') || {}).value || ''; t = t.trim();
      if (t.length < 3) { C.toast('Escreva o ajuste pelo número da foto.'); return; }
      if (E.ocupado) return; E.ocupado = 'ajuste'; E.erro = ''; E.prog = ''; var antes = E.sit && E.sit.prancha && E.sit.prancha.em; desenhar(main);
      try {
        var d = await rpcEst('ajuste', { lote_id: E.lote, texto: t }), resp = null, fim = Date.now() + 100000;
        while (Date.now() < fim) { await new Promise(function (ok) { setTimeout(ok, 2500); }); var q = await rpcEst('resposta', { pedido: d.pedido }); if (q.pronto) { resp = q.conteudo || {}; break; } }
        if (!resp) throw new Error('o estúdio demorou para responder; confira em instantes');
        if (resp.ok === false) throw new Error(resp.erro || 'o estúdio não entendeu; diga de outro jeito, pelo número da foto');
        E.msg = (resp.resposta || 'Ajustando.') + ' A prancha nova aparece aqui em instantes.'; E.ajTxt = '';
      } catch (e) { E.erro = 'Ajuste: ' + (e && e.message || e); }
      E.ocupado = ''; lerLote(main);
      void antes;
    };
    var ca = main.querySelector('[data-gs-ecancelar]'); if (ca) ca.onclick = async function () {
      if (E.ocupado) return; E.ocupado = 'cancelar';
      try { await rpcEst('cancelar', { lote_id: E.lote }); E.msg = 'Cancelado. As fotos do anúncio não mudaram.'; } catch (e) { E.erro = 'Não foi possível cancelar: ' + (e && e.message || e); }
      E.ocupado = ''; lerLote(main);
    };
  }
  // fotos novas de imóvel já no site pelo estúdio: lote → envio de cada foto ao estúdio → esteira → prancha aqui
  async function enviarEstudio(main, arquivos) {
    if (F.ocupado || !arquivos.length) return;
    if (arquivos.length > 20) { F.erro = 'Pelo estúdio vão até 20 fotos por vez.'; redesenharFotos(main); return; }
    F.ocupado = 'enviar'; F.erro = ''; F.msg = ''; F.prog = 'Abrindo o lote no estúdio…'; redesenharFotos(main);
    var lote = '';
    try {
      var d = await rpcEst('iniciar', { ref: F.ref, n: arquivos.length }); lote = d.lote_id;
      for (var i = 0; i < arquivos.length; i++) {
        F.prog = 'Enviando ao estúdio ' + (i + 1) + ' de ' + arquivos.length + '…'; redesenharFotos(main);
        var jpg = await paraJpeg(arquivos[i]), u = await rpcEst('subir_url', { lote_id: d.lote_id, arquivo: d.arquivos[i] });
        if (!/^https:\/\/jucnlzznbwjthlqqgdlz\.supabase\.co\//.test(u.url)) throw new Error('endereço de envio inesperado');
        var r = await fetch(u.url, { method: 'PUT', headers: { 'content-type': 'image/jpeg', 'x-upsert': 'true' }, body: jpg });
        if (!r.ok) throw new Error('envio ' + r.status);
      }
      F.prog = 'Ligando a esteira do estúdio…'; redesenharFotos(main);
      await rpcEst('rodar', { lote_id: d.lote_id });
      F.ocupado = ''; F.msg = 'Fotos no estúdio. A prancha fica pronta em alguns minutos; acompanhe em Estúdio · pranchas.' + (d.espelho ? ' Atenção: o estúdio muda só o anúncio principal; o de locação deste imóvel fica com as fotos de hoje.' : ''); redesenharFotos(main);
      C.toast('Fotos enviadas ao estúdio.');
      abrirEstudio(main, d.lote_id);
    } catch (e) {
      if (lote) { try { await rpcEst('cancelar', { lote_id: lote }); } catch (x) { } }
      F.ocupado = ''; F.arquivos = arquivos; F.erro = 'Estúdio: ' + (e && e.message || e) + '. As fotos escolhidas continuam aqui para tentar de novo.'; redesenharFotos(main);
    }
  }


  /* ---------- cadastros e pedidos dos corretores (fatia 5, 30/11/2026) ----------
     Pedido do Cleiton (30/11, 13h00): o Nícollas e o William acompanham aqui o que os corretores mandam pela Vivian, pelo app e
     pela pasta do Drive (cadastros de imóvel novo, com ficha, fotos, documentos e progresso, e os pedidos do site), e daqui
     cobram o corretor (tarefa no app dele, que a Vivian avisa) e pedem ao Claude (do Cleiton, do William e do Nícollas o pedido
     aciona o Claude na hora, pela função gestao-claude-disparo; dos demais, passa pelo sim do Cleiton). Só pelas funções site_gestao_cadastros, site_gestao_cobrar e site_gestao_pedir_claude (diretoria).
     Nenhum dado de proprietário vem do banco. */
  var P = { aberto: false, aba: 'cad', filtro: 'dir', pfiltro: 'abertos', dados: null, erro: '', msg: '', ocupado: '', form: null, pg: 0, contados: null };
  var dh = function (s) { if (!s) return ''; var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/); return m ? m[3] + '/' + m[2] + (m[4] ? ' ' + m[4] + ':' + m[5] : '') : ''; };
  var TIPO_PED = { alteracao_imovel: 'Alteração de imóvel', publicar_cadastro: 'Publicar cadastro', publicar_anuncio: 'Publicar anúncio', aviso_imovel: 'Aviso sobre imóvel', claude: 'Pedido para o Claude' };
  var ST_PED = { pendente: ['esperando decisão', 'fora'], aprovado: ['aprovado, em execução', 'fora'], aguardando_corretor: ['esperando o corretor', 'fora'],
    aguardando_ok: ['esperando OK', 'fora'], concluido: ['concluído', 'no'], recusado: ['recusado', ''], cancelado: ['cancelado', ''] };
  var MSGP = { escreva_o_recado: 'Escreva o recado ao corretor.', cadastro_nao_encontrado: 'Cadastro não encontrado.', corretor_nao_encontrado: 'O corretor deste cadastro não está ativo.',
    cobrado_ha_pouco: 'Este corretor já foi cobrado deste cadastro nas últimas 2 horas.', descreva_o_pedido: 'Descreva o pedido com um pouco mais de detalhe.',
    so_aprovadores: 'Só o Cleiton, o William ou o Nícollas decidem pedidos.', pedido_nao_encontrado: 'Pedido não encontrado.', ja_decidido: 'Este pedido já foi decidido. Atualize a tela.',
    tipo_nao_permitido: 'Este tipo de pedido se decide pela Vivian.', pela_vivian: 'Este pedido traz fotos: aprove pela Vivian.', escreva_o_motivo: 'Escreva o motivo.',
    diretor_sem_cadastro: 'Seu acesso não está ligado a um cadastro de corretor.', pedido_repetido: 'Este mesmo pedido acabou de ser registrado.' };
  // situação do cadastro em palavras: no ar > recusado > aprovado > enviado > rascunho
  function sitCad(x) {
    if (x.anuncio && x.anuncio.status === 'publicado') return ['no', 'No ar'];
    if (x.no_site_ref) return ['no', 'No ar']; // o próprio código do cadastro já está no site (casos AP420 e CA238)
    if (x.decisao === 'recusada') return ['', 'Recusado'];
    if (x.status === 'cancelada') return ['', 'Cancelado'];
    if (x.anuncio) return ['fora', x.anuncio.status === 'aguardando_documentos' ? 'Aprovado · faltam documentos' : 'Aprovado · ' + String(x.anuncio.status || '').replace(/_/g, ' ')];
    if (x.decisao === 'aprovada') return ['fora', 'Aprovado'];
    if (x.decisao === 'complemento') return ['fora', 'Devolvido para completar'];
    if (x.status === 'pendente') return ['fora', 'Enviado · esperando a diretoria'];
    return ['fora', 'Rascunho · com o corretor'];
  }
  // grupos (23/12/2026, rodada 3): com a diretoria, com o corretor, parado há mais de 14 dias, no ar e encerrado
  function diasCad(x) { var d = new Date(String(x.atualizado_em || x.criado_em || '')); return isNaN(d) ? 0 : Math.floor((Date.now() - d.getTime()) / 864e5); }
  function grupoCad(x) {
    var s = sitCad(x)[1];
    if (s === 'No ar') return 'ar';
    if (s === 'Recusado' || s === 'Cancelado') return 'enc';
    if (/^(Aprovado|Enviado)/.test(s)) return 'dir';
    return diasCad(x) > 14 ? 'par' : 'cor';
  }
  function cadNoAr(x) { return x.anuncio && x.anuncio.status === 'publicado' ? x.anuncio.ref : x.no_site_ref || ''; }
  async function carregarPedidos(main) {
    P.erro = '';
    try {
      var r = await C.sb.rpc('site_gestao_cadastros');
      if (r.error) throw new Error(r.error.message || 'o banco recusou');
      if (!r.data || !r.data.ok) throw new Error('resposta vazia');
      P.dados = r.data;
    } catch (e) { P.erro = 'Não foi possível ler os cadastros e pedidos: ' + (e && e.message || e); }
    if (P.aberto) desenhar(main);
    contarPedidos(main);
  }
  function contarPedidos(main) {
    var d = P.dados; if (!d) return;
    P.contados = (d.cadastros || []).filter(function (x) { return grupoCad(x) === 'dir'; }).length;
    var b = main.querySelector('[data-gs-pedidos]'); if (b) b.textContent = 'Cadastros e pedidos · ' + P.contados;
    var rs = main.querySelector('#gsResumoCad'); if (rs) { rs.innerHTML = resumoCadHtml(); ligarResumo(main); }
  }
  // 30/11/2026 (.30.2): resumo dos cadastros na tela principal, para quem não acha o botão (caso do William)
  function resumoCadHtml() {
    var d = P.dados, cad = d ? d.cadastros || [] : [], ped = d ? d.pedidos || [] : [];
    var nG = function (g) { return cad.filter(function (x) { return grupoCad(x) === g; }).length; };
    var nPed = ped.filter(function (p) { return ['pendente', 'aprovado', 'aguardando_corretor', 'aguardando_ok'].indexOf(p.status) >= 0; }).length;
    var linha = d ? nG('dir') + ' cadastro' + (nG('dir') === 1 ? '' : 's') + ' com a diretoria · ' + nG('cor') + ' com o corretor · ' + nG('par') + ' parado' + (nG('par') === 1 ? '' : 's') + ' há mais de 14 dias · ' + nPed + ' pedido' + (nPed === 1 ? '' : 's') + ' do site em aberto'
      : (P.erro ? 'Não deu para ler agora. Abra para tentar de novo.' : 'Carregando…');
    return '<div><b>Cadastros e pedidos dos corretores</b><span class="s">' + esc(linha) + '</span>' +
      '<span class="s gs-so-pc">É aqui que você vê o que falta em cada cadastro, cobra o corretor e pede ao Claude.</span></div>' +
      '<div class="linha-acoes"><button class="btn pri" data-gs-pedidos2>Abrir cadastros e pedidos</button><button class="btn gs-so-pc" data-gs-guia2>Como fazer</button></div>';
  }
  function ligarResumo(main) {
    var a = main.querySelector('[data-gs-pedidos2]'); if (a) a.onclick = function () { abrirPedidos(main); };
    var g = main.querySelector('[data-gs-guia2]'); if (g) g.onclick = function () { abrirGuia(main); };
  }
  function abrirPedidos(main) { P.aberto = true; P.msg = ''; P.form = null; desenhar(main); window.scrollTo(0, 0); carregarPedidos(main); }
  function formHtml(chave, rotulo, valor, botao) {
    var dis = P.ocupado ? ' disabled' : '';
    return '<div class="gs-lin" data-gs-form="' + esc(chave) + '"><label class="inteira">' + esc(rotulo) + '<textarea rows="3" maxlength="1400" data-gs-ptxt' + dis + '>' + esc(valor || '') + '</textarea></label></div>' +
      '<div class="linha-acoes" style="margin-top:8px"><button class="btn pri" data-gs-penviar="' + esc(chave) + '"' + dis + '>' + (P.ocupado ? 'Enviando…' : botao) + '</button><button class="btn" data-gs-pcancelar' + dis + '>Cancelar</button></div>';
  }
  function cartaoCad(x) {
    var sc = sitCad(x), f = x.fotos || {}, falt = x.faltantes || [], chave = x.painel + '|' + x.sol_id;
    var titulo = [x.tipo, x.condominio, x.unidade].filter(Boolean).join(' · ') || 'Imóvel novo';
    var local = [x.bairro, x.finalidade].filter(Boolean).join(' · ');
    var nFotosUni = (f.app || 0) + (f.vivian || 0) + (f.drive || 0), nLazer = (f.lazer || 0) + (f.lazer_drive || 0);
    var fotos = nFotosUni + ' do imóvel' + (nLazer ? ' + ' + nLazer + ' do lazer' : '') +
      '<span class="s" style="display:block">app ' + (f.app || 0) + ' · Vivian ' + (f.vivian || 0) + ' · Drive ' + (f.drive || 0) + (f.lazer_drive ? ' (+' + f.lazer_drive + ' lazer)' : '') + '</span>';
    var drive = x.drive_url ? (x.drive_lido_em ? 'Lida pela Vivian em ' + dh(x.drive_lido_em) : 'A Vivian ainda não leu a pasta') : 'Sem pasta no Drive';
    var est = x.estudio ? 'Lote ' + (x.estudio.prontas || 0) + '/' + (x.estudio.total || 0) + ' · ' + esc(String(x.estudio.status || '')) + ' · ' + dh(x.estudio.em) : 'Ainda não passou pelo estúdio';
    var vivo = ['dir', 'cor', 'par'].indexOf(grupoCad(x)) >= 0, dias = diasCad(x); // no ar ou encerrado: nem cobra nem publica
    var acoes = '<div class="linha-acoes" style="margin-top:12px">' +
      (x.drive_url ? '<a class="btn" href="' + esc(x.drive_url) + '" target="_blank" rel="noopener noreferrer">Pasta no Drive</a>' : '') +
      (cadNoAr(x) ? '<a class="btn" href="https://www.viverenapraia.com.br/imovel/' + encodeURIComponent(String(cadNoAr(x)).toLowerCase()) + '" target="_blank" rel="noopener noreferrer">Ver no site</a>' : '') +
      (vivo && (x.status === 'pendente' || x.decisao === 'aprovada' || x.anuncio) ? '<button class="btn pri" data-gs-ppub="' + esc(chave) + '">' + (x.decisao === 'aprovada' || x.anuncio ? 'Publicar no site' : 'Aprovar e publicar') + '</button>' : '') +
      (vivo ? '<button class="btn" data-gs-pcobrar="' + esc(chave) + '">Cobrar o corretor</button>' : '') +
      '<button class="btn" data-gs-pclaude="' + esc(x.ref || '') + '" data-gs-pchave="' + esc(chave) + '">Pedir ao Claude</button></div>';
    var form = '';
    if (P.form && P.form.chave === chave) form = P.form.tipo === 'cobrar'
      ? formHtml('cobrar', 'Recado ao ' + String(x.corretor || 'corretor').split(' ')[0] + ' (vira tarefa no app dele, e a Vivian avisa; a lista do que falta vai junto)', P.form.texto, 'Enviar ao corretor')
      : formHtml('claude', 'O que o Claude deve fazer no ' + (x.ref || 'cadastro') + '? (pedido do Cleiton, do William e do Nícollas aciona o Claude na hora; dos demais, passa pelo sim do Cleiton)', P.form.texto, 'Enviar ao Claude');
    return '<div class="cartao gs-pc">' +
      '<div class="gs-pc-cab"><div><h3>' + esc(x.ref || 'Imóvel novo') + ' <span class="gs-sit ' + sc[0] + '">' + esc(sc[1]) + '</span></h3>' +
        '<p class="s">' + esc(titulo) + (local ? ' · ' + esc(local) : '') + '</p></div>' +
        '<div class="gs-pc-quem"><b>' + esc(x.corretor || '—') + '</b><span class="s">atualizado em ' + (dh(x.atualizado_em) || '—') + (vivo && dias > 14 ? ' · parado há ' + dias + ' dias' : '') + '</span></div></div>' +
      '<div class="gs-pc-grade">' +
        '<div><span class="s">Falta no cadastro</span><b>' + (falt.length ? falt.length + ' ite' + (falt.length === 1 ? 'm' : 'ns') : 'nada') + '</b></div>' +
        '<div><span class="s">Fotos</span><b>' + fotos + '</b></div>' +
        '<div><span class="s">Documentos</span><b>' + (x.docs || 0) + '</b><span class="s" style="display:block">' + esc(drive) + '</span></div>' +
        '<div><span class="s">Estúdio</span><b>' + est + '</b>' + (x.cobrado_em ? '<span class="s" style="display:block">Cobrado em ' + dh(x.cobrado_em) + '</span>' : '') + '</div>' +
      '</div>' +
      (falt.length ? '<details class="gs-pc-falt"><summary class="s">Ver o que falta</summary><ul>' + falt.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></details>' : '') +
      (x.no_site_ref && !(x.anuncio && x.anuncio.status === 'publicado') ? '<p class="gs-hist">Este imóvel já está no site com o código <b>' + esc(x.no_site_ref) + '</b>' + (x.anuncio ? '; o anúncio ' + esc(x.anuncio.ref) + ', criado para ele, não precisa ser publicado' : '') + '.</p>' : '') +
      (x.decisao_resposta ? '<p class="gs-hist">Resposta da diretoria: ' + esc(x.decisao_resposta) + '</p>' : '') +
      acoes + form + '</div>';
  }
  /* 23/12/2026 (rodada 3, G10): o pedido em aberto traz o botão de decidir ou diz com quem está. Quem decide é o banco
     (site_gestao_pedido_decidir: só Cleiton, William e Nícollas). Alteração aprovada entra na base na hora. */
  function decidivel(p) {
    var d = P.dados || {}, ab = p.status, espera = ab === 'pendente' || ab === 'aguardando_corretor';
    if (['pendente', 'aprovado', 'aguardando_corretor', 'aguardando_ok'].indexOf(ab) < 0) return { b: [], t: '' };
    if (p.tipo === 'claude' && espera) return { b: [], t: 'Espera o sim do Cleiton, que responde à Vivian: "aprovo ' + p.id + '".' };
    if (!d.aprovador) return { b: [], t: 'Quem decide é o Cleiton, o William ou o Nícollas.' };
    if (p.tipo === 'claude') return { b: ['concluir'], t: 'Com o Claude' + (p.decidido_em ? ' desde ' + dh(p.decidido_em).slice(0, 5) : '') + '.' };
    if (p.pela_vivian && espera) return { b: ['recusar'], t: 'Traz fotos: para aprovar, responda à Vivian "aprovo ' + p.id + '".' };
    if (espera && (p.tipo === 'alteracao_imovel' || p.tipo === 'publicar_anuncio')) return { b: ['aprovar', 'recusar'], t: '' };
    if (espera) return { b: ['concluir', 'recusar'], t: p.tipo === 'aviso_imovel' ? 'Confira o anúncio, acerte o que for preciso e marque como resolvido.' : '' };
    return { b: ['concluir'], t: 'Aprovado; falta executar.' };
  }
  var ROT_DEC = { aprovar: 'Aprovar', recusar: 'Recusar', concluir: 'Marcar como resolvido' };
  function acoesPed(p) {
    var q = decidivel(p), dis = P.ocupado ? ' disabled' : '';
    return '<div class="gs-ped-ac"><div class="linha-acoes">' + (p.link ? '<a class="btn" href="' + esc(p.link) + '" target="_blank" rel="noopener noreferrer">Abrir</a>' : '') +
      (p.imovel && p.tipo !== 'claude' ? '<button class="btn" data-gs-pabrir="' + esc(p.imovel) + '">Abrir o anúncio</button>' : '') +
      q.b.map(function (a) { return '<button class="btn' + (a === 'recusar' ? '' : ' pri') + '" data-gs-pdec="' + a + '" data-id="' + esc(p.id) + '"' + dis + '>' + ROT_DEC[a] + '</button>'; }).join('') + '</div>' +
      (q.t ? '<span class="s">' + esc(q.t) + '</span>' : '') + '</div>';
  }
  function formPed(p) {
    var f = P.form; if (!f || f.chave !== 'ped' + p.id) return '';
    var rot = f.acao === 'aprovar' ? 'Aprovar o pedido nº ' + p.id + '? ' + (p.tipo === 'publicar_anuncio' ? 'O anúncio vai ao ar no site.' : 'A mudança entra no site na hora.') + ' Observação (opcional)'
      : f.acao === 'recusar' ? 'Motivo da recusa (vira tarefa no app do corretor, e a Vivian avisa)' : 'O que foi feito (fica registrado no pedido)';
    return '<tr class="gs-ped-form"><td colspan="6">' + formHtml(f.chave, rot, f.texto, ROT_DEC[f.acao]) + '</td></tr>';
  }
  function linhaPed(p) {
    var st = ST_PED[p.status] || [p.status || '—', ''];
    return '<tr><td class="c-nome"><b>nº ' + esc(p.id) + '</b><span class="s" style="display:block">' + esc(TIPO_PED[p.tipo] || p.tipo) + '</span></td>' +
      '<td data-r="Quem">' + esc(p.corretor || '—') + '</td>' +
      '<td data-r="Pedido" class="gs-pd-res">' + (p.imovel ? '<b>' + esc(String(p.imovel).replace(/_[VAT]$/, '')) + '</b> · ' : '') + esc(p.resumo || '') +
        (p.resultado ? '<details><summary class="s">Resultado</summary><p class="gs-hist">' + esc(p.resultado) + '</p></details>' : '') +
        (p.motivo ? '<p class="gs-hist">Motivo: ' + esc(p.motivo) + '</p>' : '') + '</td>' +
      '<td data-r="Situação"><span class="gs-sit ' + st[1] + '">' + esc(st[0]) + '</span>' + (p.decidido_por ? '<span class="s" style="display:block">por ' + esc(String(p.decidido_por).split(' ')[0]) + '</span>' : '') + '</td>' +
      '<td data-r="Criado">' + (dh(p.criado_em) || '—') + '</td>' +
      '<td class="c-acoes">' + acoesPed(p) + '</td></tr>' + formPed(p);
  }
  function desenharPedidos(main) {
    var d = P.dados, cad = d ? d.cadastros || [] : [], ped = d ? d.pedidos || [] : [];
    var volta = '<div class="linha-acoes" style="margin-bottom:12px"><button class="btn" data-gs-pvolta>‹ Voltar à lista</button></div>';
    var topo = (P.erro ? '<div class="msg erro" style="margin-bottom:10px">' + esc(P.erro) + '</div>' : '') + (P.msg ? '<div class="msg ok" style="margin-bottom:10px">' + esc(P.msg) + '</div>' : '');
    var nG = { dir: 0, cor: 0, par: 0, ar: 0, enc: 0 }; cad.forEach(function (x) { nG[grupoCad(x)]++; });
    var abertos = function (p) { return ['pendente', 'aprovado', 'aguardando_corretor', 'aguardando_ok'].indexOf(p.status) >= 0; };
    var nAb = ped.filter(abertos).length;
    var abas = '<div class="gs-chips" role="tablist" aria-label="O que ver">' +
      '<button type="button" class="gs-chip" data-gs-paba="cad" aria-pressed="' + (P.aba === 'cad') + '">Cadastros de imóvel novo · ' + cad.length + '</button>' +
      '<button type="button" class="gs-chip" data-gs-paba="ped" aria-pressed="' + (P.aba === 'ped') + '">Pedidos do site · ' + nAb + ' em aberto</button></div>';
    var corpo;
    if (!d) corpo = P.erro ? '' : '<div class="vazio">Carregando os cadastros e pedidos…</div>';
    else if (P.aba === 'cad') {
      var fil = [['dir', 'Com a diretoria', nG.dir], ['cor', 'Com o corretor', nG.cor], ['par', 'Parados há mais de 14 dias', nG.par], ['ar', 'No ar', nG.ar], ['enc', 'Encerrados', nG.enc], ['', 'Todos', cad.length]].map(function (c) {
        return '<button type="button" class="gs-chip" data-gs-pfil="' + c[0] + '" aria-pressed="' + (P.filtro === c[0]) + '">' + c[1] + ' · ' + c[2] + '</button>'; }).join('');
      var L = cad.filter(function (x) { return !P.filtro || grupoCad(x) === P.filtro; });
      corpo = '<div class="gs-chips" role="group" aria-label="Situação do cadastro">' + fil + '</div>' +
        (L.length ? L.map(cartaoCad).join('') : '<p class="s">Nenhum cadastro neste filtro.</p>');
    } else {
      var pf = [['abertos', 'Em aberto', nAb], ['concluidos', 'Concluídos', ped.filter(function (p) { return p.status === 'concluido'; }).length], ['', 'Todos', ped.length]].map(function (c) {
        return '<button type="button" class="gs-chip" data-gs-ppfil="' + c[0] + '" aria-pressed="' + (P.pfiltro === c[0]) + '">' + c[1] + ' · ' + c[2] + '</button>'; }).join('');
      var LP = ped.filter(function (p) { return !P.pfiltro || (P.pfiltro === 'abertos' ? abertos(p) : p.status === 'concluido'); });
      var nPg = Math.max(1, Math.ceil(LP.length / G.por)); if (P.pg > nPg - 1) P.pg = nPg - 1;
      var nav = LP.length > 50 ? '<div class="linha-acoes" style="margin:8px 0;align-items:center"><button class="btn" data-gs-ppg="-1"' + (P.pg ? '' : ' disabled') + '>‹ Anterior</button>' +
        '<span class="s" style="display:inline">' + (P.pg * G.por + 1) + '–' + Math.min(LP.length, (P.pg + 1) * G.por) + ' de ' + LP.length + '</span>' +
        '<button class="btn" data-gs-ppg="1"' + (P.pg < nPg - 1 ? '' : ' disabled') + '>Próxima ›</button>' +
        '<label class="s gs-por">Por página <select data-gs-por>' + [50, 100].map(function (n) { return '<option' + (G.por === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label></div>' : '';
      corpo = '<div class="gs-chips" role="group" aria-label="Situação do pedido">' + pf + '</div>' +
        '<p class="s">Alterações de imóvel, publicações, avisos e pedidos para o Claude dos últimos 45 dias. A busca no Captei fica de fora, porque traz dados de proprietário.</p>' + nav +
        (LP.length ? '<div class="lista-acessos gs-larg"><table class="ac"><thead><tr><th>Pedido</th><th>Quem</th><th>O quê</th><th>Situação</th><th>Criado</th><th></th></tr></thead><tbody>' +
          LP.slice(P.pg * G.por, (P.pg + 1) * G.por).map(linhaPed).join('') + '</tbody></table></div>' : '<p class="s">Nenhum pedido neste filtro.</p>') + nav;
    }
    var geral = P.form && P.form.chave === '_geral' ? '<div class="cartao" style="margin-bottom:12px">' + formHtml('claude', 'O que o Claude deve fazer no site? (pedido do Cleiton, do William e do Nícollas aciona o Claude na hora; dos demais, passa pelo sim do Cleiton)', P.form.texto, 'Enviar ao Claude') + '</div>' : '';
    main.innerHTML = volta + '<div class="cartao gs-topo"><div><h3>Cadastros e pedidos dos corretores</h3><p class="s">O que os corretores mandam pela Vivian, pelo app e pela pasta do Drive: ficha, fotos, documentos e o andamento de cada pedido. Daqui você cobra o corretor ou pede ao Claude.</p></div>' +
      '<div class="linha-acoes"><button class="btn" data-gs-pgeral>Pedir ao Claude</button><button class="btn" data-gs-guia>Como fazer</button><button class="btn" data-gs-patualizar>Atualizar</button></div></div>' +
      topo + geral + abas + corpo + '<p class="s" style="margin-top:16px">' + VERSAO + (d && d.lido_em ? ' · lido às ' + esc(String(d.lido_em).slice(11, 16)) : '') + '</p>';
    ligarPedidos(main);
  }
  function ligarPedidos(main) {
    var v = main.querySelector('[data-gs-pvolta]'); if (v) v.onclick = function () { P.aberto = false; P.form = null; P.msg = ''; desenhar(main); };
    var at = main.querySelector('[data-gs-patualizar]'); if (at) at.onclick = function () { P.msg = ''; carregarPedidos(main); };
    var gg = main.querySelector('[data-gs-guia]'); if (gg) gg.onclick = function () { abrirGuia(main); };
    var ge = main.querySelector('[data-gs-pgeral]'); if (ge) ge.onclick = function () { P.form = { chave: '_geral', tipo: 'claude', ref: '', texto: '' }; P.msg = ''; desenhar(main); };
    main.querySelectorAll('[data-gs-paba]').forEach(function (b) { b.onclick = function () { P.aba = b.dataset.gsPaba; P.pg = 0; desenhar(main); }; });
    main.querySelectorAll('[data-gs-pfil]').forEach(function (b) { b.onclick = function () { P.filtro = b.dataset.gsPfil; desenhar(main); }; });
    main.querySelectorAll('[data-gs-ppfil]').forEach(function (b) { b.onclick = function () { P.pfiltro = b.dataset.gsPpfil; P.pg = 0; desenhar(main); }; });
    main.querySelectorAll('[data-gs-ppg]').forEach(function (b) { b.onclick = function () { P.pg = Math.max(0, P.pg + Number(b.dataset.gsPpg)); desenhar(main); window.scrollTo(0, 0); }; });
    main.querySelectorAll('[data-gs-por]').forEach(function (s) { s.onchange = function () { G.por = Number(s.value); P.pg = 0; try { localStorage.setItem('gestaoSite.por', String(G.por)); } catch (e) { } desenhar(main); }; });
    main.querySelectorAll('[data-gs-pcobrar]').forEach(function (b) { b.onclick = function () {
      var x = (P.dados.cadastros || []).filter(function (c) { return c.painel + '|' + c.sol_id === b.dataset.gsPcobrar; })[0]; if (!x) return;
      P.form = { chave: b.dataset.gsPcobrar, tipo: 'cobrar', texto: 'Oi, ' + String(x.corretor || '').split(' ')[0] + '! Para o anúncio do ' + (x.ref || 'imóvel') + ' ir ao ar, ainda faltam itens do cadastro. Pode completar pela Vivian ou pela pasta do Drive?' };
      P.msg = ''; desenhar(main);
    }; });
    main.querySelectorAll('[data-gs-pabrir]').forEach(function (b) { b.onclick = function () { P.aberto = false; P.form = null; abrirImovel(main, b.dataset.gsPabrir); }; });
    main.querySelectorAll('[data-gs-pdec]').forEach(function (b) { b.onclick = function () { P.form = { chave: 'ped' + b.dataset.id, tipo: 'decidir', id: Number(b.dataset.id), acao: b.dataset.gsPdec, texto: '' }; P.msg = ''; P.erro = ''; desenhar(main); }; });
    main.querySelectorAll('[data-gs-ppub]').forEach(function (b) { b.onclick = function () { var k = b.dataset.gsPpub.split('|'), x = (P.dados.cadastros || []).filter(function (c) { return c.painel === k[0] && c.sol_id === k[1]; })[0]; abrirPublicar(main, k[0], k[1]); PB.drive = x && x.drive_url || ''; desenhar(main); }; });
    main.querySelectorAll('[data-gs-pclaude]').forEach(function (b) { b.onclick = function () { P.form = { chave: b.dataset.gsPchave, tipo: 'claude', ref: b.dataset.gsPclaude, texto: '' }; P.msg = ''; desenhar(main); }; });
    var tx = main.querySelector('[data-gs-ptxt]'); if (tx) { tx.oninput = function () { if (P.form) P.form.texto = tx.value; }; if (!P.ocupado) tx.focus(); }
    var ca = main.querySelector('[data-gs-pcancelar]'); if (ca) ca.onclick = function () { P.form = null; desenhar(main); };
    var en = main.querySelector('[data-gs-penviar]'); if (en) en.onclick = async function () {
      if (P.ocupado || !P.form) return;
      var f = P.form, t = String(f.texto || '').trim();
      if (f.tipo === 'decidir') { decidirPed(main, f, t); return; }
      if (t.length < (f.tipo === 'cobrar' ? 3 : 10)) { C.toast(f.tipo === 'cobrar' ? 'Escreva o recado.' : 'Descreva o pedido.'); return; }
      P.ocupado = f.tipo; P.erro = ''; desenhar(main);
      try {
        var r;
        if (f.tipo === 'cobrar') { var k = f.chave.split('|'); r = await C.sb.rpc('site_gestao_cobrar', { p_painel: k[0], p_sol: k[1], p_texto: t }); }
        else r = await C.sb.rpc('site_gestao_pedir_claude', { p_ref: f.ref || '', p_texto: t });
        if (r.error) throw new Error(r.error.message || 'o banco recusou');
        if (!r.data || !r.data.ok) throw new Error(MSGP[r.data && r.data.motivo] || (r.data && r.data.motivo) || 'recusado');
        P.msg = f.tipo === 'cobrar' ? 'Tarefa criada no app do corretor para ' + r.data.quando + '. A Vivian avisa no WhatsApp quando ele estiver com a conversa aberta.'
          : 'Pedido nº ' + r.data.pedido + (r.data.status === 'aprovado' ? ' enviado ao Claude, que começa em instantes. O resultado aparece em Pedidos do site.' : ' registrado. Ele vai para a aprovação do Cleiton, e o sim dele aciona o Claude.');
        P.form = null; C.toast(f.tipo === 'cobrar' ? 'Corretor cobrado.' : 'Pedido registrado.');
        P.ocupado = ''; await carregarPedidos(main); return;
      } catch (e) { P.erro = (f.tipo === 'cobrar' ? 'Cobrança: ' : 'Pedido ao Claude: ') + (e && e.message || e); }
      P.ocupado = ''; desenhar(main);
    };
  }

  async function decidirPed(main, f, t) {
    if (f.acao !== 'aprovar' && t.length < 3) { C.toast(f.acao === 'recusar' ? 'Escreva o motivo da recusa.' : 'Escreva o que foi feito.'); return; }
    P.ocupado = 'decidir'; P.erro = ''; desenhar(main);
    try {
      var r = await C.sb.rpc('site_gestao_pedido_decidir', { p_id: f.id, p_acao: f.acao, p_texto: t || null });
      if (r.error) throw new Error(r.error.message || 'o banco recusou');
      if (!r.data || !r.data.ok) throw new Error(MSGP[r.data && r.data.motivo] || (r.data && r.data.motivo) || 'recusado');
      P.msg = 'Pedido nº ' + f.id + (f.acao === 'recusar' ? ' recusado.' + (r.data.tarefa ? ' O corretor recebe a tarefa com o motivo.' : '') : f.acao === 'concluir' ? ' marcado como resolvido.'
        : r.data.status === 'concluido' ? ' aprovado e aplicado. O site se atualiza em 5 a 10 minutos.' : ' aprovado.');
      P.form = null; C.toast(P.msg);
    } catch (e) { P.erro = 'Pedido nº ' + f.id + ': ' + (e && e.message || e); }
    P.ocupado = ''; await carregarPedidos(main);
  }

  /* ---------- aprovar e publicar um cadastro (21/12/2026, sessão "VIS · Construção - Gestor do site sem Vivian") ----------
     Pedido do Cleiton (21/12): com a Vivian fora do ar, o William (e o Nícollas) levam o cadastro de imóvel novo ao site do começo
     ao fim aqui, sem Claude e sem Vivian: completar o essencial (bairro, condomínio, unidade), aprovar, subir as fotos com a marca
     VIVERE (capa escolhida) e pôr no ar. Documentos não seguram o anúncio (16/12); o OK do corretor é marcado aqui quando o
     corretor não é quem publica (17/12). Só pela função site_gestao_publicar (ver, completar, aprovar, foto, publicar), que
     confere no banco se quem pede é Cleiton, William ou Nícollas. Fotos: uma chamada por foto, 3 de cada vez (limite da função
     site-fotos-publicar); o andamento vem por site_gestao_fotos('resultado'). */
  var PB = null; // { painel, sol, d, erro, msg, ocupado, prog, form, sel, capa, ajuste, okCor, mini }
  var MSGPB = { so_aprovadores: 'Só o Cleiton, o William ou o Nícollas aprovam e publicam cadastro.', cadastro_nao_encontrado: 'Cadastro não encontrado.',
    faltam_essenciais: 'Falta o essencial do site', nao_enviado: 'O corretor ainda não enviou este cadastro (está em rascunho).',
    anuncio_nao_criado: 'O anúncio não foi criado; tente de novo em 1 minuto.', aprove_primeiro: 'Aprove o cadastro primeiro.',
    foto_nao_encontrada: 'Foto não encontrada no cadastro.', limite_de_fotos: 'O anúncio já tem 40 fotos, o máximo.', ja_no_site: 'Este imóvel já está no site com o próprio código; publicar de novo criaria um anúncio repetido.', caminho_invalido: 'A foto não chegou ao servidor; envie de novo.', posicao_invalida: 'Posição de foto inválida.',
    sem_fotos: 'Suba as fotos antes de publicar.', precisa_ok_corretor: 'Marque que o corretor conferiu e deu o OK.', ja_publicado: 'O anúncio já está no ar.',
    nada_a_completar: 'Preencha ao menos um campo.', valor_invalido: 'Confira o valor: só números, ex.: 850.000,00.', celular_invalido: 'Confira o celular do proprietário: DDD e número.', ja_no_imobibrasil: 'Este imóvel parece já estar no site com outro código. Peça ao Claude para conferir.' };
  async function rpcPB(acao, dados) {
    var r = await C.sb.rpc('site_gestao_publicar', { p_painel: PB.painel, p_sol: PB.sol, p_acao: acao, p_dados: dados || {} });
    if (r.error) throw new Error(r.error.message || 'o banco recusou');
    if (!r.data || !r.data.ok) {
      var m = r.data && r.data.motivo;
      throw new Error((MSGPB[m] || m || 'recusado') + (m === 'faltam_essenciais' && r.data.essenciais ? ': ' + r.data.essenciais.join(', ') : ''));
    }
    return r.data;
  }
  async function abrirPublicar(main, painel, sol) {
    PB = { painel: painel, sol: sol, d: null, erro: '', msg: '', ocupado: '', prog: '', form: {}, sel: null, capa: '', ajuste: false, okCor: false, mini: {}, extra: [] };
    desenhar(main); window.scrollTo(0, 0); await lerPB(main);
  }
  async function lerPB(main) {
    var eu = PB;
    try {
      var d = await rpcPB('ver'); if (PB !== eu) return;
      PB.d = d;
      var fs = d.fotos || [];
      if (!PB.sel) { PB.sel = {}; fs.slice(0, 40).forEach(function (f) { PB.sel[f.k] = true; }); PB.capa = fs.length ? fs[0].k : ''; }
    } catch (e) { if (PB === eu) PB.erro = 'Não foi possível abrir o cadastro: ' + (e && e.message || e); }
    if (PB === eu) { desenhar(main); miniaturasPB(main); if (PB.d && PB.d.anuncio && !(PB.d.anuncio.fotos_site > 0) && PB.d.fotos_drive && !PB.drvVez) puxarDrive(main); }
  }
  async function miniaturasPB(main) {
    var eu = PB; if (!PB || !PB.d) return;
    var cams = (PB.d.fotos || []).map(function (f) { return f.caminho; }).filter(function (c) { return c && !PB.mini[c]; });
    if (!cams.length) return;
    try {
      var r = await C.sb.storage.from('pedidos-anexos').createSignedUrls(cams, 3600);
      if (PB !== eu) return;
      (r.data || []).forEach(function (x) { if (x && x.signedUrl && x.path) PB.mini[x.path] = x.signedUrl; });
      desenhar(main);
    } catch (e) { /* sem miniatura: fica o número */ }
  }
  // fotos do cadastro (app e Vivian) mais as escolhidas aqui, do aparelho ou da pasta do Drive (23/12/2026, G09)
  function fotosPB() { return (PB.d && PB.d.fotos || []).concat(PB.extra); }
  function ordemPB() { // capa em 1º, depois as marcadas na ordem do cadastro (unidade, depois lazer)
    var fs = fotosPB().filter(function (f) { return PB.sel[f.k]; });
    var capa = fs.filter(function (f) { return f.k === PB.capa; });
    return capa.concat(fs.filter(function (f) { return f.k !== PB.capa; })).slice(0, 40);
  }
  function passoPB(n, titulo, feito, corpo) {
    return '<div class="cartao gs-pb-passo' + (feito ? ' ok' : '') + '"><h3><span class="gs-pb-n">' + (feito ? '✓' : n) + '</span>' + esc(titulo) + '</h3>' + corpo + '</div>';
  }
  async function miniExtra(main) { // miniatura em data: (a política do app não aceita blob: em imagem)
    var pb = PB;
    for (var i = 0; i < pb.extra.length; i++) { var x = pb.extra[i]; if (x.url) continue;
      try { var b = await createImageBitmap(x.arquivo), e = Math.min(1, 480 / b.width), c = document.createElement('canvas'); c.width = Math.round(b.width * e); c.height = Math.round(b.height * e);
        c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); x.url = c.toDataURL('image/jpeg', 0.7); if (b.close) b.close(); } catch (er) { x.url = 'data:,'; } }
    if (PB === pb && !pb.ocupado) desenhar(main);
  }
  // fotos da pasta do Drive do cadastro (23/12/2026, rodada 4): entram sozinhas quando o passo 3 abre; o servidor confere quem pede
  async function chamarDrive(corpo) {
    var r = await C.sb.functions.invoke('whatsapp-agente?acao=fotos_drive', { body: Object.assign({ painel: PB.painel, sol: PB.sol }, corpo || {}) }), d = r.data;
    if (r.error) { try { d = await r.error.context.json(); } catch (e) { d = null; }
      throw new Error({ so_aprovadores: MSGPB.so_aprovadores, drive_nao_respondeu: 'o Drive não respondeu', foto_nao_abriu: 'o Drive não entregou a foto' }[d && d.motivo] || 'sem resposta do servidor'); }
    return d;
  }
  async function puxarDrive(main) {
    var eu = PB; if (!eu || eu.puxa) return;
    var diz = function (t) { eu.puxa = t; var e = PB === eu && main.querySelector('[data-pb-drv]'); if (e) e.textContent = t; };
    eu.drvVez = true; eu.drvErro = ''; eu.puxa = 'Procurando as fotos na pasta do Drive…'; if (!eu.ocupado) desenhar(main);
    try {
      var tem = (eu.d.fotos || []).length > 0, ja = {}; eu.extra.forEach(function (x) { if (x.drv) ja[x.drv] = 1; });
      var l = ((await chamarDrive()).fotos || []).filter(function (f) { return !ja[f.id] && !(tem && f.copia); }).slice(0, Math.max(0, 40 - fotosPB().length));
      if (PB !== eu) return;
      var novas = [], falhas = 0, feitas = 0, i = 0;
      var um = async function () { while (i < l.length && PB === eu) { var n = i++, f = l[n];
        try { var b = await chamarDrive({ op: 'foto', id: f.id }); if (PB !== eu) return;
          if (!b || !b.size) throw new Error('vazia');
          novas[n] = { k: 'x' + hex32().slice(0, 8), grupo: f.grupo === 'lazer' ? 'lazer' : 'imovel', origem: 'drive', drv: f.id, arquivo: new File([b], f.nome || 'foto.jpg', { type: 'image/jpeg' }), url: '' }; }
        catch (e) { falhas++; }
        diz('Trazendo as fotos do Drive: ' + (++feitas) + ' de ' + l.length + '…'); } };
      if (l.length) diz('Trazendo as fotos do Drive: 0 de ' + l.length + '…');
      await Promise.all([um(), um(), um()]); if (PB !== eu) return;
      novas.filter(Boolean).forEach(function (x) { eu.extra.push(x); eu.sel[x.k] = true; if (!eu.capa) eu.capa = x.k; });
      if (falhas) eu.drvErro = falhas + (falhas === 1 ? ' foto não veio' : ' fotos não vieram') + ' do Drive. Toque em Puxar as fotos do Drive para tentar de novo.';
      else if (!l.length && !fotosPB().length) eu.drvErro = 'Não achei foto na pasta do Drive deste cadastro.';
    } catch (e) { eu.drvErro = 'As fotos do Drive não vieram: ' + (e && e.message || e) + '. Tente de novo ou abra a pasta e traga por aqui.'; }
    eu.puxa = ''; if (PB !== eu) return;
    if (!eu.ocupado) desenhar(main); miniExtra(main);
  }
  function trazerPB(dis) {
    var u = PB.drive || '', n = PB.d.fotos_drive || 0;
    return (PB.puxa ? '<p class="s" data-pb-drv role="status">' + esc(PB.puxa) + '</p>' : '') + (PB.drvErro ? '<p class="gs-falta">' + esc(PB.drvErro) + '</p>' : '') +
      '<div class="gs-envio">' + (u || n ? '<button class="btn" data-pb-puxar' + (PB.puxa ? ' disabled' : dis) + '>Puxar as fotos do Drive</button>' : '') + (u ? '<a class="btn" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Abrir a pasta no Drive' + (n ? ' · ' + n + ' foto' + (n === 1 ? '' : 's') : '') + '</a>' : '') +
      '<label class="gs-arq">Trazer fotos do Drive ou do aparelho<input type="file" accept="image/*" multiple data-pb-trazer' + dis + '></label>' +
      '<span class="s" style="flex:1 1 220px">No celular, o Drive aparece ao escolher os arquivos. Elas entram na lista para você marcar e pôr a capa.</span></div>';
  }
  function desenharPublicar(main) {
    var d = PB.d, dis = PB.ocupado ? ' disabled' : '';
    var topo = '<div class="linha-acoes" style="margin-bottom:12px"><button class="btn" data-pb-volta' + dis + '>‹ Voltar aos cadastros</button></div>' +
      (PB.erro ? '<div class="msg erro" style="margin-bottom:10px">' + esc(PB.erro) + '</div>' : '') +
      (PB.msg ? '<div class="msg ok" style="margin-bottom:10px">' + PB.msg + '</div>' : '') +
      (PB.prog ? '<div class="msg" style="margin-bottom:10px">' + esc(PB.prog) + '</div>' : '');
    if (!d) { main.innerHTML = topo + (PB.erro ? '' : '<div class="vazio">Abrindo o cadastro…</div>'); ligarPB(main); return; }
    var a = d.anuncio || null, aprovado = d.decisao === 'aprovada' || !!a, publicado = !!a && a.status === 'publicado';
    var r = d.resumo || {}, cp = d.campos || {}, ess = d.essenciais || [];
    var linha = [r.tipo, r.finalidade, r.valor ? brl(r.valor) : '', r.dorm ? r.dorm + ' dorm.' : '', r.area ? r.area + ' m²' : ''].filter(Boolean).join(' · ');
    var ender = [r.logradouro, r.numero].filter(Boolean).join(', ') + (r.cep ? ' · CEP ' + r.cep : '');
    var cab = '<div class="cartao gs-topo"><div><h3>' + esc(d.nv || 'Cadastro') + (a ? ' → ' + esc(a.ref) : '') + '</h3>' +
      '<p class="s">' + esc(linha) + '</p><p class="s">' + esc(ender) + ' · corretor ' + esc(d.corretor || d.corretor_id || '—') + '</p>' +
      '<p class="s">Quatro passos, nesta ordem. Tudo fica registrado com o seu nome. Documentos que faltam não seguram o anúncio: vão ao corretor com prazo de 48 h.</p></div></div>';

    // 1. essencial
    var vazios = [['bairro', 'Bairro', 'Ex.: Ingleses'], ['condominio_nome', 'Condomínio ou edifício (se houver)', 'Ex.: Residencial Atlântico'], ['complemento', 'Unidade, bloco ou casa (fica interno, não vai ao site)', 'Ex.: Apto 203, bloco B']]
      // 26/12/2026 (caso AP439): valor e proprietário a diretoria também completa; o banco antigo não manda estas chaves
      .concat([['valor', /tempor/i.test(r.finalidade || '') ? 'Valor da diária (R$)' : /loca|alug|anual/i.test(r.finalidade || '') ? 'Valor do aluguel (R$)' : 'Valor de venda (R$)', 'Ex.: 850.000,00'],
        ['p_nome', 'Nome do proprietário (fica interno)', 'Nome completo'], ['p_celular', 'Celular do proprietário (fica interno)', 'Ex.: 48 99999-0000']].filter(function (c) { return c[0] in cp; }))
      .filter(function (c) { return !String(cp[c[0]] || '').trim(); });
    var daqui = { bairro: 1 }; if ('valor' in cp) daqui.valor = 1; if ('p_nome' in cp) daqui['proprietário (nome e celular)'] = 1;
    var outrosEss = ess.filter(function (x) { return !daqui[x]; }), faltaAqui = ess.some(function (x) { return daqui[x]; });
    var c1 = publicado ? '<p class="s">Anúncio no ar.</p>' :
      (!ess.length ? '<p class="s">O essencial do site está completo' + (vazios.length ? '. Se quiser, complete também:' : '.') + '</p>'
        : '<p class="gs-falta" style="margin:6px 0">Falta o essencial do site: <b>' + esc(ess.join(', ')) + '</b>.</p>') +
      (outrosEss.length ? '<p class="s">' + esc(outrosEss.join(', ')) + ': só o corretor completa, no app (use <b>Cobrar o corretor</b> na lista).</p>' : '') +
      (vazios.length ? '<div class="gs-campos" style="margin-top:8px">' + vazios.map(function (c) {
        return '<label>' + esc(c[1]) + '<input data-pb-campo="' + c[0] + '" maxlength="' + (c[0] === 'condominio_nome' || c[0] === 'p_nome' ? 120 : 80) + '" placeholder="' + esc(c[2]) + '"' + (c[0] === 'valor' ? ' inputmode="decimal"' : c[0] === 'p_celular' ? ' inputmode="tel"' : '') + ' value="' + esc(PB.form[c[0]] || '') + '"' + dis + '></label>'; }).join('') + '</div>' +
        '<div class="linha-acoes" style="margin-top:10px"><button class="btn' + (faltaAqui ? ' pri' : '') + '" data-pb-salvar' + dis + '>Salvar no cadastro</button></div>' : '');
    var h = passoPB(1, 'Completar o essencial', !ess.length || publicado, c1);

    // 2. aprovar
    var c2 = aprovado ? '<p class="s">Cadastro aprovado' + (a ? '. Código do anúncio: <b>' + esc(a.ref) + '</b>' : '') + '.</p>'
      : d.status !== 'pendente' ? '<p class="gs-falta">O corretor ainda não enviou este cadastro (está em ' + esc(d.status || 'rascunho') + '). Use <b>Cobrar o corretor</b> na lista.</p>'
      : '<p class="s">Aprovar cria o anúncio em construção (fora do site) com o próximo código. O que ainda falta (' + (d.faltantes || []).length + ' itens) vai ao corretor com prazo de 48 h.</p>' +
        '<div class="linha-acoes" style="margin-top:10px"><button class="btn pri" data-pb-aprovar' + (ess.length || PB.ocupado ? ' disabled' : '') + '>Aprovar o cadastro</button></div>' +
        (ess.length ? '<p class="s" style="margin-top:6px">Complete o essencial (passo 1) para liberar.</p>' : '');
    h += passoPB(2, 'Aprovar o cadastro', aprovado, c2);

    // 3. fotos
    var fs = fotosPB(), nSel = fs.filter(function (f) { return PB.sel && PB.sel[f.k]; }).length;
    var c3;
    if (!a) c3 = '<p class="s">Libera depois de aprovar. O cadastro tem ' + fs.length + ' foto' + (fs.length === 1 ? '' : 's') + (d.fotos_drive ? ' (+' + d.fotos_drive + ' na pasta do Drive)' : '') + '.</p>';
    else if (a.fotos_site > 0) c3 = '<p class="s">' + a.fotos_site + ' foto' + (a.fotos_site === 1 ? '' : 's') + ' no anúncio ' + esc(a.ref) + '.' + (publicado ? ' Para trocar a capa, tirar ou pôr fotos, use <b>Ajustar fotos e capa</b> no passo 4.' : ' Depois de publicar, dá para trocar a capa e a ordem em <b>Ajustar fotos e capa</b>.') + '</p>';
    else if (!fs.length) c3 = '<p class="gs-falta">' + (d.fotos_drive ? 'As ' + d.fotos_drive + ' fotos deste cadastro estão na pasta do Drive e entram aqui sozinhas.' : 'O cadastro não tem fotos JPG ou PNG. Traga por aqui ou peça ao corretor.') + '</p>' + trazerPB(dis);
    else c3 = '<p class="s">Marque as fotos que vão ao site (até 40) e escolha a <b>capa</b> (a foto mais impactante; evite corredor). A marca VIVERE é aplicada sozinha.</p>' +
      '<div class="gs-fotos" style="margin-top:8px">' + fs.map(function (f, i) {
        var u = f.url || PB.mini[f.caminho], on = !!PB.sel[f.k], capa = PB.capa === f.k;
        return '<figure class="gs-ft' + (on ? '' : ' sai') + '">' + (u ? '<img src="' + esc(u) + '" alt="Foto ' + (i + 1) + '" loading="lazy">' : '<div class="gs-pb-sem">Foto ' + (i + 1) + (f.origem === 'vivian' ? '<br>(pela Vivian)' : '') + '</div>') +
          '<span class="gs-n">' + (i + 1) + (f.grupo === 'lazer' ? ' · lazer' : '') + (capa ? ' · capa' : '') + '</span>' +
          '<div class="gs-pb-esc"><label class="gs-chk"><input type="checkbox" data-pb-sel="' + esc(f.k) + '"' + (on ? ' checked' : '') + dis + '> No site</label>' +
          '<label class="gs-chk"><input type="radio" name="pbcapa" data-pb-capa="' + esc(f.k) + '"' + (capa ? ' checked' : '') + (on ? '' : ' disabled') + dis + '> Capa</label></div></figure>'; }).join('') + '</div>' +
      '<div class="gs-envio"><label class="gs-chk"><input type="checkbox" data-pb-ajuste' + (PB.ajuste ? ' checked' : '') + dis + '> Ajuste automático de luz e cor (para fotos de celular sem edição)</label>' +
      '<button class="btn pri" data-pb-fotos' + (nSel && nSel <= 40 && !PB.ocupado && !PB.puxa ? '' : ' disabled') + '>Subir ' + nSel + ' foto' + (nSel === 1 ? '' : 's') + ' ao site</button></div>' +
      trazerPB(dis) + (nSel > 40 ? '<p class="gs-falta">Marque no máximo 40.</p>' : '');
    h += passoPB(3, 'Fotos do anúncio', !!a && a.fotos_site > 0, c3);

    // 4. publicar
    var outroCor = a && d.corretor_id && d.corretor_id !== d.eu;
    var c4 = publicado ? '<p class="s">No ar. O site se atualiza em 5 a 10 minutos.</p><div class="linha-acoes" style="margin-top:10px">' +
        '<a class="btn" href="https://www.viverenapraia.com.br/imovel/' + encodeURIComponent(String(a.ref).toLowerCase()) + '" target="_blank" rel="noopener noreferrer">Ver no site</a>' +
        '<button class="btn" data-pb-ajustar="' + esc(a.id) + '"' + dis + '>Ajustar fotos e capa</button></div>'
      : !a || !(a.fotos_site > 0) ? '<p class="s">Libera depois das fotos.</p>'
      : (outroCor ? '<label class="gs-chk" style="margin:4px 0 10px"><input type="checkbox" data-pb-okcor' + (PB.okCor ? ' checked' : '') + dis + '> ' + esc(String(d.corretor || 'O corretor').split(' ')[0]) + ' (corretor) conferiu o anúncio e deu o OK</label>' : '') +
        '<div class="linha-acoes"><button class="btn pri" data-pb-publicar' + (PB.ocupado || (outroCor && !PB.okCor) ? ' disabled' : '') + '>Publicar no site</button></div>';
    h += passoPB(4, 'Publicar no site', publicado, c4);

    main.innerHTML = topo + cab + h + '<p class="s" style="margin-top:16px">' + VERSAO + '</p>';
    ligarPB(main);
  }
  function ligarPB(main) {
    var q = function (s) { return main.querySelector(s); };
    var v = q('[data-pb-volta]'); if (v) v.onclick = function () { PB = null; P.msg = ''; desenhar(main); carregarPedidos(main); };
    main.querySelectorAll('[data-pb-campo]').forEach(function (i) { i.oninput = function () { PB.form[i.dataset.pbCampo] = i.value; }; });
    main.querySelectorAll('[data-pb-sel]').forEach(function (i) { i.onchange = function () {
      PB.sel[i.dataset.pbSel] = i.checked;
      if (!i.checked && PB.capa === i.dataset.pbSel) { var f = fotosPB().filter(function (x) { return PB.sel[x.k]; })[0]; PB.capa = f ? f.k : ''; }
      desenhar(main); }; });
    main.querySelectorAll('[data-pb-capa]').forEach(function (i) { i.onchange = function () { PB.capa = i.dataset.pbCapa; desenhar(main); }; });
    var tz = q('[data-pb-trazer]'); if (tz) tz.onchange = function () {
      Array.prototype.slice.call(tz.files || []).slice(0, 40).forEach(function (a) {
        var k = 'x' + hex32().slice(0, 8); PB.extra.push({ k: k, grupo: 'imovel', origem: 'aparelho', arquivo: a, url: '' }); PB.sel[k] = true; if (!PB.capa) PB.capa = k;
      });
      desenhar(main); miniExtra(main);
    };
    var px = q('[data-pb-puxar]'); if (px) px.onclick = function () { puxarDrive(main); };
    var aj = q('[data-pb-ajuste]'); if (aj) aj.onchange = function () { PB.ajuste = aj.checked; };
    var ok = q('[data-pb-okcor]'); if (ok) ok.onchange = function () { PB.okCor = ok.checked; desenhar(main); };
    var ajs = q('[data-pb-ajustar]'); if (ajs) ajs.onclick = function () { var id = ajs.dataset.pbAjustar; PB = null; P.aberto = false; abrirImovel(main, id); };
    var sv = q('[data-pb-salvar]'); if (sv) sv.onclick = function () {
      var dados = {}; Object.keys(PB.form).forEach(function (k) { if (String(PB.form[k] || '').trim()) dados[k] = String(PB.form[k]).trim(); });
      if (!Object.keys(dados).length) { C.toast('Preencha ao menos um campo.'); return; }
      acaoPB(main, 'Salvando…', async function () { await rpcPB('completar', dados); PB.form = {}; return 'Cadastro completado.'; });
    };
    var ap = q('[data-pb-aprovar]'); if (ap) ap.onclick = function () {
      acaoPB(main, 'Aprovando…', async function () { var r = await rpcPB('aprovar'); return 'Cadastro aprovado. Código do anúncio: <b>' + esc(r.anuncio && r.anuncio.ref || '') + '</b>. Agora suba as fotos.'; });
    };
    var ft = q('[data-pb-fotos]'); if (ft) ft.onclick = function () { subirFotosPB(main); };
    var pu = q('[data-pb-publicar]'); if (pu) pu.onclick = function () {
      acaoPB(main, 'Publicando…', async function () {
        var r = await rpcPB('publicar', { ok_corretor: !!PB.okCor });
        var u = 'https://www.viverenapraia.com.br/imovel/' + encodeURIComponent(String(r.ref || '').toLowerCase());
        return 'Anúncio <b>' + esc(r.ref || '') + '</b> publicado. O site mostra em 5 a 10 minutos: <a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">ver no site</a>.';
      });
    };
  }
  async function acaoPB(main, rotulo, f) {
    if (PB.ocupado) return;
    var eu = PB; PB.ocupado = rotulo; PB.erro = ''; PB.msg = ''; PB.prog = rotulo; desenhar(main);
    try { var m = await f(); if (PB !== eu) return; PB.msg = m || ''; C.toast(String(m || 'Feito.').replace(/<[^>]+>/g, '')); }
    catch (e) { if (PB === eu) PB.erro = e && e.message || String(e); }
    if (PB !== eu) return;
    PB.ocupado = ''; PB.prog = ''; await lerPB(main);
  }
  async function subirFotosPB(main) {
    var a = PB.d && PB.d.anuncio; if (!a || PB.ocupado) return;
    var lista = ordemPB(); if (!lista.length) return;
    var carimbo = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
    acaoPB(main, 'Subindo as fotos…', async function () {
      var eu = PB, ok = 0, erros = [];
      for (var i = 0; i < lista.length; i += 3) {
        var lote = lista.slice(i, i + 3), ids = [];
        PB.prog = 'Subindo as fotos ao ' + a.ref + ': ' + i + ' de ' + lista.length + ' prontas…'; desenhar(main);
        for (var j = 0; j < lote.length; j++) {
          try {
            var pd = { k: lote[j].k, n: i + j + 1, carimbo: carimbo, ajuste: !!PB.ajuste };
            if (lote[j].arquivo) { // foto trazida aqui: converte e sobe para a pasta do próprio painel, como na edição do anúncio
              var cam = 'painel/' + (C.eu && C.eu.painel) + '/' + hex32(), up = await C.sb.storage.from('pedidos-anexos').upload(cam, await paraJpeg(lote[j].arquivo), { contentType: 'image/jpeg', upsert: false });
              if (up.error) throw new Error(up.error.message || 'falha no envio'); pd.caminho = cam;
            }
            var r = await rpcPB('foto', pd); ids.push(r.id);
          }
          catch (e) { erros.push('foto ' + (i + j + 1) + ': ' + (e && e.message || e)); }
        }
        if (!ids.length) continue;
        var fim = Date.now() + 120000, itens = [];
        while (Date.now() < fim) {
          await new Promise(function (res) { setTimeout(res, 1500); });
          if (PB !== eu) return '';
          var rr = await C.sb.rpc('site_gestao_fotos', { p_ref: a.ref, p_acao: 'resultado', p_dados: { ids: ids } });
          itens = rr.data && rr.data.itens || [];
          if (itens.length >= ids.length && itens.every(function (x) { return x.pronto; })) break;
        }
        itens.forEach(function (x) { if (x.ok) ok++; else erros.push((x.nome || 'foto') + ': ' + (x.erro || (x.pronto ? 'recusada' : 'sem resposta'))); });
        if (itens.length < ids.length) erros.push((ids.length - itens.length) + ' foto(s) sem resposta do servidor');
      }
      if (!ok) throw new Error('Nenhuma foto subiu. ' + erros.slice(0, 3).join(' · '));
      return ok + ' foto' + (ok === 1 ? '' : 's') + ' no anúncio ' + esc(a.ref) + ', capa em 1º.' + (erros.length ? ' Falharam ' + erros.length + ': ' + esc(erros.slice(0, 3).join(' · ')) + '.' : '') + ' Agora publique (passo 4).';
    });
  }

  /* ---------- Como fazer (30/11/2026, .30.2) ----------
     Pedido do Cleiton: o William não tem Claude; o painel precisa trazer o passo a passo manual de tudo o que o Claude e a Vivian
     fazem no site. Só texto, sem consulta ao banco. Manter igual às telas: se um botão mudar de nome, mudar aqui também. */
  var H = { aberto: false, volta: '' };
  var GUIA = [
    ['publicar', 'Aprovar e publicar um cadastro de imóvel novo', [
      'Na Gestão do site, toque em <b>Abrir cadastros e pedidos</b> e fique na aba <b>Cadastros de imóvel novo</b>.',
      'No cartão do cadastro enviado (ex.: NV-066), toque em <b>Aprovar e publicar</b> (ou <b>Publicar no site</b>, se já foi aprovado).',
      '<b>1. Completar o essencial:</b> se faltar o bairro, o valor ou o proprietário, escreva e toque em <b>Salvar no cadastro</b>. Dá para pôr também o condomínio e a unidade (a unidade fica interna).',
      '<b>2. Aprovar o cadastro:</b> toque em <b>Aprovar o cadastro</b>. Nasce o anúncio com o próximo código (ex.: AP442), ainda fora do site. O que falta vai ao corretor com prazo de 48 h.',
      '<b>3. Fotos do anúncio:</b> as fotos que estão na pasta do Drive do cadastro entram sozinhas; espere terminar. Desmarque as fotos que não devem ir, marque a <b>Capa</b> (a mais impactante) e toque em <b>Subir as fotos ao site</b>. Espere a mensagem de pronto (cerca de 10 segundos por foto).',
      '<b>4. Publicar no site:</b> se o imóvel é de outro corretor, marque que ele conferiu e deu o OK; toque em <b>Publicar no site</b>. O site mostra em 5 a 10 minutos.'],
      'Não precisa da Vivian nem do Claude. Documentos não seguram o anúncio. Depois de publicado, troque capa e ordem em <b>Ajustar fotos e capa</b>.'],
    ['cobrar', 'Cobrar o corretor de um cadastro', [
      'Na Gestão do site, toque em <b>Abrir cadastros e pedidos</b> (ou no botão <b>Cadastros e pedidos</b>, no alto).',
      'Fique na aba <b>Cadastros de imóvel novo</b>, filtro <b>Com o corretor</b> ou <b>Parados há mais de 14 dias</b>.',
      'No cartão do imóvel (ex.: NV-009), confira <b>Falta no cadastro</b>, as fotos e os documentos. Toque em <b>Ver o que falta</b> para a lista completa.',
      'Toque em <b>Cobrar o corretor</b>, ajuste o recado e toque em <b>Enviar ao corretor</b>.',
      'Vira tarefa no app do corretor, com a lista do que falta, e a Vivian avisa no WhatsApp. O mesmo cadastro só pode ser cobrado de novo depois de 2 horas.'],
      'A data da última cobrança aparece no cartão, abaixo do <b>Estúdio</b> ("Cobrado em").'],
    ['claude', 'Pedir ao Claude', [
      'Use para o que não tem botão aqui: corrigir o bairro, refazer a descrição, ligar um cadastro a um anúncio que já está no site, conferir fotos ou qualquer ajuste fora do comum.',
      'Em <b>Cadastros e pedidos</b>, toque em <b>Pedir ao Claude</b> (pedido geral) ou no botão de mesmo nome dentro do cartão do imóvel.',
      'Escreva o código do imóvel, o que mudar e como deve ficar. Ex.: "LF018: trocar o bairro de Rio Tavares para Campeche".',
      'O seu pedido vai direto, sem esperar aprovação. Acompanhe na aba <b>Pedidos do site</b>: a situação muda para <b>concluído</b>, com o resultado.'],
      'Pedido de outro diretor ou de corretor passa antes pelo sim do Cleiton.'],
    ['valor', 'Mudar o valor', [
      'Na lista, ache o imóvel pela busca (código, bairro ou edifício) e toque em <b>Editar</b>.',
      'No cartão <b>Valor</b>, digite o valor novo e toque em <b>Salvar o valor</b>.',
      'O valor do m² se recalcula sozinho pela área privativa. Sem a área privativa, ele não muda: preencha a área em <b>Dados do anúncio</b> antes.'],
      'O site, a Vivian, os painéis e o HUB mudam juntos; o site leva de 5 a 10 minutos.'],
    ['situacao', 'Tirar do site ou voltar ao site', [
      'Toque em <b>Editar</b> no imóvel e vá ao cartão <b>Situação no site</b>.',
      'Toque em <b>Tirar do site</b> e escreva o motivo (obrigatório): vendido, alugado, proprietário desistiu, duplicado de outro código.',
      'Para trazer de volta, toque em <b>Voltar ao site</b>.'],
      'O motivo fica guardado no imóvel. O que sai do site sai também do feed dos portais.'],
    ['agenciador', 'Trocar o agenciador', [
      'Toque em <b>Editar</b> no imóvel e vá ao cartão <b>Agenciador</b>.',
      'Escolha o corretor e o motivo (correção do cadastro, redistribuição ou herança, quando o corretor saiu) e toque em <b>Trocar o agenciador</b>.'],
      'Vale no site (nome, foto e botão de WhatsApp do anúncio), na Vivian, nos painéis e no HUB. Imóvel antigo ou de ex-corretor só passa a outro corretor com a prova do contato com o proprietário (print, áudio ou autorização assinada).'],
    ['dados', 'Corrigir dados, descrição e Google', [
      'Toque em <b>Editar</b> no imóvel e vá ao cartão <b>Dados do anúncio</b>.',
      'Corrija o que precisar (dormitórios, áreas, condomínio, IPTU, edifício, rua, descrição, título e descrição para o Google) e toque em <b>Revisar e salvar os dados</b>.',
      'Descrição no padrão da Vivere: título em negrito ("Apartamento à venda no … | Bairro, Florianópolis!"), localização, o imóvel com área e dormitórios em negrito, o condomínio com o lazer, e o fecho "Agende uma visita com um dos consultores VIVERE…".'],
      'No texto, nunca ponha andar, torre ou número do apartamento. Condomínio e IPTU sem o boleto do corretor: deixe em branco ou peça ao Claude a estimativa pelos outros anúncios do prédio.'],
    ['fotos', 'Fotos do anúncio', [
      'Toque em <b>Editar</b> no imóvel e vá ao cartão <b>Fotos do site</b>.',
      'A ⭐ põe a foto como capa. O ✕ tira a foto do anúncio; o ↺ traz de volta antes de salvar.',
      'Para mandar fotos novas, escolha os arquivos e o jeito: <b>Direto no anúncio</b> (entram no fim) ou <b>Pelo estúdio</b> (escolhe, limpa e acerta a cor; você aprova a prancha e ela substitui todas as fotos). Depois toque em <b>Enviar</b>.',
      'Para valer a capa e as fotos tiradas, toque em <b>Salvar ordem e remoções</b>. O anúncio aceita até 40 fotos.'],
      'A capa nunca pode ser a fachada do condomínio nem igual à de outro anúncio do mesmo prédio.'],
    ['estudio', 'Estúdio · pranchas (fotos editadas)', [
      'Toque em <b>Estúdio · pranchas</b>, no alto da Gestão do site. O número no botão é o que espera conferência.',
      'Abra a prancha e confira as fotos numeradas: capa, ordem, foto escura, torta ou com dado da unidade.',
      'Está bom: toque em <b>Aprovar e publicar</b>. Precisa de ajuste: escreva o número da foto e o que mudar e toque em <b>Pedir ajuste</b>.'],
      'Foto ruim de origem (escura, tremida, celular na vertical) não se salva na edição: cobre o corretor por fotos novas.'],
    ['decidir', 'Aprovar ou recusar um pedido do corretor', [
      'Em <b>Cadastros e pedidos</b>, abra a aba <b>Pedidos do site</b>, filtro <b>Em aberto</b>.',
      'Em alteração de imóvel, toque em <b>Aprovar</b> (a mudança entra no site na hora) ou em <b>Recusar</b> e escreva o motivo.',
      'Em aviso sobre imóvel (ex.: "já foi vendido"), toque em <b>Abrir o anúncio</b>, confira e acerte. Depois volte ao pedido e toque em <b>Marcar como resolvido</b>.',
      'Alterar ou tirar do site pede <b>um OK só</b>: do corretor agenciador ou de um diretor. O que o corretor pede do <b>próprio imóvel</b> pelo app já entra no site na hora. Espera você: baixa de preço acima de 20%, volta ao site, dados do proprietário e pedido sem motivo. Esses aparecem no painel, aba <b>Solicitações</b>, com <b>Ver como: todos</b>. Abra o pedido, toque em <b>Decidir no painel de…</b> e em <b>Aprovar</b>: a mudança entra no site na hora.'],
      'Quem decide é o Cleiton, o William ou o Nícollas. Para cadastro de imóvel novo, use o primeiro passo a passo, <b>Aprovar e publicar</b>.'],
    ['portais', 'Portais (ZAP, Viva Real e OLX)', [
      'Abra <b>Portais · Canal Pro</b> no topo da Gestão do site. Cada anúncio mostra a nota de 0 a 10, a situação, desde quando está no ar, as visitas por dia e os contatos.',
      'Situação <b>trocar</b> (nota abaixo de 4) ou anúncio vendido/alugado: clique em <b>Trocar</b>, escolha o candidato, confira o CEP e a rua (sem número) e escreva o motivo.',
      'O plano tem <b>15 anúncios</b> e <b>2 destaques</b>. Para destacar um terceiro, tire o destaque de outro antes. Destaque rende mais em locação.',
      'Anúncio com menos de 7 dias no ar está <b>em teste</b>: espere a semana antes de julgar. Nos 2 primeiros dias ele aparece como <b>aguardando o portal</b>.',
      'O portal lê as mudanças 2 vezes por dia (~3h30 e ~15h30). Visitas e cliques vêm da medição do Claude no Canal Pro (a data aparece no topo). Imóvel que ainda não entrou numa medição aparece como <b>ainda não medido</b>.',
      'Quando um imóvel sai do site, a vaga dele nos portais fica livre sozinha, e a tela avisa para você escolher o substituto.'],
      'Tudo fica registrado com o seu nome e vai junto para o HUB.'],
    ['vivian', 'Pedidos dos corretores pela Vivian', [
      'O aviso do pedido chega no seu WhatsApp, com o número. Responda à própria Vivian: "aprovo 212" ou "recuso 212, motivo: …".',
      'Alteração aprovada de valor, situação ou agenciador entra na base sozinha. O resto você faz aqui (passos acima) ou pede ao Claude.',
      'Feita a mudança, diga à Vivian "concluí o 212: valor alterado" para ela avisar o corretor.'],
      'Busca de proprietário no Captei: só com o sim de um diretor, e quem executa é o Cleiton.']
  ];
  function abrirGuia(main) { H.aberto = true; H.volta = P.aberto ? 'ped' : ''; desenhar(main); window.scrollTo(0, 0); }
  function desenharGuia(main) {
    var ind = GUIA.map(function (g) { return '<a class="btn" href="#gsg-' + g[0] + '">' + esc(g[1]) + '</a>'; }).join('');
    var cartoes = GUIA.map(function (g) {
      return '<div class="cartao" id="gsg-' + g[0] + '"><h3>' + esc(g[1]) + '</h3><ol>' + g[2].map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ol>' +
        (g[3] ? '<p class="s">' + g[3] + '</p>' : '') + '</div>';
    }).join('');
    main.innerHTML = '<div class="linha-acoes" style="margin-bottom:12px"><button class="btn" data-gs-gvolta>‹ Voltar</button></div>' +
      '<div class="cartao gs-guia"><h3>Como fazer · guia da Gestão do site</h3><p>Tudo o que o Claude e a Vivian fazem no site também dá para fazer aqui, à mão. Cada passo fica registrado com o seu nome, e o site muda em 5 a 10 minutos.</p>' +
      '<div class="gs-guia-ind">' + ind + '</div></div>' +
      '<div class="gs-guia gs-guia-grade">' + cartoes + '</div><p class="s" style="margin-top:16px">' + VERSAO + '</p>';
    var v = main.querySelector('[data-gs-gvolta]'); if (v) v.onclick = function () { H.aberto = false; P.aberto = H.volta === 'ped'; desenhar(main); window.scrollTo(0, 0); };
    main.querySelectorAll('.gs-guia-ind a').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var el = main.querySelector(a.getAttribute('href')); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
  }

  /* ---------- Portais · Canal Pro (08/12/2026, pedido do Cleiton) ----------
     "vamos integrar tambem a possibilidade de gerenciar os portais no gestor do site para que seja facilitado pro nicollas e
     willian gerenciar, tudo vinculado e sincronizado com o hub/site". A diretoria muda direto, sem o OK do Cleiton (08/12).
     Lê e grava só por site_portais_listar e site_portais_aplicar (banco: só diretoria com 2FA; trava de 15 anúncios e 2
     destaques; CEP obrigatório; só a rua, sem número). A gravação vai a privado.portais_selecao e o gatilho leva ao HUB; o
     Canal Pro lê o feed 2 vezes por dia (~3h30 e ~15h30). Visualizações e cliques vêm da medição no painel do Canal Pro. */
  var PT = { aberto: false, dados: null, erro: '', msg: '', ocupado: false, form: null, q: '', mod: '', ver: 20, ordem: { k: 'nota', d: -1 }, busca: null, buscando: false };
  var PT_SIT = { 'manter': 'ok', 'observar': 'warn', 'trocar': 'bad', 'em teste': 'info', 'aguardando o portal': 'info', 'fora do ar no portal': 'bad', 'fora do site: tirar da seleção': 'bad', 'sem medida': 'info', 'ainda não medido': 'info' };
  var PT_ERRO = {
    motivo_obrigatorio: 'Escreva o motivo (pelo menos 5 letras).', limite_destaques: 'Já há 2 destaques. Tire o destaque de outro anúncio antes.',
    limite_anuncios: 'Os 15 anúncios do plano estão ocupados. Use "Trocar" num anúncio que vai sair.', cep_obrigatorio: 'Informe o CEP com 8 números.',
    falta_rua: 'Informe a rua (só o nome da rua, sem número).', ja_esta_nos_portais: 'Esse imóvel já está nos portais.',
    imovel_fora_do_site: 'Esse imóvel não está no ar no site; só entra nos portais o que está no site.', imovel_invalido: 'Escolha um imóvel da lista de candidatos.',
    anuncio_nao_esta_nos_portais: 'Esse anúncio já não está nos portais. Atualize a tela.', ja_e_destaque: 'Esse anúncio já é destaque.', nao_e_destaque: 'Esse anúncio não é destaque.',
    falta_imovel_que_entra: 'Escolha o imóvel que entra.', acao_invalida: 'Ação não reconhecida.' };
  var PT_MOTIVOS = ['Vendido', 'Alugado', 'Saiu do site', 'Desempenho fraco', 'Troca por um imóvel melhor'];
  var modTxt = function (m) { return m === 'venda' ? 'Venda' : 'Locação'; };
  var num1 = function (v) { return v == null || v === '' || isNaN(Number(v)) ? '—' : Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 1 }); };
  var dataHoraBR = function (s) { if (!s) return ''; var d = new Date(s); return isNaN(d) ? '' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  var siteUrl = function (slug) { return slug ? 'https://www.viverenapraia.com.br/imovel/' + encodeURIComponent(slug) : ''; };

  function abrirPortais(main) { PT.aberto = true; PT.msg = ''; PT.erro = ''; PT.form = null; desenhar(main); window.scrollTo(0, 0); carregarPortais(main); }
  async function carregarPortais(main) {
    PT.erro = '';
    try {
      var r = await C.sb.rpc('site_portais_listar');
      if (r.error) throw new Error(r.error.message || 'erro ao ler');
      PT.dados = r.data || null;
    } catch (e) { PT.erro = 'Não deu para ler os portais: ' + (e.message || e) + '. Tente de novo.'; }
    if (PT.aberto && G.main === main) desenhar(main);
  }
  function ptCota() {
    var c = (PT.dados && PT.dados.cota) || {};
    return { an: c.anuncios || 0, de: c.destaques || 0, maxAn: c.max_anuncios || 15, maxDe: c.max_destaques || 2 };
  }
  function ptLinhas() {
    var L = ((PT.dados && PT.dados.anuncios) || []).slice(), o = PT.ordem;
    return L.sort(function (a, b) {
      var va = a[o.k], vb = b[o.k];
      if (o.k === 'ref' || o.k === 'situacao') return String(va || '').localeCompare(String(vb || '')) * o.d;
      va = va == null ? -1 : Number(va); vb = vb == null ? -1 : Number(vb);
      return (va - vb) * o.d;
    });
  }
  function ptCand() {
    var L = PT.q.trim().length >= 2 && PT.busca ? PT.busca : (PT.dados && PT.dados.candidatos) || [];
    return L.filter(function (x) { return !PT.mod || x.modalidade === PT.mod; });
  }
  function ptSit(s) { return '<span class="gs-pt ' + (PT_SIT[s] || 'info') + '">' + esc(s || '—') + '</span>'; }
  function ptSeta(k) { return PT.ordem.k === k ? (PT.ordem.d === 1 ? ' ▲' : ' ▼') : ' ↕'; }

  function ptFormHtml() {
    var f = PT.form; if (!f) return '';
    var dis = PT.ocupado ? ' disabled' : '';
    if (f.tipo === 'destaque') {
      return '<div class="cartao gs-conf" id="gsPtForm"><b>' + (f.ligar ? 'Ligar o destaque em ' : 'Tirar o destaque de ') + esc(f.ref) + '?</b>' +
        (f.ligar && f.mod === 'venda' ? '<p class="s">Atenção: venda tem pouca procura no portal; o destaque costuma render mais em locação.</p>' : '') +
        '<p class="s">O portal aplica na próxima leitura (~3h30 ou ~15h30).</p>' +
        '<div class="linha-acoes"><button class="btn pri" data-pt-ok' + dis + '>' + (PT.ocupado ? 'Gravando…' : 'Confirmar') + '</button><button class="btn" data-pt-cancela' + dis + '>Cancelar</button></div></div>';
    }
    var chips = PT_MOTIVOS.map(function (m) { return '<button type="button" class="gs-chip" data-pt-mot="' + esc(m) + '">' + esc(m) + '</button>'; }).join('');
    var mot = '<label>Motivo (obrigatório)<input id="ptMot" maxlength="300" value="' + esc(f.motivo || '') + '" placeholder="Ex.: alugado pelo Hugo em 08/12"></label><div class="gs-chips">' + chips + '</div>';
    if (f.tipo === 'tirar') {
      return '<div class="cartao gs-conf" id="gsPtForm"><b>Tirar ' + esc(f.ref) + ' dos portais</b><p class="s">A vaga fica livre para outro imóvel. O anúncio continua no site.</p>' +
        '<div class="gs-lin">' + mot + '</div>' +
        '<div class="linha-acoes"><button class="btn pri" data-pt-ok' + dis + '>' + (PT.ocupado ? 'Gravando…' : 'Tirar dos portais') + '</button><button class="btn" data-pt-cancela' + dis + '>Cancelar</button></div></div>';
    }
    // por ou trocar
    var e = f.entra;
    var titulo = f.tipo === 'trocar' ? 'Trocar ' + esc(f.ref) + ' por outro imóvel' : 'Pôr um imóvel nos portais';
    var avisoDest = f.tipo === 'trocar' && f.destaque ? '<p class="s">' + esc(f.ref) + ' é destaque: o destaque não passa para o imóvel que entra. Depois da troca, ligue o destaque onde quiser.</p>' : '';
    var escolha = e ? '<p><b>Entra: ' + esc(e.ref) + '</b> · ' + esc([e.tipo, modTxt(e.modalidade), e.bairro].filter(Boolean).join(' · ')) + ' · ' + brl(e.valor) +
        ' <button type="button" class="btn" data-pt-limpa' + dis + '>Escolher outro</button></p>' +
        '<div class="gs-lin gs-pt-campos"><label>CEP (obrigatório)<input id="ptCep" inputmode="numeric" maxlength="9" value="' + esc(f.cep || '') + '" placeholder="00000-000"></label>' +
        '<label>Rua (só o nome, sem número)<input id="ptRua" maxlength="120" value="' + esc(f.rua || '') + '"></label></div>' +
        (/\s\d+\w*$/.test(f.rua || '') ? '<p class="s gs-pt-aviso">A rua termina em número. Se for o número do imóvel, apague; se fizer parte do nome da rua (ex.: Rua 267), pode manter.</p>' : '') +
        '<p class="s">No portal aparecem só a rua e o bairro, nunca o número. Confira se a rua está certa.</p>'
      : '<p class="s">Escolha abaixo, na lista de candidatos, o imóvel que entra (botão <b>Escolher</b>).</p>';
    return '<div class="cartao gs-conf" id="gsPtForm"><b>' + titulo + '</b>' + avisoDest + escolha + '<div class="gs-lin">' + mot + '</div>' +
      '<div class="linha-acoes"><button class="btn pri" data-pt-ok' + (e ? dis : ' disabled') + '>' + (PT.ocupado ? 'Gravando…' : f.tipo === 'trocar' ? 'Confirmar a troca' : 'Pôr nos portais') + '</button>' +
      '<button class="btn" data-pt-cancela' + dis + '>Cancelar</button></div></div>';
  }

  function desenharPortais(main) {
    var cab = '<div class="linha-acoes" style="margin-bottom:12px"><button class="btn" data-pt-volta>‹ Voltar à lista</button></div>';
    if (!PT.dados) {
      main.innerHTML = cab + (PT.erro ? '<div class="msg erro">' + esc(PT.erro) + '</div><button class="btn" data-pt-recarrega>Tentar de novo</button>' : '<div class="vazio">Carregando os portais…</div>');
      main.querySelector('[data-pt-volta]').onclick = function () { PT.aberto = false; desenhar(main); };
      var b0 = main.querySelector('[data-pt-recarrega]'); if (b0) b0.onclick = function () { carregarPortais(main); };
      return;
    }
    var c = ptCota(), cheio = c.an >= c.maxAn, dCheio = c.de >= c.maxDe, dis = PT.ocupado ? ' disabled' : '';
    var COLS = [['ref', 'Anúncio'], ['nota', 'Nota'], ['situacao', 'Situação'], ['dias', 'No ar'], ['vis_dia', 'Visitas/dia'], ['contatos', 'Contatos']];
    var linhas = ptLinhas().map(function (x) {
      var u = siteUrl(x.slug), noAr = x.no_ar_desde ? dataBR(x.no_ar_desde) + (x.dias != null ? '<span class="s" style="display:block">' + x.dias + ' dia' + (x.dias === 1 ? '' : 's') + '</span>' : '') : '—';
      var dest = x.destaque ? '<span class="gs-pt dest">★ Destaque</span>' + (x.destaque_fraco ? ' <span class="gs-pt warn">fraco</span>' : '') : '';
      var bDest = x.destaque ? '<button class="btn" data-pt-dest="0" data-l="' + esc(x.listing) + '"' + dis + '>Tirar destaque</button>'
        : '<button class="btn" data-pt-dest="1" data-l="' + esc(x.listing) + '"' + (dCheio ? ' disabled title="Já há 2 destaques"' : dis) + '>Destacar</button>';
      return '<tr><td class="c-nome"><div><b>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(x.ref) + '</a>' : esc(x.ref)) + '</b> ' + dest +
          '<span class="s" style="display:block">' + esc([x.tipo, modTxt(x.modalidade), x.bairro].filter(Boolean).join(' · ')) + ' · ' + brl(x.valor) + '</span>' +
          (x.motivo ? '<details class="gs-pt-hist"><summary>Histórico</summary><span class="s">' + esc(x.motivo) + '</span></details>' : '') + '</div></td>' +
        '<td data-r="Nota" class="num"><b>' + num1(x.nota) + '</b></td><td data-r="Situação">' + ptSit(x.situacao) + '</td>' +
        '<td data-r="No ar desde">' + noAr + '</td><td data-r="Visitas/dia" class="num">' + num1(x.vis_dia) + (x.visualizacoes != null ? '<span class="s" style="display:block">' + x.visualizacoes + ' no total</span>' : '') + '</td>' +
        '<td data-r="Contatos" class="num">' + (x.contatos == null ? '—' : x.contatos) + (x.ultimo_lead ? '<span class="s" style="display:block">último ' + dataBR(x.ultimo_lead) + '</span>' : '') + '</td>' +
        '<td class="c-acoes"><div class="linha-acoes">' + bDest + '<button class="btn" data-pt-trocar data-l="' + esc(x.listing) + '"' + dis + '>Trocar</button>' +
        '<button class="btn" data-pt-tirar data-l="' + esc(x.listing) + '"' + dis + '>Tirar</button></div></td></tr>';
    }).join('');
    var CL = ptCand(), escolhendo = PT.form && (PT.form.tipo === 'trocar' || PT.form.tipo === 'por');
    var cands = CL.slice(0, PT.ver).map(function (x) {
      var u = siteUrl(x.slug);
      var bot = escolhendo ? '<button class="btn pri" data-pt-escolhe="' + esc(x.codigo + '|' + x.modalidade) + '"' + dis + '>Escolher</button>'
        : '<button class="btn" data-pt-por="' + esc(x.codigo + '|' + x.modalidade) + '"' + (cheio ? ' disabled title="Os 15 anúncios estão ocupados: use Trocar"' : dis) + '>Pôr</button>';
      return '<tr><td class="c-nome"><b>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(x.ref) + '</a>' : esc(x.ref)) + '</b><span class="s" style="display:block">' + esc([x.tipo, modTxt(x.modalidade), x.bairro].filter(Boolean).join(' · ')) + '</span></td>' +
        '<td data-r="Valor" class="num">' + brl(x.valor) + '</td><td data-r="Procura no portal" class="num">' + num1(x.n_perfil) + '</td>' +
        '<td data-r="Fotos" class="num">' + (x.fotos == null ? '—' : num1(x.fotos)) + '</td>' +
        '<td data-r="CEP">' + (x.cep ? esc(x.cep) : '<span class="gs-pt warn">falta</span>') + '</td>' +
        '<td class="c-acoes"><div class="linha-acoes">' + bot + '</div></td></tr>';
    }).join('');
    var modChips = [['', 'Todos'], ['anual', 'Locação'], ['venda', 'Venda']].map(function (m) {
      return '<button type="button" class="gs-chip" data-pt-mod="' + m[0] + '" aria-pressed="' + (PT.mod === m[0]) + '">' + m[1] + '</button>'; }).join('');
    var um = PT.dados.ultima_medida, velha = um ? Math.floor((Date.now() - new Date(um).getTime()) / 864e5) : null;
    var med = um ? 'Visitas e cliques medidos no Canal Pro em ' + dataHoraBR(um) + '.' : 'Ainda sem medição do Canal Pro.';
    // 23/12/2026 (rodada 3): vaga livre depois de saída automática e medição velha
    var livA = Math.max(0, c.maxAn - c.an), livD = Math.max(0, c.maxDe - c.de), saidas = PT.dados.saidas || [];
    var avisos = (saidas.length && (livA || livD) ? '<div class="cartao gs-aviso" style="margin-bottom:10px"><b>' + (livA ? livA + ' vaga' + (livA === 1 ? '' : 's') + ' livre' + (livA === 1 ? '' : 's') : '') + (livA && livD ? ' e ' : '') + (livD ? livD + ' destaque' + (livD === 1 ? '' : 's') + ' livre' + (livD === 1 ? '' : 's') : '') + ' nos portais</b><p class="s" style="margin:4px 0 0">' +
        saidas.map(function (x) { return esc(x.ref) + ' saiu do site' + (x.em ? ' e deixou a vaga em ' + dh(x.em) : ''); }).join('; ') + '. ' + (livA ? 'Escolha o substituto em <b>Candidatos</b>, botão <b>Pôr</b>.' : '') + (livD ? ' Depois, toque em <b>Destacar</b> no anúncio que merece o destaque.' : '') + '</p></div>' : '') +
      (velha > 7 ? '<div class="cartao gs-aviso" style="margin-bottom:10px"><b>Medição de ' + velha + ' dias atrás</b><p class="s" style="margin:4px 0 0">Visitas, contatos e nota podem ter mudado. Peça ao Claude uma medição nova do Canal Pro antes de trocar um anúncio pela nota.</p></div>' : '');
    main.innerHTML = cab +
      '<div class="cartao gs-topo"><div><h3>Portais · Canal Pro</h3><p class="s">ZAP, Viva Real e OLX. Tudo fica registrado com o seu nome e vai junto para o HUB. O portal lê as mudanças 2 vezes por dia (~3h30 e ~15h30).</p></div>' +
      '<div class="gs-pt-cota"><span><b>' + c.an + '</b> de ' + c.maxAn + ' anúncios</span><span><b>' + c.de + '</b> de ' + c.maxDe + ' destaques</span></div></div>' +
      avisos + '<p class="s">' + med + ' Nota de 0 a 10: alcance 40%, conversão 30%, contato recente 10%, qualidade 10% e procura 10%. Manter a partir de 7, observar de 4 a 7, trocar abaixo de 4.</p>' +
      (PT.erro ? '<div class="msg erro" style="margin-bottom:10px">' + esc(PT.erro) + '</div>' : '') +
      (PT.msg ? '<div class="msg ok" style="margin-bottom:10px">' + esc(PT.msg) + '</div>' : '') +
      ptFormHtml() +
      '<div class="lista-acessos gs-larg"><div class="ordenar">Ordenar por: ' + COLS.map(function (k) { return '<button type="button" data-pt-ord="' + k[0] + '">' + k[1] + ptSeta(k[0]) + '</button>'; }).join('') + '</div>' +
      '<table class="ac"><thead><tr>' + COLS.map(function (k) { return '<th><button type="button" data-pt-ord="' + k[0] + '">' + k[1] + ptSeta(k[0]) + '</button></th>'; }).join('') + '<th></th></tr></thead><tbody>' +
      (linhas || '<tr><td colspan="7">Nenhum anúncio nos portais.</td></tr>') + '</tbody></table></div>' +
      '<div class="cartao" id="gsPtCand" style="margin-top:16px"><h3>Candidatos</h3><p class="s">Imóveis no ar no site e fora dos portais (' + (PT.dados.total_candidatos || 0) + '; os ' + ((PT.dados.candidatos || []).length) + ' de maior procura aparecem aqui). "Procura no portal": 10 = locação de apartamento até R$ 10 mil, a que mais recebe contato; venda fica entre 3 e 4.</p>' +
      '<div class="gs-chips">' + modChips + '</div><div class="gs-filtros gs-pt-filtro"><input id="ptBusca" type="search" placeholder="Buscar em todos: código, tipo ou bairro…" value="' + esc(PT.q) + '" aria-label="Buscar candidato"></div>' +
      '<div class="lista-acessos"><table class="ac"><thead><tr><th>Imóvel</th><th>Valor</th><th>Procura</th><th>Fotos</th><th>CEP</th><th></th></tr></thead><tbody>' +
      (cands || '<tr><td colspan="6">' + (PT.buscando ? 'Buscando…' : 'Nenhum candidato neste filtro.') + '</td></tr>') + '</tbody></table></div>' +
      (CL.length > PT.ver ? '<button class="btn" data-pt-mais style="margin-top:8px">Mostrar mais (' + (CL.length - PT.ver) + ')</button>' : '') + '</div>' +
      '<p class="s" style="margin-top:16px">' + VERSAO + '</p>';
    ligarPortais(main);
  }

  async function ptBuscar(main) {
    var q = PT.q.trim(), foco = function () { var n = main.querySelector('#ptBusca'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } };
    if (q.length < 2) { PT.busca = null; desenhar(main); foco(); return; }
    PT.buscando = true; desenhar(main); foco();
    try { var r = await C.sb.rpc('site_portais_candidatos', { p_busca: q }); if (r.error) throw new Error(r.error.message); if (PT.q.trim() === q) PT.busca = r.data || []; }
    catch (e) { PT.busca = []; PT.erro = 'A busca falhou: ' + (e.message || e) + '.'; }
    PT.buscando = false; if (PT.aberto && G.main === main && PT.q.trim() === q) { desenhar(main); foco(); }
  }
  function ptAchar(l) { return ((PT.dados && PT.dados.anuncios) || []).filter(function (x) { return x.listing === l; })[0]; }
  function ptLerForm(main) {
    var f = PT.form; if (!f) return;
    var m = main.querySelector('#ptMot'); if (m) f.motivo = m.value;
    var cp = main.querySelector('#ptCep'); if (cp) f.cep = cp.value;
    var ru = main.querySelector('#ptRua'); if (ru) f.rua = ru.value;
  }
  function ptEscolher(main, chave) {
    ptLerForm(main);
    var p = chave.split('|'), x = ((PT.dados && PT.dados.candidatos) || []).concat(PT.busca || []).filter(function (c) { return c.codigo === p[0] && c.modalidade === p[1]; })[0];
    if (!x) return;
    PT.form.entra = x; PT.form.cep = x.cep ? String(x.cep).replace(/\D/g, '').replace(/^(\d{5})(\d{3})$/, '$1-$2') : ''; PT.form.rua = String(x.rua || '').split(',')[0].trim();
    desenhar(main);
    var fm = main.querySelector('#gsPtForm'); if (fm) fm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  async function ptGravar(main) {
    var f = PT.form; if (!f || PT.ocupado) return;
    ptLerForm(main);
    var mot = String(f.motivo || '').trim(), entra = null;
    if (f.tipo !== 'destaque' && mot.length < 5) { C.toast(PT_ERRO.motivo_obrigatorio); var mi = main.querySelector('#ptMot'); if (mi) mi.focus(); return; }
    if (f.tipo === 'trocar' || f.tipo === 'por') {
      if (!f.entra) { C.toast(PT_ERRO.falta_imovel_que_entra); return; }
      var cep = String(f.cep || '').replace(/\D/g, ''), rua = String(f.rua || '').split(',')[0].trim();
      if (cep.length !== 8) { C.toast(PT_ERRO.cep_obrigatorio); var ci = main.querySelector('#ptCep'); if (ci) ci.focus(); return; }
      if (!rua) { C.toast(PT_ERRO.falta_rua); var ri = main.querySelector('#ptRua'); if (ri) ri.focus(); return; }
      entra = { codigo: f.entra.codigo, modalidade: f.entra.modalidade, cep: cep, rua: rua };
    }
    var acao = f.tipo === 'destaque' ? (f.ligar ? 'destaque_ligar' : 'destaque_desligar') : f.tipo;
    PT.ocupado = true; PT.erro = ''; PT.msg = ''; desenhar(main);
    try {
      var r = await C.sb.rpc('site_portais_aplicar', { p_listing: f.listing || null, p_acao: acao, p_motivo: mot || null, p_entra: entra });
      if (r.error) throw new Error(r.error.message || 'erro ao gravar');
      var d = r.data || {};
      if (!d.ok) { PT.erro = PT_ERRO[d.motivo] || ('Não gravou: ' + (d.motivo || 'motivo desconhecido') + '.'); }
      else {
        PT.msg = acao === 'tirar' ? d.saiu + ' saiu dos portais.' : acao === 'por' ? d.entrou + ' entrou nos portais.' :
          acao === 'trocar' ? d.saiu + ' saiu e ' + d.entrou + ' entrou nos portais.' : 'Destaque ' + (f.ligar ? 'ligado em ' : 'tirado de ') + d.ref + '.';
        PT.msg += ' O portal aplica na próxima leitura (~3h30 ou ~15h30).';
        PT.form = null; C.toast(PT.msg);
      }
    } catch (e) { PT.erro = 'Não gravou: ' + (e.message || e) + '.'; }
    PT.ocupado = false;
    await carregarPortais(main);
    window.scrollTo(0, 0);
  }
  function ligarPortais(main) {
    main.querySelector('[data-pt-volta]').onclick = function () { PT.aberto = false; PT.form = null; desenhar(main); window.scrollTo(0, 0); };
    main.querySelectorAll('[data-pt-ord]').forEach(function (b) { b.onclick = function () { var k = b.dataset.ptOrd; PT.ordem = PT.ordem.k === k ? { k: k, d: -PT.ordem.d } : { k: k, d: k === 'ref' || k === 'situacao' ? 1 : -1 }; desenhar(main); }; });
    main.querySelectorAll('[data-pt-dest]').forEach(function (b) { b.onclick = function () { var x = ptAchar(b.dataset.l); if (!x) return; PT.form = { tipo: 'destaque', listing: x.listing, ref: x.ref, mod: x.modalidade, ligar: b.dataset.ptDest === '1' }; PT.msg = ''; PT.erro = ''; desenhar(main); window.scrollTo(0, 0); }; });
    main.querySelectorAll('[data-pt-tirar]').forEach(function (b) { b.onclick = function () { var x = ptAchar(b.dataset.l); if (!x) return; PT.form = { tipo: 'tirar', listing: x.listing, ref: x.ref }; PT.msg = ''; PT.erro = ''; desenhar(main); window.scrollTo(0, 0); }; });
    main.querySelectorAll('[data-pt-trocar]').forEach(function (b) { b.onclick = function () { var x = ptAchar(b.dataset.l); if (!x) return; PT.form = { tipo: 'trocar', listing: x.listing, ref: x.ref, destaque: !!x.destaque, motivo: 'Troca por um imóvel melhor' }; PT.msg = ''; PT.erro = ''; desenhar(main); window.scrollTo(0, 0); }; });
    main.querySelectorAll('[data-pt-por]').forEach(function (b) { b.onclick = function () { PT.form = { tipo: 'por' }; PT.msg = ''; PT.erro = ''; ptEscolher(main, b.dataset.ptPor); }; });
    main.querySelectorAll('[data-pt-escolhe]').forEach(function (b) { b.onclick = function () { ptEscolher(main, b.dataset.ptEscolhe); }; });
    main.querySelectorAll('[data-pt-mot]').forEach(function (b) { b.onclick = function () { var i = main.querySelector('#ptMot'); if (i) { i.value = b.dataset.ptMot + (i.value && i.value.indexOf(b.dataset.ptMot) < 0 ? ' — ' + i.value : ''); i.focus(); } }; });
    main.querySelectorAll('[data-pt-mod]').forEach(function (b) { b.onclick = function () { ptLerForm(main); PT.mod = b.dataset.ptMod; PT.ver = 20; desenhar(main); }; });
    var lp = main.querySelector('[data-pt-limpa]'); if (lp) lp.onclick = function () { ptLerForm(main); PT.form.entra = null; desenhar(main); var cd = main.querySelector('#gsPtCand'); if (cd) cd.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    var ok = main.querySelector('[data-pt-ok]'); if (ok) ok.onclick = function () { ptGravar(main); };
    var ca = main.querySelector('[data-pt-cancela]'); if (ca) ca.onclick = function () { PT.form = null; desenhar(main); };
    var mais = main.querySelector('[data-pt-mais]'); if (mais) mais.onclick = function () { ptLerForm(main); PT.ver += 20; desenhar(main); };
    var cp = main.querySelector('#ptCep'); if (cp) cp.oninput = function () { var d = cp.value.replace(/\D/g, '').slice(0, 8); cp.value = d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d; };
    var ru = main.querySelector('#ptRua'); if (ru) ru.onchange = function () { ptLerForm(main); desenhar(main); };
    var bu = main.querySelector('#ptBusca'), t = null;
    if (bu) bu.oninput = function () { clearTimeout(t); t = setTimeout(function () { ptLerForm(main); PT.q = bu.value; PT.ver = 20; ptBuscar(main); }, 300); };
  }

  function fechar(main) { G.aberto = ''; G.det = null; G.conf = null; G.erro = ''; desenhar(main); }

  function desenhar(main) {
    C.titulo('Site'); estilo(); G.main = main;
    if (H.aberto) return desenharGuia(main);
    if (PT.aberto) return desenharPortais(main);
    if (E.aberto) return desenharEstudio(main);
    if (PB) return desenharPublicar(main);
    if (P.aberto) return desenharPedidos(main);
    if (G.aberto) return desenharImovel(main);
    if (!G.carregado) {
      main.innerHTML = G.erro ? '<div class="msg erro">' + esc(G.erro) + '</div><button class="btn" id="gsDeNovo">Tentar de novo</button>' : '<div class="vazio">Carregando os anúncios…</div>';
      var b = main.querySelector('#gsDeNovo'); if (b) b.onclick = function () { abrir(main, true); };
      return;
    }
    desenharLista(main, G.links || '');
  }

  async function abrir(main, recarregar) {
    if (recarregar || !G.carregado) { G.carregado = false; desenhar(main); await carregar(); }
    desenhar(main);
    if (!P.dados && G.carregado) carregarPedidos(main); // .30.2: resumo em segundo plano, depois da lista na tela
  }

  window.GESTAOSITE = {
    versao: VERSAO,
    pode: function (eu) { return !!eu && eu.ativo && (eu.papel === 'gestor' || eu.papel === 'diretor'); }, // quem manda é o banco
    tela: function (main, ctx, links) { C = ctx; G.links = links || ''; if (G.aberto && !G.det) G.aberto = ''; miniaturaReserva(main); abrir(main); },
    sair: function () { PB = null; PT.aberto = false; PT.dados = null; PT.form = null; PT.msg = ''; PT.erro = ''; PT.ocupado = false; PT.q = ''; PT.mod = ''; PT.ver = 20; PT.busca = null; PT.buscando = false; RN.aberto = false; RN.conf = null; RN.msg = ''; RN.erro = ''; F = null; H.aberto = false; P.aberto = false; P.dados = null; P.form = null; P.msg = ''; P.erro = ''; P.ocupado = ''; E.aberto = false; E.lote = ''; E.sit = null; E.lista = null; E.pendentes = null; clearTimeout(E.tPoll); G.ocupado = ''; G.itens = []; G.corretores = []; G.carregado = false; G.aberto = ''; G.det = null; G.conf = null; G.q = ''; G.sit = ''; G.fin = ''; G.pg = 0; G.erro = ''; }
  };
})();
