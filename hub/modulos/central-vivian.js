// modulos/central-vivian.js — 💬 Central da Vivian dentro do HUB VIVERE (23/11/2026, fatia 2 do HUB canal central).
// Pedido do Cleiton (23/11): levar a Central da Vivian para dentro do HUB, ao lado do agente de WhatsApp, "num espaço mais
// bem organizado". A página da Central roda inteira, sem mudança de comportamento, dentro desta aba (modulos/central-vivian.html
// = cópia da 🔵💬CENTRAL DA VIVIAN com uma linha a mais no topo que usa a ligação do HUB com o conector Vivere Conversas).
// • claude.ai: conversas, regras, cadernos, IA, uso e pedidos pelo conector (mesmas ferramentas da Central, liberadas no HUB).
// • Web (app): o conector não chega ao navegador; a aba aparece só para o gestor, com o atalho para abrir no claude.ai.
// Só o gestor vê a aba (decisão "só você", 23/11). As ações ficam registradas como na Central (registros do Supabase).
(function () {
  'use strict';
  const H = window.HUB; if (!H) return;
  const ID = 'central-vivian', SERV = 'Vivere Conversas', VERSAO = '2026-11-30.1';
  // 30/11/2026: na web a Central abre para a diretoria com a marca do HUB, pela porta diretoria-mcp (hub-web.js), sem as conversas
  // do mestre; regras, cadernos, sugestões, uso e IA ficam só no claude.ai. Nova aba Pedidos à diretoria (ver e decidir), nos dois lugares.
  const HUB_CLAUDE = 'https://claude.ai/artifact/LR3j38He26qquNQHKunkMx';
  const WEB = () => !!window.__hubWebSb;
  const E = { quadro: null, altura: 0 };

  function render() {
    setTimeout(posiciona, 0);
    return '<div id="cv-ancora" style="min-height:70vh"></div>';
  }
  // O HUB redesenha a aba por innerHTML, e um iframe tirado da página recarrega. Por isso o quadro da Central fica fora do
  // conteúdo do HUB (no fim do body), posicionado por cima da âncora da aba; some quando a aba não está aberta.
  function quadro() {
    if (E.quadro) return E.quadro;
    const q = document.createElement('iframe');
    q.title = 'Central da Vivian';
    q.src = 'modulos/central-vivian.html?v=' + VERSAO;
    if (WEB()) q.addEventListener('load', () => {   // na web: só Conversas (as outras abas são do mestre, no claude.ai)
      try { const d = q.contentDocument, s = d.createElement('style');
        s.textContent = '[data-aba="regras"],[data-aba="cadernos"],[data-aba="sugestoes"],[data-aba="uso"],[data-aba="ia"],[data-aba="perguntar"]{display:none!important}';
        d.head.appendChild(s); } catch (e) { /* outra origem */ }
    });
    q.style.cssText = 'position:absolute;display:none;border:0;background:transparent;z-index:1';
    q.setAttribute('allow', 'clipboard-write; microphone');
    document.body.appendChild(q);
    return (E.quadro = q);
  }
  function posiciona() {
    const a = document.getElementById('cv-ancora');
    if (!a) { if (E.quadro) E.quadro.style.display = 'none'; return; }
    const q = quadro(), r = a.getBoundingClientRect();
    if (!r.width) { q.style.display = 'none'; return; }
    try {   // altura = a da página da Central (mesma origem), sem rolagem dupla; o tema do HUB vale lá dentro
      const d = q.contentDocument;
      if (d && d.documentElement) {
        const h = Math.max(d.documentElement.scrollHeight, d.body ? d.body.scrollHeight : 0, Math.round(innerHeight * 0.85));
        if (Math.abs(h - E.altura) > 4) { E.altura = h; }
        const t = document.documentElement.dataset.theme;
        if (t && d.documentElement.getAttribute('data-theme') !== t) d.documentElement.setAttribute('data-theme', t);
      }
    } catch (e) { /* outra origem: altura mínima */ }
    const h = E.altura || Math.round(innerHeight * 0.85);
    if (a.style.height !== h + 'px') a.style.height = h + 'px';
    const top = r.top + scrollY, left = r.left + scrollX;
    Object.assign(q.style, { display: 'block', top: top + 'px', left: left + 'px', width: r.width + 'px', height: h + 'px' });
  }
  async function gestor() {
    if (WEB()) {
      const sb = window.__hubWebSb, u = await sb.auth.getUser(), uid = u && u.data && u.data.user && u.data.user.id;
      if (!uid) return false;
      const r = await sb.from('acessos').select('papel,hub').eq('user_id', uid).limit(1);
      const a = r.data && r.data[0];   // 30/11/2026: gestor ou diretor com a marca do HUB (o banco confere de novo na porta)
      return !!(a && (a.papel === 'gestor' || a.papel === 'diretor'));
    }
    if (!window.claude || !window.claude.use) return false;
    const m = await window.claude.use('mcp'); if (!m) return false;
    const r = await m.callTool(SERV, 'ping', {}, { cache: false });   // a ferramenta da Central só responde ao dono do conector
    return !!r;
  }

  // ------------------------------------------------------------ aba Pedidos à diretoria (30/11/2026)
  // Lista e decide os pedidos dos corretores (Captei, alteração de imóvel, avisos…) pelas mesmas ferramentas da Central.
  // claude.ai: conector do Cleiton. Web: porta diretoria-mcp com o login da pessoa (decide como ela mesma; avisa o corretor).
  const PD = (function () {
    const esc = H.esc;
    const FILTROS = [['todos', 'Todos'], ['abertos', 'Abertos'], ['pendente', 'Pendentes'], ['aprovado', 'Aprovados'], ['aguardando_corretor', 'Aguardando corretor'], ['concluido', 'Concluídos'], ['recusado', 'Recusados']];
    const ST = { pendente: ['Pendente', 'warn'], aprovado: ['Aprovado', 'ok'], aguardando_corretor: ['Aguardando corretor', 'warn'], aguardando_ok: ['Aguardando OK', 'warn'], concluido: ['Concluído', 'ok'], recusado: ['Recusado', 'bad'], cancelado: ['Cancelado', ''] };
    const E = { st: 'abertos', itens: null, erro: '', lendo: false, form: null, msg: '', gravando: false };
    async function mcp() { return window.claude && window.claude.use ? await window.claude.use('mcp') : null; }
    async function chama(nome, args) {
      const m = await mcp(); if (!m) throw new Error('conector indisponível');
      const r = await m.callTool(SERV, nome, args || {}, { cache: false }); const p = (r && r.payload) || {};
      if (p.erro) throw new Error(p.erro); return p;
    }
    async function ler() {
      if (E.lendo) return; E.lendo = true; E.erro = ''; H.pede();
      try { const p = await chama('listar_pedidos', { status: E.st, limite: 50 }); E.itens = p.pedidos || []; }
      catch (e) { E.erro = String(e && e.message || e); E.itens = E.itens || []; }
      E.lendo = false; H.pede();
    }
    function card(p0) {
      const p = { ...p0, n: Number(p0.n) || 0 };   // número sempre numérico nos atributos
      const st = ST[p.status] || [p.status, ''], f = E.form && E.form.n === p.n ? E.form : null;
      const pode = (s) => s.includes(p.status);
      const bts = [pode(['pendente']) ? `<button class="btn" data-pd="aprovar" data-n="${p.n}">Aprovar</button><button class="btn" data-pd="recusar" data-n="${p.n}">Recusar</button>` : '',
        pode(['pendente', 'aprovado', 'aguardando_corretor']) ? `<button class="btn" data-pd="concluir" data-n="${p.n}">Concluir</button><button class="btn" data-pd="complemento" data-n="${p.n}">Pedir complemento</button>` : '',
        p.fotos ? `<button class="btn" data-pd="fotos" data-n="${p.n}">Fotos (${p.fotos})</button>` : ''].join('');
      const rot = { aprovar: 'Confirmar a aprovação? O corretor recebe o aviso no WhatsApp.', recusar: 'Motivo da recusa (vai ao corretor):', concluir: 'O que foi feito (vai ao corretor):', complemento: 'Pergunta ao corretor:' };
      const form = f ? `<div class="pd-form" style="margin-top:8px">${f.modo === 'aprovar' ? `<p class="nota" style="margin:0 0 6px">${rot.aprovar}</p>` :
        `<label class="nota" style="display:block;margin:0 0 4px">${rot[f.modo]}</label><textarea id="pd-txt" rows="3" style="width:100%;box-sizing:border-box">${esc(f.txt || '')}</textarea>${f.modo === 'concluir' ? '<input id="pd-link" placeholder="Link https (opcional)" style="width:100%;box-sizing:border-box;margin-top:4px">' : ''}`}
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn" data-pd="ok" data-n="${p.n}"${E.gravando ? ' disabled' : ''}>${E.gravando ? 'Gravando…' : 'Confirmar'}</button><button class="btn" data-pd="cancelar">Cancelar</button></div>
        ${f.erro ? `<p class="nota" style="color:var(--bad,#b42318);margin:6px 0 0">${esc(f.erro)}</p>` : ''}</div>` : '';
      const extra = [p.imovel ? `Imóvel ${esc(p.imovel)}` : '', p.decidido_por ? `decidido por ${esc(p.decidido_por)}` : '', p.motivo ? `motivo: ${esc(p.motivo)}` : '', p.resultado ? `resultado: ${esc(p.resultado)}` : ''].filter(Boolean).join(' · ');
      return `<div class="card" style="padding:12px 14px;margin:0 0 10px"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:baseline"><b>Nº ${esc(p.n)}</b><span>${esc(p.tipo)}</span><span class="pill ${st[1]}">${esc(st[0])}</span><span class="nota" style="margin:0">${esc(p.corretor || '')} · ${esc(p.em || '')}</span></div>
        <p style="margin:6px 0 0;text-align:justify">${esc(p.resumo || '')}</p>${extra ? `<p class="nota" style="margin:4px 0 0">${extra}</p>` : ''}${/^https:\/\/[^\s"'<>]+$/i.test(String(p.link || '')) ? `<p class="nota" style="margin:4px 0 0"><a href="${esc(p.link)}" target="_blank" rel="noopener">Abrir o resultado ↗</a></p>` : ''}
        ${bts ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${bts}</div>` : ''}${form}</div>`;
    }
    function render() {
      if (E.itens === null && !E.lendo) setTimeout(ler, 0);
      const fil = `<div class="filtros" role="group" aria-label="Situação">${FILTROS.map(([k, t]) => `<button class="btn" data-pd-st="${k}" aria-pressed="${E.st === k}">${t}</button>`).join('')}<button class="btn" data-pd="ler">Atualizar</button></div>`;
      const corpo = E.erro ? `<p class="nota">Não consegui ler os pedidos agora: ${esc(E.erro)}</p>` : E.itens === null || (E.lendo && !E.itens.length) ? H.vazio('Carregando…')
        : !E.itens.length ? H.vazio('Nenhum pedido com esse filtro.') : E.itens.map(card).join('');
      return `<h2>Pedidos à diretoria</h2><p class="nota">Pedidos dos corretores feitos pela Vivian (Captei, alteração de imóvel, avisos sobre imóvel e afins). A decisão vale como sua e o corretor recebe o aviso no WhatsApp.</p>${E.msg ? `<p class="nota"><b>${esc(E.msg)}</b></p>` : ''}${fil}${corpo}`;
    }
    async function gravar(n) {
      const f = E.form; if (!f || E.gravando) return;
      const txt = (document.getElementById('pd-txt') || {}).value, link = String((document.getElementById('pd-link') || {}).value || '').trim();
      f.txt = txt;
      if (f.modo !== 'aprovar' && !String(txt || '').trim()) { f.erro = 'Escreva o texto.'; H.pede(); return; }
      if (link && !/^https:\/\//i.test(link)) { f.erro = 'O link precisa começar com https://'; H.pede(); return; }
      const nome = f.modo === 'concluir' ? 'concluir_pedido' : f.modo === 'complemento' ? 'pedir_complemento' : 'decidir_pedido';
      const args = f.modo === 'concluir' ? { id: n, resultado: txt, ...(link ? { link } : {}) } : f.modo === 'complemento' ? { id: n, pergunta: txt }
        : { id: n, decisao: f.modo === 'recusar' ? 'recusar' : 'aprovar', ...(f.modo === 'recusar' ? { motivo: txt } : {}) };
      E.gravando = true; f.erro = ''; H.pede();
      try { await chama(nome, args); E.form = null; E.msg = `Pedido nº ${n}: ${f.modo === 'aprovar' ? 'aprovado' : f.modo === 'recusar' ? 'recusado' : f.modo === 'concluir' ? 'concluído' : 'pergunta enviada'}.`; E.gravando = false; await ler(); }
      catch (e) { E.gravando = false; f.erro = 'Não consegui: ' + String(e && e.message || e); H.pede(); }
    }
    async function fotos(n) {
      try { const p = await chama('ver_anexo', { pedido_id: n }); (p.anexos || []).filter((a) => /^https:\/\//i.test(String(a.url || ''))).slice(0, 10).forEach((a) => window.open(a.url, '_blank', 'noopener')); if (!(p.anexos || []).length) { E.msg = 'Sem fotos neste pedido.'; H.pede(); } }
      catch (e) { E.msg = 'Fotos: ' + String(e && e.message || e); H.pede(); }
    }
    document.addEventListener('click', (e) => {
      const s = e.target.closest('[data-pd-st]'); if (s) { E.st = s.dataset.pdSt; E.itens = null; E.form = null; E.msg = ''; ler(); return; }
      const b = e.target.closest('[data-pd]'); if (!b) return;
      const a = b.dataset.pd, n = Number(b.dataset.n);
      if (a === 'ler') { E.msg = ''; ler(); } else if (a === 'cancelar') { E.form = null; H.pede(); } else if (a === 'ok') gravar(n);
      else if (a === 'fotos') fotos(n); else { E.form = { n, modo: a, txt: '', erro: '' }; E.msg = ''; H.pede(); }
    });
    return { render };
  })();
  gestor().then((ok) => {
    if (!ok) return;
    setInterval(posiciona, 250); addEventListener('resize', posiciona); addEventListener('scroll', posiciona, { passive: true });
    H.registrar({ id: ID, aba: '💬 Central da Vivian', grupo: 'equipe', depois: 'whatsapp-ia', colecoes: [], render, versao: VERSAO, busca() { return []; } });
    H.registrar({ id: 'pedidos-diretoria', aba: 'Pedidos à diretoria', grupo: 'equipe', depois: ID, colecoes: [], render: PD.render, versao: VERSAO,
      busca(q) { const s = String(q || '').toLowerCase(); return s.length > 2 && 'pedidos diretoria captei'.includes(s) ? [{ grp: 'Equipe', tit: 'Pedidos à diretoria', sub: 'ver e decidir', ir: { aba: 'pedidos-diretoria' } }] : []; } });
  }).catch(() => { /* sem acesso: a aba não nasce */ });
})();
