/* trocas-20261204-ver-so-leitura */ /* trocas-20261203-cadastro-empreendimento */ /* painel.js do modelo dos painéis (base e61d91aa68350727), com 2 trocas para o app: mapa hospedado aqui e A CAPTAR do app. Montado por montar_painel_app.py. */ /* trocas-bloco6-regioes */ /* trocas-bloco5b-restaurar */ /* trocas-bloco5-textos */ /* trocas-bloco4-crm */ /* trocas-bloco3-fatiaB */ /* trocas-bloco3-form */ /* trocas-inicio-pendencias */ /* trocas-inicio-espaco */ /* trocas-proximidades */ /* trocas-tour-perto */ /* trocas-roteiro-mapa */ /* trocas-mapa-3d */ /* trocas-prazos-menu */ /* trocas-abas-dentro */ /* trocas-visoes-todos */ /* trocas-meus-cel */ /* trocas-paginacao-meus */ /* trocas-redesenho-f1 */ /* trocas-carregamento-f1d */ /* trocas-carregamento-f1c */ /* trocas-medir */ /* trocas-carregamento-f1 */ /* trocas-gestor-ao-vivo */ /* trocas-4b2 */ /* trocas-f3b-placa-lazer */ /* trocas-p3b-placa-lazer */ /* trocas-pizza-agenc */ /* trocas-leads-todos-primeiro */ /* trocas-sol-detalhe */ /* trocas-leads-arquivados */ /* trocas-perfil-confirmar */ /* trocas-followup-app */ /* trocas-usabilidade-f1 */ /* trocas-usabilidade-f2 */ /* trocas-usabilidade-f3 */ /* trocas-agenc-60d */ /* trocas-agenc-nivel */
/* MODELO DO PAINEL DO CORRETOR · painel.js — os 5 blocos <script> do painel, na ordem original.
   Cada bloco roda isolado: um erro num bloco nao impede os seguintes (como em scripts separados). */

/* ===== reordena-abas:inicio ===== */
try {

/* Reordenar abas arrastando (26/10/2026, pedido do Cleiton) — usado no HUB VIVERE e nos painéis dos corretores.
   Celular: toque e segure ~0,4 s e arraste. Computador: clique e segure (ou clique e arraste). Teclado: Alt + setas.
   A página decide onde guardar a ordem (aoSoltar); este arquivo só cuida do gesto, da prévia e do aviso. */
(function () {
  'use strict';
  if (window.ReordAbas) return;
  const ESPERA_TOQUE = 400, ESPERA_MOUSE = 280, FOLGA_TOQUE = 10, FOLGA_MOUSE = 6;
  const css = `
nav[data-ord] button{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
nav[data-ord] button.ord-segura{transition:transform .38s ease-out;transform:scale(.94)}
nav[data-ord] button.ord-arrastando{opacity:.3;outline:2px dashed var(--brass,#8c7550);outline-offset:-3px;border-radius:6px}
html.ord-agarrando,html.ord-agarrando *{cursor:grabbing!important}
.ord-fantasma{position:fixed;z-index:1000;pointer-events:none;transform:translate(-50%,-70%) scale(1.06);background:var(--panel,#fff);color:var(--ink,#1d2840);border:1px solid var(--brass,#8c7550);border-radius:8px;box-shadow:0 8px 22px rgba(0,0,0,.28);white-space:nowrap;margin:0}
nav[data-ord] .ord-reset{all:unset;box-sizing:border-box;flex:none!important;margin:4px 0 4px auto;align-self:center;border:1px solid var(--brass,#8c7550);border-radius:999px;padding:4px 11px;font-family:inherit;font-size:12px;font-weight:600;letter-spacing:0;text-transform:none;line-height:1.4;color:var(--ink,#1d2840);background:var(--panel,#fff);cursor:pointer;white-space:nowrap;opacity:1}
nav[data-ord] .ord-reset:focus-visible{outline:2px solid var(--brass,#8c7550);outline-offset:2px}
.ord-aviso{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:75;display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;justify-content:center;background:var(--ink,#1d2840);color:var(--bg,#f4f5f0);font-size:14px;padding:10px 14px;border-radius:8px;max-width:calc(100% - 32px);box-shadow:0 6px 18px rgba(0,0,0,.25)}
.ord-aviso button{border:1px solid currentColor;background:none;color:inherit;font-family:inherit;font-weight:600;font-size:13px;border-radius:999px;padding:4px 11px;cursor:pointer;white-space:nowrap}
@media (prefers-reduced-motion:reduce){nav[data-ord] button.ord-segura{transition:none}}`;
  const st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  let g = null;            // gesto em curso
  let suprimeAte = 0;      // engole o clique que o navegador dispara ao soltar
  window.addEventListener('click', (e) => { if (Date.now() < suprimeAte) { e.preventDefault(); e.stopPropagation(); suprimeAte = 0; } }, true);
  // sem isto o celular rola a página e cancela o arraste; precisa estar ligado desde o começo e não passivo
  document.addEventListener('touchmove', (e) => { if (g && g.ativo && e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', (e) => { if (g) e.preventDefault(); }, true);
  document.addEventListener('selectstart', (e) => { if (g) e.preventDefault(); }, true);
  document.addEventListener('keydown', (e) => { if (g && e.key === 'Escape') { e.preventDefault(); fim(false); } }, true);
  window.addEventListener('blur', () => { if (g) fim(false); });

  const chaves = (nav, cfg) => [...nav.querySelectorAll(cfg.sel)].map((b) => b.dataset[cfg.attr]);
  const porChave = (nav, cfg, k) => [...nav.querySelectorAll(cfg.sel)].find((b) => b.dataset[cfg.attr] === k);
  const rotulo = (b) => { const c = b.cloneNode(true); c.querySelectorAll('.n,.badge').forEach((x) => x.remove()); return c.textContent.trim(); };

  function inicia(e, nav, cfg) {
    if (g) fim(false);
    if (e.isPrimary === false || (e.pointerType === 'mouse' && e.button !== 0) || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const b = e.target.closest(cfg.sel); if (!b || !nav.contains(b)) return;
    const toque = e.pointerType !== 'mouse';
    g = { nav, cfg, b, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, toque, ativo: false, antes: chaves(nav, cfg) };
    b.classList.add('ord-segura');
    g.t = setTimeout(ativa, toque ? ESPERA_TOQUE : ESPERA_MOUSE);
    document.addEventListener('pointermove', move, true);
    document.addEventListener('pointerup', solta, true);
    document.addEventListener('pointercancel', cancela, true);
  }
  function ativa() {
    if (!g || g.ativo) return;
    g.ativo = true; clearTimeout(g.t);
    const { b, nav } = g;
    b.classList.remove('ord-segura'); b.classList.add('ord-arrastando'); b.setAttribute('aria-grabbed', 'true');
    nav.classList.add('ord-reordenando'); document.documentElement.classList.add('ord-agarrando');
    const cs = getComputedStyle(b), f = document.createElement('div');
    f.className = 'ord-fantasma'; f.setAttribute('aria-hidden', 'true'); f.textContent = rotulo(b);
    ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'textTransform', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'].forEach((p) => { f.style[p] = cs[p]; });
    document.body.appendChild(f); g.f = f; pos();
    try { if (g.toque && navigator.vibrate) navigator.vibrate(12); } catch (_) {}
  }
  function pos() { if (g && g.f) { g.f.style.left = g.x + 'px'; g.f.style.top = g.y + 'px'; } }
  function move(e) {
    if (!g || e.pointerId !== g.id) return;
    g.x = e.clientX; g.y = e.clientY;
    if (!g.ativo) {
      if (Math.hypot(g.x - g.x0, g.y - g.y0) <= (g.toque ? FOLGA_TOQUE : FOLGA_MOUSE)) return;
      if (g.toque) { fim(false); return; } // no celular, mexer antes do tempo é rolar a página
      ativa();
    }
    if (e.cancelable) e.preventDefault();
    pos(); reposiciona();
  }
  function reposiciona() {
    const { nav, cfg, b, x, y } = g;
    const rb = b.getBoundingClientRect();
    if (x >= rb.left && x <= rb.right && y >= rb.top && y <= rb.bottom) return; // em cima do próprio lugar
    const its = [...nav.querySelectorAll(cfg.sel)].filter((o) => o !== b);
    let alvo = null, dm = Infinity;
    for (const o of its) {
      const r = o.getBoundingClientRect();
      if (y < r.top - 6 || y > r.bottom + 6) continue; // só a linha em que o dedo está
      const dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      if (dx < dm) { dm = dx; alvo = o; }
    }
    if (!alvo) return;
    const r = alvo.getBoundingClientRect(), depois = x > r.left + r.width / 2;
    if (depois ? alvo.nextElementSibling === b : alvo.previousElementSibling === b) return;
    nav.insertBefore(b, depois ? alvo.nextSibling : alvo);
  }
  function solta(e) { if (!g || e.pointerId !== g.id) return; fim(g.ativo); }
  function cancela(e) { if (!g || e.pointerId !== g.id) return; fim(g.ativo); }
  function fim(salvar) {
    const x = g; g = null; if (!x) return;
    clearTimeout(x.t);
    document.removeEventListener('pointermove', move, true);
    document.removeEventListener('pointerup', solta, true);
    document.removeEventListener('pointercancel', cancela, true);
    x.b.classList.remove('ord-segura', 'ord-arrastando'); x.b.removeAttribute('aria-grabbed');
    x.nav.classList.remove('ord-reordenando'); document.documentElement.classList.remove('ord-agarrando');
    if (x.f) x.f.remove();
    if (!x.ativo) return;
    suprimeAte = Date.now() + 250;
    const depois = chaves(x.nav, x.cfg);
    if (salvar && depois.join('|') !== x.antes.join('|')) { x.cfg.aoSoltar(depois, x.b.dataset[x.cfg.attr]); return; }
    x.antes.forEach((k) => { const o = porChave(x.nav, x.cfg, k); if (o) x.nav.appendChild(o); }); // volta como estava
    if (x.cfg.redesenha) x.cfg.redesenha();
  }

  window.ReordAbas = {
    // liga um menu: cfg = { sel: 'button[data-aba]', attr: 'aba', aoSoltar(novaOrdem, chaveMovida), redesenha() }
    liga(nav, cfg) {
      if (!nav || nav.dataset.ord) return;
      nav.dataset.ord = '1';
      if (!nav.title) nav.title = 'Para mudar a ordem: toque e segure (celular) ou clique e segure (computador) uma aba e arraste. Teclado: Alt + setas.';
      nav.addEventListener('pointerdown', (e) => inicia(e, nav, cfg));
      nav.addEventListener('dragstart', (e) => { if (e.target.closest && e.target.closest(cfg.sel)) e.preventDefault(); });
      nav.addEventListener('keydown', (e) => {
        if (!e.altKey || e.ctrlKey || e.metaKey) return;
        const dir = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!dir) return;
        const b = e.target.closest(cfg.sel); if (!b || !nav.contains(b)) return;
        e.preventDefault();
        const ks = chaves(nav, cfg), k = b.dataset[cfg.attr], i = ks.indexOf(k), j = i + dir;
        if (j < 0 || j >= ks.length) return;
        ks.splice(i, 1); ks.splice(j, 0, k);
        cfg.aoSoltar(ks, k);
        setTimeout(() => { const n = porChave(nav, cfg, k); if (n) n.focus(); }, 0);
      });
    },
    ativo: () => !!g, // inclui o toque ainda segurando: a página não redesenha o menu no meio do gesto
    // ordem final: a salva, com as abas novas encaixadas na posição padrão e as que sumiram descartadas
    ordena(padrao, salva) {
      if (!Array.isArray(salva) || !salva.length) return padrao.slice();
      const tem = new Set(padrao), r = [];
      salva.forEach((k) => { if (tem.has(k) && !r.includes(k)) r.push(k); });
      padrao.forEach((k, i) => { if (!r.includes(k)) r.splice(Math.min(i, r.length), 0, k); });
      return r;
    },
    // botão "↺ Ordem padrão" que a página põe sempre no fim do próprio menu (31/10/2026); na ordem original o clique não faz nada (clique tratado pela página: [data-ord-reset])
    botao: () => '<button type="button" class="ord-reset" data-ord-reset title="Voltar à ordem padrão das abas" aria-label="Restaurar a ordem padrão das abas">↺ Ordem padrão</button>',
    igual: (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]),
    aviso(texto, restaurar) {
      let a = document.getElementById('ord-aviso');
      if (!a) { a = document.createElement('div'); a.id = 'ord-aviso'; a.className = 'ord-aviso'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
      a.replaceChildren(); const s = document.createElement('span'); s.textContent = texto; a.appendChild(s);
      if (restaurar) { const bt = document.createElement('button'); bt.type = 'button'; bt.textContent = '↺ Restaurar ordem padrão'; bt.addEventListener('click', () => { a.hidden = true; restaurar(); }); a.appendChild(bt); }
      a.hidden = false; clearTimeout(a._t); a._t = setTimeout(() => { a.hidden = true; }, restaurar ? 7000 : 3500);
    },
  };
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* ===== reordena-abas:fim ===== */

/* ===== multisel:inicio ===== */
try {

/* MultiSel — seleção de vários valores (ex.: bairros) com busca, comum ao HUB e aos painéis (26/10/2026, pedido do Cleiton).
   Uso: MultiSel.html(id, [[valor, rótulo], ...], [valores marcados], 'Todos', 'bairros') devolve o HTML;
   cada mudança dispara o evento 'ms-change' (bubbles) com detail {id, valores}. O estado aberto/fechado e o texto
   da busca ficam guardados por id, então o redesenho da tela não fecha a lista. */
window.MultiSel = window.MultiSel || (function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const semAc = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const ST = {};
  const est = (id) => ST[id] || (ST[id] = { aberto: false, q: '', sc: 0 });
  function rotulo(pares, sel, todos, plural) {
    const n = pares.filter(([v]) => sel.includes(v)).map(([, x]) => x);
    return !n.length ? todos : n.length <= 2 ? n.join(', ') : n.length + ' ' + (plural || 'selecionados');
  }
  function html(id, pares, sel, todos, plural) {
    sel = Array.isArray(sel) ? sel : (sel ? [sel] : []);
    const st = est(id), q = semAc(st.q), n = sel.length;
    return `<div class="ms${n ? ' ms-on' : ''}" data-ms="${esc(id)}"><button type="button" class="ms-bt" data-ms-a="abre" aria-expanded="${st.aberto}" title="Escolha um ou mais"><span class="ms-rot">${esc(rotulo(pares, sel, todos, plural))}</span><span aria-hidden="true">▾</span></button>`
      + `<div class="ms-pop"${st.aberto ? '' : ' hidden'}><input type="search" class="ms-q" placeholder="Filtrar a lista…" value="${esc(st.q)}" autocomplete="off">`
      + `<div class="ms-ac"><button type="button" data-ms-a="limpa" title="${esc(todos)}">Limpar</button><button type="button" data-ms-a="mostrados">Marcar os mostrados</button><button type="button" class="ms-ok" data-ms-a="ok">OK</button></div>`
      + `<div class="ms-li">` + pares.map(([v, r]) => `<label class="ms-it"${q && !semAc(r).includes(q) ? ' hidden' : ''}><input type="checkbox" value="${esc(v)}"${sel.includes(v) ? ' checked' : ''}><span>${esc(r)}</span></label>`).join('')
      + (pares.length ? '' : '<span class="ms-vazio">Nada para escolher.</span>') + `</div></div></div>`;
  }
  const raiz = (el) => el && el.closest && el.closest('.ms');
  const marcados = (r) => [...r.querySelectorAll('.ms-li input[type=checkbox]:checked')].map((x) => x.value);
  function avisa(r, valores) {
    const id = r.dataset.ms, li = r.querySelector('.ms-li'); if (li) est(id).sc = li.scrollTop;
    r.dispatchEvent(new CustomEvent('ms-change', { bubbles: true, detail: { id, valores } }));
    [0, 60, 250].forEach((t) => setTimeout(ajusta, t));
  }
  function ajusta() {   // depois do redesenho: devolve a rolagem da lista aberta
    document.querySelectorAll('.ms').forEach((r) => { const st = ST[r.dataset.ms]; const li = r.querySelector('.ms-li'); if (st && st.aberto && li && st.sc && li.scrollTop !== st.sc) li.scrollTop = st.sc; });
  }
  function abre(r, sim) {
    const st = est(r.dataset.ms), pop = r.querySelector('.ms-pop'), bt = r.querySelector('.ms-bt');
    st.aberto = sim; if (pop) pop.hidden = !sim; if (bt) bt.setAttribute('aria-expanded', String(sim));
    if (sim) { const q = r.querySelector('.ms-q'); if (q && window.matchMedia && !window.matchMedia('(pointer:coarse)').matches) setTimeout(() => q.focus(), 0); }
  }
  document.addEventListener('click', (e) => {
    const r = raiz(e.target);
    document.querySelectorAll('.ms').forEach((o) => { if (o !== r && ST[o.dataset.ms] && ST[o.dataset.ms].aberto) abre(o, false); });
    if (!r) return;
    const b = e.target.closest('[data-ms-a]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const a = b.dataset.msA;
    if (a === 'abre') return abre(r, !est(r.dataset.ms).aberto);
    if (a === 'ok') return abre(r, false);
    if (a === 'limpa') { r.querySelectorAll('.ms-li input').forEach((x) => { x.checked = false; }); return avisa(r, []); }
    if (a === 'mostrados') { r.querySelectorAll('.ms-it:not([hidden]) input').forEach((x) => { x.checked = true; }); return avisa(r, marcados(r)); }
  }, true);
  document.addEventListener('change', (e) => {
    const r = raiz(e.target); if (!r || !e.target.matches('.ms-li input[type=checkbox]')) return;
    e.stopPropagation(); avisa(r, marcados(r));
  }, true);
  document.addEventListener('input', (e) => {
    const r = raiz(e.target); if (!r || !e.target.classList.contains('ms-q')) return;
    e.stopPropagation(); const st = est(r.dataset.ms); st.q = e.target.value; const q = semAc(st.q);
    r.querySelectorAll('.ms-it').forEach((l) => { l.hidden = !!q && !semAc(l.textContent).includes(q); });
  }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const r = raiz(e.target) || document.querySelector('.ms .ms-pop:not([hidden])')?.closest('.ms'); if (r) abre(r, false); } });
  if (!document.getElementById('ms-css')) {
    const s = document.createElement('style'); s.id = 'ms-css';
    s.textContent = `.ms{position:relative;display:inline-block;min-width:170px;max-width:100%;vertical-align:middle;color:var(--ink,inherit);font-size:13px}
.ms-bt{width:100%;display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left;padding:6px 8px;border:1px solid var(--line,#ccc);border-radius:6px;background:var(--panel,#fff);color:inherit;font:inherit;cursor:pointer;min-height:32px}
.ms-rot{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ms.ms-on .ms-bt{border-color:var(--teal,var(--accent,#2f6f73));box-shadow:inset 0 0 0 1px var(--teal,var(--accent,#2f6f73))}
.ms-pop{position:absolute;z-index:1200;left:0;top:calc(100% + 4px);width:280px;max-width:90vw;background:var(--panel,#fff);color:inherit;border:1px solid var(--line,#ccc);border-radius:8px;box-shadow:0 10px 28px rgba(0,0,0,.22);padding:8px;box-sizing:border-box}
.ms-pop[hidden]{display:none}
.ms-q{width:100%;box-sizing:border-box;padding:6px 8px;border:1px solid var(--line,#ccc);border-radius:6px;background:transparent;color:inherit;font:inherit}
.ms-ac{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
.ms-ac button{padding:4px 8px;border:1px solid var(--line,#ccc);border-radius:6px;background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer}
.ms-ac .ms-ok{margin-left:auto;font-weight:600}
.ms-li{max-height:280px;overflow:auto;display:flex;flex-direction:column;gap:1px}
.ms .ms-it{display:flex!important;flex-direction:row!important;justify-content:flex-start!important;gap:8px!important;align-items:center!important;padding:6px 4px;border-radius:4px;cursor:pointer;font-size:13px!important;line-height:1.25;color:inherit!important;text-align:left}
.ms .ms-it[hidden]{display:none!important}
.ms-it:hover{background:rgba(127,127,127,.14)}
.ms-it input{margin:0;width:16px;height:16px;flex:none}
.ms-vazio{font-size:12px;opacity:.7;padding:6px 4px}
@media (max-width:640px){.ms{display:block;width:100%}.ms-pop{position:fixed;left:8px;right:8px;top:auto;bottom:8px;width:auto;max-width:none;max-height:75vh;display:flex;flex-direction:column}.ms-pop[hidden]{display:none}.ms-li{max-height:none;flex:1;min-height:0}.ms .ms-it{padding:9px 4px;font-size:15px!important}}`;
    (document.head || document.documentElement).appendChild(s);
  }
  return { html, ajusta, estado: ST };
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* ===== multisel:fim ===== */

/* ===== visoes-crm:inicio ===== */
try {

/* Visões do CRM (30/10/2026, pedido do Cleiton): Lista, Kanban, Pipeline, Funil e Agenda — o mesmo código no HUB VIVERE
   (Funil dos corretores, Leads e Oportunidades) e no painel de cada corretor (Meus leads). Seleção única (05/11/2026, pedido
   do Cleiton): uma visão por vez, ou Todas empilhadas; escolha antiga com várias marcadas vira a primeira delas. A escolha fica no banco (data/users/<id>/preferencias, campo visoes_crm) e no aparelho.
   O Kanban permite arrastar o cartão (computador) ou usar "Mover para" (celular) quando a página libera a mudança de etapa. */
(function () {
  if (window.VisoesCRM) return;
  const VISOES = [['lista', 'Lista'], ['kanban', 'Kanban'], ['pipeline', 'Pipeline'], ['funil', 'Funil'], ['agenda', 'Agenda']];
  const PADRAO = ['lista'];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dtc = (s) => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}` : ''; };
  const hoje = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  const somaDias = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  let H = { mover: null, etapa: null, mudou: null, salvar: null };

  // ---------- escolha das visões ----------
  const LS = 'visoes_crm';
  function lerLocal() { try { return JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { return {}; } }
  function ativas(chave, prefs) {
    const p = (prefs && prefs.visoes_crm) || lerLocal();
    const v = Array.isArray(p[chave]) ? p[chave].filter((x) => VISOES.some((y) => y[0] === x)) : null;
    if (!v || !v.length) return PADRAO.slice();
    return [VISOES.map((x) => x[0]).find((x) => v.includes(x))];
  }
  function alternar(chave, prefs, v) {
    let a = ativas(chave, prefs);
    if (v === '*') a = PADRAO.slice();
    else if (VISOES.some((y) => y[0] === v)) a = [v];
    const loc = lerLocal(); loc[chave] = a; try { localStorage.setItem(LS, JSON.stringify(loc)); } catch (e) {}
    const todas = Object.assign({}, lerLocal(), (prefs && prefs.visoes_crm) || {}, { [chave]: a });
    return { a, todas };
  }
  function seletor(chave, prefs) {
    const a = ativas(chave, prefs);
    return `<div class="vcrm-sel"><span class="vcrm-r">Visões</span><div class="chips vcrm-chips" role="group" aria-label="Visões">${VISOES.map(([k, t]) => `<button type="button" class="vcrm-b" data-vcrm-tog="${esc(chave)}|${k}" aria-pressed="${a.length === 1 && a[0] === k}">${t}</button>`).join('')}</div></div>`;
  }

  // ---------- Kanban ----------
  // itens: {id, nome, etapa, sub (html), pills (html), prox, data_prox, alerta, abre (atributo html), marca (texto)}
  // cfg.campos (16/11/2026, fatia 2 do CRM): lista dos campos do cartão que aparecem (interesse, alertas, origem, proxima, valor, fechamento, autor); sem ela, todos
  function cartao(chave, x, cfg) {
    const mover = cfg.podeMover && (!cfg.podeMoverItem || cfg.podeMoverItem(x));
    const venc = x.data_prox && x.data_prox < hoje(), mostra = (k) => !cfg.campos || cfg.campos.includes(k);
    return `<div class="vk-card${x.alerta && mostra('alertas') ? ' alerta' : ''}" ${mover ? `data-vk-drag="${esc(chave)}|${esc(x.id)}"` : ''}>
      <div class="vk-l1">${x.abre ? `<button type="button" class="vk-nome" ${x.abre}>${esc(x.nome || '—')}</button>` : `<b class="vk-nome">${esc(x.nome || '—')}</b>`}${mostra('interesse') ? x.pills || '' : ''}${mostra('alertas') ? x.alertas || '' : ''}</div>
      ${x.sub && mostra('origem') ? `<div class="vk-s">${x.sub}</div>` : ''}
      ${x.valor && mostra('valor') ? `<div class="vk-s vk-val">${x.valor}</div>` : ''}
      ${x.fech && mostra('fechamento') ? `<div class="vk-s">${x.fech}</div>` : ''}
      ${(x.prox || x.data_prox) && mostra('proxima') ? `<div class="vk-s${venc ? ' venc' : ''}">↳ ${esc(x.prox || 'Ação')}${x.data_prox ? ' · ' + dtc(x.data_prox) : ''}</div>` : ''}
      ${x.marca && mostra('autor') ? `<div class="vk-s vk-marca">${esc(x.marca)}</div>` : ''}
      ${x.acoes ? `<div class="vk-ac">${x.acoes}</div>` : ''}
      ${mover ? `<label class="vk-mv"><span>Mover para</span><select data-vk-mover="${esc(chave)}|${esc(x.id)}"><option value="">—</option>${(cfg.destinos || cfg.etapas).filter((e) => e !== x.etapa).map((e) => `<option>${esc(e)}</option>`).join('')}</select></label>` : ''}
    </div>`;
  }
  function kanban(chave, itens, cfg) {
    const por = {}; cfg.etapas.forEach((e) => (por[e] = []));
    itens.forEach((x) => { const e = por[x.etapa] ? x.etapa : cfg.etapas[0]; por[e].push(x); });
    const ocultas = new Set(cfg.ocultarVazias ? cfg.etapas.filter((e) => !por[e].length) : []);
    return `<div class="vk" data-vk="${esc(chave)}">${cfg.etapas.filter((e) => !ocultas.has(e)).map((e) => `<div class="vk-col" data-vk-col="${esc(chave)}|${esc(e)}"${cfg.destinos && !cfg.destinos.includes(e) ? ' data-vk-fixa="1"' : ''}><div class="vk-cab"><span>${esc(e)}</span><b>${por[e].length}</b></div>${cfg.somaCol ? `<div class="vk-soma">${cfg.somaCol(e, por[e]) || ''}</div>` : ''}<div class="vk-lista">${por[e].slice(0, cfg.max || 200).map((x) => cartao(chave, x, cfg)).join('') || '<div class="vk-vazio">—</div>'}${por[e].length > (cfg.max || 200) ? `<div class="vk-vazio">e mais ${por[e].length - (cfg.max || 200)}</div>` : ''}</div></div>`).join('')}</div>
      ${cfg.podeMover ? `<p class="vcrm-nota">Arraste o cartão para outra coluna (no celular, toque e segure o cartão e arraste, ou use "Mover para").${cfg.notaMover ? ' ' + esc(cfg.notaMover) : ''}</p>` : cfg.notaLeitura ? `<p class="vcrm-nota">${esc(cfg.notaLeitura)}</p>` : ''}`;
  }

  // ---------- Pipeline ----------
  // dias = dias desde o último registro de cada item (número ou null)
  function pipeline(chave, itens, cfg) {
    const tot = itens.length || 1, max = Math.max(1, ...cfg.etapas.map((e) => itens.filter((x) => x.etapa === e).length));
    const linhas = cfg.etapas.map((e) => {
      const L = itens.filter((x) => x.etapa === e), n = L.length;
      const ds = L.map((x) => x.dias).filter((d) => typeof d === 'number'), med = ds.length ? Math.round(ds.reduce((a, b) => a + b, 0) / ds.length) : null;
      const al = L.filter((x) => x.alerta).length, venc = L.filter((x) => x.data_prox && x.data_prox < hoje()).length;
      return `<button type="button" class="vp-l" data-vp-etapa="${esc(chave)}|${esc(e)}" title="Ver os leads em ${esc(e)}" ${n ? '' : 'disabled'}>
        <span class="vp-e">${esc(e)}</span><span class="vp-bar"><i style="width:${Math.round((n / max) * 100)}%"></i></span>
        <span class="vp-n"><b>${n}</b> · ${Math.round((n / tot) * 100)}%</span>
        <span class="vp-d">${med == null ? '—' : med + ' dia' + (med === 1 ? '' : 's') + ' sem registro (média)'}</span>
        <span class="vp-a">${al ? `<span class="pill bad alta">${al} com alerta</span>` : ''}${venc ? ` <span class="pill warn media">${venc} ação vencida</span>` : ''}</span></button>`;
    }).join('');
    return `<div class="vp">${linhas}</div><p class="vcrm-nota">Clique numa etapa para filtrar a lista e o kanban.</p>`;
  }

  // ---------- Funil ----------
  // degraus: [{rot, n, sub}] em ordem; o host decide quem "chegou" a cada degrau
  function funil(chave, degraus, cfg) {
    const top = Math.max(1, degraus[0] ? degraus[0].n : 1);
    const h = degraus.map((d, i) => {
      const w = Math.max(8, Math.round((d.n / top) * 100)), ant = i ? degraus[i - 1].n : null;
      const conv = d.saida ? Math.round((d.n / top) * 100) + '% das entradas' : ant != null ? (ant ? Math.round((d.n / ant) * 100) : 0) + '% da etapa anterior' : 'entrada';
      return `<div class="vf-l${d.saida ? ' saida' : ''}"><div class="vf-rot">${esc(d.rot)}</div><div class="vf-trilho"><div class="vf-bar" style="width:${w}%"><b>${d.n}</b></div></div><div class="vf-conv">${conv}${d.sub ? ` · ${esc(d.sub)}` : ''}</div></div>`;
    }).join('');
    return `<div class="vf">${h}</div>${cfg && cfg.nota ? `<p class="vcrm-nota">${esc(cfg.nota)}</p>` : ''}`;
  }
  // degraus a partir das etapas: chegou à etapa i quem está nela ou depois (sem contar as etapas de saída, como Perdido)
  function degrausEtapas(itens, etapas, saidas) {
    const seq = etapas.filter((e) => !saidas.includes(e));
    const idx = (e) => seq.indexOf(e);
    const D = seq.map((e, i) => ({ rot: e, n: itens.filter((x) => idx(x.etapa) >= i).length }));
    saidas.forEach((s) => { const n = itens.filter((x) => x.etapa === s).length; if (n) D.push({ rot: s, n, sub: 'saíram do funil', saida: true }); });
    return D;
  }

  // ---------- Agenda ----------
  function agenda(chave, itens, cfg) {
    const h0 = hoje(), am = somaDias(h0, 1), sem = somaDias(h0, 7);
    const G = [['Vencidas', (d) => d && d < h0, 'bad'], ['Hoje', (d) => d === h0, 'warn'], ['Amanhã', (d) => d === am, ''], ['Próximos 7 dias', (d) => d && d > am && d <= sem, ''], ['Depois', (d) => d && d > sem, ''], ['Sem próxima ação', (d) => !d, 'muted']];
    const L = itens.filter((x) => !cfg.so || cfg.so(x));
    const blocos = G.map(([rot, f, c]) => {
      const X = L.filter((x) => f(x.data_prox || '')).sort((a, b) => String(a.data_prox || '').localeCompare(String(b.data_prox || '')));
      if (!X.length) return '';
      return `<div class="va-g ${c}"><div class="va-cab">${rot} <b>${X.length}</b></div>${X.slice(0, 60).map((x) => `<div class="va-i"><span class="va-d">${x.data_prox ? dtc(x.data_prox) : '—'}</span>${x.abre ? `<button type="button" class="vk-nome" ${x.abre}>${esc(x.nome)}</button>` : `<b class="vk-nome">${esc(x.nome)}</b>`}${x.pills || x.alertas ? `<span class="va-p">${x.pills || ''}${x.alertas || ''}</span>` : ''}<span class="va-t">${esc(x.prox || '')}${x.etapa ? ` · ${esc(x.etapa)}` : ''}${x.quem ? ` · ${esc(x.quem)}` : ''}</span></div>`).join('')}${X.length > 60 ? `<div class="vk-vazio">e mais ${X.length - 60}</div>` : ''}</div>`;
    }).join('');
    return blocos ? `<div class="va">${blocos}</div>` : `<p class="vcrm-nota">${esc(cfg.vazio || 'Nenhuma próxima ação marcada.')}</p>`;
  }

  // ---------- montagem: as visões ligadas, na ordem fixa ----------
  function montar(chave, prefs, partes) {
    const a = ativas(chave, prefs);
    return seletor(chave, prefs) + VISOES.filter(([k]) => a.includes(k) && partes[k]).map(([k, t]) => {
      const corpo = typeof partes[k] === 'function' ? partes[k]() : partes[k];
      return `<section class="vcrm-v" data-vcrm-v="${k}">${a.length > 1 ? `<h3 class="vcrm-h">${t}</h3>` : ''}${corpo}</section>`;
    }).join('');
  }

  // ---------- motivo da perda (janela própria: prompt() não funciona em todo lugar) ----------
  function pedeMotivo(motivos) {
    return new Promise((ok) => {
      const d = document.createElement('div'); d.className = 'vcrm-modal';
      d.innerHTML = `<div class="vcrm-caixa" role="dialog" aria-modal="true" aria-label="Motivo da perda"><b>Motivo da perda</b><select id="vcrmMot"><option value="">Escolha</option>${motivos.map((m) => `<option>${esc(m)}</option>`).join('')}</select><div class="vcrm-bts"><button type="button" class="vcrm-b" data-x="0">Cancelar</button><button type="button" class="vcrm-b p" data-x="1">Mover para Perdido</button></div></div>`;
      document.body.appendChild(d);
      const fim = (v) => { d.remove(); ok(v); };
      d.addEventListener('click', (e) => { const b = e.target.closest('[data-x]'); if (e.target === d) return fim(null); if (!b) return; if (b.dataset.x === '0') return fim(null); const v = d.querySelector('#vcrmMot').value; if (!v) { d.querySelector('#vcrmMot').focus(); return; } fim(v); });
      d.querySelector('#vcrmMot').focus();
    });
  }

  function pedeConfirma(titulo, texto, rotulo) {   // trocas-usabilidade-f2 (Lucas #14): confirmação antes de mover para a etapa de fechamento
    return new Promise((ok) => {
      const d = document.createElement('div'); d.className = 'vcrm-modal';
      d.innerHTML = `<div class="vcrm-caixa" role="dialog" aria-modal="true" aria-label="${esc(titulo)}"><b>${esc(titulo)}</b>${texto ? `<p class="peq mut" style="margin:0">${esc(texto)}</p>` : ''}<div class="vcrm-bts"><button type="button" class="vcrm-b" data-x="0">Cancelar</button><button type="button" class="vcrm-b p" data-x="1">${esc(rotulo || 'Confirmar')}</button></div></div>`;
      document.body.appendChild(d);
      const tec = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fim(false); } };
      const fim = (v) => { d.remove(); document.removeEventListener('keydown', tec, true); ok(v); };
      document.addEventListener('keydown', tec, true);
      d.addEventListener('click', (e) => { const b = e.target.closest('[data-x]'); if (e.target === d) return fim(false); if (b) fim(b.dataset.x === '1'); });
      const p = d.querySelector('[data-x="1"]'); if (p) p.focus();
    });
  }

  // ---------- eventos ----------
  let arrastando = null;
  function instalar(h) {
    H = Object.assign(H, h || {});
    if (window.__vcrmOk) return; window.__vcrmOk = true;
    document.addEventListener('click', (e) => {
      const t = e.target.closest && e.target.closest('[data-vcrm-tog],[data-vp-etapa]'); if (!t) return;
      if (t.dataset.vcrmTog) { const [c, v] = t.dataset.vcrmTog.split('|'); if (H.mudou) H.mudou(c, v); return; }
      if (t.dataset.vpEtapa) { const [c, et] = t.dataset.vpEtapa.split('|'); if (H.etapa) H.etapa(c, et); }
    });
    document.addEventListener('change', (e) => {
      const s = e.target.closest && e.target.closest('[data-vk-mover]'); if (!s || !s.value) return;
      const [c, id] = s.dataset.vkMover.split('|'); const et = s.value; s.value = ''; if (H.mover) H.mover(c, id, et);
    });
    // ---------- arrastar: mouse e toque pelo mesmo gesto (pointer events) ----------
    // 05/11/2026 (pedido do Cleiton): o mouse deixou o arrastar nativo do navegador, que dentro do claude.ai abria a área de
    // soltar arquivos do app por cima da página. Mouse: começa ao mover mais de 6 px com o botão apertado; toque: segurar ~0,4 s.
    const ESPERA = 400, FOLGA = 10, FOLGA_MOUSE = 6, BORDA = 56, PARTIDA = 24;
    let tq = null, suprime = 0;
    window.addEventListener('click', (e) => { if (Date.now() < suprime) { e.preventDefault(); e.stopPropagation(); suprime = 0; } }, true);
    document.addEventListener('touchmove', (e) => { if (tq && tq.ativo && e.cancelable) e.preventDefault(); }, { passive: false });
    document.addEventListener('contextmenu', (e) => { if (tq) e.preventDefault(); }, true);
    document.addEventListener('selectstart', (e) => { if (tq) e.preventDefault(); }, true);
    document.addEventListener('dragstart', (e) => { if (tq || (e.target.closest && e.target.closest('[data-vk-drag]'))) { e.preventDefault(); e.stopPropagation(); } }, true); // nada de arrastar nativo dentro do cartão
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && tq) fimToque(false); }, true);
    window.addEventListener('blur', () => { if (tq) fimToque(false); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && tq) fimToque(false); });
    document.addEventListener('pointerdown', (e) => {
      if (e.isPrimary === false) return;
      const mouse = e.pointerType === 'mouse'; if (mouse && e.button !== 0) return;
      const c = e.target.closest && e.target.closest('[data-vk-drag]'); if (!c || e.target.closest('select,label,input,textarea,a')) return;
      if (tq) fimToque(false);
      const de = c.closest('[data-vk-col]'), r = c.getBoundingClientRect();
      tq = { c, mouse, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, dx: mouse ? e.clientX - r.left : r.width / 2, dy: mouse ? e.clientY - r.top : r.height * 0.6, ativo: false, col: null, vk: c.closest('.vk'), de: de ? de.dataset.vkCol : '' };
      if (!mouse) { c.classList.add('vk-segura'); tq.t = setTimeout(ativaToque, ESPERA); }
      document.addEventListener('pointermove', moveToque, true);
      document.addEventListener('pointerup', soltaToque, true);
      document.addEventListener('pointercancel', cancelaToque, true);
    }, true);
    function ativaToque() {
      if (!tq || tq.ativo) return; tq.ativo = true; clearTimeout(tq.t);
      const c = tq.c; c.classList.remove('vk-segura'); c.classList.add('arrastando'); document.documentElement.classList.add('vk-agarrando'); if (tq.vk) tq.vk.classList.add('vk-solto');
      try { const s = window.getSelection && window.getSelection(); if (s) s.removeAllRanges(); } catch (er) {}
      if (tq.mouse) { try { c.setPointerCapture(tq.id); } catch (er) {} }
      const f = c.cloneNode(true); f.classList.remove('arrastando'); f.classList.add('vk-fantasma'); f.removeAttribute('data-vk-drag'); f.setAttribute('aria-hidden', 'true');
      f.querySelectorAll('.vk-mv,[id]').forEach((x) => (x.classList.contains('vk-mv') ? x.remove() : x.removeAttribute('id')));
      f.style.width = c.offsetWidth + 'px'; document.body.appendChild(f); tq.f = f; posToque(); achaCol();
      if (!tq.mouse) { try { if (navigator.vibrate) navigator.vibrate(12); } catch (er) {} }
      const passo = () => { if (!tq || !tq.ativo) return; rolaToque(); tq.raf = requestAnimationFrame(passo); }; tq.raf = requestAnimationFrame(passo);
    }
    function posToque() { if (tq && tq.f) { tq.f.style.left = (tq.x - tq.dx) + 'px'; tq.f.style.top = (tq.y - tq.dy) + 'px'; } }
    function achaCol() {
      const el = document.elementFromPoint(tq.x, tq.y), col = el && el.closest && el.closest('[data-vk-col]');
      const ok = col && !col.dataset.vkFixa && col.dataset.vkCol.split('|')[0] === tq.c.dataset.vkDrag.split('|')[0] ? col : null;
      if (ok !== tq.col) { if (tq.col) tq.col.classList.remove('vk-sobre'); if (ok) ok.classList.add('vk-sobre'); tq.col = ok; }
    }
    function rolaToque() {
      // rolagem só depois que o cartão saiu do lugar, mais rápida quanto mais perto da borda (no máximo 8 px por quadro)
      if (Math.hypot(tq.x - tq.x0, tq.y - tq.y0) < PARTIDA) return;
      const vel = (d) => Math.ceil(8 * Math.min(1, (BORDA - d) / BORDA));
      let mexeu = false;
      if (tq.vk) { const r = tq.vk.getBoundingClientRect(), a = tq.vk.scrollLeft; if (tq.x < r.left + BORDA) tq.vk.scrollLeft -= vel(tq.x - r.left); else if (tq.x > r.right - BORDA) tq.vk.scrollLeft += vel(r.right - tq.x); mexeu = tq.vk.scrollLeft !== a; }
      if (tq.y < BORDA) { window.scrollBy(0, -vel(tq.y)); mexeu = true; } else if (tq.y > window.innerHeight - BORDA) { window.scrollBy(0, vel(window.innerHeight - tq.y)); mexeu = true; }
      if (mexeu) achaCol();
    }
    function moveToque(e) {
      if (!tq || e.pointerId !== tq.id) return; tq.x = e.clientX; tq.y = e.clientY;
      if (!tq.ativo) {
        const d = Math.hypot(tq.x - tq.x0, tq.y - tq.y0);
        if (tq.mouse) { if (d > FOLGA_MOUSE) ativaToque(); else return; }
        else { if (d > FOLGA) fimToque(false); return; } // no toque, mexer antes do tempo é rolar a página
      }
      if (e.cancelable) e.preventDefault(); posToque(); achaCol();
    }
    function soltaToque(e) { if (!tq || e.pointerId !== tq.id) return; fimToque(tq.ativo); }
    function cancelaToque(e) { if (!tq || e.pointerId !== tq.id) return; fimToque(false); }
    function fimToque(soltar) {
      const t = tq; tq = null; if (!t) return; clearTimeout(t.t); if (t.raf) cancelAnimationFrame(t.raf);
      document.removeEventListener('pointermove', moveToque, true); document.removeEventListener('pointerup', soltaToque, true); document.removeEventListener('pointercancel', cancelaToque, true);
      if (t.mouse) { try { t.c.releasePointerCapture(t.id); } catch (er) {} }
      t.c.classList.remove('vk-segura', 'arrastando'); document.documentElement.classList.remove('vk-agarrando'); if (t.vk) t.vk.classList.remove('vk-solto'); if (t.f) t.f.remove(); if (t.col) t.col.classList.remove('vk-sobre');
      if (!t.ativo) return; suprime = Date.now() + 500;
      if (!soltar || !t.col || t.col.dataset.vkCol === t.de) return;
      const [c, id] = t.c.dataset.vkDrag.split('|'), [c2, et] = t.col.dataset.vkCol.split('|');
      if (c === c2 && H.mover) H.mover(c, id, et);
    }
  }

  // ---------- estilo (usa as cores de cada página: --panel, --line, --ink, --muted, --soft, --brass, --bad, --warn) ----------
  const css = `
.vcrm-sel{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0 12px}
.vcrm-r{font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.vcrm-chips{display:flex;gap:6px;flex-wrap:wrap;flex:1 1 auto;min-width:0}
.vcrm-b{border:1px solid var(--line);background:var(--panel);color:var(--muted);border-radius:999px;padding:5px 12px;font-family:inherit;font-size:13px;font-weight:500;cursor:pointer}
.vcrm-b[aria-pressed="true"]{background:var(--ink);color:var(--panel);border-color:var(--ink)}
.vcrm-b.p{background:var(--ink);color:var(--panel);border-color:var(--ink)}
.vcrm-v{margin:0 0 22px;min-width:0;max-width:100%;overflow:hidden}.vcrm-sel{min-width:0;max-width:100%}.vcrm-h{font-size:12px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--brass);margin:0 0 10px;padding:7px 12px;background:var(--panel);border:1px solid var(--line);border-left:3px solid var(--brass);border-radius:6px}
.vcrm-nota{font-size:12px;color:var(--muted);margin:6px 0 0}
.vk{max-width:100%;display:flex;gap:10px;overflow-x:auto;padding-bottom:8px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch}
.vk-col{flex:0 0 250px;max-width:82vw;background:var(--soft);border:1px solid var(--line);border-radius:8px;display:flex;flex-direction:column;max-height:70vh;scroll-snap-align:start}
.vk-col.vk-sobre{outline:2px dashed var(--brass);outline-offset:-2px} /* não usar 'sobre': colide com a gaveta .sobre (fixed, inset 0) */
.vk-cab{display:flex;justify-content:space-between;align-items:center;padding:8px 10px;font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);border-bottom:1px solid var(--line)}
.vk-cab b{color:var(--ink);font-size:13px}
.vk-lista{overflow-y:auto;padding:8px;display:flex;flex-direction:column;gap:8px}
.vk-card{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:8px 10px;font-size:13px;display:flex;flex-direction:column;gap:3px}
.vk-card[data-vk-drag]{cursor:grab;-webkit-touch-callout:none}.vk-card.arrastando{opacity:.45}
.vk-card.vk-segura{transition:transform .38s ease-out;transform:scale(.97)}
.vk-fantasma{position:fixed;z-index:1000;pointer-events:none;margin:0;transform:rotate(2deg);border-color:var(--brass);box-shadow:0 8px 22px rgba(0,0,0,.28);opacity:.95;box-sizing:border-box}
.vk.vk-solto{scroll-snap-type:none}
html.vk-agarrando,html.vk-agarrando *{cursor:grabbing!important}
@media (hover:none){.vk-card[data-vk-drag]{-webkit-user-select:none;user-select:none}}
@media (prefers-reduced-motion:reduce){.vk-card.vk-segura{transition:none}}
.vk-card.alerta{border-left:3px solid var(--bad)}
.vk-l1{display:flex;gap:6px;align-items:baseline;flex-wrap:wrap}
.vk-nome{all:unset;cursor:pointer;font-weight:600;color:var(--ink);overflow-wrap:anywhere}.vk-nome:hover{text-decoration:underline}.vk-nome:focus-visible{outline:2px solid var(--brass)}
.vk-s{font-size:12px;color:var(--muted);overflow-wrap:anywhere}.vk-s.venc{color:var(--bad)}.vk-marca{color:var(--brass)}
.vk-mv{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--muted);margin-top:4px}
.vk-mv select{flex:1;min-width:0;font:inherit;font-size:12px;padding:3px 4px;border:1px solid var(--line);border-radius:4px;background:var(--panel);color:var(--ink)}
.vk-vazio{font-size:12px;color:var(--muted);text-align:center;padding:6px}
.vk-soma{padding:4px 10px;font-size:12px;color:var(--muted);border-bottom:1px solid var(--line)}.vk-soma b{color:var(--ink)}.vk-val{color:var(--ink)}
.vp{display:flex;flex-direction:column;gap:6px}
.vp-l{all:unset;box-sizing:border-box;display:grid;grid-template-columns:140px minmax(80px,1fr) 90px;grid-template-areas:"e bar n" "d d a";gap:4px 10px;align-items:center;padding:8px 10px;border:1px solid var(--line);border-radius:6px;background:var(--panel);cursor:pointer;font-size:13px}
.vp-l:hover:not([disabled]){border-color:var(--brass)}.vp-l[disabled]{opacity:.5;cursor:default}.vp-l:focus-visible{outline:2px solid var(--brass)}
.vp-e{grid-area:e;font-weight:600}.vp-bar{grid-area:bar;height:10px;background:var(--soft);border-radius:5px;overflow:hidden}.vp-bar i{display:block;height:100%;background:var(--brass);border-radius:5px}
.vp-n{grid-area:n;text-align:right;color:var(--muted)}.vp-n b{color:var(--ink)}.vp-d{grid-area:d;font-size:12px;color:var(--muted)}.vp-a{grid-area:a;text-align:right;display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;min-width:0}
.vf{display:flex;flex-direction:column;gap:6px}
.vf-l{display:grid;grid-template-columns:130px 1fr;grid-template-areas:"rot trilho" ". conv";gap:2px 10px;align-items:center}
.vf-rot{grid-area:rot;font-size:13px;font-weight:600}.vf-trilho{grid-area:trilho;display:flex;justify-content:center}
.vf-bar{background:var(--ink);color:var(--panel);border-radius:4px;padding:5px 8px;text-align:center;font-size:13px;min-width:34px;box-sizing:border-box}
.vf-l.saida{margin-top:6px;padding-top:6px;border-top:1px dashed var(--line)}.vf-l.saida .vf-bar{background:var(--muted)}
.vf-conv{grid-area:conv;font-size:12px;color:var(--muted);text-align:center}
.va{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}
.va-g{border:1px solid var(--line);border-radius:8px;background:var(--panel);padding:8px 10px}
.va-g.bad{border-color:var(--bad)}.va-g.warn{border-color:var(--warn)}
.va-cab{font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin-bottom:6px}.va-g.bad .va-cab{color:var(--bad)}.va-g.warn .va-cab{color:var(--warn)}.va-cab b{color:var(--ink)}
.va-i{display:grid;grid-template-columns:44px 1fr;gap:0 8px;padding:4px 0;border-top:1px solid var(--line);font-size:13px}.va-i:first-of-type{border-top:0}
.va-d{color:var(--muted);font-size:12px;grid-row:span 3}.va-p{grid-column:2;display:flex;gap:4px;flex-wrap:wrap;margin:2px 0}.va-t{font-size:12px;color:var(--muted);grid-column:2}
.vcrm-modal{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px}
.vcrm-caixa{background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:16px;display:flex;flex-direction:column;gap:10px;width:min(360px,100%)}
.vcrm-caixa select{font:inherit;padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:var(--panel);color:var(--ink)}
.vcrm-bts{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
@media (max-width:640px){.vp-a{justify-content:flex-start}.vp-l{grid-template-columns:1fr 70px;grid-template-areas:"e n" "bar bar" "d d" "a a"}.vp-a{text-align:left}.vf-l{grid-template-columns:96px 1fr}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  window.VisoesCRM = { VISOES, ativas, alternar, seletor, kanban, pipeline, funil, degrausEtapas, agenda, montar, pedeMotivo, pedeConfirma, instalar };
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* ===== visoes-crm:fim ===== */

/* ===== painel:inicio ===== */
try {

(() => {
'use strict';
// ---------- Tema ----------
const raiz = document.documentElement;
const lerTema = () => { try { return localStorage.getItem('painel.tema'); } catch (e) { return null; } };
const gravarTema = (t) => { try { localStorage.setItem('painel.tema', t); } catch (e) {} };
const temaAtual = () => raiz.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
const aplicarTema = (t) => { if (t) raiz.dataset.theme = t; document.getElementById('btnTema').textContent = temaAtual() === 'dark' ? '☀ Claro' : '☾ Escuro'; };
aplicarTema(lerTema());
document.getElementById('btnTema').addEventListener('click', () => { const t = temaAtual() === 'dark' ? 'light' : 'dark'; gravarTema(t); aplicarTema(t); });

// ---------- Utilidades ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = (v) => (v == null || v === '' || isNaN(v)) ? '—' : Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: Number(v) % 1 ? 2 : 0 });
const num = (v, d = 0) => (v == null || v === '') ? '—' : Number(v).toLocaleString('pt-BR', { maximumFractionDigits: d });
const hojeISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dt = (s) => { if (!s) return '—'; const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/); return m ? `${m[3]}/${m[2]}/${m[1]}${m[4] ? ' ' + m[4] + ':' + m[5] : ''}` : esc(s); };
const dias = (a, b) => Math.round((new Date(b.slice(0, 10) + 'T12:00') - new Date(a.slice(0, 10) + 'T12:00')) / 864e5);
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const digitos = (s) => String(s || '').replace(/\D/g, '');
window.escUrl = (u) => { const s = String(u == null ? '' : u).trim(), t = s.replace(/[\u0000-\u0020\u007f]/g, ''), m = /^([a-z][a-z0-9+.\-]*):/i.exec(t); return (m && !/^(https?|mailto|tel)$/i.test(m[1]) ? '#' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }; /* higiene-lucas */ /* revisão do Lucas, painel #16 */
const zapNum = (s) => { let d = digitos(s); if (d.startsWith('55') && d.length >= 12) d = d.slice(2); return d.replace(/^0+/, ''); }; /* painel #5: o 55 entra uma vez só */
const zapIntl = (s) => { const t = String(s || '').trim(), d = digitos(t); if (!d) return ''; if (/^(\+|00)/.test(t)) { const x = t.startsWith('00') ? d.slice(2) : d; return x.startsWith('55') ? '55' + zapNum(x) : x; } const d0 = d.replace(/^0+/, ''); if (d0.length >= 12 && !d0.startsWith('55')) return d0; return '55' + zapNum(d0); }; /* trocas-premium-f7: com o código do país (estrangeiro segue como veio) */
// Valor pontuado (Nicolas, 26/10/2026): 1.250.000 enquanto digita; grava só o número. Aceita centavos depois da vírgula.
const numVlr = (s) => { if (s == null || s === '') return null; if (typeof s === 'number') return isFinite(s) ? s : null;
  { const u = String(s).toLowerCase().replace(/r\$|\s/g, '').match(/^(\d[\d.]*(?:,\d+)?)(mi|milh[oõ]es|milh[aã]o|mil|k)$/);   // trocas-usabilidade-f1 (Lucas #6)
    if (u) { let n = u[1]; n = n.includes(',') ? +n.replace(/\./g, '').replace(',', '.') : /^\d{1,3}(\.\d{3})+$/.test(n) ? +n.replace(/\./g, '') : +n; if (isFinite(n) && n > 0) return Math.round(n * (u[2] === 'mil' || u[2] === 'k' ? 1e3 : 1e6)); } }
  const t = String(s).trim(); if (!/\d/.test(t)) return null; const [i, d] = t.split(','); const n = Number((i || '').replace(/\D/g, '') + (d != null ? '.' + d.replace(/\D/g, '').slice(0, 2) : '')); return isFinite(n) ? n : null; };
const fmtVlr = (v) => { const n = numVlr(v); if (n == null) return ''; const [i, d] = String(Math.round(n * 100) / 100).split('.'); return Number(i).toLocaleString('pt-BR') + (d ? ',' + d : ''); };
const VLR = 'type="text" inputmode="decimal" autocomplete="off" data-vlr data-sens';
const fone = (s) => { const d = digitos(s); if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`; if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`; return s || '—'; };
const agora = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 19); }; // hora local (antes: UTC), igual ao HUB: o espelho compara as datas
const toast = (t) => { const el = document.getElementById('toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { el.hidden = true; }, 3200); };

/* ---------- Busca ampla de cada aba (26/10/2026, mesmo padrão do HUB) ----------
   Vários termos separados por vírgula; a lista mostra quem atende a pelo menos um, primeiro quem atende mais.
   CPF, CNPJ, telefone e CEP com ou sem pontos · e-mail · "2 dorm", "1 suíte", "2 vagas" (número exato) ·
   valores ("1,5 mi", "800 mil", "R$ 950.000" = 20% para mais e para menos) · o resto é texto (nome, bairro, rua, ref., item). */
const BA = (() => {
  const semAc = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const soDig = (s) => String(s || '').replace(/\D/g, '');
  const numBR = (s) => { s = String(s); if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) return +s.replace(/\./g, '').replace(',', '.'); return +s.replace(',', '.'); };
  const brl0 = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const NUM = [['dorm', /(\d+)\s*(?:dormitorios?|dormes?|dorms?|quartos?|qtos?|dts?)(?![a-z])/g, (n) => n + ' dorm.'], ['suites', /(\d+)\s*suites?(?![a-z])/g, (n) => n + (n == 1 ? ' suíte' : ' suítes')],
    ['banh', /(\d+)\s*(?:banheiros?|banhs?|bwc|wc)(?![a-z])/g, (n) => n + ' banh.'], ['vagas', /(\d+)\s*vagas?(?![a-z])/g, (n) => n + (n == 1 ? ' vaga' : ' vagas')]];
  const CONECT = new Set('e com de do da dos das no na nos nas em ou ate r$ reais imovel imoveis valor'.split(' '));
  const valor = (v) => { const f = (n) => n >= 1e6 ? 'R$ ' + (n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' mi' : brl0(n); return { tipo: 'valor', v, min: v * 0.8, max: v * 1.2, rot: f(v) + ' ± 20%' }; };
  function termos0(q) { const out = [];
    String(q || '').split(/[;\n]|,(?!\d)|(?<!\d),|(?<=[A-Za-zÀ-ÿ]\d*),|\.(?!\d)|(?<!\d)\./).forEach((parte) => { let t = semAc(parte).replace(/\s+/g, ' ').trim(); if (!t) return;
      NUM.forEach(([campo, re, rot]) => { t = t.replace(re, (m, n) => { out.push({ tipo: 'num', campo, n: +n, rot: rot(+n) }); return ' '; }); });
      t = t.replace(/(\d+(?:[.,]\d+)?)\s*(?:milhoes|milhao|mi|mm)(?![a-z])(?:\s*e\s*(\d{1,3})(?:\s*mil)?(?![a-z\d]))?/g, (m, a, b) => { out.push(valor(numBR(a) * 1e6 + (b ? +b * 1e3 : 0))); return ' '; });
      t = t.replace(/(\d+(?:[.,]\d+)?)\s*(?:mil|k)(?![a-z])/g, (m, a) => { out.push(valor(numBR(a) * 1e3)); return ' '; });
      t = t.replace(/(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d{5,}(?:,\d{1,2})?)(?![\d.,])/g, (m, a) => { const v = numBR(a); if (v >= 10000) { out.push(valor(v)); return ' '; } return m; });
      const w = t.split(' ').filter(Boolean); while (w.length && CONECT.has(w[0])) w.shift(); while (w.length && CONECT.has(w[w.length - 1])) w.pop();
      const s = w.join(' '); if (s.length >= 2) out.push({ tipo: 'txt', s, rot: s }); });
    return out; }
  function termos(q) { const out = [];
    String(q || '').split(/[;\n]|,(?!\d)|(?<!\d),|(?<=[A-Za-zÀ-ÿ]\d*),/).forEach((parte) => { let p = parte;
      p = p.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)*/g, (m) => { out.push({ tipo: 'mail', e: m.toLowerCase(), rot: m }); return ' '; });
      p = p.replace(/(?:\+?55\s?)?\(?\d[\d.\-\/()\s]{3,}\d/g, (m) => { const d = soDig(m), fmt = /[-\/()]/.test(m), pontos = /\./.test(m);
        if (d.length >= 10 || (d.length >= 8 && (fmt || !pontos)) || (d.length >= 5 && fmt && !/^\d{1,3}(\.\d{3})+$/.test(m.trim()))) { out.push({ tipo: 'doc', d, rot: m.trim() }); return ' '; } return m; });
      if (p.trim()) termos0(p).forEach((t) => out.push(t)); });
    const vis = new Set(); return out.filter((x) => { const k = JSON.stringify([x.tipo, x.campo, x.n, x.v, x.s, x.d, x.e]); if (vis.has(k)) return false; vis.add(k); return true; }); }
  const valoresTxt = (txt) => { const out = []; String(txt || '').replace(/R\$\s*([\d.]+(?:,\d+)?)|(\d+(?:,\d+)?)\s*(mi|mil)\b|(?<![\d.,])(\d{1,3}(?:\.\d{3})+(?:,\d+)?)(?![\d.,])/gi, (m, a, b, u, c) => { const v = a ? numBR(a) : b ? numBR(b) * (u.toLowerCase() === 'mi' ? 1e6 : 1e3) : numBR(c); if (v > 0) out.push(v); return m; }); return out; };
  const REN = { dorm: 'dorm|quarto', suites: 'su[ií]te', banh: 'banh', vagas: 'vaga' };
  // x = {txt, nums:{dorm,suites,banh,vagas}, valores:[...], docs:[...]}
  function atende(T, x) { const h = new Set(); let tn = null;
    T.forEach((t, i) => {
      if (t.tipo === 'doc') { const ds = (x.docs || []).map(soDig).filter(Boolean); if (ds.some((d) => d.includes(t.d)) || (t.d.length >= 4 && (String(x.txt || '').match(/\d[\d.\-\/()]*\d|\d/g) || []).some((r) => soDig(r).includes(t.d)))) h.add(i); return; }
      if (t.tipo === 'mail') { if (String(x.txt || '').toLowerCase().includes(t.e)) h.add(i); return; }
      if (tn == null) tn = semAc(x.txt);
      if (t.tipo === 'txt') { if (tn.includes(t.s)) h.add(i); return; }
      if (t.tipo === 'num') { const v = (x.nums || {})[t.campo]; if (v != null && v !== '') { if (+v === t.n) h.add(i); return; } if (new RegExp('(^|\\D)' + t.n + '\\s*(?:' + REN[t.campo] + ')', 'i').test(tn)) h.add(i); return; }
      const vs = (x.valores || []).filter((v) => +v > 0); (vs.length ? vs : valoresTxt(x.txt)).some((v) => +v >= t.min && +v <= t.max) && h.add(i); });
    return h; }
  // filtra e ordena: devolve {lista, T, n}
  function filtra(lista, q, para) { const T = termos(q); if (!T.length) return { lista, T, ativo: false };
    const r = []; lista.forEach((it, k) => { const h = atende(T, para(it)); if (h.size) r.push({ it, n: h.size, k }); });
    r.sort((a, b) => b.n - a.n || a.k - b.k); return { lista: r.map((x) => Object.assign({}, x.it, { _ba: T.length > 1 || T.some((t) => t.tipo !== 'txt') ? `atende ${x.n} de ${T.length}` : '' })), T, ativo: true, total: lista.length }; }
  return { termos, atende, filtra, semAc, soDig };
})();

/* ---------- Oportunidades: motor comum do HUB e dos painéis dos corretores (26/10/2026) ----------
   Decisões do Cleiton (26/10/2026): modo híbrido — o cruzamento perfil × imóveis roda na hora, sem custo; o botão "Pedir à IA"
   lê campanha, imóvel de interesse e histórico, sugere o perfil (o corretor confirma) e escolhe as ofertas com justificativa.
   Base de imóveis: anúncios ativos do site + empreendimentos + agenciamentos fora do site (inativos no Imobibrasil, com aviso
   "confirmar disponibilidade"). Ofertar = mensagem pronta + registro no histórico do lead; Descartar some da lista.
   Perfil usado = automático (campanha → empreendimento; imóvel de interesse) < sugerido pela IA < confirmado pelo corretor. */
const OP = (() => {
  const sem = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const limpa = (s) => sem(s).replace(/[^a-z0-9]+/g, ' ').trim();
  const num = (v) => { if (v == null || v === '') return null; const n = typeof v === 'number' ? v : Number(String(v).replace(/[^\d.,-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isFinite(n) && n > 0 ? n : null; };
  const FAMILIA = { apartamento: 'apto', cobertura: 'apto', studio: 'apto', estudio: 'apto', loft: 'apto', garden: 'apto', duplex: 'apto', flat: 'apto', kitnet: 'apto',
    casa: 'casa', sobrado: 'casa', 'casa geminada': 'casa', geminada: 'casa', 'casa em condominio': 'casa', terreno: 'terreno', lote: 'terreno', comercial: 'comercial', sala: 'comercial', loja: 'comercial', galpao: 'comercial', pousada: 'comercial' };
  const familia = (t) => { const s = limpa(t); if (!s) return ''; if (FAMILIA[s]) return FAMILIA[s]; const k = Object.keys(FAMILIA).find((x) => s.includes(x)); return k ? FAMILIA[k] : s; };
  const TIPO_REF = { AP: 'Apartamento', CA: 'Casa', CO: 'Cobertura', LF: 'Loft', ST: 'Studio', TE: 'Terreno', GE: 'Casa Geminada', LJ: 'Comercial', SL: 'Comercial' };
  const tipoDeRef = (ref) => TIPO_REF[String(ref || '').slice(0, 2).toUpperCase()] || '';
  const finN = (f) => { const s = sem(f); return /temp/.test(s) ? 'Temporada' : /loc|alug/.test(s) ? 'Locação' : /vend|compr/.test(s) || s === 'v' ? 'Venda' : ''; };
  const bairros = (b) => (Array.isArray(b) ? b : String(b || '').split(/[,;/]| e (?=[A-Z])/)).map((x) => String(x).trim()).filter(Boolean);
  const mesmoBairro = (a, b) => { const x = limpa(a), y = limpa(b); if (!x || !y) return false; if (x === y || x.includes(y) || y.includes(x)) return true; const R = window.VIVERE_REGIOES; return !!(R && R.pronto && R.bate([a], b)); };   // 171: o bairro pedido abrange as sub-regiões
  const dormDe = (txt) => { const ns = []; sem(txt).replace(/(\d)(?:\s*(?:e|a|,)\s*\d)*\s*(?:dorm|quarto|suite|qto)/g, (m, a) => { ns.push(+a); return m; }); return ns.length ? Math.min(...ns) : null; };
  const areaDe = (txt) => { const m = sem(txt).match(/(\d{2,4})\s*(?:a|–|-|até)\s*(\d{2,4})\s*m/); return m ? [+m[1], +m[2]] : null; };
  const vagasDe = (txt) => { const m = sem(txt).match(/(\d)\s*vaga/); return m ? +m[1] : null; };

  /* contexto: itens = [{id, ref, fin, tipo, bairro, cidade, end, valor, dorm, suites, vagas, area, cond, link, gmaps, lat, lng, cor, atu, origem:'site'|'fora'|'emp', emp, nome, tipologias, status, entrega}] */
  function contexto(vitrine, fora, emps) {
    const empDe = new Map(), porId = new Map(), E = [];
    (emps || []).forEach((e) => { (e.anuncios || []).forEach((a) => empDe.set(typeof a === 'string' ? a : a.id, e.id)); E.push(e); });
    const itens = [];
    (vitrine || []).forEach((v) => itens.push(Object.assign({}, v, { origem: 'site', emp: empDe.get(v.id) || null })));
    const noSite = new Set(itens.map((x) => x.id));
    (fora || []).forEach((v) => { if (!noSite.has(v.id)) itens.push(Object.assign({}, v, { origem: 'fora', emp: empDe.get(v.id) || null })); });
    E.forEach((e) => { if (!['lancamento', 'previsto'].includes(e.status)) return;
      itens.push({ id: 'E:' + e.id, ref: e.nome, nome: e.nome, fin: 'Venda', tipo: 'Empreendimento', bairro: e.bairro, cidade: e.cidade, end: e.endereco, tipologias: e.tipologias, status: e.status, entrega: e.entrega,
        link: e.site || e.link || null, origem: 'emp', emp: e.id, dorm: null, valor: null }); });
    itens.forEach((x) => porId.set(x.id, x));
    const empPorId = new Map(E.map((e) => [e.id, e]));
    const empDaCampanha = (camp) => { const c = limpa(camp); if (!c) return null;
      for (const e of E) { if ((e.campanhas || []).some((k) => limpa(k.campanha || k) === c)) return e; }
      for (const e of E) { const n = limpa(e.nome).split(' ').filter((w) => w.length >= 4 && !['residencial', 'jurere', 'beach', 'home', 'boutique', 'condominio', 'edificio'].includes(w));
        if (n.some((w) => c.split(' ').includes(w))) return e; }
      return null; };
    return { itens, porId, empPorId, empDaCampanha };
  }

  /* lead normalizado: {nome, campanha, imovel_interesse, perfil, perfil_sugerido, historico, etapa} */
  function perfilAuto(lead, ctx) {
    const p = { fontes: [] };
    const ref = String(lead.imovel_interesse || '').toUpperCase().split(/[,\s]+/).filter(Boolean)[0];
    if (ref) { const it = ctx.itens.find((x) => String(x.ref || '').toUpperCase() === ref || String(x.id || '').toUpperCase().startsWith(ref + '_'));
      if (it) { p.fin = it.fin; p.tipo = it.tipo !== 'Empreendimento' ? it.tipo : ''; p.bairros = [it.bairro].filter(Boolean); if (it.valor) { p.vmin = Math.round(it.valor * 0.75); p.vmax = Math.round(it.valor * 1.25); }
        if (it.dorm) p.dorm = it.dorm; if (it.emp) p.emp = it.emp; p.fontes.push('imóvel de interesse ' + (it.ref || ref)); } }
    const e = ctx.empDaCampanha(lead.campanha);
    if (e) { p.emp = p.emp || e.id; if (!p.bairros || !p.bairros.length) p.bairros = [e.bairro].filter(Boolean); p.fin = p.fin || 'Venda';
      const an = (e.anuncios || []).map((a) => (typeof a === 'string' ? ctx.porId.get(a) : a)).filter(Boolean);
      const vals = an.filter((a) => finN(a.fin) !== 'Locação' && finN(a.fin) !== 'Temporada').map((a) => +a.valor).filter((v) => v >= 50000).sort((a, b) => a - b);
      const q = (f) => vals[Math.min(vals.length - 1, Math.max(0, Math.round((vals.length - 1) * f)))];
      if (!p.vmax && vals.length) { p.vmin = Math.round(q(0.25) * 0.8); p.vmax = Math.round(q(0.75) * 1.25); }
      const ar = areaDe(e.tipologias); if (ar) { p.amin = ar[0]; p.amax = ar[1]; } else { const m1 = sem(e.tipologias).match(/~?\s*(\d{2,4})\s*m(?:2|²|\b)/); if (m1) { p.amin = Math.round(+m1[1] * 0.85); p.amax = Math.round(+m1[1] * 1.15); } }
      if (!p.tipo && e.tipologias) { const tt = sem(e.tipologias); const ach = [['casa', 'Casa'], ['apart', 'Apartamento'], ['studio', 'Studio'], ['loft', 'Loft'], ['terreno', 'Terreno'], ['lote', 'Terreno']].filter(([k]) => tt.includes(k)); if (ach.length === 1) p.tipo = ach[0][1]; }
      if (!p.tipo) { const ts = [...new Set(an.map((a) => a.tipo || tipoDeRef(a.ref)).filter(Boolean))]; if (ts.length === 1) p.tipo = ts[0]; }
      if (!p.dorm) p.dorm = dormDe(e.tipologias);
      p.fontes.push('campanha ' + (lead.campanha || '') + ' → ' + e.nome); }
    return p.fontes.length ? p : null;
  }
  function deFormulario(f) { if (!f) return null; const o = {};
    const fin = finN(f.finalidade || f.fin); if (fin) o.fin = fin; if (f.tipo) o.tipo = f.tipo; const b = bairros(f.bairros); if (b.length) o.bairros = b;
    const vmin = num(f.vmin), vmax = num(f.vmax); if (vmin) o.vmin = vmin; if (vmax) o.vmax = vmax;
    const d = num(f.dorm) || dormDe(f.obs), g = num(f.vagas) || vagasDe(f.obs); if (d) o.dorm = d; if (g) o.vagas = g; if (f.obs) o.obs = f.obs;
    return Object.keys(o).length ? o : null; }
  // perfil efetivo: automático < sugerido pela IA < confirmado (campo a campo)
  function perfilDo(lead, ctx) {
    const auto = perfilAuto(lead, ctx), ia = deFormulario(lead.perfil_sugerido), conf = deFormulario(lead.perfil);
    if (!auto && !ia && !conf) return null;
    const p = Object.assign({}, auto || {}, ia || {}, conf || {});
    p.origem = conf ? 'confirmado' : ia ? 'ia' : 'auto'; p.fontes = (auto && auto.fontes) || []; p.emp = (auto && auto.emp) || null;
    return p;
  }
  function descrevePerfil(p, semFin) { if (!p) return ''; const brl = (v) => v >= 1e6 ? 'R$ ' + (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' mi' : 'R$ ' + Math.round(v / 1e3) + ' mil';
    return [semFin ? '' : p.fin, p.tipo, (p.bairros || []).join(', '), p.vmin && p.vmax ? brl(p.vmin) + ' a ' + brl(p.vmax) : p.vmax ? 'até ' + brl(p.vmax) : p.vmin ? 'a partir de ' + brl(p.vmin) : '', p.dorm ? p.dorm + '+ dorm.' : '', p.vagas ? p.vagas + '+ vagas' : ''].filter(Boolean).join(' · '); }

  /* casa o perfil com a base; devolve [{it, pts, motivos, alerta}] em ordem. opt: {max, excluir:Set(ids), relaxa} */
  function casar(p, ctx, opt) {
    opt = opt || {}; if (!p) return [];
    const fam = familia(p.tipo), B = p.bairros || [], excl = opt.excluir || new Set(), out = [];
    const passo = (relaxaBairro) => { const r = [];
      for (const it of ctx.itens) {
        if (excl.has(it.id)) continue; const m = []; let pts = 0;
        if (p.fin && it.fin && finN(it.fin) !== p.fin) continue;
        if (p.fin) m.push(p.fin);
        if (it.origem === 'emp') { if (p.fin && p.fin !== 'Venda') continue; }
        else if (fam) { const f2 = familia(it.tipo); if (f2 && f2 !== fam) continue; if (f2 === fam) { pts += 2; m.push(it.tipo); } }
        const mesmoEmp = p.emp && it.emp === p.emp;
        const bOk = B.length ? B.some((b) => mesmoBairro(b, it.bairro)) : false;
        if (B.length && !bOk && !mesmoEmp && !relaxaBairro) continue;
        if (bOk) { pts += 3; m.push(it.bairro); } else if (B.length && !mesmoEmp) { pts -= 1; m.push('outro bairro: ' + (it.bairro || '?')); }
        if (mesmoEmp) { pts += 2; m.push('mesmo empreendimento'); }
        const v = +it.valor || null;
        const fo = +opt.folga || 0; // folga ±20% nos captados (decisão do Cleiton, 01/11/2026); sem folga, regra antiga
        if (v) { if (p.vmax && v > p.vmax * (fo ? 1 + fo : 1.1)) continue; if (p.vmin && v < p.vmin * (fo ? 1 - fo : 0.7)) continue; if (p.vmax || p.vmin) { pts += 2; m.push('dentro do valor'); } }
        if (p.dorm) { if (it.dorm != null && it.dorm < p.dorm) continue; if (it.dorm >= p.dorm) { pts += 1; m.push(it.dorm + ' dorm.'); } else if (it.origem === 'emp' && dormDe(it.tipologias) >= p.dorm) { pts += 1; m.push('tipologia com ' + p.dorm + '+ dorm.'); } }
        if (p.vagas) { if (it.vagas != null && it.vagas < p.vagas) continue; if (it.vagas >= p.vagas) { pts += 1; m.push(it.vagas + ' vagas'); } }
        if (p.amin && p.amax && +it.area) { if (it.area >= p.amin * (fo ? 1 - fo : 0.8) && it.area <= p.amax * (fo ? 1 + fo : 1.25)) { pts += 2; m.push(Math.round(it.area) + ' m²'); } else if (fo) continue; else pts -= 1; }
        let alerta = '';
        if (it.origem === 'site') pts += 1;
        else if (it.origem === 'fora') { pts -= 3; alerta = 'fora do site: confirmar disponibilidade com o agenciador'; }
        else alerta = (it.status === 'previsto' ? 'previsto' : 'lançamento') + (it.entrega ? ', entrega ' + it.entrega : '') + ': confirmar tabela com a construtora';
        r.push({ it, pts, motivos: [...new Set(m)], alerta });
      }
      return r; };
    let r = passo(false); if (r.length < 3 && B.length && opt.relaxa !== false) { const ja = new Set(r.map((x) => x.it.id)); passo(true).forEach((x) => { if (!ja.has(x.it.id)) r.push(x); }); }
    const alvo = p.vmin && p.vmax ? (p.vmin + p.vmax) / 2 : p.vmax || p.vmin || null;
    r.sort((a, b) => b.pts - a.pts || (alvo ? Math.abs((+a.it.valor || alvo * 3) - alvo) - Math.abs((+b.it.valor || alvo * 3) - alvo) : 0) || String(b.it.atu || '').localeCompare(String(a.it.atu || '')));
    return r.slice(0, opt.max || 8);
  }

  const compacto = (it) => { const o = { id: it.id, ref: it.ref, origem: it.origem, fin: it.fin, tipo: it.tipo, bairro: it.bairro };
    ['valor', 'dorm', 'suites', 'vagas', 'area', 'tipologias', 'entrega', 'status', 'nome'].forEach((k) => { if (it[k] != null && it[k] !== '') o[k] = it[k]; });
    if (it.comodos) o.itens = [].concat(it.comodos || [], it.cond_itens || []).slice(0, 8); return o; };
  function promptIA(lead, ctx, hoje) {
    const p = perfilDo(lead, ctx) || {};
    const c1 = casar(p, ctx, { max: 25 }), c2 = casar(Object.assign({}, p, { bairros: [] }), ctx, { max: 25 }), c3 = ctx.itens.filter((x) => x.origem === 'emp').slice(0, 20).map((it) => ({ it }));
    const vis = new Set(), cands = [];
    [...c1, ...c2, ...c3].forEach((x) => { if (!vis.has(x.it.id) && cands.length < 50) { vis.add(x.it.id); cands.push(compacto(x.it)); } });
    if (cands.length < 15) ctx.itens.filter((x) => x.origem === 'site').sort((a, b) => String(b.atu || '').localeCompare(String(a.atu || ''))).forEach((it) => { if (!vis.has(it.id) && cands.length < 40) { vis.add(it.id); cands.push(compacto(it)); } });
    const hist = (lead.historico || []).slice(-12).map((h) => `${String(h.em || '').slice(0, 10)} ${h.tipo || ''}: ${h.texto || ''}`);
    const e = ctx.empDaCampanha(lead.campanha);
    return `Você é o assistente comercial da Vivere Imóveis Selecionados (Florianópolis/SC). Hoje é ${hoje}.
Tarefa: descobrir o perfil de compra ou locação deste cliente e escolher, SÓ entre os imóveis da lista, até 6 que façam sentido oferecer agora.
Regras:
- Use o que o cliente disse no histórico, a campanha pela qual chegou e o imóvel de interesse. Não invente.
- Campanha de um empreendimento indica a região, o padrão e a faixa de preço que atraíram o cliente.
- "origem": "site" = anúncio ativo; "fora" = agenciamento fora do site (avise para confirmar disponibilidade); "emp" = empreendimento em lançamento (sem preço na lista).
- Prefira imóveis no mesmo bairro ou em bairros vizinhos de perfil parecido, na faixa de valor e com o número de dormitórios pedido.
- Motivo de cada oferta: 1 frase curta, em português, dizendo por que combina (sem repetir o endereço).
- Perfil: finalidade (Venda, Locação ou Temporada), tipo, bairros separados por vírgula, valores em reais como números inteiros, dormitórios e vagas mínimos; null no que não der para deduzir.
Responda só com JSON neste formato:
{"perfil":{"finalidade":null,"tipo":null,"bairros":null,"vmin":null,"vmax":null,"dorm":null,"vagas":null,"obs":null},"ofertas":[{"id":"<id da lista>","motivo":"..."}],"comentario":"1 frase para o corretor sobre a abordagem"}

Cliente: ${JSON.stringify({ nome: String(lead.nome || '').split(' ')[0], campanha: lead.campanha || null, empreendimento_da_campanha: e ? { nome: e.nome, bairro: e.bairro, tipologias: e.tipologias || null, status: e.status } : null, imovel_interesse: lead.imovel_interesse || null, etapa: lead.etapa || null, perfil_atual: deFormulario(lead.perfil), historico: hist })}

Imóveis disponíveis (JSON): ${JSON.stringify(cands)}`;
  }
  function validaIA(r, ctx) { const of = ((r && r.ofertas) || []).filter((o) => o && ctx.porId.has(o.id)).slice(0, 6).map((o) => ({ id: o.id, motivo: String(o.motivo || '').slice(0, 220) }));
    const pf = (r && r.perfil) || {}; const perfil = {};
    if (pf.finalidade) perfil.finalidade = finN(pf.finalidade) || String(pf.finalidade); if (pf.tipo) perfil.tipo = String(pf.tipo);
    if (pf.bairros) perfil.bairros = Array.isArray(pf.bairros) ? pf.bairros.join(', ') : String(pf.bairros);
    ['vmin', 'vmax', 'dorm', 'vagas'].forEach((k) => { const n = num(pf[k]); if (n) perfil[k] = n; }); if (pf.obs) perfil.obs = String(pf.obs).slice(0, 200);
    return { perfil, ofertas: of, comentario: String((r && r.comentario) || '').slice(0, 300) }; }
  function mensagem(lead, it, corretor) {
    const nome = String(lead.nome || '').split(' ')[0] || '';
    const valor = it.valor ? (+it.valor >= 1e6 ? 'R$ ' + (+it.valor / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' milhões' : (+it.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })) : '';
    const fatos = [it.dorm ? it.dorm + (it.dorm > 1 ? ' dormitórios' : ' dormitório') + (it.suites ? ` (${it.suites} suíte${it.suites > 1 ? 's' : ''})` : '') : '', it.vagas ? it.vagas + (it.vagas > 1 ? ' vagas' : ' vaga') : '', it.area ? Math.round(it.area) + ' m²' : ''].filter(Boolean).join(', ');
    const oque = it.origem === 'emp' ? `o ${it.nome}, em ${it.bairro}${it.tipologias ? ` (${it.tipologias})` : ''}` : `${/^[aeiou]/i.test(it.tipo || '') ? 'um' : 'uma'} ${String(it.tipo || 'imóvel').toLowerCase()} em ${it.bairro}${fatos ? ', ' + fatos : ''}${valor ? ', por ' + valor : ''}`;
    return `Olá${nome ? ', ' + nome : ''}! Aqui é ${corretor || 'a equipe'}, da Vivere Imóveis. Separei ${oque}, que combina com o que você procura.${it.link && it.origem !== 'fora' ? ' Veja: ' + it.link : ''} Quer que eu agende uma visita ou envie mais detalhes?`.replace(/\s+/g, ' ').trim();
  }
  return { sem, contexto, perfilAuto, perfilDo, deFormulario, descrevePerfil, casar, promptIA, validaIA, mensagem, finN, familia, tipoDeRef, mesmoBairro };
})();

const ETAPAS = ['Novo', 'Contato feito', 'Qualificado', 'Visita agendada', 'Visita feita', 'Proposta', 'Negociação', 'Fechado', 'Perdido'];
const ABERTAS = new Set(ETAPAS.slice(0, 7));
const MOTIVOS = ['Sem retorno', 'Sem perfil/orçamento', 'Comprou/alugou com outro', 'Desistiu', 'Contato inválido', 'Duplicado', 'Corretor anunciante', 'Outro'];
const TIPOS_HIST = ['Ligação', 'WhatsApp', 'Visita', 'E-mail', 'Proposta', 'Observação'];
const INICIO_CRM = '2026-10-18';

// ---------- Estado ----------
const S = {
  aba: 'inicio', perfilIA: {}, leads: {}, meus: {}, vitrine: [], sol: {}, info: {}, prontos: new Set(), capt: {},
  opLado: 'procura', opTem: 'com', opTemOrd: { k: 'n', d: -1 }, opTemMais: false,
  sort: {}, filtroEtapa: 'abertos', filtroInt: '', buscaLead: '', pagVit: 0,
  fv: { fin: '', tipo: '', bairro: '', dorm: '', vagas: '', vmin: '', vmax: '', m2min: '', m2max: '' },
  q: {}, catalogo: {}, opFiltro: 'ofertas', opStatus: {}, opMais: {}, opOrd: null, opPg: 0, opAb: '', opFl: null,
  aberto: null, semPermissao: false, dbEstado: 'carregando', decisoes: {}, ehDono: false, assets: null, ia: null, novo: null, prazos: {}, eventos: {}, iaImagens: null, proposta: null,
  empDocs: {}, empSub: 'emps', empFicha: 'geral', fe: { sit: 'lancamento', cons: '', bairro: '', disp: false, mat: false, revEmp: '' }, pmEmp: false, pmFinOff: {}, pmSitOff: {},
};
try { const a = sessionStorage.getItem('painel.aba'); if (a) S.aba = a; } catch (e) {}
let db = null;
// ---------- Painel do gestor (05/11/2026) ----------
// Só vale com config/painel {papel:"gestor"} no banco do próprio artefato; nos painéis dos corretores nada muda.
S.gestor = false; S.G = {}; S.verComo = (() => { try { return sessionStorage.getItem('painel.ver') || 'todos'; } catch (e) { return 'todos'; } })();
const SO_LEITURA = 'Na visão da diretoria os leads são só para ver. As mudanças se fazem no painel do corretor.';
const PONTE_CL = () => window.__vivereClaude || window.claude;   // varredura-r4: no claude.ai a ponte tem nome próprio
const NO_ARTEFATO = !!window.__artefatoLoja;   // varredura-r4: a mesma página roda no app e no PAINEL DO GESTOR do claude.ai
const soVerOutro = () => !!(window.VIVERE_PONTE && window.VIVERE_PONTE.estado && window.VIVERE_PONTE.estado().ver);   // trocas-20261204-ver-so-leitura: visão de outro painel (?ver=) não grava
const AVISO_VER_FORM = '<div class="faixa-dono"><b>Você está vendo o painel de outro corretor: só leitura.</b> Daqui nada é salvo nem enviado. Para cadastrar em nome dele, volte ao seu painel e use Novo imóvel escolhendo o agenciador. Fotos de imóvel já cadastrado vão pela Vivian, com o código.</div>';
const AVISO_GESTOR_FORM = '<div class="faixa-dono"><b>Painel do gestor: só leitura.</b> Daqui as fotos de um imóvel já cadastrado não são enviadas. Peça ao corretor ou mande à Vivian.</div>';   // trocas-bloco3-fatiaB: só na gaveta de fotos
// trocas-bloco3-fatiaB (188/189): a diretoria cadastra em nome do agenciador escolhido; quem fez e quando ficam no documento
function gestorPodeEditar(n) { return !!(n && n.feito_por && n.feito_por.uid && n.feito_por.uid === S.uid); }
function gestorPodeGravar(n, silencioso) {
  const msg = !n || n.tipo !== 'novo_imovel' ? SO_LEITURA : !n.agenciador ? 'Escolha o agenciador no alto do formulário antes de salvar ou anexar.' : n.criado_em && !gestorPodeEditar(n) ? `Este cadastro foi feito por ${(n.feito_por && n.feito_por.nome) || 'outra pessoa'}: só quem fez altera.` : !S.uid ? 'Não deu para identificar o seu acesso. Recarregue a página.' : '';
  if (msg && !silencioso) toast(msg);
  return !msg;
}
function gestorFormHTML(n) {
  if (n.criado_em && !gestorPodeEditar(n)) return `<div class="faixa-dono"><b>Cadastro feito por ${esc((n.feito_por && n.feito_por.nome) || 'corretor ' + gExib(n.agenciador))}:</b> só quem fez altera. Para pedir mudança, fale com quem fez ou peça o complemento na decisão.</div>`;
  const ps = Object.keys(S.G.paineis || {}).sort((a, b) => gExib(a).localeCompare(gExib(b), 'pt-BR'));
  const fixo = !!(n.agFixo || n.criado_em || ['fotos', 'docs', 'fotos_lazer', 'foto_placa'].some((k) => (n[k] || []).length));
  const sel = `<select id="nvAgenciador" aria-label="Agenciador"${fixo ? ' disabled' : ''}><option value="">Escolha o corretor</option>${ps.map((p) => `<option value="${esc(p)}" ${p === n.agenciador ? 'selected' : ''}>${esc(gExib(p))}</option>`).join('')}</select>`;
  return `<div class="faixa-dono"><label class="c" style="margin:0"><span><b>Agenciador *</b> · o cadastro vai para o painel dele, como se ele tivesse enviado</span>${sel}</label><p class="peq" style="margin:6px 0 0">Feito pela diretoria: fica registrado quem fez e quando.${fixo ? ' O agenciador não muda depois do 1º salvamento ou da 1ª foto.' : ''}</p></div>`;
}
document.addEventListener('change', (ev) => { if (ev.target && ev.target.id === 'nvAgenciador' && S.novo) { S.novo.agenciador = ev.target.value; S.novo.sujo = true; pintaRasc(S.novo); } });
// 15/12/2026 (pedido do Nícollas): imóvel com dois agenciadores. O agenciador de sempre (quem cadastra) continua em `corretor`
// e recebe o lead do site; o 2º vai em `coagenciador` {id, nome, fonte}, opcional. Comissão de agenciamento meio a meio e o
// imóvel conta na meta dos dois. fonte 'paineis' = id do painel (o mesmo do `corretor`); 'equipe_cartoes' = id do cartão da equipe.
function coagOpcoes(n) {
  if (S.gestor) return Object.keys(S.G.paineis || {}).filter((p) => p !== n.agenciador).map((p) => ({ id: p, nome: gExib(p), fonte: 'paineis' }));
  const eu = demTx(S.info.corretor || ''), meu = S.info.slug || '';
  return Object.entries(S.eqc || {}).filter(([id, r]) => r && r.nome && id !== meu && demTx(r.nome) !== eu).map(([id, r]) => ({ id, nome: String(r.nome), fonte: 'equipe_cartoes' }));
}
function coagFormHTML(n) {
  const ops = coagOpcoes(n).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')), c = n.coagenciador || null;
  if (c && c.id && !ops.some((o) => o.id === c.id)) ops.unshift({ id: c.id, nome: c.nome || c.id, fonte: c.fonte || '' });
  const sel = `<select id="nvCoagenciador" aria-label="2º agenciador"><option value="">Nenhum</option>${ops.map((o) => `<option value="${esc(o.id)}" data-nome="${esc(o.nome)}" data-fonte="${esc(o.fonte)}" ${c && c.id === o.id ? 'selected' : ''}>${esc(o.nome)}</option>`).join('')}</select>`;
  return `<div class="faixa-dono"><label class="c" style="margin:0"><span><b>2º agenciador</b> (opcional) · quando o imóvel foi agenciado em dupla</span>${sel}</label><p class="peq" style="margin:6px 0 0">O lead do site vai para quem cadastrou o imóvel. A comissão de agenciamento é dividida meio a meio e o imóvel conta na meta dos dois.</p></div>`;
}
document.addEventListener('change', (ev) => {
  if (!ev.target || ev.target.id !== 'nvCoagenciador' || !S.novo) return;
  const o = ev.target.selectedOptions && ev.target.selectedOptions[0];
  S.novo.coagenciador = ev.target.value ? { id: ev.target.value, nome: (o && o.dataset.nome) || ev.target.value, fonte: (o && o.dataset.fonte) || '' } : null;
  S.novo.sujo = true; pintaRasc(S.novo);
});
// ---------- Ordem das abas de cada pessoa (26/10/2026) ----------
// Guardada no banco em data/users/<id>/preferencias (vale no celular e no computador da mesma pessoa);
// a cópia no aparelho só serve para o painel já abrir na ordem dela. Nunca mexer no objeto lido do banco (vem congelado).
const ORD_LS = 'painel.ordemAbas';
S.ordemAbas = (() => { try { const v = JSON.parse(localStorage.getItem(ORD_LS) || 'null'); return Array.isArray(v) ? v : null; } catch (e) { return null; } })();
S.prefs = {}; S.uid = null;
const ordLocal = (v) => { try { if (v) localStorage.setItem(ORD_LS, JSON.stringify(v)); else localStorage.removeItem(ORD_LS); } catch (e) {} };
function guardarOrdemAbas(ordem) {
  const pad = ABAS.map((a) => a[0]), fin = ordem ? ReordAbas.ordena(pad, ordem) : pad;
  const v = ReordAbas.igual(fin, pad) ? null : fin;
  S.ordemAbas = v; ordLocal(v); render();
  const naConta = !!(db && S.uid);
  if (naConta) db.doc(`data/users/${S.uid}/preferencias`).set({ ...S.prefs, abas: v, atualizado_em: agora() }).catch(() => toast('Não consegui guardar a ordem na sua conta: por enquanto ela vale só neste aparelho.'));
  ReordAbas.aviso(v ? (naConta ? 'Ordem das abas salva (vale no celular e no computador).' : 'Ordem das abas salva neste aparelho.') : 'Abas de volta à ordem padrão.', v ? () => guardarOrdemAbas(null) : null);
}

// ---------- Foto de capa (Nicolas, 26/10/2026) ----------
// Mesma capa do site, em miniatura guardada no banco do painel (coleção `fotos`, docs f0..fN {i: {<id>: data URI}}): a página
// publicada não carrega imagem de fora. Imóvel inativo: capa antiga do site ou 1ª foto enviada pelo corretor, sempre com o aviso.
let CAPAS = { d: null, m: {} };
function capaSrc(id) {
  if (CAPAS.d !== S.fotosDocs) { const m = {}; Object.values(S.fotosDocs || {}).forEach((d) => Object.assign(m, d.i || {})); CAPAS = { d: S.fotosDocs, m }; }
  if (CAPAS.m[id]) return CAPAS.m[id];
  const sols = Object.entries(S.sol || {}).filter(([sid, s]) => s.imovel_id === id && (s.fotos || []).length && !/cancelada|recusada/.test(statusDe(sid, s) || ''))
    .sort((a, b) => String(b[1].criado_em || b[1].enviado_em || '').localeCompare(String(a[1].criado_em || a[1].enviado_em || '')));
  return sols.length ? '/_blob/' + sols[0][1].fotos[0].id : null;
}
function capaHtml(id, x, cls) {
  const src = capaSrc(id), inativo = x && x.ativo === false;
  const lk = x && x.link && !inativo && x.origem !== 'emp' && x.origem !== 'fora' ? x.link : '';
  const tag = lk ? `a href="${escUrl(lk)}" target="_blank" rel="noopener" title="Abrir o anúncio no site"` : 'div';
  return `<${tag} class="capa${cls ? ' ' + cls : ''}">${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : `<span class="sem">${S.prontos.has('fotosDocs') || inativo ? 'sem foto' : '…'}</span>`}${inativo ? '<span class="inat" title="Imóvel inativo: não está no site nem disponível ao público">Inativo · fora do site</span>' : ''}</${lk ? 'a' : 'div'}>`;
}

// ---------- Tabela ordenável (cabeçalho no computador, "ordenar por" no celular) ----------
function tabela(chave, cols, linhas, opt = {}) {
  const st = S.sort[chave] || opt.padrao || { c: cols[0].k, d: 1 };
  S.sort[chave] = st;
  const col = cols.find((c) => c.k === st.c) || cols.find((c) => c.ords && c.ords.some((o) => o[0] === st.c)) || cols[0];
  const val = (r) => { const v = col.ords ? r[st.c] : col.v ? col.v(r) : r[col.k]; return v == null || v === '' ? null : v; };
  const ord = [...linhas].sort((a, b) => {
    const x = val(a), y = val(b);
    if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * st.d;
    return String(x).localeCompare(String(y), 'pt-BR', { numeric: true }) * st.d;
  });
  const pag = opt.pag === 0 ? 0 : (opt.pag || linhas.length > 50 ? pagTamApp() : 0);
  const pTot = pag ? Math.max(1, Math.ceil(linhas.length / pag)) : 1, pagina = Math.min(Math.max(0, opt.pagina != null ? opt.pagina : ((S.pagGen || {})[chave] || 0)), pTot - 1), ini = pagina * pag;
  const vis = pag ? ord.slice(ini, ini + pag) : ord;
  const seta = (c) => c.k === st.c ? (st.d > 0 ? ' ▲' : ' ▼') : ' ↕';
  const ordenaveis = cols.filter((c) => c.ord !== false).flatMap((c) => (c.ords ? c.ords.map(([k, l]) => ({ k, l })) : [c]));
  const thOrd = (c) => c.ords ? c.ords.map(([k, l]) => `<button type="button" data-ord="${chave}|${k}" ${k === st.c ? 'data-ativo' : ''}>${esc(l)}${seta({ k })}</button>`).join('<br>') : `<button type="button" data-ord="${chave}|${c.k}" ${c.k === st.c ? 'data-ativo' : ''}>${esc(c.l)}${seta(c)}</button>`;
  let h = `<div class="ordenar-movel"><span>Ordenar por</span>${ordenaveis.map((c) => `<button type="button" data-ord="${chave}|${c.k}" ${c.k === st.c ? 'data-ativo' : ''}>${esc(c.l)}${seta(c)}</button>`).join('')}</div>`;
  h += `<div class="tabela cartoes-m${opt.cartao ? ' tem-cm' : ''}"><table><thead><tr>${cols.map((c) => `<th${c.n ? ' class="num"' : ''}>${c.ord === false ? `<span class="mut peq">${esc(c.l)}</span>` : thOrd(c)}</th>`).join('')}</tr></thead><tbody>`;
  if (!vis.length) h += `<tr><td colspan="${cols.length}" class="vazio">${esc(opt.vazio || 'Nada para mostrar.')}</td></tr>`;
  for (const r of vis) h += `<tr${opt.abre ? ` data-abre="${esc(opt.abre(r))}"` : ''}>${cols.map((c) => `<td data-l="${esc(c.l)}"${c.n ? ' class="num"' : ''}><span class="cel">${c.h ? c.h(r) : esc(r[c.k] ?? '—')}</span></td>`).join('')}</tr>`;
  h += '</tbody></table></div>';
  if (opt.cartao) h += `<div class="lista-m">${vis.length ? vis.map((r) => `<div class="cm"${opt.abre ? ` data-abre="${esc(opt.abre(r))}" role="button" tabindex="0"` : ''}>${opt.cartao(r)}</div>`).join('') : `<div class="vazio">${esc(opt.vazio || 'Nada para mostrar.')}</div>`}</div>`;
  if (pag && ord.length > 50) {
    const tot = Math.ceil(ord.length / pag), p = pagina;
    h += `<div class="pag"><span class="mut peq">${ini + 1}–${Math.min(ini + pag, ord.length)} de ${ord.length}</span><button class="b" type="button" data-pag="${chave}|-1" ${p === 0 ? 'disabled' : ''} aria-label="Página anterior">‹</button><button class="b" type="button" data-pag="${chave}|1" ${p >= tot - 1 ? 'disabled' : ''} aria-label="Próxima página">›</button><span class="pp-app" role="group" aria-label="Itens por página"><span class="mut peq">Por página</span>${[50, 100].map((n) => `<button class="b" type="button" data-pagtam="${n}" aria-pressed="${pagTamApp() === n}">${n}</button>`).join('')}</span></div>`;
  }
  return h;
}

function pagTamApp() { try { return +localStorage.getItem('painel.pagTam') === 100 ? 100 : 50; } catch (e) { return 50; } }

// ---------- Regras dos leads ----------
const histDe = (l) => Array.isArray(l.historico) ? l.historico : [];
const ultimoReg = (l) => { const h = histDe(l).map((x) => x.em).filter(Boolean).sort(); return h.length ? h[h.length - 1] : null; };
// trocas-usabilidade-f3 (Lucas #4): hora real de chegada = criado_em da linha do lead no banco (a ponte do app põe em _chegada_em);
// vale só no mesmo dia da entrada (lead que veio numa carga de outro dia segue com meio-dia, como antes).
const chegadaReal = (l) => { const c = l && l._chegada_em ? new Date(l._chegada_em) : null; return c && !isNaN(c) && c.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }) === l.entrada ? c : null; };
const chegadaLead = (l) => chegadaReal(l) || new Date(l.entrada + 'T12:00');
const horaChegada = (l) => { const c = chegadaReal(l); return c ? ' · chegou às ' + c.toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' }) : ''; };
// varredura-r2 (C08): contatos antigos importados do grupo de WhatsApp ficam em "Reativação", fora dos alertas do dia, até o corretor marcar a próxima ação
const leadReativacao = (l) => !!l && ((l.origem === 'grupo_whatsapp') || /^Grupo WhatsApp \(hist/i.test(String(l.campanha || ''))) && !l.prox_acao && !l.data_prox && (l.etapa || 'Novo') === 'Novo';
function avisosDe(id, l) {
  if (leadReativacao(l)) return [{ p: 'baixa', t: 'Reativação', o: 'Contato antigo do grupo de WhatsApp, sem pressa', id, nome: l.nome }];
  const out = [], hoje = hojeISO(), f = funilDe(l), et = etapaDe(l), ab = abertaL(l), ult = ultimoReg(l);
  const pz = PZ();
  if (et === FC.def(f).etapas[0] && !ult && l.entrada && l.entrada >= INICIO_CRM && (Date.now() - chegadaLead(l)) > pz.primeiro_contato_h * 36e5) out.push({ p: 'alta', t: 'Primeiro contato atrasado', o: 'Fazer o primeiro contato e registrar' + horaChegada(l) });
  // varredura-r2 (C10): passo vencido com tratativa mais nova já foi cumprido; o que falta é marcar o próximo
  const cumprida = ab && l.data_prox && l.data_prox < hoje && histDe(l).some((h) => String(h.em || '').slice(0, 10) > l.data_prox && !/^(automacao|site)$/.test(h.origem || '') && !/^(automação|etapa:)/i.test(h.texto || ''));
  if (cumprida) out.push({ p: 'media', t: 'Sem próxima ação', o: 'Já houve tratativa depois do passo marcado. Defina o próximo' });
  else if (ab && l.data_prox && l.data_prox < hoje) out.push({ p: 'alta', t: 'Próxima ação vencida', o: `${l.prox_acao || 'Ação'} era para ${dt(l.data_prox)}` });
  if (ab && l.data_prox === hoje) out.push({ p: 'media', t: 'Ação para hoje', o: l.prox_acao || 'Ação marcada para hoje' });
  if (ab && !l.prox_acao && !l.data_prox) out.push({ p: 'media', t: 'Sem próxima ação', o: 'Definir a próxima ação e a data' });
  if (et === 'Perdido' && !l.motivo) out.push({ p: 'media', t: 'Perdido sem motivo', o: 'Informar o motivo da perda' });
  const base = ult ? ult.slice(0, 10) : (l.entrada && l.entrada > INICIO_CRM ? l.entrada : INICIO_CRM);
  const d = dias(base, hoje);
  // 16/11/2026 (Pipedrive, aprovado pelo Cleiton): prazo de parado etapa a etapa, por funil (controle/prazos.parado_etapa sobrepõe o padrão)
  const lim = ab ? FC.paradoDias(l.etapa, f, pz.parado_etapa) : null;
  if (lim != null && d >= lim && !(l.data_prox && l.data_prox >= hoje)) out.push({ p: /Proposta|Negociação|Análise|Contrato|Reserva|Documentação|Captado|Cadastro/.test(et) ? 'alta' : 'media', t: 'Parado em ' + et, o: `${d} dia${d === 1 ? '' : 's'} sem registro (prazo da etapa: ${lim})`, parado: true });
  if (d >= pz.recontato_dias && !out.some((a) => a.parado)) out.push({ p: 'baixa', t: 'Recontato', o: `${d} dias sem registro` });
  return out.map((a) => ({ ...a, id, nome: l.nome }));
}
const todosAvisos = () => Object.entries(S.leads).flatMap(([id, l]) => avisosDe(id, l)).concat(avisosAgenc()).sort((a, b) => ({ alta: 0, media: 1, baixa: 2 }[a.p] - { alta: 0, media: 1, baixa: 2 }[b.p]));
// ---------- Oportunidades (26/10/2026): motor comum com o HUB ----------
let OPC = { v: null, c: null, m: null, ctx: null };
const OPC_W = new WeakMap();   // trocas-carregamento-f1c: um contexto por recorte de imóveis (Todos e cada corretor)
function ctxOp() {
  if (OPC.v === S.vitrine && OPC.c === S.catalogo && OPC.m === S.meus && OPC.ctx) return OPC.ctx;
  const ow = S.meus && typeof S.meus === 'object' ? OPC_W.get(S.meus) : null;
  if (ow && ow.v === S.vitrine && ow.c === S.catalogo) { OPC = ow; return OPC.ctx; }
  const cat = S.catalogo || {}, fora = [], emps = [];
  Object.entries(cat).forEach(([k, d]) => { if (k.startsWith('fora')) fora.push(...(d.itens || [])); if (k.startsWith('emp')) emps.push(...(d.itens || [])); });
  Object.entries(S.meus).forEach(([id, m]) => { if (!m.ativo) fora.push({ ...m, id }); });
  const cx = OP.contexto(S.vitrine, fora, emps);
  cx.itens = cx.itens.filter((x) => x.origem === 'site');   // Nicolas (26/10/2026): só anúncios ativos no site; porId segue completo para o histórico
  OPC = { v: S.vitrine, c: S.catalogo, m: S.meus, ctx: cx };
  if (S.meus && typeof S.meus === 'object') OPC_W.set(S.meus, OPC);
  return OPC.ctx;
}
const leadN = (id, l) => ({ id, nome: l.nome, telefone: l.telefone, campanha: l.campanha, imovel_interesse: l.imovel_interesse, perfil: l.perfil, perfil_sugerido: l.perfil_sugerido, historico: histDe(l), etapa: l.etapa || 'Novo', oport: l.oport || {}, captacao: l.captacao || null, interesse: l.interesse || '' });
function opsDoLead(lead) {
  // proprietário (🏠 TEM) não é cliente de oferta: sem perfil de busca e sem cruzamento (o histórico cita o bairro do imóvel DELE)
  if (ladoDe(lead) === 'tem') return { p: null, ia: null, novas: [], ofertados: [], descartados: [], capt: [] };
  const ctx = ctxOp(), p = OP.perfilDo(lead, ctx), marcas = (lead.oport || {}).marcas || {}, ia = (lead.oport || {}).ia || null;
  const iaIts = ia ? (ia.ofertas || []).map((o) => { const it = ctx.porId.get(o.id); return it && it.origem === 'site' ? { it, motivos: [], ia: o.motivo, alerta: it.origem === 'fora' ? 'fora do site: confirmar disponibilidade com o agenciador' : it.origem === 'emp' ? 'lançamento: confirmar tabela com a construtora' : '' } : null; }).filter(Boolean) : [];
  const excl = new Set([...iaIts.map((x) => x.it.id), ...Object.keys(marcas).filter((k) => marcas[k].st === 'ofertado' || marcas[k].st === 'descartado'), ...(lead.imovel_interesse ? ctx.itens.filter((x) => x.ref && String(lead.imovel_interesse).toUpperCase().split(/[,\s]+/).includes(String(x.ref).toUpperCase())).map((x) => x.id) : [])]);
  const auto = p ? OP.casar(p, ctx, { max: 8, excluir: excl }) : [];
  const novas = [...iaIts.filter((x) => !(marcas[x.it.id] && /ofertado|descartado/.test(marcas[x.it.id].st))), ...auto];
  const marcadas = (st) => Object.entries(marcas).filter(([, m]) => m.st === st).map(([id, m]) => ({ id, ...m, it: ctx.porId.get(id) })).sort((a, b) => String(b.em).localeCompare(String(a.em)));
  return { p, ia, novas, ofertados: marcadas('ofertado'), descartados: marcadas('descartado'), capt: captDoPerfil(p, 6) };
}
// trocas-usabilidade-f3 (Lucas #9): o cruzamento de cada lead com a vitrine fica guardado e só se refaz quando o lead
// (pelo conteúdo que o cruzamento usa, leadN), o contexto das ofertas (ctxOp) ou o dos captados (ctxCapt) mudam.
const OPS_MEMO_W = new WeakMap();   // trocas-carregamento-f1c: uma memória por contexto (Todos e cada corretor não se apagam mais)
function opsCache(id, l) {
  const n = leadN(id, l), sig = JSON.stringify(n), cx = ctxOp(), cc = S.prontos.has('capt') ? ctxCapt() : null;
  let OPS_MEMO = OPS_MEMO_W.get(cx); if (!OPS_MEMO) OPS_MEMO_W.set(cx, OPS_MEMO = new Map());
  const m = OPS_MEMO.get(id);
  if (m && m.sig === sig && m.cx === cx && m.cc === cc) return m.r;
  const r = opsDoLead(n); OPS_MEMO.set(id, { sig, cx, cc, r }); return r;
}
// trocas-carregamento-f1d: muitos leads sem cruzamento guardado = calcula em pedaços, fora do desenho, e desenha de novo no fim
function opsPronto(id, l) {
  const cx = ctxOp(), cc = S.prontos.has('capt') ? ctxCapt() : null, mm = OPS_MEMO_W.get(cx), m = mm && mm.get(id);
  return m && m.cx === cx && m.cc === cc && m.sig === JSON.stringify(leadN(id, l)) ? m.r : null;
}
const OPW = { t: null, jobs: [] }, OPW_ERRO = new WeakMap();   // OPW_ERRO: lead cujo cruzamento deu erro no pedaço (não volta à fila)
function aquecerPasso() {
  OPW.t = null; const fim = performance.now() + 10;
  while (OPW.jobs.length && performance.now() < fim) {
    const j = OPW.jobs[0], sv = [S.meus, S.capt, S.vitrine, S.catalogo];
    S.meus = j.meus; S.capt = j.capt; S.vitrine = j.vit; S.catalogo = j.cat;
    try { while (j.i < j.itens.length && performance.now() < fim) { const [id, l] = j.itens[j.i++]; try { opsCache(id, l); } catch (e) { const ce = ctxOp(); let se = OPW_ERRO.get(ce); if (!se) OPW_ERRO.set(ce, se = new Set()); se.add(id); } } }
    finally { [S.meus, S.capt, S.vitrine, S.catalogo] = sv; }
    if (j.i >= j.itens.length) OPW.jobs.shift();
  }
  if (OPW.jobs.length) OPW.t = setTimeout(aquecerPasso, 0); else { S.opsAquecendo = false; renderLogo(); }
}
function aquecerOps(falta) {
  if (!OPW.jobs.some((j) => j.meus === S.meus && j.capt === S.capt && j.vit === S.vitrine && j.cat === S.catalogo)) {
    OPW.jobs.push({ itens: falta, i: 0, meus: S.meus, capt: S.capt, vit: S.vitrine, cat: S.catalogo }); S.opsAquecendo = true;
  }
  if (!OPW.t) OPW.t = setTimeout(aquecerPasso, 0);
}
function leadsComOfertas() {
  if (!S.prontos.has('vitrine')) return [];
  const cand = Object.entries(S.leads).filter(([, l]) => abertaL(l) && ladoDe(l) !== 'tem');
  const er = OPW_ERRO.get(ctxOp()), falta = cand.filter(([id, l]) => !opsPronto(id, l) && !(er && er.has(id)));
  if (falta.length > 24) { aquecerOps(falta); return cand.filter(([id, l]) => { const o = opsPronto(id, l); return o && (o.novas.length || nCaptAcao(o)); }); }
  return cand.filter(([id, l]) => { const o = opsCache(id, l); return o.novas.length || nCaptAcao(o); });
}

/* ---------- Captação em dois lados (01/11/2026, decisão do Cleiton) ----------
   🔎 PROCURA (locatário, comprador e os clientes comuns) × 🏠 TEM (locador, vendedor, operador de renda).
   A coleção `captados` (gravada pela rotina de entrega do HUB) traz o imóvel de quem TEM, captado pela Vivere e ainda NÃO AGENCIADO,
   só com o que o cruzamento precisa: sem nome, telefone, link, endereço, título nem foto do dono. situacao: livre | meu | outro.
   Ele entra no cruzamento de quem procura com o selo 🔶, sem Ofertar e sem link, e o gatilho ⚡ "Captar este imóvel primeiro" grava
   em `solicitacoes` um pedido tipo 'captacao' à diretoria (o telefone do dono só chega depois da distribuição, em Meus leads). */
const PROPRIET = new Set(['locador', 'vendedor', 'operador_renda']);
const PAPEL_CAPT = { locador: 'Locador', vendedor: 'Vendedor', operador_renda: 'Operador de renda', locatario: 'Locatário', comprador: 'Comprador' };
const SELO_NA = '🟠 A CAPTAR · captar antes de ofertar';
const capDe = (l) => (l && l.captacao) || null;
function ladoDe(l) { const c = capDe(l); return (c && (c.lado === 'tem' || (!c.lado && PROPRIET.has(c.perfil)))) || (l && (INT_POR[l.interesse] || {}).lado === 'tem') ? 'tem' : 'procura'; }   // varredura-r2 (T14): vale também o interesse escolhido (Vendedor, Locador)
// varredura-r2 (C07, 23/12/2026): "possível duplicata" é o mesmo TELEFONE em outro lead do mesmo funil. Nome igual em campanha
// diferente (regra de 02/11) vira só um aviso leve, porque nome comum não é duplicata. Nada é apagado.
let DUP = null, DUP_SIG = '';
function dupDe(id) { const E = Object.entries(S.leads || {}); const sig = E.map(([k, l]) => k + ':' + (l.nome || '') + ':' + (l.campanha || '') + ':' + (l.telefone || '') + ':' + (l.interesse || '')).join('|');
  if (!DUP || sig !== DUP_SIG) { DUP_SIG = sig; DUP = {}; const nm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); const T = {}, G = {};
    E.forEach(([k, l]) => { const t = telChave(l.telefone); if (t.length === 8) { const c = t + '|' + funilDe(l); (T[c] = T[c] || []).push(k); } const n = nm(l.nome); if (n.includes(' ')) (G[n] = G[n] || []).push([k, String(l.campanha || '').trim()]); });
    Object.values(G).forEach((g) => { if (g.length > 1 && new Set(g.map((x) => x[1])).size > 1) g.forEach(([k]) => { DUP[k] = { n: g.length }; }); });
    Object.values(T).forEach((g) => { if (g.length > 1) g.forEach((k) => { DUP[k] = { n: g.length, tel: 1 }; }); }); }
  const d = DUP[id]; if (!d) return '';
  const q = `Há ${d.n - 1} outro${d.n > 2 ? 's' : ''} lead${d.n > 2 ? 's' : ''}`;
  return d.tel ? `<span class="pill media" title="${q} com o mesmo telefone neste funil. Confira antes de contatar; nada foi apagado.">possível duplicata</span>` : `<span class="mut peq" title="${q} com o mesmo nome, em outra campanha. Pode ser outra pessoa: confira o telefone.">mesmo nome de outro lead</span>`; }
function pillLado(l) { const c = capDe(l); if (!c) return ''; const t = ladoDe(l) === 'tem'; return `<span class="pill lado-${t ? 'tem' : 'procura'}">${t ? '🏠 TEM' : '🔎 PROCURA'} · ${esc(PAPEL_CAPT[c.papel || c.perfil] || 'Captação')}</span>`; }

/* Interesse do lead (07/11/2026, pedido do Cleiton; nomes curtos escolhidos por ele no mesmo dia): o que o lead está fazendo com o corretor, em todas as visões de Meus leads.
   Campo `interesse` no lead (uma das chaves de INTERESSES). Lead sem o campo: derivado da captação (papel e finalidade) ou da
   finalidade do perfil; o que não fechar fica "A definir". A derivação só mostra: o campo só é gravado quando o corretor salva
   o lead ou pela carga da diretoria. No aluguel, anual ou temporada é obrigatório. */
const INTERESSES = [
  ['comprador', 'Comprador', '🔎 Comprador', 'procura'],
  ['locatario_anual', 'Locatário anual', '🔎 Locatário anual', 'procura'],
  ['locatario_temporada', 'Locatário temporada', '🔎 Locatário temporada', 'procura'],
  ['vendedor', 'Vendedor', '🏠 Vendedor', 'tem'],
  ['locador_anual', 'Locador anual', '🏠 Locador anual', 'tem'],
  ['locador_temporada', 'Locador temporada', '🏠 Locador temporada', 'tem'],
  ['a_definir', 'A definir', '❔ A definir', 'def']];
const INT_POR = Object.fromEntries(INTERESSES.map((x, i) => [x[0], { i, rot: x[1], curto: x[2], lado: x[3] }]));
const finInt = (f) => { const s = String(f || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); return /temp/.test(s) ? 'temporada' : /loc|alug|anual/.test(s) ? 'anual' : /vend|compr/.test(s) ? 'venda' : ''; };
function interesseDerivado(l, pEf) {
  const c = (l && l.captacao) || null, fp = finInt(((l && l.perfil) || {}).finalidade) || finInt(pEf && pEf.fin);
  if (c) { const p = c.papel || c.perfil, fc = finInt(c.fin || c.negocio_fin);
    if (p === 'vendedor') return 'vendedor';
    if (p === 'locador') return fc === 'temporada' ? 'locador_temporada' : fc === 'anual' ? 'locador_anual' : 'a_definir';
    if (p === 'comprador') return 'comprador';
    if (p === 'locatario') { const f = fc || fp; return f === 'temporada' ? 'locatario_temporada' : f === 'anual' ? 'locatario_anual' : 'a_definir'; } }
  return fp === 'venda' ? 'comprador' : fp === 'anual' ? 'locatario_anual' : fp === 'temporada' ? 'locatario_temporada' : 'a_definir';
}
const interesseDe = (l, pEf) => (l && INT_POR[l.interesse] ? l.interesse : interesseDerivado(l, pEf));
function pillInt(l, pEf) { const k = interesseDe(l, pEf), x = INT_POR[k]; return `<span class="pill int-${x.lado}" title="Interesse: ${esc(x.rot)}${l && INT_POR[l.interesse] ? '' : ' (deduzido do perfil; confirme no lead)'}">${esc(x.curto)}</span>`; }
const optInt = (sel) => INTERESSES.map(([k, rot]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(rot)}</option>`).join('');
/* Funis do CRM (16/11/2026, ampliação do CRM, fatia 1; decisões do Cleiton nos cartões do dia): o funil sai do interesse do lead
   (FunisCRM, em funis-crm.js). A etapa antiga (9 etapas de antes) aparece na etapa equivalente do funil e só é regravada quando o
   corretor mexe no lead. ETAPAS, ABERTAS e MOTIVOS ficam só por compatibilidade. */
const FC = window.FunisCRM;
const funilDe = (l, pEf) => FC.funilDoInteresse(interesseDe(l, pEf));
const etapaDe = (l) => FC.etapaNoFunil(l && l.etapa, funilDe(l));
const abertaL = (l) => FC.aberta(l && l.etapa, funilDe(l));
const ganhoL = (l) => FC.ganho(l && l.etapa, funilDe(l));
const pillEtapa = (l) => { const e = etapaDe(l); return `<span class="pill ${ganhoL(l) ? 'ok' : e === 'Perdido' ? 'perdido' : ''}">${esc(e)}</span>`; };
const pillFunil = (l) => { const F = FC.def(funilDe(l)); return `<span class="pill funil-p" title="Funil ${esc(F.rot)}">${esc(F.rot)}</span>`; };
const semProx = (l) => abertaL(l) && !l.prox_acao && !l.data_prox;
const optEtapas = (f, sel) => FC.def(f).etapas.map((e) => `<option ${e === sel ? 'selected' : ''}>${esc(e)}</option>`).join('');
const optMotivos = (f, sel) => { const M = FC.def(f).motivos.slice(); if (sel && !M.includes(sel)) M.push(sel); return M.map((m) => `<option ${m === sel ? 'selected' : ''}>${esc(m)}</option>`).join(''); };
const telChave = (t) => digitos(t).slice(-8);
(function () { const st = document.createElement('style'); st.textContent = '.pill.funil-p{background:transparent;border:1px solid var(--line);color:var(--ink);white-space:nowrap}.pill.sem-prox{background:transparent;border:1px dashed var(--warn);color:var(--warn);white-space:nowrap}.funil-chips{margin:0 0 6px}.funil-chips button{font-weight:600}.camp-funil{display:contents}.neg-lig{display:grid;gap:6px;margin-top:8px}.neg-lig .i{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.pz-etapas{display:grid;gap:10px;margin-top:10px}.pz-etapas table{border-collapse:collapse;width:100%;font-size:13px}.pz-etapas td{padding:3px 6px;border-top:1px solid var(--line)}.pz-etapas td.n{text-align:right;white-space:nowrap}.pz-etapas td.pz-auto{overflow-wrap:anywhere;min-width:0}.pz-etapas td.pz-auto input:not([type=number]){width:100%;min-width:0;box-sizing:border-box}@media (max-width:560px){.pz-etapas td{padding:3px 4px}.pz-etapas table{table-layout:fixed}.pz-etapas td:first-child{width:28%}.pz-etapas td.n{width:19%}}'; document.head.appendChild(st); })();
function camposFunilHTML(f, c) {
  c = c || {}; const F = FC.def(f); if (!F.campos.length) return '';
  return `<div class="inteiro"><h2 style="margin:6px 0 0">${F.icone} Dados de ${esc(F.rot.toLowerCase())}</h2></div>` + F.campos.map((x) => {
    const v = c[x.k], id = 'cf_' + x.k;
    if (x.tipo === 'sel') return `<label class="c">${esc(x.rot)}<select id="${id}" data-cf="${x.k}"><option value="">—</option>${x.ops.map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
    if (x.tipo === 'multi') { const a = Array.isArray(v) ? v : []; return `<fieldset class="c inteiro" style="border:0;padding:0;margin:0"><legend class="peq mut">${esc(x.rot)}</legend><div class="linha">${x.ops.map((o) => `<label class="peq"><input type="checkbox" data-cfm="${x.k}" value="${esc(o)}" ${a.includes(o) ? 'checked' : ''}> ${esc(o)}</label>`).join('')}</div></fieldset>`; }
    if (x.tipo === 'vlr') return `<label class="c">${esc(x.rot)}<input id="${id}" data-cf="${x.k}" data-cfv="1" ${VLR} value="${esc(fmtVlr(v))}"></label>`;
    if (x.tipo === 'num') return `<label class="c">${esc(x.rot)}<input id="${id}" data-cf="${x.k}" type="number" min="0" inputmode="numeric" value="${esc(v ?? '')}"></label>`;
    if (x.tipo === 'data') return `<label class="c">${esc(x.rot)}<input id="${id}" data-cf="${x.k}" type="date" value="${esc(v || '')}"></label>`;
    return `<label class="c">${esc(x.rot)}<input id="${id}" data-cf="${x.k}" value="${esc(v || '')}"></label>`;
  }).join('');
}
function lerCamposFunil(f) {
  const out = {};
  FC.def(f).campos.forEach((x) => {
    if (x.tipo === 'multi') { out[x.k] = [...document.querySelectorAll(`[data-cfm="${x.k}"]:checked`)].map((i) => i.value); return; }
    const el = document.getElementById('cf_' + x.k); if (!el) return; const v = el.value.trim();
    out[x.k] = x.tipo === 'vlr' ? numVlr(v) : x.tipo === 'num' ? (v === '' ? null : Number(v)) : v;
  });
  return out;
}
// negócios ligados (16/11/2026, decisão do Cleiton): a mesma pessoa em mais de um funil; o elo é o telefone (8 últimos dígitos)
function negociosDaPessoa(id, l) {
  const k = telChave(l.telefone); if (k.length < 8) return [];
  return Object.entries(S.leads).filter(([i, x]) => i !== id && telChave(x.telefone) === k).map(([i, x]) => ({ id: i, ...x }));
}
function blocoNegocios(id, l) {
  const N = negociosDaPessoa(id, l), f = funilDe(l);
  const outros = FC.ORDEM.filter((k) => k !== 'definir' && k !== f);
  const ints = INTERESSES.filter(([k]) => k !== 'a_definir' && FC.funilDoInteresse(k) !== f);
  return `<div class="painel"><h2>Negócios desta pessoa</h2>
    ${N.length ? `<div class="neg-lig">${N.map((x) => `<div class="i">${pillFunil(x)}${pillEtapa(x)}<span class="peq mut">${esc(x.campanha || '')}</span><button class="b" type="button" data-abre="lead:${esc(x.id)}">Abrir</button></div>`).join('')}</div>` : '<p class="mut peq" style="margin:6px 0 0">Nenhum outro negócio com este telefone.</p>'}
    ${outros.length && digitos(l.telefone).length >= 10 ? `<div class="linha" style="margin-top:10px"><select id="negInt" aria-label="Interesse do novo negócio">${ints.map(([k, rot]) => `<option value="${k}">${esc(rot)}</option>`).join('')}</select><button class="b" type="button" data-negnovo="${esc(id)}">+ Abrir negócio em outro funil</button></div><p class="mut peq" style="margin:4px 0 0">Copia nome e telefone; o histórico fica em cada negócio.</p>` : ''}</div>`;
}
async function abrirNegocioLigado(id) {
  const l = S.leads[id]; if (!l) return; const int = val('negInt'); if (!INT_POR[int]) return;
  const f = FC.funilDoInteresse(int), F = FC.def(f), novoId = 'n-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const et = F.etapas[1] || F.etapas[0];
  const dados = { nome: l.nome, telefone: digitos(l.telefone), interesse: int, etapa: et, motivo: '', prox_acao: '', data_prox: '', imovel_interesse: '', data_fechamento: '', perfil: { finalidade: FIN_DO_INT[int] || '' },
    campanha: l.campanha || 'Negócio ligado', entrada: hojeISO(), ligado_a: id, criado_no_painel: true, atualizado_em: agora(), origem: 'painel',
    historico: [{ em: agora().slice(0, 16), tipo: 'Observação', texto: `Negócio de ${F.rot} aberto a partir do negócio de ${FC.def(funilDe(l)).rot} desta pessoa.` }] };
  const ok = await gravar(() => db.collection('leads').doc(novoId).set(dados), `Negócio de ${F.rot} aberto.`);
  if (ok) { fechar(); let n = 0; const t = setInterval(() => { if (S.leads[novoId] || ++n > 15) { clearInterval(t); if (S.leads[novoId]) abrir('lead', novoId); } }, 200); }
}
(function () { const st = document.createElement('style'); st.textContent = '.pill.int-tem{background:var(--ok-bg);color:var(--ok-selo);white-space:nowrap}.pill.int-procura{background:var(--soft);color:var(--ink);white-space:nowrap}.pill.int-def{background:transparent;border:1px dashed var(--line);color:var(--muted);white-space:nowrap}.int-chips{margin:0 0 10px}'; document.head.appendChild(st); })();
let CAPTC = { d: null, ctx: null };
const CAPTC_W = new WeakMap();   // trocas-carregamento-f1c
// varredura-r2 (23/12/2026): foto do A CAPTAR vem do depósito público acaptar-fotos (id de 16 letras e números + extensão), o mesmo do acaptar.js
const FOTO_CAPT = /^[0-9a-f]{16}\.(jpg|png|webp)$/;
const fotoCaptUrl = (id) => FOTO_CAPT.test(String(id || '')) ? 'https://jucnlzznbwjthlqqgdlz.supabase.co/storage/v1/object/public/acaptar-fotos/' + id : '';
function ctxCapt() {
  if (CAPTC.ctx && CAPTC.d === S.capt && CAPTC.a === S.acap) return CAPTC.ctx;
  const cw = S.capt && typeof S.capt === 'object' ? CAPTC_W.get(S.capt) : null;
  if (cw && cw.a === S.acap) { CAPTC = cw; return CAPTC.ctx; }
  const L0 = Object.entries(S.capt || {}).filter(([, c]) => c && c.ativo !== false && c.bairro).map(([id, c]) => ({ id: 'C:' + (c.lead || c._id || id), lead: c.lead || c._id || id, k: c._id || id, ref: 'A captar', origem: 'captado',
    fin: c.fin || '', tipo: c.tipo || '', bairro: c.bairro, valor: +c.valor || null, dorm: c.dorm != null && c.dorm !== '' ? +c.dorm : null, area: +c.area || null, papel: c.papel || '',
    lead_painel: c.lead_painel || '', estrelas: Math.max(0, Math.min(5, +c.estrelas || 0)), int_n: +c.interessados_n || 0, situacao: c.situacao || 'livre', coletado_em: c.coletado_em || '', end: endCapt(c), foto_id: FOTO_CAPT.test(String(c.foto_id || '')) ? String(c.foto_id) : '' }));
  const PRS = { meu: 0, outro: 1, livre: 2 }, UM = new Map();   // imoveis-ofertas: um por imóvel; vale a cópia de quem o tem (distribuído)
  L0.forEach((x) => { const a = UM.get(x.id); if (!a) { UM.set(x.id, x); return; } const n = Math.max(a.int_n, x.int_n); if ((PRS[x.situacao] ?? 3) < (PRS[a.situacao] ?? 3)) { x.int_n = n; UM.set(x.id, x); } else a.int_n = n; });
  const L = [...UM.values()];
  // varredura-r2 (C04): "vivos" = o que ainda está no A CAPTAR ou já é do corretor. O cruzamento com os clientes usa só eles;
  // itens e porId seguem completos para a ficha do proprietário e o histórico.
  const vivos = captVivos(L);
  CAPTC = { d: S.capt, a: S.acap, ctx: { itens: L, vivos, porId: new Map(L.map((x) => [x.id, x])), empPorId: new Map(), empDaCampanha: () => null } };
  if (S.capt && typeof S.capt === 'object') CAPTC_W.set(S.capt, CAPTC);
  return CAPTC.ctx;
}
// só perfil com bairro: sem bairro, o cruzamento casaria com todos os captados. Captado sem tipo fica de fora, e comercial ou rural
// só entra para perfil que pede esse tipo (o motor deixa passar item sem família, e cliente sem tipo é residencial)
const TIPO_RES = new Set(['Apartamento', 'Casa', 'Cobertura', 'Terreno']);
const tipoServe = (p, it) => { if (!it.tipo) return false; if (TIPO_RES.has(it.tipo)) return true; const pt = String(p.tipo || '').toLowerCase(); return !!pt && pt.includes(it.tipo.toLowerCase().slice(0, 5)); };
function captDoPerfil(p, max) { if (!p || !(p.bairros || []).length || !S.prontos.has('capt')) return []; try { const cx = ctxCapt(); return OP.casar(p, { ...cx, itens: cx.vivos }, { max: (max || 20) * 3, relaxa: false, folga: 0.2 }).filter((x) => tipoServe(p, x.it)).slice(0, max || 20).map((x) => Object.assign({}, x, { alerta: '' })); } catch (e) { return []; } }
const nCaptAcao = (o) => (o.capt || []).filter((x) => x.it.situacao !== 'outro').length;
function pedidoCapt(lead) { return Object.entries(S.sol || {}).find(([sid, s]) => s.tipo === 'captacao' && s.capt_id === lead && statusDe(sid, s) === 'pendente') || null; }
// aprovado no painel pela diretoria e ainda não entregue pela rodada das 7h43 (05/11/2026)
function captAprovada(lead) { return Object.entries(S.sol || {}).find(([sid, s]) => s.tipo === 'captacao' && s.capt_id === lead && statusDe(sid, s) === 'aprovada' && (S.decisoes[sid] || {}).entrega === 'pendente') || null; }
let INTC = { k: null, m: null };
// clientes deste corretor (em aberto, lado procura) que procuram um imóvel como cada captado
function interessadosCapt() {
  const k = [S.leads, S.capt, S.vitrine, S.catalogo, S.meus, S.acap];
  if (INTC.m && INTC.k.every((v, i) => v === k[i])) return INTC.m;
  const m = new Map();
  Object.entries(S.leads).forEach(([id, l]) => { if (!abertaL(l) || ladoDe(l) === 'tem') return; const o = opsCache(id, l); (o.capt || []).forEach((x) => { const a = m.get(x.it.id) || []; a.push({ id, nome: l.nome || 'Sem nome' }); m.set(x.it.id, a); }); });
  INTC = { k, m }; return m;
}
// aluguel em valor cheio (R$ 1.900), venda abreviada (R$ 1,2 mi)
const valCapt = (fin, v) => (!+v ? '' : fin === 'Locação' ? brl(+v) : curtoBRL(+v));
const descCapt = (it) => [it.fin, it.tipo, it.bairro, it.dorm ? it.dorm + ' dorm.' : '', it.area ? Math.round(it.area) + ' m²' : '', valCapt(it.fin, it.valor)].filter(Boolean).join(' · ');
// endereço do imóvel a captar (08/11/2026, fatia 3): o mesmo do A CAPTAR — empreendimento · rua, nº — unidade · CEP.
// Só chega ao painel para o imóvel que o A CAPTAR lista ou que é do próprio corretor (regra da Entrega das 7h43).
function endCapt(v) {
  if (!v) return '';
  const s = (x) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, 160), c = s(v.cep).replace(/\D/g, '');
  const p = [s(v.empreendimento), s(v.rua)].filter(Boolean);
  if (c) p.push('CEP ' + (c.length === 8 ? c.slice(0, 5) + '-' + c.slice(5) : c));
  return p.join(' · ');
}
const endHtml = (e, cls) => e ? `<div class="acf-end${cls ? ' ' + cls : ''}">📍 <span data-sens>${esc(e)}</span></div>` : '';
// A CAPTAR nos painéis (08/11/2026): estado público das travas em acaptar/estado, gravado 1x por dia pela rotina.
// Chaves = id do captado neste painel. Nunca traz nome, telefone ou link do proprietário (esses ficam no A CAPTAR, só a quem travou).
const ACAP_URL = 'https://claude.ai/artifact/5EWiW6wzYfgrbjh4vKW6fh';
const acapUrl = () => 'index.html?aba=acaptar';
const acapTrava = (lead) => { const x = ((S.acap || {}).travas || {})[lead]; return x && x.uid ? x : null; };
const acapNaBase = (lead) => !!(((S.acap || {}).base || {})[lead]);
const acapNoCaptei = (lead) => !!(((S.acap || {}).captei || {})[lead]);
// 08/11/2026 (Cleiton): "por você" é do DONO do painel (ou do corretor do "Ver como"), não de quem está olhando —
// o diretor que abre o painel de outro não vê as travas dele como se fossem do corretor.
const acapPn = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().split(/\s+/)[0].replace(/(.)\1+/g, '$1') || '';   // Kamily = Kamilly, Nicolas = Nicollas
const acapDono = () => { if (S.gestor && S.verComo && S.verComo !== 'todos') return { slug: S.verComo, nome: gCurto(S.verComo) }; const i = S.info || {}; return { slug: i.slug || '', nome: i.saudacao || i.corretor || '' }; };
const acapEhMinha = (x) => { if (!x) return false; if (window.VIVERE_PONTE && x.uid && S.uid && !S.gestor && !S.ehDono) return x.uid === S.uid;   /* trocas-usabilidade-f2 (Lucas #10) */ const d = acapDono(); if (x.chave && d.slug) return x.chave === d.slug || (!!x.nome && acapPn(x.nome) === acapPn(d.nome)); if (x.nome && d.nome) return acapPn(x.nome) === acapPn(d.nome); return !!S.uid && x.uid === S.uid; };
const acapDaFoto = () => { const v = Object.values((S.G || {}).acapg || {}).filter((x) => x && x.travas); return v.length ? v.reduce((a, x) => ({ ...a, ...x, travas: { ...(a.travas || {}), ...x.travas } }), {}) : null; };
const acapNi = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
const acapDoSlug = (slug) => { const tv = ((S.acap || {}).travas) || {}, nm = acapPn(gCurto(slug)), rep = gPaineis().filter((p) => acapPn(gCurto(p.slug)) === nm).length > 1, ni = acapNi(gNome(slug)); return Object.values(tv).filter((x) => x && x.uid && (x.chave ? x.chave === slug : (!!x.nome && (rep ? acapNi(x.nome) === ni : acapPn(x.nome) === nm)))).length; }; /* trocas-f5j */
const acapMinhas = () => !S.acap ? [] : Object.entries(S.acap.travas || {}).filter(([, x]) => x && x.uid && acapEhMinha(x)).map(([lead, x]) => ({ ...x, lead }));
const acapVolta = () => { try { sessionStorage.setItem('painel.volta', location.pathname.split('/').pop() + location.search); } catch (e) {} };
const linkAcap = (rot, cls) => `<a class="${cls || 'b'}" href="${escUrl(acapUrl())}" data-acapvai>${rot}</a>`;
const linkAcapCod = (lead, rot, cls) => { const c = acapCod(lead); return `<a class="${cls || 'b'}" href="${escUrl(c ? 'index.html?cod=' + c : acapUrl())}" data-acapvai>${rot}</a>`; };
document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-acapvai]')) acapVolta(); }, true);
const fotoCapt = (it) => it.foto_id ? `<img class="acap-foto" src="${esc(fotoCaptUrl(it.foto_id))}" alt="Foto do imóvel" loading="lazy">` : '';
function blocoAcapMinhas() {
  const M = acapMinhas(); if (!M.length) return '';
  const C = ctxCapt().porId;
  return `<div class="painel acap-minhas"><h3 style="margin:0 0 6px">🎯 Em captação por mim (${M.length})</h3>${M.map((x) => { const c = C.get('C:' + x.lead) || {}; const desc = [c.tipo || x.tipo, c.bairro || x.bairro, c.fin || x.fin].filter(Boolean).join(' · ') || 'Imóvel'; const val = +(c.valor || x.valor) || 0;
    return `<div class="acap-l">${fotoCapt(c)}<div><b>${esc(desc)}</b>${val ? ` · <span data-sens>${esc(brl(val))}</span>` : ''}${endHtml(c.end || endCapt(x))}<div class="peq mut">desde ${x.desde ? esc(dt(x.desde)) : '—'}${x.vence ? ' · trava até ' + esc(dt(x.vence)) : ''}</div></div></div>`; }).join('')}
    <div class="linha" style="margin-top:8px">${linkAcap('Abrir Minhas captações no A CAPTAR', 'b p')}</div><p class="peq mut" style="margin:6px 0 0">Nome, telefone e link do anúncio ficam no A CAPTAR, só para você. A trava vence em 3 dias sem contato registrado lá.</p></div>`;
}
(function () { const st = document.createElement('style'); st.textContent = '.acf-lista{container-type:inline-size;display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:10px}.op-tem.acf{display:grid;gap:8px 14px;grid-template-columns:minmax(0,1fr);grid-template-areas:\'foto\' \'tit\' \'end\' \'campos\' \'int\' \'acoes\';align-items:start}.acf>.acf-foto{grid-area:foto}.acf>.acf-tit{grid-area:tit}.acf>.acf-campos{grid-area:campos}.acf>.acf-end{grid-area:end}.acf>.acf-int{grid-area:int}.acf>.acoes{grid-area:acoes;margin:0}.acf-foto{display:flex;flex-direction:column;gap:2px;align-items:center;justify-content:center;aspect-ratio:16/9;border-radius:8px;background:var(--soft);border:1px solid var(--line);overflow:hidden;font-size:26px;text-align:center}.acf-foto .peq{font-size:11px;line-height:1.2;padding:0 6px}.acf-foto.sem{aspect-ratio:auto;flex-direction:row;gap:6px;padding:6px 8px;font-size:18px;justify-content:flex-start}.acf-foto img{width:100%;height:100%;object-fit:cover;display:block}.acf-tit{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;min-width:0}.acf-end{flex-basis:100%;min-width:0;font-size:13px;line-height:1.35;color:var(--muted);overflow-wrap:anywhere}.op-capt .acf-end,.op-perfil .acf-end,.acap-l .acf-end{margin-top:2px}.acf-campos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px 12px;font-size:14px}.acf-campos>div{min-width:0;overflow-wrap:break-word}.acf-campos .r{display:block;font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}.acf .acoes .b{width:100%;justify-content:center}@container (min-width:560px){.op-tem.acf{grid-template-columns:160px minmax(0,1fr);grid-template-areas:\'foto tit\' \'foto end\' \'foto campos\' \'int int\' \'acoes acoes\'}.acf-foto,.acf-foto.sem{aspect-ratio:4/3;flex-direction:column;justify-content:center;font-size:26px}.acf .acoes .b{width:auto}}@container (min-width:980px){.op-tem.acf{grid-template-columns:112px minmax(190px,1.1fr) minmax(0,3fr) minmax(220px,.9fr);grid-template-areas:\'foto tit campos acoes\' \'foto end end acoes\' \'foto int int acoes\';align-items:center;padding:10px 14px}.acf-campos{grid-template-columns:repeat(5,minmax(min-content,1fr)) minmax(0,1.7fr)}.acf>.acoes{justify-content:flex-end;flex-direction:column;align-items:flex-end}}.acap-foto{display:block;width:100%;max-height:180px;object-fit:cover;border-radius:8px;margin:6px 0;border:1px solid var(--line)}.acap-minhas{border-left:4px solid var(--brass,var(--accent))}.acap-l{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;padding:6px 0;border-top:1px solid var(--line)}.acap-l .acap-foto{max-height:120px}@media(min-width:561px){.acap-l{grid-template-columns:140px minmax(0,1fr);align-items:center}.acap-l:not(:has(img)){grid-template-columns:minmax(0,1fr)}}'; document.head.appendChild(st); })();
function acaoCapt(it, cliId) {
  if (it.situacao === 'meu') return it.lead_painel && S.leads[it.lead_painel] ? `<button class="b p" type="button" data-lead="${esc(it.lead_painel)}">Abrir o proprietário</button><span class="peq mut">distribuído a você</span>` : '<span class="peq mut">Distribuído a você: o proprietário entra em Meus leads na próxima entrega.</span>';
  if (it.situacao === 'outro') return '<span class="peq mut">Outro corretor da Vivere já está captando este imóvel. Não oferte.</span>';
  const ped = pedidoCapt(it.lead);
  if (ped) return `<span class="pill media">⚡ Captação pedida em ${dt(ped[1].enviado_em || ped[1].criado_em)} · aguardando a diretoria</span>`;
  if (captAprovada(it.lead)) return '<span class="pill ok">⚡ Captação aprovada · o proprietário chega em Meus leads na entrega das 7h43</span>';
  const tv = acapTrava(it.lead);
  if (tv) return acapEhMinha(tv) ? `<span class="pill ok">🎯 Em captação por você${tv.vence ? ' · até ' + esc(dt(tv.vence)) : ''}</span>${linkAcapCod(it.lead, 'Abrir a captação')}` : `<span class="peq mut">🎯 Em captação por ${esc(tv.nome || 'outro corretor')}. Não oferte.</span>`;
  if (acapNaBase(it.lead)) return linkAcapCod(it.lead, '🎯 Captar', 'b p');
  if (acapNoCaptei(it.lead)) return linkAcapCod(it.lead, '🎯 Pedir o Captei (1 Capcoin)', 'b p');
  return `<button class="b p" type="button" data-captpede="${esc(it.lead)}|${esc(cliId || '')}">⚡ Captar este imóvel primeiro</button>`;
}
// imóvel captado no cruzamento de quem procura: selo, sem Ofertar, sem link do anúncio de terceiro
function htmlCapt(leadId, x) {
  const it = x.it, fat = [it.dorm ? it.dorm + ' dorm.' : '', it.area ? Math.round(it.area) + ' m²' : ''].filter(Boolean).join(' · ');
  const quem = it.situacao === 'meu' ? 'distribuído a você' : it.situacao === 'outro' ? 'com outro corretor' : 'ainda sem corretor';
  return `<div class="op-capt"><div class="selo-na">${SELO_NA}</div>
    <div class="l1"><b>${esc(it.tipo || 'Imóvel')} · ${esc(it.bairro || '')}</b><span class="peq mut">${esc(it.fin || '')}${fat ? ' · ' + esc(fat) : ''}</span><span class="v">${valCapt(it.fin, it.valor) || '—'}</span></div>${endHtml(it.end)}
    ${x.motivos && x.motivos.length ? `<div class="chips2">${x.motivos.map((m) => `<span>${esc(m)}</span>`).join('')}</div>` : ''}
    <div class="gatilho">⚡ Proprietário anuncia direto (${quem}). Capte este imóvel primeiro: não oferte antes de agenciar.</div>
    <div class="acoes">${acaoCapt(it, leadId)}</div></div>`;
}
// ficha do proprietário (lead 🏠 TEM distribuído a este corretor): imóvel que tem e quem procura um imóvel assim
function fichaTem(id, l) {
  const c = capDe(l) || {}, it = ctxCapt().itens.find((x) => x.lead_painel === id) || null, ints = it ? (interessadosCapt().get(it.id) || []) : [], n = Math.max(ints.length, +c.interessados_n || 0);
  return `<div class="op-perfil" style="margin-top:8px"><div><b>Imóvel que tem:</b> ${esc((it ? descCapt(it) : '') || c.imovel_tem || c.imovel || (pfCheio(l.perfil) ? pfDesc(l.perfil) : '') || 'ainda sem dados: preencha tipo, bairro e valor nos dados do lead')}</div>${it ? endHtml(it.end) : ''}<div class="selo-na">${SELO_NA}</div>
    <div class="peq">Capte antes de ofertar: agenciado, o imóvel entra no site e nas Ofertas dos clientes.</div></div>
    ${n ? `<div class="op-int" style="margin-top:8px"><b>👥 ${n} cliente${n === 1 ? ' procura' : 's procuram'} um imóvel assim</b>${ints.map((y) => `<button class="copiar" type="button" data-lead="${esc(y.id)}">${esc(y.nome)}</button>`).join('')}${n > ints.length ? `<span class="mut peq">${ints.length ? 'e ' + (n - ints.length) + ' de outros corretores' : 'clientes de toda a Vivere'}: o roteiro da 1ª mensagem já cita.</span>` : ''}</div>` : '<p class="mut peq" style="margin:8px 0 0">Nenhum cliente com perfil parecido agora.</p>'}`;
}
// imoveis-ofertas (22/11/2026, Cleiton): Vendedores e locadores contam um por imóvel e só os que estão no A CAPTAR
// (disponíveis, Captei ou em captação) ou distribuídos ao corretor. Sem a lista do A CAPTAR no painel, valem todos.
function capTem() { return ctxCapt().vivos; }
function captVivos(L) {
  const A = S.acap;
  if (!A || !A.base || !Object.keys(A.base).length) return L;
  const no = (k) => acapNaBase(k) || acapNoCaptei(k) || !!acapTrava(k);
  const F = L.filter((it) => it.situacao === 'meu' || no(it.k) || no(it.lead));
  return F.length || !L.length ? F : L;   // nenhuma chave casou: lista do A CAPTAR de outro formato; não esconde tudo
}
const LEG_OP = '<div class="op-leg"><div><b>🔎 Compradores e locatários</b>: cada cliente com os imóveis que combinam com o que ele procura. <b>🏠 Vendedores e locadores</b>: cada imóvel não captado com os clientes que procuram um assim.</div><div><span class="selo-cap">🟢 PAUTA</span> imóvel nosso (site, lançamento ou agenciamento): pode ofertar. <span class="selo-nao">🟠 A CAPTAR</span> proprietário anuncia direto: capte antes de ofertar.</div></div>';
function ladosOp() {
  const nProc = Object.values(S.leads).filter((l) => ladoDe(l) !== 'tem' && abertaL(l)).length, nTem = capTem().length;
  return `<div class="chips op-lados" role="group" aria-label="Lado"><button type="button" data-oplado="procura" aria-pressed="${S.opLado !== 'tem'}">🔎 Compradores e locatários<span class="op-l2">&nbsp;→ imóveis para oferecer</span>&nbsp;(${nProc})</button><button type="button" data-oplado="tem" aria-pressed="${S.opLado === 'tem'}">🏠 Vendedores e locadores<span class="op-l2">&nbsp;→ clientes interessados</span>&nbsp;(${nTem})</button></div>`;
}
// subaba "Para quem tem": imóveis captados com os clientes deste corretor que procuram um imóvel assim (a ★ sobe)
function vOportTem() {
  const I = interessadosCapt(), est = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
  const L0 = capTem().map((it) => { const ints = I.get(it.id) || [], n = Math.max(ints.length, it.situacao === 'meu' ? it.int_n : 0); return { id: it.id, it, ints, n, ef: Math.min(5, it.estrelas + (n >= 3 ? 2 : n ? 1 : 0)) }; });
  const busca = !!qDe(), nCom = L0.filter((x) => x.n).length;
  const fO = BA.filtra(L0, qDe(), (x) => ({ txt: [x.it.fin, x.it.tipo, x.it.bairro, x.it.end, PAPEL_CAPT[x.it.papel], ...x.ints.map((y) => y.nome)].filter(Boolean).join(' · '), docs: [], valores: [x.it.valor], nums: { dorm: x.it.dorm } }));
  qInfo(fO, 'imóveis não captados');
  let L = busca ? fO.lista : S.opTem === 'todos' ? L0 : L0.filter((x) => x.n);
  const ORD = { n: ['Interessados', (x) => x.n], ef: ['★', (x) => x.ef], valor: ['Valor', (x) => +x.it.valor || null], coletado: ['Coletado', (x) => x.it.coletado_em || null] }, o = ORD[S.opTemOrd.k] ? S.opTemOrd : { k: 'n', d: -1 };
  if (!fO.ativo) L = L.slice().sort((a, b) => { const va = ORD[o.k][1](a), vb = ORD[o.k][1](b); if (va == null || vb == null) return va == null && vb == null ? b.ef - a.ef : va == null ? 1 : -1; return (va < vb ? -1 : va > vb ? 1 : 0) * o.d || b.ef - a.ef; });
  const POR = 30, V = S.opTemMais || busca ? L : L.slice(0, POR);
  const card = ({ it, ints, n, ef, _ba }) => { const sobe = ef - it.estrelas, tv = acapTrava(it.lead);
    const sit = tv ? (acapEhMinha(tv) ? 'em captação por você' : 'em captação por ' + (tv.nome || 'outro corretor')) : it.situacao === 'meu' ? 'distribuído a você' : it.situacao === 'outro' ? 'com outro corretor' : 'sem corretor';
    const campo = (r, v, sens) => `<div><span class="r">${r}</span>${sens ? `<span data-sens>${v}</span>` : v}</div>`;
    return `<article class="painel op-tem acf"><div class="acf-foto${it.foto_id ? '' : ' sem'}">${it.foto_id ? `<img src="${esc(fotoCaptUrl(it.foto_id))}" alt="Foto do imóvel" loading="lazy">` : '<span aria-hidden="true">🏠</span><span class="peq mut">sem foto</span>'}</div>
      <div class="acf-tit"><span class="pill lado-tem">🏠 ${esc(PAPEL_CAPT[it.papel] || 'Proprietário')}</span><b>${esc(it.tipo || 'Imóvel')} · ${esc(it.bairro || '')}</b><span class="estr" title="${esc(it.estrelas + ' de 5' + (sobe > 0 ? ' · +' + sobe + ' por clientes interessados' : ''))}">${est(ef)}${sobe > 0 ? ' ↑' : ''}</span>${_ba ? `<span class="ba-hit">${esc(_ba)}</span>` : ''}<span class="selo-na">${SELO_NA}</span></div>${endHtml(it.end)}
      <div class="acf-campos">${campo('Negócio', esc(it.fin || '—'))}${campo('Valor', esc(it.valor ? valCapt(it.fin, it.valor) : '—'), true)}${campo('Dorm.', esc(it.dorm != null ? String(it.dorm) : '—'))}${campo('Área', esc(it.area ? Math.round(it.area) + ' m²' : '—'))}${campo('Coletado', esc(it.coletado_em ? dt(it.coletado_em) : '—'))}${campo('Situação', esc(sit))}</div>
      <div class="acf-int">${n ? `<div class="op-int"><b>👥 ${n} cliente${n === 1 ? ' procura' : 's procuram'} um imóvel assim</b>${ints.slice(0, 8).map((y) => `<button class="copiar" type="button" data-lead="${esc(y.id)}">${esc(y.nome)}</button>`).join('')}${ints.length > 8 ? `<span class="mut peq">e mais ${ints.length - 8}</span>` : ''}${n > ints.length ? `<span class="mut peq">${ints.length ? 'e ' + (n - ints.length) + ' de outros corretores' : 'clientes de toda a Vivere'}</span>` : ''}</div>` : '<p class="mut peq" style="margin:0">Nenhum cliente seu com perfil parecido agora.</p>'}</div>
      <div class="acoes">${acaoCapt(it, ints[0] ? ints[0].id : '')}</div></article>`; };
  let r = `<section class="sec"><div class="linha" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><h2>Ofertas</h2></div>
    ${LEG_OP}<p class="peq mut" style="margin:0">Imóveis <b>🟠 não captados</b>: proprietários localizados pela Vivere que anunciam direto. Quando um cliente seu procura um imóvel assim, a ★ sobe. Não se oferta: <b>⚡ Captar este imóvel primeiro</b> pede o lead à diretoria, e o telefone do proprietário chega em Meus leads quando ele for distribuído a você.${S.acap ? ' Com <b>🎯 A CAPTAR</b>, você trava o imóvel na hora e recebe o contato lá; sem telefone, o Captei (1 Capcoin) também se pede por lá.' : ''}</p>${ladosOp()}${blocoAcapMinhas()}
    ${busca ? '<p class="mut peq" style="margin:0">Com a busca, a lista procura em todos os imóveis não captados e nos seus clientes.</p>' : `<div class="chips" role="group" aria-label="Filtrar"><button type="button" data-optem="com" aria-pressed="${S.opTem !== 'todos'}">Com clientes interessados (${nCom})</button><button type="button" data-optem="todos" aria-pressed="${S.opTem === 'todos'}">Todos (${L0.length})</button></div>`}
    <div class="chips op-ord" role="group" aria-label="Ordenar por"><span class="mut peq">Ordenar por</span>${Object.entries(ORD).map(([k, [t]]) => `<button type="button" data-optemord="${k}" aria-pressed="${o.k === k}">${t}${o.k === k ? (o.d > 0 ? ' ▲' : ' ▼') : ' ↕'}</button>`).join('')}</div>`;
  if (!S.prontos.has('capt')) return r + '<div class="painel vazio">Carregando os imóveis não captados…</div></section>';
  if (!V.length) r += `<div class="painel vazio">${!L0.length ? 'Nenhum imóvel não captado ainda. A diretoria coleta toda semana.' : busca ? 'Nenhum imóvel não captado atende à busca.' : 'Nenhum imóvel não captado com cliente seu interessado agora. Veja "Todos".'}</div>`;
  else r += `<div class="op-tem-grade acf-lista">${V.map(card).join('')}</div>`;
  if (L.length > POR && !busca) r += `<button class="copiar" type="button" data-optemmais="1">${S.opTemMais ? 'Mostrar menos' : `Mostrar mais ${L.length - V.length}`}</button>`;
  return r + '<p class="status">Imóvel 🟠 não captado não é anúncio da Vivere: capte antes de falar dele com o cliente.</p></section>';
}
// corpo da solicitação de captação (gaveta da aba Solicitações)
// Corretor anunciante (01/11/2026, fatia 2): depois do contato, o corretor avisa que o lead de captação é corretor ou imobiliária.
// Grava solicitacoes tipo 'corretor_anunciante'; a entrega diária registra o telefone no cadastro do HUB e devolve 'aprovada'.
function pedidoCorAnun(id) { return Object.entries(S.sol || {}).find(([sid, s]) => s.tipo === 'corretor_anunciante' && s.lead_painel === id && !['cancelada', 'recusada'].includes(statusDe(sid, s))) || null; }
function blocoCorAnun(id, l) {
  if (!capDe(l) || S.ehDono) return '';
  const p = pedidoCorAnun(id), st = p ? statusDe(p[0], p[1]) : '';
  const corpo = st === 'aprovada' ? '<p style="margin:0">🏷️ Registrado como <b>corretor anunciante</b>. Os anúncios deste telefone chegam marcados à diretoria e não são distribuídos.</p>'
    : p ? `<p style="margin:0">🏷️ Você avisou em ${dt(p[1].enviado_em || p[1].criado_em)} que é corretor ou imobiliária. A diretoria registra na próxima entrega, e o lead sai de Meus leads como Perdido.</p><div class="linha" style="margin-top:8px"><button class="b" type="button" data-cancelar="${esc(p[0])}">Cancelar aviso</button></div>`
    : `<p style="margin:0"><b>É corretor ou imobiliária?</b> Se no contato você viu que o anúncio não é do proprietário, avise a diretoria: o telefone entra no cadastro de corretores anunciantes e os próximos anúncios dele já chegam marcados.</p><div class="linha" style="margin-top:8px"><button class="b" type="button" data-coranun="${esc(id)}">🏷️ É corretor ou imobiliária</button></div>`;
  return `<div class="painel peq">${corpo}</div>`;
}
function captSolCorpo(s, dc) {
  const c = (S.capt || {})[s.capt_id] || null;
  return `<div class="op-capt"><div class="selo-na">${SELO_NA}</div><div><b>${esc(s.imovel || s.ref || 'Imóvel captado')}</b></div>${s.cliente_nome ? `<div class="peq">Cliente que procura um imóvel assim: <b>${esc(s.cliente_nome)}</b></div>` : ''}
    <div class="peq">${c && c.situacao === 'meu' ? 'Distribuído a você: o proprietário está em Meus leads.' : c && c.situacao !== 'outro' && dc && dc.status === 'aprovada' && dc.entrega === 'pendente' ? 'Captação aprovada pela diretoria: o proprietário chega em Meus leads, com telefone e roteiro, na entrega das 7h43.' : c && c.situacao === 'outro' ? 'A diretoria distribuiu este imóvel a outro corretor.' : 'A diretoria decide a captação e distribui o lead. O telefone do proprietário chega em Meus leads quando ele for distribuído a você.'}</div></div>`;
}

/* ---------- Demandas: núcleo comum do HUB e dos painéis dos corretores (31/10/2026, pedido do Cleiton) ----------
   "Procura-se apartamento de 2 dormitórios no Campeche até R$ 1,5 mi": cada demanda é registrada no HUB ou num painel e fica
   visível para toda a imobiliária. Cada artefato grava no próprio banco (coleções `demandas` e `demandas_pedidos`, mesmo formato
   nos dois); a tarefa agendada de hora em hora junta as cópias (vence o maior atualizado_em; empate fica com a encerrada).
   Doc de `demandas/<id>`: {finalidade: 'Compra'|'Locação anual'|'Temporada', tipo, bairros:[], dorm_min, suites_min, vagas_min, area_min, area_max (m²),
   valor_min, valor_max (os mínimos e máximos são opcionais; valor_min, suites_min, vagas_min e área desde 05/11/2026), obs, autor, autor_id,
   origem: 'hub'|'painel:<slug>', criado_em, atualizado_em, expira_em (AAAA-MM-DD, criado/renovado + 30 dias), status: 'ativa'|'encerrada',
   encerrada_por, encerrada_em, historico:[{em, por, acao}] (últimos 10)}. id = 'd-' + data base36 + 4 aleatórios + '-' + origem.
   Doc de `demandas_pedidos/<id>`: {demanda_id, texto, autor, autor_id, origem, criado_em, atualizado_em, status: 'aberto'|'atendido', atendido_por}.
   Quem edita, renova e encerra: o autor e a diretoria. Os demais pedem alteração. O banco entrega docs congelados: só cópias.
   cfg: {ns, eu(), docs(), pedidos(), carregado(), grava(col,id,doc)→Promise<bool>, pede(), ctx(), casar(p,ctx,opt), bairros(),
         itemHtml(it), autorHtml(d)? (corretor como link), filtraBusca(lista)?, bloqueioNova()? (texto = "+ Nova demanda" desabilitado), aviso(msg), btn, btnP, nota} */
const DEM_NUCLEO = (cfg) => {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FINS = ['Compra', 'Locação anual', 'Temporada'];
  const TIPOS = ['Apartamento', 'Casa', 'Cobertura', 'Terreno', 'Sala/comercial', 'Outro'];
  const VALID_DIAS = 30;
  const pad = (n) => String(n).padStart(2, '0');
  const agora = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 19); };
  const hoje = () => agora().slice(0, 10);
  const maisDias = (iso, n) => { const d = new Date(String(iso).slice(0, 10) + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const diasAte = (iso) => Math.round((new Date(String(iso).slice(0, 10) + 'T12:00:00') - new Date(hoje() + 'T12:00:00')) / 864e5);
  const dt = (s) => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : '—'; };
  const curto = (v) => { v = +v; if (!v) return ''; if (v >= 1e6) return 'R$ ' + (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' mi'; if (v >= 1e3) return 'R$ ' + (v / 1e3).toLocaleString('pt-BR', { maximumFractionDigits: v < 1e5 ? 1 : 0 }) + ' mil'; return 'R$ ' + v.toLocaleString('pt-BR'); };
  // "1,5 mi", "800 mil", "R$ 950.000", "1500000" → número
  const lerValor = (s) => { const t = String(s || '').toLowerCase().replace(/r\$|\s/g, ''); if (!t) return null; const m = t.match(/^(\d[\d.]*(?:,\d+)?)(mi|milh[oõ]es|milh[aã]o|mil|k)?$/); if (!m) return null;
    let n = m[1]; n = n.includes(',') ? +n.replace(/\./g, '').replace(',', '.') : /^\d{1,3}(\.\d{3})+$/.test(n) ? +n.replace(/\./g, '') : +n; if (!isFinite(n)) return null;
    const u = m[2] || ''; if (!u && n < 100) return null; // "1,2" sem unidade é ambíguo: pedir "1,2 mi" ou o valor cheio
    if (u === 'mil' || u === 'k') n *= 1e3; else if (/^mi/.test(u)) n *= 1e6; return n > 0 ? Math.round(n) : null; };
  const fmtValor = (v) => (v ? Number(v).toLocaleString('pt-BR') : '');
  const novoId = (eu) => 'd-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + '-' + String(eu.id || 'x').replace(/[^a-z0-9-]/gi, '').slice(0, 24);
  const ativa = (d) => d.status === 'ativa' && String(d.expira_em || '') >= hoje();
  const expirada = (d) => d.status === 'ativa' && String(d.expira_em || '') < hoje();
  const lista = () => Object.entries(cfg.docs() || {}).filter(([, d]) => d && typeof d === 'object').map(([id, d]) => Object.assign({}, d, { _id: id }));
  const pedidos = () => Object.entries(cfg.pedidos() || {}).filter(([, p]) => p && typeof p === 'object').map(([id, p]) => Object.assign({}, p, { _id: id }));
  const pode = (d) => { const eu = cfg.eu(); return !!eu.diretoria || (!!eu.id && d.autor_id === eu.id); };
  const bairrosTxt = (b) => { b = Array.isArray(b) ? b : []; return b.length <= 3 ? b.join(', ') : b.slice(0, 2).join(', ') + ' e mais ' + (b.length - 2); };
  // colunas (05/11/2026): Cômodos = mínimos de dormitórios, suítes e vagas; m² e Valor = mínimo–máximo
  const n0 = (v) => (v == null || v === '' ? null : +v || null);
  const plural = (n, s, p) => n + '+ ' + (n > 1 ? p : s);
  const comodosTxt = (d) => [n0(d.dorm_min) ? plural(+d.dorm_min, 'dorm', 'dorm') : '', n0(d.suites_min) ? plural(+d.suites_min, 'suíte', 'suítes') : '', n0(d.vagas_min) ? plural(+d.vagas_min, 'vaga', 'vagas') : ''].filter(Boolean).join(' · ');
  const faixa = (a, b, f, un) => { a = n0(a); b = n0(b); return a && b ? f(a) + ' – ' + f(b) + un : a ? 'a partir de ' + f(a) + un : b ? 'até ' + f(b) + un : ''; };
  const areaTxt = (d) => faixa(d.area_min, d.area_max, (v) => v.toLocaleString('pt-BR'), ' m²');
  const valorTxt = (d) => faixa(d.valor_min, d.valor_max, curto, '');
  const tipoTxt = (d) => (d.tipo && d.tipo !== 'Outro' ? d.tipo : 'Imóvel');
  const autor = (d) => { if (cfg.autorHtml) { try { const h = cfg.autorHtml(d); if (h) return h; } catch (e) {} } return esc(d.autor || '—'); };
  function resumo(d) {
    const p = [tipoTxt(d), comodosTxt(d), bairrosTxt(d.bairros), areaTxt(d), valorTxt(d)].filter(Boolean);
    return 'Procura-se ' + p.join(', ') + (d.finalidade ? ' — ' + d.finalidade : '');
  }
  // perfil no formato do motor das Oportunidades (OP.casar)
  const perfil = (d) => ({ fin: d.finalidade === 'Compra' ? 'Venda' : d.finalidade === 'Temporada' ? 'Temporada' : d.finalidade ? 'Locação' : '', tipo: d.tipo && d.tipo !== 'Outro' ? (d.tipo === 'Sala/comercial' ? 'Comercial' : d.tipo) : '',
    bairros: Array.isArray(d.bairros) ? d.bairros.slice() : [], vmax: n0(d.valor_max), vmin: n0(d.valor_min), dorm: n0(d.dorm_min), vagas: n0(d.vagas_min), amin: n0(d.area_min), amax: n0(d.area_max) });
  // área e suítes: o motor só pontua a área (com mínimo e máximo) e ignora suítes; aqui o corte é estrito (imóvel sem o dado continua na lista)
  const filtraExtra = (d, L) => { const a1 = n0(d.area_min), a2 = n0(d.area_max), s1 = n0(d.suites_min); if (!a1 && !a2 && !s1) return L;
    return L.filter((x) => { const it = (x && x.it) || {}, ar = +it.area || null, su = it.suites == null || it.suites === '' ? null : +it.suites;
      return !((ar && a1 && ar < a1) || (ar && a2 && ar > a2) || (su != null && s1 && su < s1)); }); };
  let MEMO = { ctx: null, m: new Map() };
  function atende(d) {
    let ctx = null; try { ctx = cfg.ctx(); } catch (e) { ctx = null; } if (!ctx) return null;
    if (MEMO.ctx !== ctx) MEMO = { ctx, m: new Map() };
    const sig = d._id + '|' + (d.atualizado_em || ''); if (MEMO.m.has(sig)) return MEMO.m.get(sig);
    let r = []; try { r = filtraExtra(d, cfg.casar(perfil(d), ctx, { max: 300, relaxa: false }) || []).slice(0, 20); } catch (e) { r = []; }
    MEMO.m.set(sig, r); return r;
  }
  // selo de novidade: demandas ativas de outras pessoas que este leitor ainda não viu (guardado no aparelho)
  const LS = cfg.ns + '.demandas.vistas';
  const lerVistas = () => { try { const v = JSON.parse(localStorage.getItem(LS) || '[]'); return new Set(Array.isArray(v) ? v : []); } catch (e) { return new Set(); } };
  const gravaVistas = (s) => { try { localStorage.setItem(LS, JSON.stringify([...s].slice(-500))); } catch (e) {} };
  let VISTAS = lerVistas(); const NOVAS_SESSAO = new Set();
  const novasIds = () => { const eu = cfg.eu(); return lista().filter((d) => ativa(d) && d.autor_id !== eu.id && !VISTAS.has(d._id)).map((d) => d._id); };
  const novas = () => novasIds().length;
  const pedAbertos = () => { const P = pedidos().filter((p) => p.status === 'aberto'), D = cfg.docs() || {}; return P.filter((p) => D[p.demanda_id] && pode(Object.assign({}, D[p.demanda_id]))); };

  const F = { fin: '', sit: 'ativas', minhas: false, pedidos: false, ord: { k: 'data', dir: -1 }, abertos: {}, conf: '', salvando: false };
  const ROT_ORD = { demanda: 'Demanda', finalidade: 'Finalidade', bairros: 'Bairros', comodos: 'Cômodos', area: 'm²', valor: 'Valor', autor: 'Corretor', data: 'Data', validade: 'Validade' };
  const ORD_TXT = ['demanda', 'finalidade', 'bairros', 'autor', 'validade'];   // texto e validade começam do menor (A–Z, vence antes)
  const txo = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const CH_ORD = { demanda: (d) => txo(tipoTxt(d)), finalidade: (d) => txo(d.finalidade), bairros: (d) => txo((d.bairros || [])[0]), comodos: (d) => (n0(d.dorm_min) || 0) * 100 + (n0(d.suites_min) || 0) * 10 + (n0(d.vagas_min) || 0),
    area: (d) => n0(d.area_min) || n0(d.area_max) || 0, valor: (d) => n0(d.valor_max) || n0(d.valor_min) || 0, data: (d) => d.criado_em || '', autor: (d) => txo(d.autor), validade: (d) => d.status === 'encerrada' ? '0' : d.expira_em || '' };
  const seta = (k) => (F.ord.k === k ? (F.ord.dir > 0 ? ' ▲' : ' ▼') : ' ↕');
  const B = (cls, attrs, txt) => `<button type="button" class="${cfg.btn}${cls ? ' ' + cls : ''}" ${attrs}>${txt}</button>`;

  function validade(d) {
    if (d.status === 'encerrada') return `<span class="dm-pill">encerrada ${dt(d.encerrada_em || d.atualizado_em)}</span>`;
    const n = diasAte(d.expira_em || hoje());
    if (n < 0) return `<span class="dm-pill dm-bad">expirou ${dt(d.expira_em)}</span>`;
    return `<span class="dm-pill${n <= 5 ? ' dm-warn' : ''}">até ${dt(d.expira_em)} · ${n === 0 ? 'vence hoje' : n + (n === 1 ? ' dia' : ' dias')}</span>`;
  }
  function acoes(d) {
    const p = pode(d), r = [];
    if (p) {
      r.push(B('', `data-dm-acao="editar" data-dm-id="${esc(d._id)}"`, 'Editar'));
      if (d.status === 'ativa') r.push(B('', `data-dm-acao="renovar" data-dm-id="${esc(d._id)}" title="Mais ${VALID_DIAS} dias a partir de hoje"`, 'Renovar'));
      if (d.status === 'ativa') r.push(B('', `data-dm-acao="encerrar" data-dm-id="${esc(d._id)}"`, F.conf === d._id ? 'Confirmar encerramento' : 'Encerrar'));
    } else r.push(B('', `data-dm-acao="pedir" data-dm-id="${esc(d._id)}"`, 'Pedir alteração'));
    const A = atende(d);
    r.push(B('', `data-dm-acao="atende" data-dm-id="${esc(d._id)}" aria-expanded="${!!F.abertos[d._id]}"`, A == null ? 'Imóveis que atendem (…)' : `Imóveis que atendem (${A.length}) ${F.abertos[d._id] ? '▲' : '▼'}`));
    return r.join('');
  }
  function detalhe(d) {
    const out = [];
    const P = pedidos().filter((x) => x.demanda_id === d._id && x.status === 'aberto');
    if (P.length) out.push(`<div class="dm-peds"><b>Pedidos de alteração (${P.length})</b>${P.map((x) => `<div class="dm-ped"><span>${esc(x.texto)}</span><span class="dm-mut">${esc(x.autor || '')} · ${dt(x.criado_em)}</span>${pode(d) ? B('', `data-dm-acao="atendido" data-dm-id="${esc(x._id)}"`, 'Marcar atendido') : ''}</div>`).join('')}</div>`);
    if (F.abertos[d._id]) {
      const A = atende(d);
      out.push(A == null ? '<p class="dm-mut">Carregando os imóveis…</p>' : A.length ? `<div class="dm-its">${A.map((x) => cfg.itemHtml(x.it, x)).join('')}</div>` : '<p class="dm-mut">Nenhum imóvel da carteira atende agora.</p>');
    }
    return out.join('');
  }
  const valorSens = (d) => (valorTxt(d) ? `<span data-sens>${esc(valorTxt(d))}</span>` : '');
  function linhaTab(d) {   // linha 1 = as colunas; linha 2 = observação e ações (largura inteira, sem apertar as colunas)
    const nv = NOVAS_SESSAO.has(d._id) ? ' <span class="dm-pill dm-novo">nova</span>' : '', det = detalhe(d);
    const td = (v, cls) => `<td${cls ? ` class="${cls}"` : ''}>${v || '—'}</td>`;
    return `<tr id="dm-${esc(d._id)}" class="dm-l1">${td(`<b>${esc(tipoTxt(d))}</b>${nv}`)}${td(esc(d.finalidade || ''))}${td(esc((d.bairros || []).join(', ')))}${td(esc(comodosTxt(d)))}${td(esc(areaTxt(d)), 'n')}${td(valorSens(d), 'n')}${td(autor(d))}${td(dt(d.criado_em), 'nw')}${td(validade(d))}</tr>`
      + `<tr class="dm-l2"><td colspan="9">${d.obs ? `<div class="dm-mut">${esc(d.obs)}</div>` : ''}<div class="dm-ac">${acoes(d)}</div></td></tr>${det ? `<tr class="dm-det"><td colspan="9">${det}</td></tr>` : ''}`;
  }
  function cartao(d) {
    const nv = NOVAS_SESSAO.has(d._id) ? ' <span class="dm-pill dm-novo">nova</span>' : '';
    const kv = (r, v) => (v ? `<span class="dm-kv"><i>${r}</i> ${v}</span>` : '');
    return `<div class="dm-card" id="dmc-${esc(d._id)}"><div><b>${esc(tipoTxt(d))}</b>${d.finalidade ? ' · ' + esc(d.finalidade) : ''}${nv}</div>
      <div class="dm-kvs">${kv('Bairros', esc((d.bairros || []).join(', ')))}${kv('Cômodos', esc(comodosTxt(d)))}${kv('m²', esc(areaTxt(d)))}${kv('Valor', valorSens(d))}${kv('Corretor', autor(d))}</div>
      ${d.obs ? `<div class="dm-mut">${esc(d.obs)}</div>` : ''}<div class="dm-meta"><span>${dt(d.criado_em)}</span>${validade(d)}</div><div class="dm-ac">${acoes(d)}</div>${detalhe(d)}</div>`;
  }

  let INFO_DM = false;   // trocas-bloco5 (182): explicação recolhida, abre no ícone i
  function render() {
    if (!cfg.carregado()) return `<section class="dm" id="dm-raiz"><h2>Demandas extras</h2><div class="dm-vazio">Carregando…</div></section>`;
    const nv = novasIds(); nv.forEach((id) => NOVAS_SESSAO.add(id));
    if (nv.length) { nv.forEach((id) => VISTAS.add(id)); gravaVistas(VISTAS); setTimeout(() => cfg.pede(), 0); }
    const eu = cfg.eu(), T = lista(), PA = pedAbertos(), comPed = new Set(PA.map((p) => p.demanda_id));
    const sitOk = (d) => (F.sit === 'ativas' ? ativa(d) : !ativa(d));
    let L = T.filter((d) => sitOk(d) && (!F.fin || d.finalidade === F.fin) && (!F.minhas || d.autor_id === eu.id) && (!F.pedidos || comPed.has(d._id)));
    if (cfg.filtraBusca) L = cfg.filtraBusca(L, resumo);
    const k = CH_ORD[F.ord.k] || CH_ORD.data;
    const semV = (v) => v === '' || v === 0 || v == null;   // sem valor vai sempre para o fim
    L.sort((a, b) => { const x = k(a), y = k(b), vx = semV(x), vy = semV(y); if (vx !== vy) return vx ? 1 : -1; return (x > y ? 1 : x < y ? -1 : String(b.criado_em || '').localeCompare(String(a.criado_em || ''))) * (x === y ? 1 : F.ord.dir); });
    const nA = T.filter(ativa).length, nE = T.length - nA;
    const chip = (attr, on, txt) => `<button type="button" class="dm-chip" ${attr} aria-pressed="${on}">${txt}</button>`;
    const chips1 = [chip('data-dm-fin=""', !F.fin, 'Todas'), ...FINS.map((f) => chip(`data-dm-fin="${esc(f)}"`, F.fin === f, esc(f)))].join('');
    const chips2 = [chip('data-dm-sit="ativas"', F.sit === 'ativas', `Ativas (${nA})`), chip('data-dm-sit="encerradas"', F.sit !== 'ativas', `Encerradas/expiradas (${nE})`), chip('data-dm-minhas="1"', F.minhas, eu.diretoria && eu.id === 'hub' ? 'Só da diretoria' : 'Só as minhas'), ...(PA.length || F.pedidos ? [chip('data-dm-peds="1"', F.pedidos, `Pedidos abertos (${PA.length})`)] : [])].join('');
    const ordM = `<div class="dm-ordm" role="group" aria-label="Ordenar por"><span>Ordenar por</span>${Object.keys(ROT_ORD).map((x) => `<button type="button" class="dm-chip" data-dm-ord="${x}" aria-pressed="${F.ord.k === x}">${ROT_ORD[x]}${seta(x)}</button>`).join('')}</div>`;
    const th = (x, cls) => `<th${cls ? ` class="${cls}"` : ''}><button type="button" class="dm-th" data-dm-ord="${x}" aria-sort="${F.ord.k === x ? (F.ord.dir > 0 ? 'ascending' : 'descending') : 'none'}">${ROT_ORD[x]}${seta(x)}</button></th>`;
    const vazio = `<div class="dm-vazio">${T.length ? 'Nenhuma demanda neste filtro.' : 'Nenhuma demanda registrada ainda. Use “+ Nova demanda”.'}</div>`;
    const tab = `<div class="tabela dm-tab"><table data-ord-dados="1"><thead><tr>${th('demanda')}${th('finalidade')}${th('bairros')}${th('comodos')}${th('area', 'n')}${th('valor', 'n')}${th('autor')}${th('data')}${th('validade')}</tr></thead><tbody>${L.map(linhaTab).join('')}</tbody></table></div>`;
    const avisoPed = PA.length && !F.pedidos ? `<div class="dm-alerta"><b>${PA.length} pedido${PA.length > 1 ? 's' : ''} de alteração em aberto</b> em demandas que você pode editar. ${B('', 'data-dm-peds="1"', 'Ver')}</div>` : '';
    const bloqueio = cfg.bloqueioNova ? cfg.bloqueioNova() : '';   // ex.: painel ainda sem identificação do corretor
    return `<section class="dm" id="dm-raiz"><div class="dm-cab"><h2>Demandas extras<button type="button" class="dm-i" data-dm-info aria-expanded="${INFO_DM}" aria-controls="dm-info" title="O que é esta tela" aria-label="O que é esta tela">i</button></h2>${B(cfg.btnP, `data-dm-acao="nova"${bloqueio ? ` disabled title="${esc(bloqueio)}"` : ''}`, '+ Nova demanda')}</div>${bloqueio ? `<p class="dm-mut" style="margin:6px 0 0">${esc(bloqueio)}</p>` : ''}
      <div class="dm-info${INFO_DM ? ' aberta' : ''}" id="dm-info" aria-hidden="${!INFO_DM}"><div><p class="dm-nota">${cfg.nota}</p></div></div>${avisoPed}
      <div class="dm-chips" role="group" aria-label="Finalidade">${chips1}</div><div class="dm-chips" role="group" aria-label="Situação">${chips2}</div>
      ${L.length ? `${ordM}${tab}<div class="dm-cards">${L.map(cartao).join('')}</div>` : vazio}</section>`;
  }

  // ---------- formulário (fica fora da área redesenhada pela página: não perde o que foi digitado) ----------
  let FORM = null;
  const modal = () => { let m = document.getElementById('dm-modal'); if (!m) { m = document.createElement('div'); m.id = 'dm-modal'; document.body.appendChild(m); } return m; };
  function fechaModal() { FORM = null; const m = document.getElementById('dm-modal'); if (m) m.innerHTML = ''; }
  function pintaModal() {
    if (!FORM) return fechaModal();
    const m = modal(), f = FORM, ms = window.MultiSel;
    const bs = [...new Set([...(cfg.bairros() || []), ...(f.bairros || [])])].filter(Boolean).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    const opt = (L, v) => L.map((x) => `<option${x === v ? ' selected' : ''}>${esc(x)}</option>`).join('');
    const corpo = f.modo === 'pedir'
      ? `<p class="dm-mut" style="margin:0">${esc(resumo(f.d))} · de ${esc(f.d.autor || '—')}</p><label class="dm-c">O que precisa mudar<textarea id="dm-f-texto" rows="4" placeholder="Ex.: o cliente agora aceita também o Rio Tavares">${esc(f.texto || '')}</textarea></label>`
      : `<div class="dm-form"><label class="dm-c">Finalidade<select id="dm-f-fin">${opt(FINS, f.finalidade)}</select></label><label class="dm-c">Tipo<select id="dm-f-tipo">${opt(TIPOS, f.tipo)}</select></label>
        <div class="dm-c dm-int">Bairros${ms ? ms.html('dm-f-bai', (window.VIVERE_REGIOES ? window.VIVERE_REGIOES.opcoes(bs) : (bs).map((b) => [b, b])), f.bairros || [], 'Qualquer bairro', 'bairros') : `<input id="dm-f-baitxt" value="${esc((f.bairros || []).join(', '))}" placeholder="Separe por vírgula">`}</div>
        <div class="dm-int dm-tri"><label class="dm-c">Dormitórios (mín.)<input id="dm-f-dorm" type="number" min="0" max="9" inputmode="numeric" value="${esc(f.dorm_min || '')}"></label>
          <label class="dm-c">Suítes (mín.)<input id="dm-f-suites" type="number" min="0" max="9" inputmode="numeric" value="${esc(f.suites_min || '')}"></label>
          <label class="dm-c">Vagas (mín.)<input id="dm-f-vagas" type="number" min="0" max="9" inputmode="numeric" value="${esc(f.vagas_min || '')}"></label></div>
        <label class="dm-c">Área mínima (m²)<input id="dm-f-amin" type="number" min="0" inputmode="numeric" placeholder="Ex.: 110" value="${esc(f.area_min || '')}"></label>
        <label class="dm-c">Área máxima (m²)<input id="dm-f-amax" type="number" min="0" inputmode="numeric" value="${esc(f.area_max || '')}"></label>
        <label class="dm-c">Valor mínimo (R$)<input id="dm-f-vmin" data-sens inputmode="decimal" autocomplete="off" placeholder="Ex.: 800 mil" value="${esc(f.vminTxt != null ? f.vminTxt : fmtValor(f.valor_min))}"></label>
        <label class="dm-c">Valor máximo (R$)<input id="dm-f-valor" data-sens inputmode="decimal" autocomplete="off" placeholder="Ex.: 1,5 mi ou 4.500" value="${esc(f.valorTxt != null ? f.valorTxt : fmtValor(f.valor_max))}"></label>
        <label class="dm-c dm-int">Observação<textarea id="dm-f-obs" rows="3" placeholder="Ex.: perto da praia, aceita permuta">${esc(f.obs || '')}</textarea></label></div>
        <p class="dm-mut" style="margin:0">Fica ativa por ${VALID_DIAS} dias (renove quando precisar) e aparece para toda a imobiliária: diretoria e corretores.</p>`;
    const tit = f.modo === 'pedir' ? 'Pedir alteração' : f.modo === 'editar' ? 'Editar demanda' : 'Nova demanda';
    m.innerHTML = `<div class="dm-fundo" data-dm-fundo="1"><div class="dm-modal" role="dialog" aria-modal="true" aria-labelledby="dm-f-tit"><h2 id="dm-f-tit">${tit}</h2>${corpo}
      ${f.erro ? `<p class="dm-erro">${esc(f.erro)}</p>` : ''}<div class="dm-ac">${B(cfg.btnP, `data-dm-acao="salvar"${F.salvando ? ' disabled' : ''}`, F.salvando ? 'Salvando…' : f.modo === 'pedir' ? 'Enviar pedido' : 'Salvar')}${B('', 'data-dm-acao="fechar"', 'Cancelar')}</div></div></div>`;
  }
  function abreForm(modo, d) {
    const eu = cfg.eu();
    if (modo === 'pedir') FORM = { modo, d, texto: '' };
    else if (modo === 'editar') FORM = Object.assign({ modo }, JSON.parse(JSON.stringify(d)), { d });
    else FORM = { modo: 'nova', finalidade: 'Compra', tipo: 'Apartamento', bairros: [], dorm_min: '', suites_min: '', vagas_min: '', area_min: '', area_max: '', valor_min: null, valor_max: null, obs: '', autor: eu.nome };
    pintaModal(); setTimeout(() => { const x = document.querySelector('#dm-modal select, #dm-modal textarea'); if (x) x.focus(); }, 0);
  }
  const hist = (d, acao) => (Array.isArray(d.historico) ? d.historico.slice(-9) : []).concat([{ em: agora().slice(0, 16), por: cfg.eu().nome, acao }]);
  async function salvar() {
    const f = FORM; if (!f || F.salvando) return; const eu = cfg.eu();
    if (f.modo === 'pedir') {
      const tx = String(f.texto || '').trim(); if (!tx) { f.erro = 'Escreva o que precisa mudar.'; return pintaModal(); }
      const id = 'p-' + novoId(eu).slice(2), t = agora();
      F.salvando = true; pintaModal();
      const ok = await cfg.grava('demandas_pedidos', id, { demanda_id: f.d._id, texto: tx.slice(0, 600), autor: eu.nome, autor_id: eu.id, origem: eu.origem, criado_em: t, atualizado_em: t, status: 'aberto' });
      F.salvando = false; if (ok) { fechaModal(); cfg.aviso('Pedido enviado ao autor da demanda.'); cfg.pede(); } else pintaModal(); return;
    }
    const int = (v, mx) => (v === '' || v == null ? null : Math.max(0, Math.min(mx, parseInt(v, 10) || 0)) || null);
    const bairros = (f.bairros || []).filter(Boolean), dorm = int(f.dorm_min, 9), suites = int(f.suites_min, 9), vagas = int(f.vagas_min, 9), amin = int(f.area_min, 99999), amax = int(f.area_max, 99999);
    const vmax = f.valorTxt != null ? lerValor(f.valorTxt) : f.valor_max || null, vmin = f.vminTxt != null ? lerValor(f.vminTxt) : f.valor_min || null;
    if (f.valorTxt && vmax == null) { f.erro = 'Valor máximo não reconhecido. Escreva com a unidade (1,2 mi, 800 mil) ou o valor cheio (1.200.000, 4.500).'; return pintaModal(); }
    if (f.vminTxt && vmin == null) { f.erro = 'Valor mínimo não reconhecido. Escreva com a unidade (1,2 mi, 800 mil) ou o valor cheio (1.200.000, 4.500).'; return pintaModal(); }
    if (vmin && vmax && vmin > vmax) { f.erro = 'O valor mínimo está acima do máximo.'; return pintaModal(); }
    if (amin && amax && amin > amax) { f.erro = 'A área mínima está acima da máxima.'; return pintaModal(); }
    const campos = { finalidade: f.finalidade, tipo: f.tipo, bairros, dorm_min: dorm, suites_min: suites, vagas_min: vagas, area_min: amin, area_max: amax, valor_min: vmin, valor_max: vmax, obs: String(f.obs || '').trim().slice(0, 600) };
    if (!FINS.includes(f.finalidade) || !TIPOS.includes(f.tipo)) { f.erro = 'Escolha a finalidade e o tipo.'; return pintaModal(); }
    const t = agora(); let id, doc;
    if (f.modo === 'editar') {
      const base = JSON.parse(JSON.stringify(cfg.docs()[f.d._id] || f.d)); delete base._id; id = f.d._id;
      doc = Object.assign(base, campos, { atualizado_em: t, historico: hist(base, 'editada') });
    } else {
      id = novoId(eu);
      doc = Object.assign({}, campos, { autor: eu.nome, autor_id: eu.id, origem: eu.origem,
        criado_em: t, atualizado_em: t, expira_em: maisDias(t, VALID_DIAS), status: 'ativa', encerrada_por: null, historico: [{ em: t.slice(0, 16), por: eu.nome, acao: 'criada' }] });
    }
    F.salvando = true; pintaModal();
    const ok = await cfg.grava('demandas', id, doc); F.salvando = false;
    if (ok) { fechaModal(); cfg.aviso(f.modo === 'editar' ? 'Demanda atualizada.' : 'Demanda registrada. Ela vai a todos os painéis na próxima sincronização (de hora em hora).'); cfg.pede(); } else pintaModal();
  }
  async function muda(id, acao) {
    const atual = (cfg.docs() || {})[id]; if (!atual) return; const d = JSON.parse(JSON.stringify(atual)); if (!pode(Object.assign({}, d))) return; const t = agora(), eu = cfg.eu();
    if (acao === 'renovar') Object.assign(d, { status: 'ativa', expira_em: maisDias(t, VALID_DIAS), atualizado_em: t, historico: hist(d, 'renovada até ' + dt(maisDias(t, VALID_DIAS))) });
    if (acao === 'encerrar') Object.assign(d, { status: 'encerrada', encerrada_por: eu.nome, encerrada_em: t, atualizado_em: t, historico: hist(d, 'encerrada') });
    if (await cfg.grava('demandas', id, d)) { cfg.aviso(acao === 'renovar' ? 'Demanda renovada por mais ' + VALID_DIAS + ' dias.' : 'Demanda encerrada.'); cfg.pede(); }
  }
  async function atendido(pid) {
    const atual = (cfg.pedidos() || {})[pid]; if (!atual) return; const p = JSON.parse(JSON.stringify(atual)); const dd = (cfg.docs() || {})[p.demanda_id]; if (!dd || !pode(Object.assign({}, dd))) return;
    Object.assign(p, { status: 'atendido', atendido_por: cfg.eu().nome, atualizado_em: agora() });
    if (await cfg.grava('demandas_pedidos', pid, p)) { cfg.aviso('Pedido marcado como atendido.'); cfg.pede(); }
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('[data-dm-acao],[data-dm-fin],[data-dm-sit],[data-dm-minhas],[data-dm-peds],[data-dm-ord],[data-dm-fundo]'); if (!t) return;
    if (t.dataset.dmFundo) { if (e.target === t) fechaModal(); return; }
    const d = t.dataset, docs = cfg.docs() || {};
    if (d.dmFin != null) { F.fin = d.dmFin; return cfg.pede(); }
    if (d.dmSit) { F.sit = d.dmSit; return cfg.pede(); }
    if (d.dmMinhas) { F.minhas = !F.minhas; return cfg.pede(); }
    if (d.dmPeds) { F.pedidos = !F.pedidos; if (F.pedidos) F.sit = 'ativas'; return cfg.pede(); }
    if (d.dmOrd) { const k = d.dmOrd; F.ord = F.ord.k === k ? { k, dir: -F.ord.dir } : { k, dir: ORD_TXT.includes(k) ? 1 : -1 }; return cfg.pede(); }
    const a = d.dmAcao, id = d.dmId;
    if (a === 'nova') { if (cfg.bloqueioNova && cfg.bloqueioNova()) return; return abreForm('nova'); }
    if (a === 'fechar') return fechaModal();
    if (a === 'salvar') return salvar();
    if (a === 'atendido') return atendido(id);
    const doc = id && docs[id] ? Object.assign({}, docs[id], { _id: id }) : null; if (!doc) return;
    if (a === 'editar') return abreForm('editar', doc);
    if (a === 'pedir') return abreForm('pedir', doc);
    if (a === 'renovar') return muda(id, 'renovar');
    if (a === 'encerrar') { if (F.conf === id) { F.conf = ''; return muda(id, 'encerrar'); } F.conf = id; return cfg.pede(); }
    if (a === 'atende') { F.abertos[id] = !F.abertos[id]; return cfg.pede(); }
  });
  document.addEventListener('input', (e) => {
    if (!FORM || !e.target || !e.target.id || !e.target.id.startsWith('dm-f-')) return; const k = e.target.id.slice(5), v = e.target.value;
    if (k === 'fin') FORM.finalidade = v; else if (k === 'tipo') FORM.tipo = v; else if (k === 'dorm') FORM.dorm_min = v; else if (k === 'suites') FORM.suites_min = v; else if (k === 'vagas') FORM.vagas_min = v; else if (k === 'amin') FORM.area_min = v; else if (k === 'amax') FORM.area_max = v; else if (k === 'vmin') FORM.vminTxt = v; else if (k === 'valor') FORM.valorTxt = v; else if (k === 'obs') FORM.obs = v; else if (k === 'texto') FORM.texto = v;
    else if (k === 'baitxt') FORM.bairros = v.split(',').map((x) => x.trim()).filter(Boolean);
  });
  document.addEventListener('change', (e) => { if (!FORM || !e.target || !e.target.id) return; if (e.target.id === 'dm-f-fin') FORM.finalidade = e.target.value; if (e.target.id === 'dm-f-tipo') FORM.tipo = e.target.value; });
  document.addEventListener('ms-change', (e) => { const x = e.detail || {}; if (FORM && x.id === 'dm-f-bai') FORM.bairros = (x.valores || []).slice(); });
  document.addEventListener('click', (e) => { const t = e.target.closest && e.target.closest('[data-dm-info]'); if (!t) return; e.preventDefault(); INFO_DM = !INFO_DM;   // trocas-bloco5 (182): abre sem redesenhar a tela, para a animação correr
    document.querySelectorAll('[data-dm-info]').forEach((b) => b.setAttribute('aria-expanded', String(INFO_DM))); const c = document.getElementById('dm-info'); if (c) { c.classList.toggle('aberta', INFO_DM); c.setAttribute('aria-hidden', String(!INFO_DM)); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && FORM && !document.querySelector('#dm-modal .ms-pop:not([hidden])')) fechaModal(); });

  if (!document.getElementById('dm-css')) {
    const s = document.createElement('style'); s.id = 'dm-css';
    s.textContent = `.dm-cab{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}.dm-cab h2{margin:0}
.dm-nota{color:var(--muted);font-size:12px;margin:8px 0 12px}
.dm-i{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;margin:0 0 0 8px;padding:0;vertical-align:3px;border:1px solid var(--line);border-radius:50%;background:var(--panel);color:var(--muted);font:italic 700 13px Georgia,serif;line-height:1;cursor:pointer;transition:background .2s ease,color .2s ease,border-color .2s ease}
.dm-i:hover,.dm-i[aria-expanded="true"]{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}.dm-i:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.dm-info{display:grid;grid-template-rows:0fr;opacity:0;margin:0 0 10px;transition:grid-template-rows .32s ease,opacity .32s ease}.dm-info>div{overflow:hidden;min-height:0}.dm-info.aberta{grid-template-rows:1fr;opacity:1}
.dm-info .dm-nota{margin:0;padding:8px 0 2px;text-align:justify}
@media (prefers-reduced-motion:reduce){.dm-info,.dm-i{transition:none}}
.dm-chips,.dm-ordm{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px;align-items:center}.dm-ordm span{font-size:12px;color:var(--muted)}
.dm-chip{border:1px solid var(--line);background:var(--panel);color:var(--muted);border-radius:999px;padding:5px 11px;font:inherit;font-size:12px;cursor:pointer;white-space:nowrap}
.dm-chip[aria-pressed="true"]{color:var(--ink);border-color:var(--ink);font-weight:600}
.dm-th{all:unset;cursor:pointer;font:inherit;color:inherit;white-space:nowrap}.dm-th:focus-visible,.dm-chip:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.dm-tab table{width:100%;border-collapse:collapse}.dm-tab th,.dm-tab td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top;font-size:13px}
.dm-tab th{font-size:12px;color:var(--muted);font-weight:600}.dm-tab td.n,.dm-tab th.n{text-align:right;white-space:nowrap}.dm-tab tr.dm-det td{background:var(--soft)}
.dm-tab td{overflow-wrap:normal;word-break:normal}.dm-tab td.nw{white-space:nowrap}.dm-tab tr.dm-l1 td{border-bottom:0;padding-bottom:2px}.dm-tab tr.dm-l2 td{padding-top:0}.dm-tab tr.dm-l2 .dm-ac{margin-top:2px}
.dm-kvs{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px}.dm-kv i{font-style:normal;color:var(--muted);font-size:12px}
button.dm-lk{background:none;border:0;padding:0;margin:0;font:inherit;color:inherit;cursor:pointer;text-align:left;text-decoration:underline dotted;text-underline-offset:3px}button.dm-lk:hover{color:var(--accent)}
.dm-tri{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.dm-ac{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:4px}.dm-ac button{white-space:nowrap}
.dm-pill{display:inline-block;padding:1px 8px;border-radius:999px;font-size:12px;background:var(--soft);color:var(--ink);white-space:nowrap}
.dm-pill.dm-warn{background:var(--warn-bg);color:var(--warn)}.dm-pill.dm-bad{background:var(--bad-bg);color:var(--bad)}.dm-pill.dm-novo{background:var(--ok-bg);color:var(--ok)}
.dm-mut{color:var(--muted);font-size:12px}.dm-erro{color:var(--bad);margin:8px 0 0}
.dm-vazio{padding:24px 16px;text-align:center;color:var(--muted);background:var(--panel);border:1px dashed var(--line);border-radius:8px}
.dm-alerta{background:var(--warn-bg);color:var(--ink);border-radius:8px;padding:8px 12px;margin:0 0 10px;font-size:13px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.dm-cards{display:none;gap:10px}.dm-card{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:10px 12px;display:grid;gap:6px;min-width:0;overflow-wrap:anywhere}
.dm-meta{display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:12px;color:var(--muted)}
.dm-its{display:grid;gap:6px;margin-top:6px}.dm-it{display:flex;gap:6px 10px;flex-wrap:wrap;align-items:center;font-size:13px;padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:var(--bg);min-width:0;overflow-wrap:anywhere}
.dm-peds{display:grid;gap:4px;font-size:13px}.dm-ped{display:flex;gap:6px 10px;flex-wrap:wrap;align-items:center;padding:6px 8px;border-left:3px solid var(--warn);background:var(--bg);border-radius:4px}
.dm-fundo{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px}
.dm-modal{background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:10px;width:min(640px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:16px;display:grid;gap:12px}.dm-modal h2{margin:0}
.dm-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.dm-c{display:grid;gap:4px;font-size:12px;color:var(--muted);min-width:0}.dm-int{grid-column:1/-1}
.dm-c input,.dm-c select,.dm-c textarea{width:100%;box-sizing:border-box;font:inherit;font-size:14px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:8px 10px;min-width:0}
.dm-c .ms{display:block;width:100%}
.dm{container-type:inline-size}
@container (max-width:999px){.dm-tab{display:none}.dm-cards{display:grid}}
@container (min-width:1000px){.dm-ordm{display:none}}
@media (max-width:520px){.dm-form{grid-template-columns:1fr}.dm-fundo{align-items:flex-end;padding:8px}.dm-modal{max-height:calc(100vh - 16px)}}`;
    (document.head || document.documentElement).appendChild(s);
  }
  return { render, novas, pedAbertos: () => pedAbertos().length, resumo, atende, perfil, lerValor, comodosTxt, areaTxt, valorTxt };
};

// ---------- Demandas (31/10/2026): aba comum com o HUB; o núcleo DEM_NUCLEO é o mesmo do módulo modulos/demandas.js do HUB ----------
// Grava no banco deste painel (demandas, demandas_pedidos); a tarefa agendada de hora em hora leva às outras cópias.
// "Imóveis que atendem": só o contexto das Oportunidades do painel (vitrine já filtrada + imóveis do próprio corretor) — nada novo é buscado.
S.dem = {}; S.demPed = {}; S.eqc = {};
// Cartão do corretor (05/11/2026, decisão do Cleiton): nos painéis o nome do corretor abre um cartão resumido — nome, equipe e
// WhatsApp, sem CPF, endereço ou dado bancário. Fonte: coleção `equipe_cartoes/<id da ficha>` {nome, curto, tipo, equipe, whatsapp}
// gravada pela diretoria a partir de Cadastros › Pessoas do HUB. Para o dono (Cleiton), também o atalho para o HUB.
const demTx = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const demCorId = (d) => { const R = S.eqc || {}; if (d.autor_id && R[d.autor_id]) return d.autor_id; const k = demTx(d.autor); return k ? Object.keys(R).find((id) => demTx(R[id].nome) === k || demTx(R[id].curto) === k) || '' : ''; };
function demCartaoCor(did) {
  const d = S.dem[did]; if (!d) return; const r = (S.eqc || {})[demCorId(d)] || {};
  let tel = String(r.whatsapp || '').replace(/\D/g, ''); if (tel && !(tel.length >= 12 && tel.startsWith('55'))) tel = '55' + tel;
  let m = document.getElementById('dm-cor'); if (!m) { m = document.createElement('div'); m.id = 'dm-cor'; document.body.appendChild(m); }
  const linha = [r.tipo, r.equipe ? 'Equipe ' + r.equipe : ''].filter(Boolean).join(' · ') || 'Equipe não informada';
  m.innerHTML = `<div class="dm-fundo" data-dmcor-fecha="1"><div class="dm-modal" role="dialog" aria-modal="true" aria-labelledby="dm-cor-t" style="width:min(420px,100%)"><h2 id="dm-cor-t">${esc(r.nome || d.autor || 'Corretor')}</h2><p class="dm-mut" style="margin:0">${esc(linha)}</p>
    <div class="dm-ac">${tel.length >= 12 ? `<a class="b p" href="https://wa.me/${esc(tel)}" target="_blank" rel="noopener">WhatsApp</a>` : '<span class="dm-mut">WhatsApp ainda não cadastrado.</span>'}${S.ehDono ? '<a class="b" href="https://claude.ai/artifact/LR3j38He26qquNQHKunkMx" target="_blank" rel="noopener" title="A ficha completa fica no HUB, em Cadastros › Pessoas">Ficha no HUB ↗</a>' : ''}<button type="button" class="b" data-dmcor-fecha="1">Fechar</button></div></div></div>`;
  const b = m.querySelector('button[data-dmcor-fecha]'); if (b) setTimeout(() => b.focus(), 0);
}
const demFechaCor = () => { const m = document.getElementById('dm-cor'); if (m) m.innerHTML = ''; };
document.addEventListener('click', (e) => { const t = e.target.closest && e.target.closest('[data-dmcor],[data-dmcor-fecha]'); if (!t) return;
  if (t.dataset.dmcor) { e.preventDefault(); return demCartaoCor(t.dataset.dmcor); }
  if (t.tagName === 'BUTTON' || e.target === t) demFechaCor(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('#dm-cor .dm-fundo')) demFechaCor(); });
const demEu = () => S.ehDono ? { id: 'hub', nome: 'Diretoria', origem: 'painel:' + (S.info.slug || ''), diretoria: true }
  : { id: S.info.slug || '', nome: S.info.corretor || 'Corretor', origem: 'painel:' + (S.info.slug || ''), diretoria: false };
const demItem = (it, x) => { const fat = [it.dorm ? it.dorm + ' dorm.' : '', it.vagas ? it.vagas + (it.vagas > 1 ? ' vagas' : ' vaga') : '', it.area ? num(it.area, 1) + ' m²' : ''].filter(Boolean).join(' · ');
  return `<div class="dm-it"><b>${esc(it.ref || '')}</b><span>${esc(it.tipo || '')} · ${esc(it.bairro || '')}</span><span>${brl(it.valor)}</span>${fat ? `<span class="dm-mut">${esc(fat)}</span>` : ''}${S.meus[it.id] ? '<span class="dm-mut">agenciado por você</span>' : ''}<button class="b" type="button" data-pmver="${esc(it.id)}">Detalhes</button></div>`; };
const DEM = DEM_NUCLEO({
  ns: 'painel', eu: demEu, docs: () => S.dem, pedidos: () => S.demPed, carregado: () => S.prontos.has('dem'),
  grava: (col, id, doc) => gravar(() => db.collection(col).doc(id).set(doc), 'Salvo.'), pede: () => render(),
  ctx: () => (S.prontos.has('vitrine') ? ctxOp() : null), casar: (p, c, o) => OP.casar(p, c, o),
  bairros: () => [...new Set([...S.vitrine.map((v) => v.bairro), ...Object.values(S.meus).map((m) => m.bairro), ...(S.prontos.has('empDocs') ? empCtx().emps.map((e) => e.bairro) : [])].filter(Boolean).map((b) => String(b).trim()))],
  itemHtml: demItem, aviso: (m) => toast(m),
  autorHtml: (d) => (!d.autor_id || d.autor_id === 'hub' ? '' : `<button type="button" class="dm-lk" data-dmcor="${esc(d._id)}" title="Ver o cartão de ${esc(d.autor || 'corretor')}">${esc(d.autor || '—')}</button>`),
  bloqueioNova: () => (S.ehDono || S.info.slug ? '' : 'Para registrar demandas, o painel precisa da identificação do corretor (atualizada pela rotina diária). Fale com a diretoria.'),
  filtraBusca: (L, resumo) => { const f = BA.filtra(L, qDe('demandas'), (d) => ({ txt: [resumo(d), d.obs, d.autor, d.finalidade, ...(d.bairros || [])].filter(Boolean).join(' · '), docs: [], valores: [d.valor_min, d.valor_max], nums: { dorm: d.dorm_min, suites: d.suites_min, vagas: d.vagas_min } })); if (S.aba === 'demandas') qInfo(f, 'demandas'); return f.lista; },
  btn: 'b', btnP: 'p',
  nota: 'O que os clientes estão procurando, registrado por você, pelos colegas e pela diretoria; todos veem todas. Cada demanda vale 30 dias (Renovar estende). Você edita, renova e encerra as suas; nas dos outros, use “Pedir alteração”. “Imóveis que atendem” mostra os anúncios do site e os seus imóveis que batem com a demanda. As demandas dos colegas chegam pela sincronização de hora em hora.',
});
const vDemandas = () => DEM.render();
/* trocas-demandas-auto */
// ---------- Demandas automáticas (21/11/2026, vis-demandas-automaticas-leads) ----------
// Nascem do perfil dos leads abertos (confirmado; senão o sugerido), pela RPC demandas_automaticas (VIVERE_PONTE.demandasAuto).
// Só o perfil e o corretor: sem nome nem telefone do cliente. Perfis iguais do mesmo corretor viram uma linha só e, para corretor,
// a tela não mostra total nem paginação com contagem (regra do Cleiton de 10/11: corretor não vê a quantidade de leads; decisão de 21/11).
S.da = null; S.daErro = ''; S.daCarreg = false; S.daF = { fin: '', minhas: false, q: '' }; S.daAberto = '';
async function daCarregar() {
  if (S.daCarreg) return; S.daCarreg = true; S.daErro = '';
  try { const P = window.VIVERE_PONTE; if (!P || !P.demandasAuto) throw new Error('função indisponível nesta versão do app'); S.da = (await P.demandasAuto()) || { demandas: [] }; }
  catch (e) { S.daErro = 'Não foi possível carregar as demandas automáticas: ' + ((e && e.message) || e); }
  S.daCarreg = false; render();
}
const daDoc = (g) => Object.assign({}, g, { _id: g.id, atualizado_em: g.em || '' });
const daValor = (g) => (DEM.valorTxt && DEM.valorTxt(daDoc(g))) || '—';
const daComodos = (g) => [g.dorm_min ? g.dorm_min + '+ dorm.' : '', g.vagas_min ? g.vagas_min + '+ vaga' + (g.vagas_min > 1 ? 's' : '') : ''].filter(Boolean).join(' · ') || '—';
function vDemAuto() {
  const dir = !!(S.ehDono || S.gestor);
  const intro = `<p class="s" style="margin:0 0 10px">O que os clientes dos corretores estão procurando, montado sozinho a partir do perfil dos leads em aberto (confirmado pelo corretor ou sugerido pela Vivian). Mostra só o perfil e o corretor responsável, sem dados do cliente; some quando o lead fecha, perde ou é arquivado. Para registrar uma procura à mão, use <button type="button" class="dm-lk" data-aba="demandas">Demandas extras</button>.</p>`;
  if (S.da === null) { if (!S.daCarreg && !S.daErro) setTimeout(daCarregar, 0);
    return `<section class="dm"><div class="dm-cab"><h2>Demandas automáticas</h2></div>${intro}${S.daErro ? `<div class="msg erro">${esc(S.daErro)} <button class="b" type="button" data-da="recarregar">Tentar de novo</button></div>` : '<div class="vazio">Carregando as demandas…</div>'}</section>`; }
  let meu = S.info.slug || ''; if (!meu) { try { meu = ((window.VIVERE_PONTE && VIVERE_PONTE.estado && VIVERE_PONTE.estado()) || {}).painel || ''; } catch (e) { meu = ''; } }
  const q = demTx(S.daF.q);
  let L = (S.da.demandas || []).filter((g) => (!S.daF.fin || g.finalidade === S.daF.fin) && (!S.daF.minhas || g.painel === meu)
    && (!q || demTx([g.corretor, g.finalidade, g.tipo, ...(g.bairros || [])].join(' ')).includes(q)));
  const chip = (attr, on, txt) => `<button type="button" class="dm-chip"${on ? ' aria-pressed="true"' : ' aria-pressed="false"'} ${attr}>${txt}</button>`;
  const chips = [chip('data-da-fin=""', !S.daF.fin, 'Todas'), ...['Compra', 'Locação anual', 'Temporada'].map((f) => chip(`data-da-fin="${esc(f)}"`, S.daF.fin === f, esc(f))),
    meu ? chip('data-da-minhas="1"', S.daF.minhas, 'Dos meus leads') : ''].join('');
  const busca = `<input type="search" class="dm-busca" id="da-q" data-da-q="1" placeholder="Bairro, tipo ou corretor" value="${esc(S.daF.q)}" aria-label="Buscar nas demandas automáticas" style="min-width:200px;flex:1 1 200px">`;
  const site = (g) => { const A = DEM.atende(daDoc(g)); return A == null ? '…' : A.length; };
  const bSite = (g) => { const n = site(g); return n === '…' || !n ? `<span class="mut peq">${n === '…' ? '…' : 'nenhum no site'}</span>` : `<button type="button" class="b" data-da-abre="${esc(g.id)}" aria-expanded="${S.daAberto === g.id}">${n} no site</button>`; };
  const bAcap = (g) => g.n_acaptar ? `<a class="b" href="${esc(acapUrl())}" title="Imóveis livres do A CAPTAR que combinam com esta demanda (abre o A CAPTAR)">${+g.n_acaptar || 0} no A CAPTAR</a>` : '<span class="mut peq">nenhum no A CAPTAR</span>';
  const procura = (g) => esc([g.finalidade, g.tipo || 'qualquer tipo'].join(' · '));
  const selo = (g) => g.confirmado ? '<span class="dm-pill">confirmado</span>' : '<span class="dm-pill" title="Perfil sugerido pela Vivian; o corretor ainda vai confirmar">sugerido</span>';
  const cols = [
    { k: 'corretor', l: 'Corretor', h: (g) => esc(g.corretor || '—') + (dir && g.n_clientes > 1 ? ` <span class="mut peq">(${+g.n_clientes || 0} clientes)</span>` : '') },
    { k: 'fin', l: 'Procura', v: (g) => g.finalidade + ' ' + (g.tipo || ''), h: procura },
    { k: 'bairros', l: 'Bairros', v: (g) => (g.bairros || []).join(', '), h: (g) => esc((g.bairros || []).join(', ')) },
    { k: 'valor', l: 'Valor', n: 1, v: (g) => +g.valor_max || +g.valor_min || null, h: (g) => esc(daValor(g)) },
    { k: 'comodos', l: 'Cômodos', v: (g) => +g.dorm_min || null, h: (g) => esc(daComodos(g)) },
    { k: 'perfil', l: 'Perfil', v: (g) => (g.confirmado ? 0 : 1), h: selo },
    { k: 'site', l: 'Imóveis do site', ord: false, h: bSite },
    { k: 'acap', l: 'A captar', n: 1, v: (g) => +g.n_acaptar || 0, h: bAcap },
  ];
  const cartao = (g) => `<div class="cm-l1"><b>${procura(g)}</b> ${selo(g)}</div><div class="cm-l2">${esc((g.bairros || []).join(', '))}</div><div class="cm-l2 mut">${esc(daValor(g))} · ${esc(daComodos(g))} · ${esc(g.corretor || '—')}${dir && g.n_clientes > 1 ? ' (' + (+g.n_clientes || 0) + ' clientes)' : ''}</div><div class="linha" style="gap:6px;margin-top:6px">${bSite(g)}${bAcap(g)}</div>`;
  const ab = S.daAberto && L.find((g) => g.id === S.daAberto);
  const det = ab ? (() => { const A = DEM.atende(daDoc(ab)) || []; return `<div class="cartao" style="margin:0 0 12px"><div class="linha" style="justify-content:space-between;gap:8px"><b>Imóveis do site que atendem: ${procura(ab)} · ${esc((ab.bairros || []).join(', '))}</b><button type="button" class="b" data-da-abre="">Fechar</button></div><div class="dm-its">${A.length ? A.map((x) => demItem(x.it, x)).join('') : '<span class="mut">Nenhum imóvel do site combina agora.</span>'}</div></div>`; })() : '';
  return `<section class="dm"><div class="dm-cab"><h2>Demandas automáticas</h2><button type="button" class="b" data-da="recarregar">Atualizar</button></div>${intro}
    <div class="linha" style="flex-wrap:wrap;gap:6px;margin:0 0 10px">${chips}${busca}</div>${det}
    ${tabela('demAuto', cols, L, { cartao, padrao: { c: 'acap', d: -1 }, pag: dir ? undefined : 0, vazio: S.daF.fin || S.daF.minhas || q ? 'Nenhuma demanda com esses filtros.' : 'Ainda não há leads em aberto com perfil para virar demanda.' })}</section>`;
}
document.addEventListener('click', (e) => {
  const t = e.target.closest && e.target.closest('[data-da],[data-da-fin],[data-da-minhas],[data-da-abre]'); if (!t) return;
  if (t.dataset.da === 'recarregar') { S.da = null; S.daErro = ''; daCarregar(); return render(); }
  if (t.hasAttribute('data-da-fin')) { S.daF.fin = t.dataset.daFin; return render(); }
  if (t.hasAttribute('data-da-minhas')) { S.daF.minhas = !S.daF.minhas; return render(); }
  if (t.hasAttribute('data-da-abre')) { S.daAberto = S.daAberto === t.dataset.daAbre ? '' : t.dataset.daAbre; render(); window.scrollTo(0, 0); }
});
document.addEventListener('input', (e) => { const t = e.target; if (!t || !t.dataset || !t.dataset.daQ) return; S.daF.q = t.value; clearTimeout(S.daQt);
  S.daQt = setTimeout(() => { const p = t.selectionStart; render(); const n = document.querySelector('[data-da-q]'); if (n) { n.focus(); try { n.setSelectionRange(p, p); } catch (x) {} } }, 300); });


// ---------- Abas ----------
const ABAS = [['inicio', 'Início'], ['leads', 'Leads'], ['tarefas', 'Tarefas'], ['oportunidades', 'Imóveis'], ['pesquisa', 'Pesquisar'], ['imoveis', 'Meus imóveis'], ['semresp', 'Imóveis sem responsável'], ['empreendimentos', 'Empreendimentos'], ['mapa', 'Mapa'], ['demandas', 'Demandas extras'], ['demandas_auto', 'Demandas automáticas'], ['solicitacoes', 'Solicitações'], ['acaptar', 'A CAPTAR']]; /* trocas-redesenho-f1 */ // ordem do menu (03/11/2026; 🎯 A CAPTAR logo depois do Início desde 09/11/2026)
const abasOrdenadas = () => ReordAbas.ordena(ABAS.map((a) => a[0]), S.ordemAbas).map((k) => ABAS.find((a) => a[0] === k));
function desenharAbas() {
  if (ReordAbas.ativo()) return; // não redesenha no meio do arraste
  const alt = S.dbEstado === 'carregando' ? 0 : contaAtrasos().leads; /* trocas-redesenho-f1; varredura-r4 (P05): a mesma conta do Início e do Gestor, cada lead uma vez */
  const sts = Object.entries(S.sol).map(([id, s]) => statusDe(id, s));
  const pend = S.ehDono || S.gestor ? sts.filter((x) => x === 'pendente').length : sts.filter((x) => x === 'complemento').length;   // varredura-r4 (P10): na diretoria, o que espera decisão
  // 03/11/2026 (pedido do Cleiton): Demandas virou a sub-aba "Demandas extras" dentro de Oportunidades — sai do menu e soma o selo em Oportunidades
  // 03/11/2026: Pesquisar imóveis também ganhou sub-abas (Meus imóveis · Empreendimentos · Mapa) — tabela SUBS_P
  const dentro = Object.values(SUBS_P).flatMap((s) => s[1].map((x) => x[0])).filter((k) => !SUBS_P[k]); // imoveis-ofertas: Ofertas é filha de Imóveis, mas Imóveis segue no menu
  document.getElementById('abas').innerHTML = abasOrdenadas().filter(([k]) => !dentro.includes(k)).map(([k, l]) => {
    const nop = k === 'oportunidades' ? DEM.novas() + DEM.pedAbertos() : 0; /* trocas-redesenho-f1 */   // demandas: novas não vistas + pedidos de alteração em aberto
    const n = k === 'acaptar' ? '' : k === 'tarefas' && TF.selo() ? `<span class="n" title="${esc(TF.seloDiz())}">${TF.selo()}</span>` : k === 'leads' && alt ? `<span class="n" title="${alt === 1 ? 'lead atrasado' : 'leads atrasados'}">${alt}</span>` : k === 'solicitacoes' && pend ? `<span class="n" title="${S.ehDono || S.gestor ? 'aguardando a diretoria' : 'para complementar'}">${pend}</span>` : nop ? `<span class="n" style="background:var(--warn-bg);color:var(--warn)">${nop}</span>` : '';
    return `<button type="button" role="tab" data-aba="${k}" aria-selected="${S.aba === k || paiP(S.aba) === k}">${l}${n}</button>`;
  }).join('') + (S.ordemAbas ? ReordAbas.botao() : ''); // ↺ Ordem padrão sempre no fim do próprio menu (31/10/2026); na ordem original o clique não faz nada
}

ReordAbas.liga(document.getElementById('abas'), { sel: 'button[data-aba]', attr: 'aba', aoSoltar: (o) => guardarOrdemAbas(o), redesenha: () => desenharAbas() });
document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-ord-reset]') && S.ordemAbas) guardarOrdemAbas(null); });

// ---------- Barra de busca da aba ----------
const ROT_ABA_Q = { inicio: 'avisos', leads: 'leads: nome, telefone, origem, perfil, histórico', oportunidades: 'leads e imóveis ofertados: nome, bairro, 2 dorm, valor', demandas: 'demandas: tipo, bairro, autor, 2 dorm, valor', imoveis: 'seus imóveis: ref., rua, proprietário, CPF, 2 dorm, valor', pesquisa: 'anúncios: ref., bairro, rua, item, 2 dorm, 3 vagas, 1,5 mi', empreendimentos: 'empreendimentos e construtoras: nome, construtora, bairro, entrega, 2 dorm, valor', mapa: 'pontos do mapa: bairro, ref., empreendimento, 2 dorm, valor', solicitacoes: 'solicitações: ref., tipo, situação' };
const qDe = (aba) => String(S.q[aba || S.aba] || '').trim();
function pintaBarra() {
  const i = document.getElementById('qAba'), r = document.getElementById('qRes'); if (!i) return;
  if (document.activeElement !== i && i.value !== (S.q[S.aba] || '')) i.value = S.q[S.aba] || '';
  i.placeholder = 'Buscar em ' + (ROT_ABA_Q[S.aba] || 'esta aba') + '…';
  const t = qDe() ? (S.qInfo || '') : ''; if (r.textContent !== t) r.textContent = t;
}
const qInfo = (f, nome) => { if (f && f.ativo) S.qInfo = `${f.lista.length} de ${f.total} ${nome} atende${f.lista.length === 1 ? '' : 'm'} à busca`; };
const hitBA = (x) => x && x._ba ? `<span class="ba-hit">${esc(x._ba)}</span>` : '';
// texto e números de cada tipo de item, para a busca
const baLead = (l) => ({ txt: [l.nome, l.telefone, fone(l.telefone), l.campanha, l.etapa, l.motivo, l.prox_acao, l.imovel_interesse, ...Object.values(l.perfil || {}), ...histDe(l).map((h) => h.texto), ...((l.oport || {}).ia ? (l.oport.ia.ofertas || []).map((o) => o.motivo) : [])].filter((x) => x != null).join(' · '),
  docs: [l.telefone], valores: [(l.perfil || {}).vmin, (l.perfil || {}).vmax], nums: { dorm: (l.perfil || {}).dorm, vagas: (l.perfil || {}).vagas } });
const baImv = (m) => { const pr = m.proprietario || {}; return { txt: [m.ref, m.tipo, m.fin, m.logradouro || m.end, m.numero, m.complemento, m.end, m.bairro, m.cidade, m.cep, m.cor, pr.nome, pr.celular, pr.cpf, ...(m.comodos || []), ...(m.cond_itens || []), ...(m.posicao || []), m.descricao, m.ativo === false ? 'inativo' : m.ativo ? 'ativo' : '', m.dorm ? m.dorm + ' dorm' : '', m.suites ? m.suites + ' suite' : '', m.banh ? m.banh + ' banh' : '', m.vagas ? m.vagas + ' vagas' : '', m.tipologias, m.nome].filter((x) => x != null).join(' · '),
  docs: [pr.celular, pr.cpf, m.cep], valores: [m.valor], nums: { dorm: m.dorm, suites: m.suites, banh: m.banh, vagas: m.vagas } }; };

// sub-abas (03/11/2026): aba-mãe → [rótulo, filhas]; cada filha continua com a aba própria por baixo
const SUBS_P = { tarefas: ['Tarefas', [['tarefas', 'Tarefas'], ['pendencias', 'Pendências']]], oportunidades: ['Imóveis', [['pesquisa', 'Pesquisar'], ['imoveis', 'Meus imóveis'], ['empreendimentos', 'Empreendimentos'], ['mapa', 'Mapa'], ['oportunidades', 'Ofertas'], ['semresp', 'Sem responsável'], ['demandas', 'Demandas extras'], ['demandas_auto', 'Demandas automáticas']]] }; /* trocas-redesenho-f1 */
const paiP = (k) => Object.keys(SUBS_P).find((m) => SUBS_P[m][1].some((x) => x[0] === k)) || '';
function subOp() { const pai = SUBS_P[S.aba] ? S.aba : paiP(S.aba); if (!pai) return '';
  const n = (k) => k === 'demandas' ? DEM.novas() + DEM.pedAbertos() : k === 'pendencias' ? (+((document.querySelector('#btnPendApp .bp-n b') || {}).textContent) || 0) : 0;   // tarefas-prazos: nº de pendências na sub-aba
  const bt = (k, t) => `<button type="button" role="tab" data-aba="${k}" aria-pressed="${S.aba === k}" aria-selected="${S.aba === k}">${t}${n(k) ? ` (${n(k)})` : ''}</button>`;
  return `<div class="chips sub-op" role="tablist" aria-label="${esc(SUBS_P[pai][0])}" style="margin:0 0 12px">${SUBS_P[pai][1].some((x) => x[0] === pai) ? '' : bt(pai, SUBS_P[pai][0])}${SUBS_P[pai][1].map((x) => bt(x[0], x[1])).join('')}</div>`; }
// ---------- Tarefas e lembretes (08/11/2026, pedido do Cleiton) ----------
// Tarefas gerais e lembretes do corretor, fora dos leads e das demandas extras. Coleção `tarefas` no banco do painel.
// Origem: corretor (aqui), vivian (pedido no WhatsApp) ou diretoria (atribuída no Gestor ou pela Vivian). As da Vivian e da
// diretoria chegam pela rotina diária hub-vivere-coletores, que também leva as do painel à Vivian (Supabase) — decisão de 08/11/2026.
// Doc tarefas/<id>: {tipo:'tarefa'|'lembrete'|'recado', titulo, obs, data:'AAAA-MM-DD'|'', hora:'HH:MM'|'', prioridade:'alta'|'media'|'baixa',
//   situacao:'a_fazer'|'feita', feita_em, excluida, origem:'corretor'|'vivian'|'diretoria', por, criado_em, atualizado_em, atualizado_por}
// Gestor/diretoria: `g_tarefas` (foto do dia, Ver como) e `atribuicoes/<id>` {para:<slug>, ...campos, por, criado_em, entregue_em}.
S.tarefas = {}; S.atrib = {}; S.tfFiltro = 'abertas';
const autorTxt = (d, hora) => { const c = String((d && d._criado_por) || '').trim(), a = String((d && d._alterado_por) || '').trim(); if (!c && !a) return ''; const h = hora && a && d._alterado_em ? ' em ' + dt(d._alterado_em) : ''; return c && a ? (c === a ? `Criado e alterado por ${c}${h}` : `Criado por ${c} · alterado por ${a}${h}`) : c ? `Criado por ${c}` : `Alterado por ${a}${h}`; }; /* trocas-autor: quem criou e quem alterou (painel dividido) */
const autorLin = (d, cls, hora) => { const t = autorTxt(d, hora); return t ? `<div class="${cls || 'mut peq'} autor-etq">${esc(t)}</div>` : ''; };
const TF = (() => {
  const PRI = [['alta', 'Alta'], ['media', 'Média'], ['baixa', 'Baixa']];
  const PRI_I = { alta: 0, media: 1, baixa: 2 };
  const ORIG = { corretor: 'Você', vivian: 'Vivian', diretoria: 'Diretoria', automacao: 'Automação do CRM' };
  const FILTROS = [['abertas', 'A fazer'], ['recados', 'Recados'], ['hoje', 'Hoje'], ['atrasadas', 'Atrasadas'], ['semana', 'Próximos 7 dias'], ['sem_data', 'Sem data'], ['feitas', 'Feitas'], ['todas', 'Todas']];
  const hm = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const emDias = (n) => { const d = new Date(Date.now() + n * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const novoId = () => 't-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const lista = () => Object.entries(S.tarefas || {}).filter(([, t]) => t && !t.excluida && t.titulo).map(([id, t]) => ({ id, ...t }));
  const feita = (t) => t.situacao === 'feita';
  const atrasada = (t) => { if (feita(t) || !t.data) return false; const h = hojeISO(); return t.data < h || (t.data === h && !!t.hora && t.hora < hm()); };
  const deHoje = (t) => !feita(t) && t.data === hojeISO();
  const quando = (t) => (t.data ? t.data + 'T' + (t.hora || '99:99') : null);
  const rotQuando = (t) => { if (!t.data) return 'Sem data'; const h = hojeISO(); const dia = t.data === h ? 'Hoje' : t.data === emDias(1) ? 'Amanhã' : t.data === emDias(-1) ? 'Ontem' : dt(t.data); return dia + (t.hora ? ' · ' + t.hora : ''); };
  const pillPri = (t) => `<span class="pill ${t.prioridade === 'alta' ? 'alta' : t.prioridade === 'media' ? 'media' : ''}">${esc((PRI.find((p) => p[0] === t.prioridade) || PRI[1])[1])}</span>`;
  const pillTipo = (t) => (t.tipo === 'lembrete' ? '<span class="pill tf-lemb">🔔 Lembrete</span>' : t.tipo === 'recado' ? '<span class="pill tf-rec">📌 Recado</span>' : ''); /* trocas-f5m: recados */
  const pillSit = (t) => (feita(t) ? `<span class="pill ok">${t.tipo === 'recado' ? 'Lido' : 'Feita'}</span>` : atrasada(t) ? '<span class="pill alta">Atrasada</span>' : deHoje(t) ? '<span class="pill media">Hoje</span>' : '');
  const rotOrig = (t) => { if (S.gestor && (t.origem || 'corretor') === 'corretor') return esc(t._dono ? gExib(t._dono) : 'Corretor'); const o = ORIG[t.origem] || ORIG.corretor; return t.origem === 'diretoria' && t.por ? `${o} · ${esc(t.por)}` : esc(o); };
  const ba = (t) => ({ txt: [t.titulo, t.obs, ORIG[t.origem], t.por, t.tipo === 'lembrete' ? 'lembrete' : t.tipo === 'recado' ? 'recado' : 'tarefa'].filter(Boolean).join(' · ') });
  const filtra = (L, f) => {
    const h = hojeISO(), sem = emDias(7);
    if (f === 'hoje') return L.filter((t) => deHoje(t));
    if (f === 'atrasadas') return L.filter(atrasada);
    if (f === 'semana') return L.filter((t) => !feita(t) && t.data && t.data >= h && t.data <= sem);
    if (f === 'sem_data') return L.filter((t) => !feita(t) && !t.data);
    if (f === 'recados') return L.filter((t) => t.tipo === 'recado' && !feita(t));
    if (f === 'feitas') return L.filter(feita);
    if (f === 'todas') return L;
    return L.filter((t) => !feita(t));
  };
  const selo = () => lista().filter((t) => atrasada(t) || deHoje(t)).length;
  const seloDiz = () => { const L = lista(), h = L.filter((t) => deHoje(t) && !atrasada(t)).length, a = L.filter(atrasada).length; return [a ? a + (a === 1 ? ' atrasada' : ' atrasadas') : '', h ? h + ' para hoje' : ''].filter(Boolean).join(' e '); };   // varredura-r4 (P05)
  const btOk = (t) => `<button type="button" class="tf-ok${feita(t) ? ' on' : ''}" data-tf-ok="${esc(t.id)}" aria-pressed="${feita(t)}" aria-label="${feita(t) ? 'Reabrir' : t.tipo === 'recado' ? 'Marcar como lido' : 'Marcar como feita'}: ${esc(t.titulo)}" title="${feita(t) ? 'Reabrir' : 'Marcar como feita'}">✓</button>`;
  /* trocas-bloco5 (156, 26/11/2026, Nícollas; condição do Cleiton): a diretoria conclui, edita e exclui tarefas de qualquer painel,
     sempre com registro (quem, quando e o quê, em gestor_log no próprio documento; o banco guarda a versão anterior em
     painel_docs_hist) e a excluída vai para o Arquivo (excluida: true), nunca some. Sem a ponte do app, segue só leitura. */
  const gestorTf = () => !!(S.gestor && window.VIVERE_PONTE && VIVERE_PONTE.gravarTarefaEm);
  const soLer = () => S.gestor && !gestorTf();
  const arq = () => Object.entries(S.tarefas || {}).filter(([, t]) => t && t.excluida && t.titulo).map(([id, t]) => ({ id, ...t }));
  const filtrosVis = () => (S.gestor ? FILTROS.concat([['arquivo', 'Arquivo']]) : FILTROS);
  const quemG = () => { let n = ''; try { n = ((window.VIVERE_PONTE && VIVERE_PONTE.estado && VIVERE_PONTE.estado()) || {}).eu_nome || ''; } catch (e) { n = ''; } return String(n || S.info.saudacao || S.info.corretor || 'Diretoria').trim(); };
  const CAMPOS_TF = { titulo: 'texto', obs: 'observação', data: 'data', hora: 'hora', prioridade: 'prioridade', tipo: 'tipo' };
  async function gravarTfG(id, patch, acao, okMsg) {
    const t = (S.tarefas || {})[id];
    if (!gestorTf() || !t || !t._dono) { toast(!gestorTf() ? SO_LEITURA : 'Não deu para achar o painel desta tarefa. Recarregue a página.'); return false; }
    if (t.excluida && acao !== 'restaurou') { toast('Esta tarefa está no Arquivo: fica como foi excluída.'); return false; }
    let rot = acao, antes = null;
    if (acao === 'editou') {
      const m = Object.keys(CAMPOS_TF).filter((k) => String(patch[k] ?? '') !== String(t[k] ?? ''));
      if (!m.length) { toast('Nada mudou.'); return true; }
      rot = 'editou: ' + m.map((k) => CAMPOS_TF[k]).join(', '); antes = {}; m.forEach((k) => { antes[k] = t[k] ?? ''; });
    }
    const ent = { acao: rot, por: quemG(), em: agora() }; if (antes) ent.antes = antes;
    const p = { ...patch, gestor_log: (Array.isArray(t.gestor_log) ? t.gestor_log : []).concat([ent]).slice(-30), atualizado_em: agora(), atualizado_por: 'gestor' };
    const completo = {}; Object.keys(t).forEach((k) => { if (k.charAt(0) !== '_') completo[k] = t[k]; }); Object.assign(completo, p);
    try { await VIVERE_PONTE.gravarTarefaEm(t._dono, t._id || id, p, completo); toast(okMsg + ' · painel de ' + gCurto(t._dono)); return true; }
    catch (e) { toast('Não foi possível salvar: ' + ((e && e.message) || 'erro desconhecido')); return false; }
  }
  const logHTML = (t) => { const L = Array.isArray(t.gestor_log) ? t.gestor_log : []; if (!L.length) return '';
    return `<details class="painel tf-log" style="margin-top:12px"><summary class="peq" style="cursor:pointer"><b>Registro da diretoria</b> (${L.length})</summary>${L.slice().reverse().map((g) => `<div class="mut peq" style="margin-top:4px">${dt(g.em)} · ${esc(g.por || 'Diretoria')} ${esc(g.acao || '')}${g.antes ? ' (antes: ' + esc(Object.entries(g.antes).map(([k, v]) => (CAMPOS_TF[k] || k) + ' “' + String(v || '—').slice(0, 60) + '”').join('; ')) + ')' : ''}</div>`).join('')}</details>`; };

  function vista() {
    const L0 = lista();
    const cont = (f) => (f === 'arquivo' ? arq().length : filtra(L0, f).length);
    const fb = BA.filtra(qDe() ? L0 : S.gestor && S.tfFiltro === 'arquivo' ? arq() : filtra(L0, S.tfFiltro), qDe(), ba);
    const L = fb.lista; qInfo(fb, 'tarefas');
    const cols = [
      { k: '_ok', l: 'Feita', ord: false, h: btOk },
      { k: 'titulo', l: 'Tarefa', h: (t) => `<b class="tf-tit${feita(t) ? ' tf-feita' : ''}">${esc(t.titulo)}</b> ${pillTipo(t)}${hitBA(t)}${t.obs ? `<div class="mut peq tf-obs">${esc(t.obs)}</div>` : ''}${autorLin(t)}` },
      { k: '_quando', l: 'Quando', v: quando, h: (t) => `${esc(rotQuando(t))} ${pillSit(t)}` },
      { k: 'prioridade', l: 'Prioridade', v: (t) => PRI_I[t.prioridade] ?? 1, h: pillPri },
      { k: 'origem', l: 'Origem', h: (t) => `<span class="peq">${rotOrig(t)}</span>` },
      { k: 'criado_em', l: 'Criada', h: (t) => `<span class="peq">${dt(t.criado_em)}</span>` },
    ];
    if (S.gestor && S.verComo === 'todos') cols.splice(1, 0, { k: '_dono', l: 'Corretor', v: (t) => gExib(t._dono || ''), h: (t) => `<span class="peq" style="white-space:normal">${esc(gExib(t._dono || ''))}</span>` });
    const cartao = (t) => `<div class="cm-l1">${btOk(t)}<span class="cm-nome tf-tit${feita(t) ? ' tf-feita' : ''}">${esc(t.titulo)}</span>${pillTipo(t)}${hitBA(t)}<span class="cm-v">${pillPri(t)}</span></div>
      <div class="cm-lin"><b>${esc(rotQuando(t))}</b> ${pillSit(t)} · ${rotOrig(t)}${S.gestor && S.verComo === 'todos' && t._dono && (t.origem || 'corretor') !== 'corretor' ? ' · para ' + esc(gExib(t._dono)) : ''}</div>${t.obs ? `<div class="cm-lin mut">${esc(t.obs)}</div>` : ''}${autorLin(t, 'cm-lin mut peq')}`;
    const quem = S.gestor ? (S.verComo === 'todos' ? 'de todos os painéis' : 'de ' + esc(gCurto(S.verComo))) : '';
    const nota = S.gestor
      ? gestorTf() ? `Tarefas ${quem}, ao vivo. Como diretoria, você conclui, edita e exclui as tarefas de qualquer painel: fica registrado quem fez, quando e o quê, e a excluída vai para o Arquivo. Para passar uma tarefa nova a um corretor, use “+ Atribuir tarefa”: ela entra na hora no painel de quem você escolher.`
      : `Tarefas ${quem}, ao vivo (só leitura). Para passar uma tarefa a um corretor, use “+ Atribuir tarefa”: ela entra na hora no painel de quem você escolher.`
      : 'Suas tarefas e lembretes do dia a dia, fora dos leads. A Vivian também anota aqui o que você pedir pelo WhatsApp, e a diretoria pode passar tarefas para você.';
    return `<section class="sec">
    <div class="linha" style="justify-content:space-between"><div><h2 style="margin:0">Tarefas e lembretes</h2><p class="mut peq" style="margin:2px 0 0">${nota}</p></div>
      <div class="linha">${S.gestor ? '<button class="b p" type="button" data-tf-atrib="">+ Atribuir tarefa</button>' : '<button class="b p" type="button" data-tf-nova="">+ Nova tarefa</button>'}</div></div>
    ${qDe() ? '<p class="mut peq" style="margin:0">Com a busca, a lista procura em todas as tarefas, feitas ou não.</p>' : ''}
    <div class="chips" role="group" aria-label="Filtrar tarefas"${qDe() ? ' hidden' : ''}>${filtrosVis().map(([k, t]) => `<button type="button" data-tf-filtro="${k}" aria-pressed="${S.tfFiltro === k}">${esc(t)} (${cont(k)})</button>`).join('')}</div>
    ${tabela('tarefas', cols, L, { padrao: { c: '_quando', d: 1 }, abre: (t) => 'tarefa:' + t.id, cartao, vazio: S.tfFiltro === 'abertas' && !qDe() ? 'Nada a fazer por aqui. Toque em “+ Nova tarefa” para anotar.' : 'Nenhuma tarefa neste filtro.' })}
    ${S.gestor ? blocoAtrib() : ''}
    </section>`;
  }

  // Bloco do Início: atrasadas e de hoje, com o ✓ à mão
  function blocoHoje() {
    const L = lista().filter((t) => atrasada(t) || deHoje(t)).sort((a, b) => String(quando(a)).localeCompare(String(quando(b))) || (PRI_I[a.prioridade] ?? 1) - (PRI_I[b.prioridade] ?? 1));
    const semData = lista().filter((t) => !feita(t) && !t.data).length;
    const itens = L.slice(0, 6).map((t) => `<div class="aviso tf-av">${btOk(t)}<div><b>${esc(t.titulo)}</b> ${pillTipo(t)}<div class="o">${esc(rotQuando(t))} ${pillSit(t)} · ${rotOrig(t)}</div></div><button class="b" type="button" data-abre="tarefa:${esc(t.id)}">Abrir</button></div>`).join('');
    return `<div class="painel tf-hoje"><div class="linha" style="justify-content:space-between"><h2 style="margin:0">Tarefas de hoje</h2><div class="linha">${S.gestor ? '' : '<button class="b" type="button" data-tf-nova="">+ Nova</button>'}<button class="b" type="button" data-aba="tarefas">Ver todas</button></div></div>
      ${itens || `<div class="vazio" style="padding:10px 0">Nenhuma tarefa para hoje${semData ? ` · ${semData} sem data em <button class="copiar" type="button" data-aba="tarefas">Tarefas</button>` : ''}.</div>`}
      ${L.length > 6 ? `<p class="mut peq" style="margin:6px 0 0">e mais ${L.length - 6} em <button class="copiar" type="button" data-aba="tarefas">Tarefas</button>.</p>` : ''}</div>`;
  }

  // ---------- Gavetas ----------
  const campos = (t) => `
      <label class="c">Tipo<select id="tfTipo"><option value="tarefa"${t.tipo !== 'lembrete' ? ' selected' : ''}>Tarefa</option><option value="lembrete"${t.tipo === 'lembrete' ? ' selected' : ''}>Lembrete</option><option value="recado"${t.tipo === 'recado' ? ' selected' : ''}>Recado</option></select></label>
      <label class="c">Prioridade<select id="tfPri">${PRI.map(([k, l]) => `<option value="${k}"${(t.prioridade || 'media') === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="c inteiro">O que fazer<input id="tfTit" required maxlength="160" value="${esc(t.titulo || '')}" placeholder="Ex.: levar as chaves do AP336 ao chaveiro"></label>
      <label class="c">Data (opcional)<input id="tfData" type="date" value="${esc(t.data || '')}"></label>
      <label class="c">Hora (opcional)<input id="tfHora" type="time" value="${esc(t.hora || '')}"></label>
      <label class="c inteiro">Observação (opcional)<textarea id="tfObs" maxlength="800" placeholder="Detalhes, endereço, com quem falar">${esc(t.obs || '')}</textarea></label>`;
  function gaveta(id) {
    const novo = !id, t = novo ? { tipo: 'tarefa', prioridade: 'media', data: S.tfData || '' } : (S.tarefas || {})[id];
    if (!t) return '';
    const info = novo ? '' : `<p class="mut peq" style="margin:4px 0 0">${S.gestor && t._dono ? `Painel de <b>${esc(gNome(t._dono))}</b> · ` : ''}${rotOrig(t)} · criada em ${dt(t.criado_em)}${feita(t) && t.feita_em ? ' · feita em ' + dt(t.feita_em) : ''}</p>${autorLin(t, 'mut peq', 1)}`;
    return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Tarefa">
    <div class="cab"><div><p class="mut peq" style="margin:0">${novo ? 'Anotar' : t.tipo === 'lembrete' ? 'Lembrete' : t.tipo === 'recado' ? 'Recado' : 'Tarefa'}</p><h3>${novo ? 'Nova tarefa' : esc(t.titulo)}</h3>${novo ? '' : pillSit(t)}${info}</div><button class="b" type="button" data-fechar>Fechar</button></div>
    ${soLer() || t.excluida ? `<div class="painel">${t.excluida ? `<p class="peq" style="margin:0 0 6px"><b>Excluída</b>${t.excluida_em ? ' em ' + dt(t.excluida_em) : ''}${t.excluida_por ? ' por ' + esc(t.excluida_por) : ''}: está no Arquivo, com o registro guardado.</p>${gestorTf() ? `<button class="b" type="button" data-tf-rest="${esc(id)}" style="margin:0 0 8px">Restaurar tarefa</button>` : ''}` : ''}<p style="margin:0">${esc(t.obs || 'Sem observação.')}</p><p class="mut peq" style="margin:8px 0 0">${esc(rotQuando(t))} · prioridade ${esc((PRI.find((p) => p[0] === t.prioridade) || PRI[1])[1])}. ${t.excluida ? '' : ' Só leitura no painel do gestor.'}</p></div>` : `
    <form id="fTarefa" class="form" data-id="${esc(id || '')}">${campos(t)}
      <div class="inteiro linha"><button class="b p" type="submit">${novo ? 'Anotar' : 'Salvar'}</button>${novo ? '' : `<button class="b" type="button" data-tf-ok="${esc(id)}">${feita(t) ? 'Reabrir' : t.tipo === 'recado' ? '✓ Marcar como lido' : '✓ Marcar como feita'}</button><button class="b" type="button" data-tf-exc="${esc(id)}">Excluir</button>`}<span class="erro" id="eTarefa"></span></div>
    </form>`}${novo ? '' : logHTML(t)}
  </div>`;
  }
  function gavetaAtrib() {
    const P = gPaineis();
    return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Atribuir tarefa">
    <div class="cab"><div><p class="mut peq" style="margin:0">Diretoria · entra na hora no painel do corretor</p><h3>Atribuir tarefa</h3></div><button class="b" type="button" data-fechar>Fechar</button></div>
    <form id="fAtrib" class="form">
      <label class="c inteiro">Para<select id="tfPara" required><option value="">Escolha o corretor</option>${P.map((p) => `<option value="${esc(p.slug)}"${S.verComo === p.slug ? ' selected' : ''}>${esc(p.nome || p.slug)}</option>`).join('')}</select></label>
      ${campos({ tipo: 'tarefa', prioridade: 'media' })}
      <div class="inteiro linha"><button class="b p" type="submit">Atribuir</button><span class="erro" id="eAtrib"></span></div>
    </form></div>`;
  }
  function blocoAtrib() {
    const A = Object.entries(S.atrib || {}).map(([id, a]) => ({ id, ...a })).filter((a) => a && a.titulo && !a.cancelada).sort((a, b) => String(b.criado_em || '').localeCompare(String(a.criado_em || '')));
    if (!A.length) return '';
    const linha = (a) => `<div class="aviso"><span class="pill ${a.entregue_em ? 'ok' : 'media'}">${a.entregue_em ? 'Entregue' : 'Aguardando'}</span><div><b>${esc(a.titulo)}</b> · para ${esc(gNome(a.para))}<div class="o">${esc(a.data ? dt(a.data) + (a.hora ? ' ' + a.hora : '') : 'Sem data')} · por ${esc(a.por || 'diretoria')} · ${a.entregue_em ? 'entregue em ' + dt(a.entregue_em) : 'criada em ' + dt(a.criado_em)}</div></div>${a.entregue_em ? '' : `<button class="b" type="button" data-tf-cancatrib="${esc(a.id)}">Cancelar</button>`}</div>`;
    return `<div class="painel" style="margin-top:14px"><h2 style="margin-bottom:6px">Atribuídas pela diretoria</h2>${A.slice(0, 30).map(linha).join('')}</div>`;
  }

  // ---------- Escritas ----------
  const ler = () => {
    const v = (i) => (document.getElementById(i) || {}).value || '';
    return { tipo: v('tfTipo') === 'lembrete' ? 'lembrete' : v('tfTipo') === 'recado' ? 'recado' : 'tarefa', prioridade: PRI_I[v('tfPri')] != null ? v('tfPri') : 'media', titulo: v('tfTit').trim().slice(0, 160), obs: v('tfObs').trim().slice(0, 800), data: /^\d{4}-\d{2}-\d{2}$/.test(v('tfData')) ? v('tfData') : '', hora: /^\d{2}:\d{2}$/.test(v('tfHora')) ? v('tfHora') : '' };
  };
  async function salvar(form) {
    const id = form.dataset.id, x = ler();
    if (!x.titulo) { const e = document.getElementById('eTarefa'); if (e) e.textContent = 'Escreva o que fazer.'; return; }
    if (x.hora && !x.data) x.data = hojeISO();   // hora sem data = hoje
    const base = { ...x, atualizado_em: agora(), atualizado_por: 'painel' };
    const ok = id && S.gestor ? await gravarTfG(id, x, 'editou', 'Tarefa salva.')   // trocas-bloco5 (156)
      : id
      ? await gravar(() => db.collection('tarefas').doc(id).update(base), 'Tarefa salva.')
      : await gravar(() => db.collection('tarefas').doc(novoId()).set({ ...base, situacao: 'a_fazer', feita_em: '', excluida: false, origem: 'corretor', por: S.info.corretor || '', criado_em: agora() }), 'Tarefa anotada.');
    if (ok) fechar();
  }
  async function alternar(id) {
    const t = (S.tarefas || {})[id]; if (!t) return;
    const f = !feita(t);
    const ok = S.gestor ? await gravarTfG(id, { situacao: f ? 'feita' : 'a_fazer', feita_em: f ? agora() : '' }, f ? 'concluiu' : 'reabriu', f ? 'Feita. ✓' : 'Tarefa reaberta.') : await gravar(() => db.collection('tarefas').doc(id).update({ situacao: f ? 'feita' : 'a_fazer', feita_em: f ? agora() : '', atualizado_em: agora(), atualizado_por: 'painel' }), f ? 'Feita. ✓' : 'Tarefa reaberta.');
    if (ok && S.aberto && S.aberto.tipo === 'tarefa') fechar();
  }
  async function excluir(id, bt) {
    if (!bt.dataset.confirma) { bt.dataset.confirma = '1'; bt.textContent = 'Toque de novo para excluir'; return; }
    // exclusão marcada (excluida: true) para a rotina levar à Vivian; a linha some do painel
    const ok = S.gestor ? await gravarTfG(id, { excluida: true, excluida_em: agora(), excluida_por: quemG() }, 'excluiu', 'Tarefa excluída: foi para o Arquivo.') : await gravar(() => db.collection('tarefas').doc(id).update({ excluida: true, atualizado_em: agora(), atualizado_por: 'painel' }), 'Tarefa excluída.');
    if (ok) fechar();
  }
  async function atribuir(form) {
    const para = (document.getElementById('tfPara') || {}).value || '', x = ler(), e = document.getElementById('eAtrib');
    if (!para) { if (e) e.textContent = 'Escolha o corretor.'; return; }
    if (!x.titulo) { if (e) e.textContent = 'Escreva o que fazer.'; return; }
    if (x.hora && !x.data) x.data = hojeISO();
    try {
      // varredura-r2 (C13): grava direto na lista de tarefas do corretor; a antiga entrega diária parou e a tarefa não chegava
      const quem = String(S.info.saudacao || '').trim() || S.info.corretor || 'Diretoria', PT = window.VIVERE_PONTE;
      if (!PT || !PT.criarTarefaEm) throw new Error('a página está desatualizada; recarregue e tente de novo');
      await PT.criarTarefaEm(para, 'd-' + novoId().slice(2), { ...x, situacao: 'a_fazer', feita_em: '', excluida: false, origem: 'diretoria', por: quem, criado_em: agora(), atualizado_em: agora(), atualizado_por: 'diretoria' });
      toast(`Tarefa atribuída a ${gCurto(para)}. Já está no painel.`); fechar();
    } catch (er) { if (e) e.textContent = 'Não foi possível salvar: ' + (er && er.code === 'invalid_argument' ? 'sem permissão neste painel.' : (er && er.message) || 'erro desconhecido'); }
  }
  async function cancelarAtrib(id) {
    try { await db.collection('atribuicoes').doc(id).update({ cancelada: true }); toast('Atribuição cancelada.'); }
    catch (er) { toast('Não foi possível cancelar: ' + ((er && er.message) || 'erro desconhecido')); }
  }

  document.addEventListener('click', (ev) => {
    const b = ev.target.closest && ev.target.closest('[data-tf-ok],[data-tf-nova],[data-tf-atrib],[data-tf-filtro],[data-tf-exc],[data-tf-cancatrib],[data-tf-rest]'); if (!b) return;
    const d = b.dataset;
    if (d.tfOk) { ev.stopPropagation(); return alternar(d.tfOk); }
    if (d.tfNova !== undefined) { if (S.gestor) return toast(SO_LEITURA); return abrir('tarefa', null); }
    if (d.tfAtrib !== undefined) return abrir('atrib', null);
    if (d.tfFiltro) { S.tfFiltro = d.tfFiltro; return render(); }
    if (d.tfExc) return excluir(d.tfExc, b);
    if (d.tfRest) { if (!tocarDeNovo(b, 'Toque de novo para restaurar')) return; return gravarTfG(d.tfRest, { excluida: false, excluida_em: '', excluida_por: '' }, 'restaurou', 'Tarefa restaurada.').then((ok) => { if (ok) fechar(); }); }   // trocas-bloco5b
    if (d.tfCancatrib) { if (!tocarDeNovo(b, 'Toque de novo para cancelar')) return; return cancelarAtrib(d.tfCancatrib); }   // trocas-usabilidade-f2 (Lucas #14)
  }, true);
  document.addEventListener('submit', (ev) => {
    if (ev.target.id === 'fTarefa') { ev.preventDefault(); salvar(ev.target); }
    else if (ev.target.id === 'fAtrib') { ev.preventDefault(); atribuir(ev.target); }
  });
  return { vista, blocoHoje, gaveta, gavetaAtrib, selo, seloDiz, lista, atrasada, deHoje };
})();
const vTarefas = () => TF.vista();

ROT_ABA_Q.tarefas = 'tarefas e lembretes: título, observação, origem';
// ---------- A CAPTAR no painel: botão fixo no cabeçalho e aba própria (09/11/2026, pedido do Cleiton) ----------
// Objetivo: levar o corretor ao A CAPTAR com o menor caminho. Regras que seguem valendo: a trava é feita no próprio A CAPTAR,
// em tempo real, e vale 3 dias (desde 19/11/2026) desde o último contato registrado; nome, telefone e link só para quem travou; Captei com 1 Capcoin
// por busca e OK da diretoria. A lista daqui é a foto do dia (acaptar/estado + captados, pela Entrega Captação da rotina diária).
// O claude.ai não repassa o endereço (# ou ?) à página publicada (testado em 09/11/2026), então o botão 🎯 de cada imóvel copia
// o código (AC- + 6 caracteres do id opaco do captado, o mesmo que a rotina grava no A CAPTAR) e abre o A CAPTAR; lá o corretor
// cola o código na caixa "Código do painel" e cai direto no imóvel. O código não revela o anúncio nem o dono.
const acapCod = (k) => /^k[0-9a-f]{6}/.test(String(k)) ? 'AC-' + String(k).slice(1, 7).toUpperCase() : '';
const acapPrim = (s) => String(s || '').trim().split(/\s+/)[0] || '';
function acapItens() {
  const A = S.acap || {}, base = A.base || {}, capt = A.captei || {}, trv = A.travas || {}, C = S.capt || {};
  const ids = [...new Set([...Object.keys(base), ...Object.keys(capt), ...Object.keys(trv).filter((k) => trv[k] && trv[k].uid)])];
  return ids.map((k) => {
    const c = C[k] || {}, tv = acapTrava(k), x = Object.assign({}, tv || {}, c);
    const sit = tv ? (acapEhMinha(tv) ? 'minha' : 'outro') : c.situacao === 'meu' ? 'dist' : c.situacao === 'outro' ? 'outro' : 'livre';
    return { id: k, cod: acapCod(k), lista: base[k] ? 'disp' : capt[k] ? 'captei' : 'disp', sit, tv, quem: tv ? acapPrim(tv.nome) : '', vence: tv ? tv.vence || '' : '',
      tipo: x.tipo || 'Imóvel', fin: x.fin || '', bairro: x.bairro || '', valor: +x.valor || null, dorm: +x.dorm || null, area: +x.area || null,
      foto_id: c.foto_id || '', end: endCapt(c) || endCapt(tv), coletado_em: c.coletado_em || String((tv && tv.desde) || '').slice(0, 10), estrelas: +c.estrelas || 0,
      lead_painel: c.lead_painel || '' };
  });
}
function acapContas() {
  const L = acapItens();
  return { livres: L.filter((r) => r.lista === 'disp' && r.sit === 'livre').length, captei: L.filter((r) => r.lista === 'captei' && r.sit === 'livre').length,
    minhas: L.filter((r) => r.sit === 'minha').length, outros: L.filter((r) => r.sit === 'outro').length, total: L.length };
}
// botão fixo no cabeçalho, ao lado do tema e do olho (e na barra mínima do celular): leva direto ao A CAPTAR
function pintaBtnAcap() {
  const t = document.getElementById('btnTema'); if (!t) return;
  let b = document.getElementById('btnAcap');
  if (!b) { b = document.createElement('a'); b.id = 'btnAcap'; b.className = 'btn-tema btn-acap'; b.target = '_blank'; b.rel = 'noopener'; t.parentNode.insertBefore(b, t); }
  const c = acapContas(), tem = !!S.acap;
  if (b.getAttribute('href') !== acapUrl()) b.setAttribute('href', acapUrl());
  const h = `<span class="ba-ic" aria-hidden="true">🎯</span><span class="ba-t">A CAPTAR</span>${tem ? `<span class="ba-n"><b>${c.livres}</b> livre${c.livres === 1 ? '' : 's'}</span><span class="ba-n ba-m"><b>${c.minhas}</b> ${c.minhas === 1 ? 'seu' : 'seus'}</span>` : ''}`;
  if (b.innerHTML !== h) b.innerHTML = h;
  const rot = tem ? `A CAPTAR: ${c.livres} imóve${c.livres === 1 ? 'l livre' : 'is livres'} para captar e ${c.minhas} em captação por você. Abre o A CAPTAR em outra aba.` : 'Abrir o A CAPTAR em outra aba: imóveis de proprietários para a Vivere captar.';
  if (b.title !== rot) { b.title = rot; b.setAttribute('aria-label', rot); }
  const m = document.querySelector('.topo-mini .tm-acap');
  if (m) { if (m.getAttribute('href') !== acapUrl()) m.setAttribute('href', acapUrl()); const hm = `🎯${tem ? ` <b>${c.livres}</b>·<b>${c.minhas}</b>` : ' A CAPTAR'}`; if (m.innerHTML !== hm) m.innerHTML = hm; m.title = rot; m.setAttribute('aria-label', rot); }
}
const SIT_ACAP = { minha: 0, dist: 1, livre: 2, outro: 3 };
function seloAcap(r) {
  if (r.sit === 'minha') return `<span class="pill ok">🎯 Em captação por você${r.vence ? ' até ' + esc(dt(r.vence).slice(0, 5)) : ''}</span>`;
  if (r.sit === 'outro') return r.tv ? `<span class="pill media">Em captação por ${r.quem ? esc(r.quem) : 'outro corretor'}</span>` : '<span class="pill media">Com outro corretor (diretoria)</span>';
  if (r.sit === 'dist') return '<span class="pill ok">Distribuído a você</span>';
  return r.lista === 'captei' ? '<span class="pill acap-cp">Livre · sem contato (Captei)</span>' : '<span class="pill acap-lv">Livre</span>';
}
function acaoAcap(r, curto) {
  if (r.sit === 'outro') return '<span class="peq mut">Outro corretor está captando. Não oferte.</span>';
  if (r.sit === 'dist') return r.lead_painel && S.leads[r.lead_painel] ? `<button class="b p" type="button" data-lead="${esc(r.lead_painel)}">Abrir o proprietário</button>` : '<span class="peq mut">Distribuído a você: chega em Meus leads na próxima entrega.</span>';
  if (!r.cod) return linkAcap('Abrir o A CAPTAR', 'b');
  const rot = curto ? (r.sit === 'minha' ? '🎯 Abrir no A CAPTAR' : r.lista === 'captei' ? '🎯 Pedir o Captei (1 Capcoin)' : '🎯 Captar no A CAPTAR') : (r.sit === 'minha' ? '🎯 Abrir' : r.lista === 'captei' ? '🎯 Pedir Captei' : '🎯 Captar');
  return `<button class="b${r.sit === 'minha' ? '' : ' p'}" type="button" data-acapir="${esc(r.cod)}" title="Copia o código ${esc(r.cod)} e abre o A CAPTAR: cole o código na caixa “Código do painel”">${rot}</button>`;
}
const codAcap = (r) => r.cod ? `<button class="copiar acap-cod" type="button" data-acapcopia="${esc(r.cod)}" title="Copiar o código para colar no A CAPTAR">${esc(r.cod)}</button>` : '';
const fotoAcap = (r, cls) => fotoCaptUrl(r.foto_id) ? `<img class="acap-ft${cls ? ' ' + cls : ''}" src="${esc(fotoCaptUrl(r.foto_id))}" alt="Foto do imóvel" loading="lazy">` : `<span class="acap-ft sem${cls ? ' ' + cls : ''}" aria-hidden="true">🏠</span>`;
const valAcap = (r) => r.valor ? `<span data-sens>${esc(r.fin === 'Locação' ? brl(r.valor) + '/mês' : brl(r.valor))}</span>` : '—';
S.acapF = (() => { try { return sessionStorage.getItem('painel.acapF') || 'livres'; } catch (e) { return 'livres'; } })();
ROT_ABA_Q.acaptar = 'imóveis a captar: bairro, tipo, rua, código, 2 dorm, valor';
function vAcaptar() {
  const L0 = acapItens(), A = S.acap || {}, c = acapContas();
  const FIL = [['livres', 'Livres para captar', (r) => r.lista === 'disp' && r.sit === 'livre', c.livres], ['minhas', 'Em captação por você', (r) => r.sit === 'minha' || r.sit === 'dist', c.minhas],
    ['captei', 'Captei · 1 Capcoin', (r) => r.lista === 'captei' && r.sit === 'livre', c.captei], ['outros', 'Com outros corretores', (r) => r.sit === 'outro', c.outros], ['todos', 'Todos', () => true, L0.length]];
  const f = FIL.find((x) => x[0] === S.acapF) || FIL[0];
  const fB = BA.filtra(L0.filter(f[2]), qDe('acaptar'), (r) => ({ txt: [r.tipo, r.fin, r.bairro, r.end, r.cod, r.quem].filter(Boolean).join(' · '), docs: [], valores: [r.valor], nums: { dorm: r.dorm } }));
  const L = fB.lista; if (S.aba === 'acaptar') qInfo(fB, 'imóveis');
  const cols = [
    { k: '_foto', l: 'Foto', ord: false, h: (r) => fotoAcap(r) },
    { k: 'tipo', l: 'Imóvel', h: (r) => `<b>${esc(r.tipo)}</b>${hitBA(r)}<div class="mut peq">${esc(r.fin || '')}</div>${codAcap(r)}` },
    { k: 'bairro', l: 'Bairro e endereço', h: (r) => `${esc(r.bairro || '—')}${r.end ? `<div class="mut peq" data-sens>${esc(r.end)}</div>` : ''}` },
    { k: 'valor', l: 'Valor', n: true, h: valAcap },
    { k: 'dorm', l: 'Dorm.', n: true, h: (r) => num(r.dorm) },
    { k: 'area', l: 'Área', n: true, h: (r) => r.area ? num(r.area) + ' m²' : '—' },
    { k: 'coletado_em', l: 'Achado em', h: (r) => r.coletado_em ? `<span style="white-space:nowrap">${dt(r.coletado_em)}</span>` : '—' },
    { k: '_sit', l: 'Situação', v: (r) => SIT_ACAP[r.sit] * 10 + (r.lista === 'captei' ? 1 : 0), h: seloAcap },
    { k: '_acao', l: 'No A CAPTAR', ord: false, h: (r) => acaoAcap(r, false) },
  ];
  const vazio = !S.acap ? 'A lista do A CAPTAR chega neste painel uma vez por dia, de manhã. Enquanto isso, abra o A CAPTAR pelo botão acima.'
    : f[0] === 'minhas' ? 'Você não está captando nenhum imóvel agora. Escolha um em “Livres para captar”.' : 'Nenhum imóvel neste filtro.';
  return `<section class="sec acap-aba"><div class="linha" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><h2>🎯 A CAPTAR</h2>${linkAcap('Abrir o A CAPTAR ↗', 'b p')}</div>
    <p class="peq mut acap-como">Imóveis de proprietários que anunciam direto e ainda não estão na Vivere. Toque em <b>🎯</b> no imóvel: o código é copiado e o A CAPTAR abre; cole o código na caixa <b>“Código do painel”</b> e trave o imóvel em seu nome. Nome, telefone e o anúncio aparecem lá, só para você; a trava vale 3 dias desde o último contato registrado.</p>
    <div class="cartoes acap-cts">
      <button type="button" class="cartao" data-acapf="livres"><div class="r">Livres para captar</div><div class="v">${c.livres}</div><div class="s">com contato do proprietário</div></button>
      <button type="button" class="cartao" data-acapf="minhas"><div class="r">Em captação por você</div><div class="v">${c.minhas}</div><div class="s">trava de 3 dias no A CAPTAR</div></button>
      <button type="button" class="cartao" data-acapf="captei"><div class="r">Captei</div><div class="v">${c.captei}</div><div class="s">sem contato · 1 Capcoin com OK</div></button>
      <button type="button" class="cartao" data-acapf="outros"><div class="r">Com outros corretores</div><div class="v">${c.outros}</div><div class="s">não oferte</div></button>
    </div>
    <div class="chips acap-fil" role="tablist" aria-label="Filtrar os imóveis a captar">${FIL.map(([k, l, , n]) => `<button type="button" role="tab" data-acapf="${k}" aria-pressed="${k === f[0]}" aria-selected="${k === f[0]}">${esc(l)} (${n})</button>`).join('')}</div>
    <div class="acap-lista">${tabela('acap', cols, L, { padrao: { c: 'coletado_em', d: -1 }, vazio, cartao: (r) => `<div class="com-capa">${fotoAcap(r, 'g')}<div class="txt">
      <div class="cm-l1"><span class="cm-nome">${esc(r.tipo)} · ${esc(r.bairro || '—')}</span>${hitBA(r)}<b class="cm-v">${valAcap(r)}</b></div>
      ${r.end ? `<div class="cm-lin" data-sens>${esc(r.end)}</div>` : ''}
      <div class="acap-cg"><div><span class="r">Negócio</span>${esc(r.fin || '—')}</div><div><span class="r">Dorm.</span>${num(r.dorm)}</div><div><span class="r">Área</span>${r.area ? num(r.area) + ' m²' : '—'}</div><div><span class="r">Achado em</span>${r.coletado_em ? dt(r.coletado_em) : '—'}</div></div>
      <div class="cm-acoes acap-ac">${seloAcap(r)}${codAcap(r)}${acaoAcap(r, true)}</div></div></div>` })}</div>
    <p class="status">Lista do dia${A.atualizado_em ? ` (atualizada em ${esc(dt(String(A.atualizado_em).replace(' ', 'T')))})` : ''}: chega 1 vez por dia, de manhã. A trava acontece no A CAPTAR, na hora; o selo daqui pode estar até 1 dia atrás.</p></section>`;
}
document.addEventListener('click', (ev) => {
  const t = ev.target.closest && ev.target.closest('[data-acapir],[data-acapcopia],[data-acapf]'); if (!t) return;
  if (t.dataset.acapf) { S.acapF = t.dataset.acapf; try { sessionStorage.setItem('painel.acapF', S.acapF); } catch (e) {} if (S.aba !== 'acaptar') { S.aba = 'acaptar'; try { sessionStorage.setItem('painel.aba', S.aba); } catch (e) {} } render(); return; }
  ev.preventDefault(); ev.stopPropagation();
  const cod = t.dataset.acapir || t.dataset.acapcopia;
  const avisa = (ok) => toast(ok ? `Código ${cod} copiado. ${t.dataset.acapir ? 'No A CAPTAR, cole' : 'Cole'} na caixa “🎯 Código do painel”.` : `Copie o código ${cod} e cole na caixa “🎯 Código do painel” do A CAPTAR.`);
  try { navigator.clipboard.writeText(cod).then(() => avisa(true), () => avisa(false)); } catch (e) { avisa(false); }
  if (t.dataset.acapir) window.open(acapUrl(), '_blank', 'noopener');
}, true);
(function () { const st = document.createElement('style'); st.id = 'css-acaptar-aba'; st.textContent = '.btn-acap{display:inline-flex;align-items:center;gap:6px;text-decoration:none;border-color:var(--brass);color:var(--ink)}.btn-acap:hover{background:var(--soft)}.btn-acap .ba-t{font-weight:600;letter-spacing:.06em}.btn-acap .ba-n{font-size:12px;color:var(--muted);white-space:nowrap;padding-left:6px;border-left:1px solid var(--line)}.btn-acap .ba-n b{color:var(--ok-selo);font-weight:700}.btn-acap .ba-m b{color:var(--brass)}.topo-mini .tm-acap{display:none}@media (max-width:700px){.marca{row-gap:8px}.btn-acap{order:5;flex:1 1 100%;justify-content:center;padding:8px 12px}.topo-mini .tm-acap{display:inline-flex;align-items:center;gap:2px;flex:none;border:1px solid var(--brass);background:var(--panel);color:var(--ink);border-radius:999px;padding:6px 10px;font:500 13px var(--body);text-decoration:none;white-space:nowrap}.topo-mini .tm-acap b{font-weight:700;color:var(--ok-selo)}.topo-mini .tm-acap b+b{color:var(--brass)}}.acap-cts .cartao{text-align:left;font:inherit;color:inherit;cursor:pointer}.acap-cts .cartao:hover{border-color:var(--brass)}.acap-fil{margin:12px 0 10px}.acap-como{margin:4px 0 12px;max-width:80ch}.pill.acap-lv{background:var(--ok-bg);color:var(--ok-selo)}.pill.acap-cp{background:var(--soft);color:var(--brass)}.acap-cod{font:600 11px/1.5 var(--body)!important;letter-spacing:.06em;color:var(--brass)!important;margin-top:2px}.acap-ft{display:block;width:72px;aspect-ratio:4/3;object-fit:cover;border-radius:8px;border:1px solid var(--line);background:var(--soft)}.acap-ft.sem{display:grid;place-items:center;font-size:22px}.acap-ft.g{width:96px;flex:none}.acap-lista .lista-m{container-type:inline-size}.acap-cg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 12px;font-size:13px;font-variant-numeric:tabular-nums}.acap-cg>div{min-width:0}.acap-cg .r{display:block;font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}.acap-lista td .b{white-space:nowrap}.acap-ac{align-items:center;gap:6px 10px}.acap-ac .b{margin-left:auto}@container (min-width:520px){.acap-cg{grid-template-columns:repeat(4,minmax(0,1fr))}.acap-ft.g{width:132px}}@container (max-width:420px){.acap-ac .b{margin-left:0;flex:1 1 100%;justify-content:center}.acap-ft.g{width:84px}}'; document.head.appendChild(st); })();

// transicao-suave (22/11/2026, pedido do Cleiton: "a transição sempre suave, sem parecer tudo bugado"):
// 1) dado que chega igual ao que já está na tela não redesenha nada (antes, cada eco do banco refazia a página inteira);
// 2) redesenho por dado novo na mesma aba mantém abertos os blocos que a pessoa abriu e a posição da tela;
// 3) troca de aba ou sub-aba: o conteúdo entra com um esmaecer curto e a tela volta ao começo do conteúdo.
let PC_VISTA = null, PC_ACAO = 0;
// redesenho logo depois de um clique, tecla ou envio é da própria pessoa (salvar, filtrar, abrir): segue como sempre foi;
// os itens 1 e 2 valem só para o redesenho que vem do banco, sem a pessoa ter feito nada.
['click', 'submit', 'change', 'keydown'].forEach((t) => document.addEventListener(t, () => { PC_ACAO = performance.now(); }, true));
function pintaConteudo(el, html) {
  const vista = S.aba + '|' + (S.gestor ? S.verComo : '');
  const mesmaVista = vista === PC_VISTA, doBanco = performance.now() - PC_ACAO > 1500;
  if (mesmaVista && doBanco && el._pcHtml === html && el.childElementCount) return;
  let abertos = null;
  if (mesmaVista && doBanco) {
    abertos = new Map();
    el.querySelectorAll('details').forEach((d, i) => { const k = ((d.querySelector('summary') || {}).textContent || '').trim().slice(0, 80) || '#' + i; abertos.set(k, d.open); });
  }
  const y = scrollY;
  el.innerHTML = html; el._pcHtml = html;
  if (abertos && abertos.size) {
    el.querySelectorAll('details').forEach((d, i) => { const k = ((d.querySelector('summary') || {}).textContent || '').trim().slice(0, 80) || '#' + i; if (abertos.has(k)) d.open = abertos.get(k); });
  }
  if (mesmaVista) { if (Math.abs(scrollY - y) > 1) scrollTo(0, y); return; }
  const primeira = PC_VISTA === null; PC_VISTA = vista;
  if (primeira) return;
  const topo = el.getBoundingClientRect().top + scrollY - 90;
  if (scrollY > topo) scrollTo(0, Math.max(0, topo));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { el.classList.remove('vista-nova'); void el.offsetWidth; el.classList.add('vista-nova'); }
}
// trocas-usabilidade-f3 (Lucas #9): várias coleções chegando juntas (abertura, releitura) viram um desenho só
let RL_EM = null;
function renderLogo() { if (RL_EM) return; RL_EM = setTimeout(() => { RL_EM = null; render(); }, 40); }
function render() {
  // tarefas-prazos: enquanto o dono digita um prazo no Início, não redesenha (redesenha ao sair do campo)
  const foco = document.activeElement; if (S.aba === 'inicio' && foco && /^pz_/.test(foco.id || '')) { if (!foco.dataset.rdEspera) { foco.dataset.rdEspera = '1'; foco.addEventListener('blur', () => { delete foco.dataset.rdEspera; renderLogo(); }, { once: true }); } return; }
  if (S.aba === 'pendencias') { S.aba = 'tarefas'; try { sessionStorage.setItem('painel.aba', 'tarefas'); } catch (e) {} if (window.ABA_APP) setTimeout(() => window.ABA_APP.abre('pendencias'), 0); }   // tarefas-prazos: Pendências é sub-aba de Tarefas (tela do app)
  if (S.aba === 'semresp') { S.aba = 'imoveis'; try { sessionStorage.setItem('painel.aba', 'imoveis'); sessionStorage.setItem('painel.volta', location.pathname.split('/').pop() + location.search); } catch (e) {} if (window.PAINEL_DENTRO && PAINEL_DENTRO.ir) PAINEL_DENTRO.ir('index.html?aba=semresp'); else { location.href = 'index.html?aba=semresp'; return; } } // 19/11/2026: abre no app; 22/11/2026: na janela dentro do painel
  if (S.aba === 'acaptar') { S.aba = 'inicio'; try { sessionStorage.setItem('painel.aba', 'inicio'); sessionStorage.setItem('painel.volta', location.pathname.split('/').pop() + location.search); } catch (e) {} if (window.PAINEL_DENTRO && PAINEL_DENTRO.ir) PAINEL_DENTRO.ir(acapUrl()); else location.href = acapUrl(); }
  desenharAbas();
  document.getElementById('nomeCorretor').textContent = S.gestor ? rotGestor() : (S.info.corretor || 'Corretor');
  const fxv = document.querySelector('#faixaVer b'); if (fxv && S.info.corretor) fxv.textContent = S.info.corretor;   // varredura-r4 (P15): nome do corretor, não o código do painel
  fotoTopo();
  const el = document.getElementById('conteudo');
  if (S.dbEstado === 'carregando') { el.innerHTML = '<div class="vazio">Carregando os seus dados…</div>'; return; }
  if (!db) { el.innerHTML = `<div class="painel vazio">Não foi possível abrir os seus dados. Entre no claude.ai com o e-mail que recebeu o convite e abra este painel de novo.</div>`; return; }
  if (!S.prontos.has('leads') && !S.prontos.has('meus')) { el.innerHTML = '<div class="vazio">Carregando os seus dados…</div>'; return; }
  S.qInfo = '';
  const aeQ = document.activeElement, fq = aeQ && (aeQ.id === 'oplf-q' || aeQ.id === 'da-q') ? [aeQ.selectionStart, aeQ.selectionEnd] : null;
  const html = (S.gestor ? barraGestor() : '') + subOp() + ({ gestor: S.gestor ? vGestor : vInicio, inicio: vInicio, acaptar: vAcaptar, tarefas: vTarefas, leads: vLeads, oportunidades: vOport, demandas: vDemandas, demandas_auto: vDemAuto, imoveis: vImoveis, pesquisa: vPesquisa, empreendimentos: vEmp, mapa: vMapa, solicitacoes: vSolic }[S.aba] || vInicio)();
  pintaConteudo(el, html);   // transicao-suave (22/11/2026): sem redesenho igual, mantém o que está aberto, troca de aba com entrada suave
  if (fq) { const q = document.getElementById(aeQ.id); if (q) { q.focus(); try { q.setSelectionRange(fq[0], fq[1]); } catch (_) {} } }
  pintaBarra();
  montaMapa();
}

// ---------- Painel do gestor: foto do dia dos painéis, "Ver como" (só leitura) e visão geral (05/11/2026) ----------
// Decisões do Cleiton (05/11/2026): o modelo vira 🔵🧩PAINEL DO GESTOR; "Ver como" (Todos e cada corretor) é só leitura;
// os dados chegam numa foto 1x por dia pela rotina hub-vivere-coletores (tempo real só com o app único + Supabase).
// Coleções no banco do gestor, cada documento com _dono (slug do corretor) e _id (o id no painel dele):
// g_leads · g_meus · g_sol · g_eventos · g_decisoes · g_captados; g_paineis/<slug> = {nome, curto, url, ordem, foto_em}.
const G_COLS = [['g_leads', 'leads'], ['g_meus', 'meus'], ['g_sol', 'sol'], ['g_eventos', 'eventos'], ['g_decisoes', 'decisoes'], ['g_captados', 'capt'], ['g_tarefas', 'tarefas'], ['g_acaptar', 'acapg']];   // g_acaptar (08/11/2026): A CAPTAR de cada painel, para o gestor somar
const G_ALVOS = new Set(G_COLS.map((x) => x[1]));
S.gProntos = new Set();
const gPaineis = () => Object.entries(S.G.paineis || {}).map(([slug, p]) => ({ ...p, slug }))
  .sort((a, b) => (a.ordem ?? 99) - (b.ordem ?? 99) || String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'));
const gNome = (slug) => { const p = (S.G.paineis || {})[slug]; return p ? (p.nome || slug) : slug; };
const gCurto = (slug) => { const p = (S.G.paineis || {})[slug]; return (p && p.curto) || String(gNome(slug)).split(' ')[0]; };
/* 26/11/2026 (sugestões 181 e 178 do Nícollas): nas colunas Corretor da visão de todos os painéis, o nome de exibição
   (nome e último sobrenome, como em public.corretores), nunca o primeiro nome curto: "Fe" e as três Fernandas confundiam. */
const gExib = (slug) => { if (!slug) return '—'; let n = String(gNome(slug) || slug).trim();
  if (n === slug) n = slug.split('-').map((w) => w ? w.charAt(0).toUpperCase() + w.slice(1) : w).join(' ');
  if (/\S \be\b \S/.test(n.replace(/\(.*?\)/, ''))) return n.trim();   // 03/12/2026 (Cleiton): painel de dupla ("Thaymison e Fernanda Crissie") aparece com os dois nomes, inteiro
  const par = (n.match(/\(.*?\)/) || [''])[0], t = n.replace(par, '').split(/\s+/).filter(Boolean);
  const cu = String(((S.G.paineis || {})[slug] || {}).curto || ''), dupla = / e /.test(cu) ? cu.split(' e ').slice(1).join(' e ') : '';   // dupla (ex.: "Fe e Thaymison")
  return (t.length > 2 ? t[0] + ' ' + t[t.length - 1] : t.join(' ')) + (dupla ? ' e ' + dupla : '') + (par ? ' ' + par : ''); };
const G_FORA = new Set(['treinamento']);   // varredura-r4 (P09): painel fictício de treino, só no Ver como; fora das somas e dos relatórios
const GF_MEMO = new Map();   // trocas-carregamento-f1c: mesmo recorte enquanto S.G[alvo] não muda
function gFiltra(alvo, v) {
  const fonte = S.G[alvo], gk = alvo + '|' + v, gm = GF_MEMO.get(gk);
  if (gm && gm.f === fonte) return gm.o;
  const o = {};
  Object.entries(S.G[alvo] || {}).forEach(([id, d]) => {
    if (!d || (v === 'todos' ? G_FORA.has(d._dono) : d._dono !== v)) return;
    let k = d._id || id; if (o[k]) k = d._dono + '__' + k;   // no "Todos", id repetido entre painéis ganha o dono na frente
    o[k] = d;
  });
  GF_MEMO.set(gk, { f: fonte, o });
  return o;
}
function aplicarVer() {
  if (S.gProntos.has('paineis') && S.verComo !== 'todos' && !(S.G.paineis || {})[S.verComo]) S.verComo = 'todos';
  G_ALVOS.forEach((alvo) => { S[alvo] = gFiltra(alvo, S.verComo); });
  separarArq();   // trocas-leads-arquivados
  if (S.verAnt !== S.verComo) { S.verAnt = S.verComo; setTimeout(() => document.dispatchEvent(new CustomEvent('painel:ver')), 0); }   // varredura-r4 (P06)
}
function ligarGestor() {
  S.gestor = true;
  if (!ABAS.some((a) => a[0] === 'gestor')) ABAS.unshift(['gestor', 'Gestor']);
  ROT_ABA_Q.gestor = 'painéis: nome do corretor';
  G_ALVOS.forEach((alvo) => { S[alvo] = {}; if (!S.gProntos.has(alvo)) S.prontos.delete(alvo); });   // carregamento F2: sem zeros enquanto a visão de todos carrega (esqueleto)
  try { if (!sessionStorage.getItem('painel.aba')) S.aba = 'gestor'; } catch (e) { S.aba = 'gestor'; }
  const gcol = (nome, chave) => db.collection(nome).onSnapshot((snap) => {
    const o = {}; snap.docs.forEach((d) => { if (d.exists) o[d.id] = d.data(); });
    S.G[chave] = o; S.gProntos.add(chave); aplicarVer();
    if (chave === 'acapg' && !S.acapProprio) S.acap = acapDaFoto();
    if (G_ALVOS.has(chave)) S.prontos.add(chave);
    renderLogo();   // trocas-carregamento-f1: as 9 coleções do gestor chegam juntas e viram um desenho só
  }, () => toast('A conexão com os painéis caiu. Recarregue a página.'));
  G_COLS.forEach(([n, a]) => gcol(n, a)); gcol('g_paineis', 'paineis');
  render();
}
const rotGestor = () => (S.info.corretor || 'Gestor') + ' · ' + (S.verComo === 'todos' ? (matchMedia('(max-width:1023px)').matches ? 'Todos' : 'todos os painéis') : 'vendo ' + gCurto(S.verComo));
document.addEventListener('change', (ev) => { const s = ev.target && ev.target.matches && ev.target.matches('select[data-versel]') ? ev.target : null; if (!s || !S.gestor) return; S.verComo = s.value; try { sessionStorage.setItem('painel.ver', S.verComo); } catch (e) {} aplicarVer(); render(); }); /* trocas-f5j: seletor de uma linha no celular */
function barraGestor() {
  const bt = (k, t) => `<button type="button" data-ver="${esc(k)}" aria-pressed="${S.verComo === k}">${esc(t)}</button>`;
  const info = !S.gProntos.has('paineis') ? 'Carregando os painéis…' : 'Ao vivo · leads só para ver';   // varredura-r4 (P13)
  return `<div class="g-barra" role="group" aria-label="Ver como" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0 0 12px;padding:8px 12px;border:1px solid var(--line);border-radius:10px;background:var(--panel)">
    <span class="peq mut" style="font-weight:600">Ver como</span><div class="chips">${bt('todos', 'Todos')}${gPaineis().map((p) => bt(p.slug, gCurto(p.slug))).join('')}</div><select class="g-sel" data-versel aria-label="Ver como">${[['todos', 'Todos']].concat(gPaineis().map((p) => [p.slug, gCurto(p.slug)])).map(([k, r]) => `<option value="${esc(k)}"${S.verComo === k ? ' selected' : ''}>Ver como: ${esc(r)}</option>`).join('')}</select>
    <span class="peq mut" style="margin-left:auto">${esc(info)}</span></div>`;
}
document.addEventListener('click', (ev) => {
  const b = ev.target.closest && ev.target.closest('[data-ver]'); if (!b || !S.gestor) return;
  S.verComo = b.dataset.ver; try { sessionStorage.setItem('painel.ver', S.verComo); } catch (e) {}
  aplicarVer();
  if (b.dataset.irAba) { S.aba = b.dataset.irAba; try { sessionStorage.setItem('painel.aba', S.aba); } catch (e) {} window.scrollTo(0, 0); }
  render();
});
function gResumo(slug, of) {
  const salvo = {}, salvoArq = S.leadsArq; G_ALVOS.forEach((a) => { salvo[a] = S[a]; S[a] = gFiltra(a, slug); }); separarArq();
  try {
    const L = Object.values(S.leads), ag = contaAtrasos(), M = Object.values(S.meus);
    const sts = Object.entries(S.sol).map(([id, s]) => statusDe(id, s));
    const ult = L.map(ultimoReg).concat(Object.values(S.eventos).map((e) => e && e.em)).filter(Boolean).sort().pop() || '';
    return {
      leads: L.length, abertos: L.filter(abertaL).length, fechados: L.filter(ganhoL).length,
      atrasados: ag.nAtr, hoje: ag.nDia,   // varredura-r4 (P05): a mesma conta do Início
      ativos: M.filter((m) => m.ativo).length, imoveis: M.length,
      pend: sts.filter((x) => x === 'pendente').length, compl: sts.filter((x) => x === 'complemento').length, ult,
      ofertas: of ? of[slug] || 0 : leadsComOfertas().length, acap: acapDoSlug(slug),   // 08/11/2026: o gestor vê tudo
    };
  } finally { G_ALVOS.forEach((a) => { S[a] = salvo[a]; }); S.leadsArq = salvoArq; }
}
const usoApp = (p) => p.uso_dias == null ? '—' : p.uso_dias ? `<b>${p.uso_dias}</b> <span class="mut peq">de 7 dias · ${dt(p.uso_ultima)}</span>` : '<span class="mut peq">sem uso em 7 dias</span>'; /* trocas-f5l: uso do app (ponte) */
// ---------- Leads parados (Cleiton, 23/12/2026): nasce DESLIGADO ----------
// Só o gestor vê, e só com a chave ligada: _comum/chaves/leads_parados = {listas: true} (no artefato, a mesma coleção no banco dele).
// Sem o documento, nada aparece. Ligada ou não, daqui não sai mensagem, tarefa nem aviso: é lista na aba Gestor.
// 1) lead do site ou de portal na primeira etapa, sem contato há 2 dias (48 h da chegada): a diretoria decide para quem passar; nada muda sozinho.
// 2) lead há 7 dias em "Novo", por corretor, sem os contatos antigos do grupo de WhatsApp.
const LP = { contato_dias: 2, novo_dias: 7 };
const lpLigado = () => !!(S.gestor && S.chLeads && S.chLeads.listas === true);
const lpDoGrupo = (l) => l.origem === 'grupo_whatsapp' || /^Grupo WhatsApp \(hist/i.test(String(l.campanha || ''));
const lpDoSite = (l) => !l.captacao && !/^(captacao|acaptar)$/.test(l.origem || '') && (/^(site|portal)$/.test(l.origem || '') || /^(site|portal)/i.test(String(l.origem_lead || '')) || /\b(site|portal|portais|canal ?pro|leads canalpro|viva ?real|zap|olx)\b/i.test(String(l.campanha || '')));
// contato = registro de gente depois da chegada (ou da última redistribuição); carga, automação e o aviso do site ou do portal não contam
const LP_SISTEMA = /^(automação|etapa:|repassado pel|importado d|mesclado|redistribuído|lead redistribuído|lead arquivado|lead repassado|lead de .*(registrad|distribuíd)|contato pelo portal|contato corrigido)/i;
const lpContato = (l) => histDe(l).some((h) => !/^(automacao|ia|site|portal)$/.test(h.origem || '') && h.tipo !== 'Arquivado' && !LP_SISTEMA.test(String(h.texto || '').trim())
  && !(l.redistribuido_em && String(h.em || '') < String(l.redistribuido_em)));
const lpVale = (l) => !!l && !l.arquivado && l._dono !== 'treinamento' && !lpDoGrupo(l);
const lpInicio = (l) => /^(Novo|A captar)$/.test(etapaDe(l));   // 1ª etapa: o proprietário que chega pelo site entra em "A captar"
function lpListas() {
  const agoraMs = Date.now(), hoje = hojeISO(), site = [], novo = [];
  Object.entries(S.leads).forEach(([id, l]) => {
    if (!lpVale(l) || !lpInicio(l)) return;
    const base = { id, l, nome: l.nome || '(sem nome)', dono: l._dono || '', origem: l.campanha || l.origem || '—', prox: l.data_prox || '' };
    const ent = String(l.entrada || ''), red = String(l.redistribuido_em || '');
    if (lpDoSite(l) && !lpContato(l) && ent) {
      const d = Math.floor((agoraMs - Math.max(chegadaLead(l).getTime(), red ? new Date(red).getTime() || 0 : 0)) / 864e5);
      if (d >= LP.contato_dias) site.push({ ...base, em: ent, d });
    }
    const desde = String(l.etapa_em || ent).slice(0, 10);
    if (desde && etapaDe(l) === 'Novo') { const d = dias(desde, hoje); if (d >= LP.novo_dias) novo.push({ ...base, em: desde, d }); }
  });
  return { site, novo };
}
function lpPassar(r) {
  if (S.lpConf !== r.id) return `<button class="b" type="button" data-lp-passar="${esc(r.id)}">Passar</button>`;
  const cors = ((S.bl && S.bl.corretores) || []).filter((c) => c.painel !== r.dono);
  if (!S.bl) return `<span class="mut peq">${S.blErro ? esc(S.blErro) : 'Carregando os corretores…'}</span> <button class="b" type="button" data-lp-passar="">Cancelar</button>`;
  return `<span class="linha" style="gap:6px"><select id="lpCor" aria-label="Passar para"><option value="">Escolha o corretor</option>${cors.map((c) => `<option value="${esc(c.id)}"${S.lpCor === c.id ? ' selected' : ''}>${esc(c.nome)}</option>`).join('')}</select><button class="b p" type="button" data-lp-ok="${esc(r.id)}"${S.lpOcup ? ' disabled' : ''}>Confirmar</button><button class="b" type="button" data-lp-passar="">Cancelar</button><span class="erro" id="eLp"></span></span>`;
}
function blocoLeadsParados() {
  if (!lpLigado()) return '';
  const X = lpListas(), noApp = !!(window.VIVERE_PONTE && VIVERE_PONTE.baseLeads);
  const acoes = (r, passa) => `<span class="linha" style="gap:6px"><button class="b" type="button" data-lead="${esc(r.id)}">Abrir</button>${passa && noApp ? lpPassar(r) : ''}</span>`;
  const cols = (passa, rotDias) => [
    { k: 'nome', l: 'Cliente', h: (r) => `<b>${esc(r.nome)}</b>` },
    { k: 'dono', l: 'Corretor', v: (r) => gExib(r.dono), h: (r) => esc(gExib(r.dono)) },
    { k: 'origem', l: 'Origem', h: (r) => `<span class="peq">${esc(r.origem)}</span>` },
    { k: 'em', l: 'Desde', h: (r) => dt(r.em) },
    { k: 'd', l: rotDias, n: 1 },
    { k: 'prox', l: 'Próxima ação', h: (r) => r.prox ? dt(r.prox) : '<span class="mut">—</span>' },
    { k: '_ac', l: 'Ações', ord: false, h: (r) => acoes(r, passa) },
  ];
  const porCor = {}; X.novo.forEach((r) => { const c = porCor[r.dono] = porCor[r.dono] || { dono: r.dono, n: 0, d: 0 }; c.n++; c.d = Math.max(c.d, r.d); });
  const G = Object.values(porCor), aberto = porCor[S.lpDono] ? S.lpDono : '';
  const colsG = [
    { k: 'dono', l: 'Corretor', v: (c) => gExib(c.dono), h: (c) => `<b>${esc(gExib(c.dono))}</b>` },
    { k: 'n', l: 'Leads parados em Novo', n: 1 },
    { k: 'd', l: 'O mais antigo (dias)', n: 1 },
    { k: '_ac', l: 'Ações', ord: false, h: (c) => `<button class="b" type="button" data-lp-dono="${aberto === c.dono ? '' : esc(c.dono)}" aria-expanded="${aberto === c.dono}">${aberto === c.dono ? 'Fechar' : 'Ver os leads'}</button>` },
  ];
  return `<div class="painel" id="lpSite"><h2 style="margin:0">Site e portais sem contato há ${LP.contato_dias} dias (${X.site.length})</h2>
    <p class="mut peq" style="margin:4px 0 10px">Leads na primeira etapa, sem nenhum contato registrado. Nada muda de corretor sozinho: ${noApp ? 'a diretoria escolhe para quem passar.' : 'para passar a outro corretor, use o app.'}</p>
    ${tabela('lp_site', cols(true, 'Dias sem contato'), X.site, { padrao: { c: 'd', d: -1 }, vazio: 'Nenhum lead do site ou de portal sem contato.' })}</div>
  <div class="painel" id="lpNovo"><h2 style="margin:0">Há ${LP.novo_dias} dias ou mais em Novo, por corretor (${X.novo.length})</h2>
    <p class="mut peq" style="margin:4px 0 10px">Conta da entrada na etapa ou, sem essa data, da chegada do lead. Os contatos antigos do grupo de WhatsApp ficam de fora.</p>
    ${tabela('lp_novo', colsG, G, { padrao: { c: 'n', d: -1 }, vazio: 'Nenhum lead parado em Novo.' })}
    ${aberto ? `<h3 style="margin:14px 0 6px">${esc(gExib(aberto))}</h3>${tabela('lp_novo_cor', cols(false, 'Dias em Novo').filter((c) => c.k !== 'dono'), X.novo.filter((r) => r.dono === aberto), { padrao: { c: 'd', d: -1 } })}` : ''}</div>`;
}
document.addEventListener('click', async (e) => {
  const t = e.target.closest && e.target.closest('[data-lp-passar],[data-lp-ok],[data-lp-dono]'); if (!t || !lpLigado()) return;
  const d = t.dataset;
  if (d.lpDono !== undefined) { S.lpDono = d.lpDono; return render(); }
  if (d.lpPassar !== undefined) { S.lpConf = d.lpPassar; S.lpCor = ''; if (S.lpConf && !S.bl) blCarregar(); return render(); }
  const diz = (m) => { const el = document.getElementById('eLp'); if (el) el.textContent = m; else toast(m); };
  const l = S.leads[d.lpOk], cor = (document.getElementById('lpCor') || {}).value || ''; if (!l || S.lpOcup) return;
  if (!cor) return diz('Escolha o corretor.');
  const doc = l._id || d.lpOk, p = ((S.bl && S.bl.pessoas) || []).find((x) => (x.ld || []).some((y) => y.painel === l._dono && y.doc_id === doc));
  if (!p) { S.bl = null; blCarregar(); render(); return toast('Este lead ainda não estava na base de leads. Recarregando: tente de novo em instantes.'); }
  S.lpOcup = true; t.disabled = true;
  try { await window.VIVERE_PONTE.baseLeads('acao', p.id, { acao: { tipo: 'redistribuir', painel: l._dono, doc_id: doc, corretor: cor, obs: 'Sem contato há mais de ' + LP.contato_dias + ' dias' } });
    S.lpConf = ''; S.bl = null; S.lpOcup = false; toast('Lead passado: entrou como Novo no painel escolhido.'); render(); }
  catch (er) { S.lpOcup = false; render(); diz('Não foi possível: ' + ((er && er.message) || er)); }
});
document.addEventListener('change', (e) => { if (e.target && e.target.id === 'lpCor') S.lpCor = e.target.value; });   // redesenho não perde a escolha

function vGestor() {
  if (!S.gProntos.has('paineis')) return '<div class="vazio">Carregando os painéis…</div>';
  const of = S.verComo === 'todos' ? leadsComOfertas().reduce((o, [, l]) => { o[l._dono] = (o[l._dono] || 0) + 1; return o; }, {}) : null;   // varredura-r4 (P05): a mesma conta do Início
  const P0 = gPaineis().filter((p) => (S.verComo === 'todos' ? !G_FORA.has(p.slug) : p.slug === S.verComo)).map((p) => ({ ...p, ...gResumo(p.slug, of) }));   // 08/11/2026: o Ver como também filtra a aba Gestor
  const fb = BA.filtra(P0, qDe(), (p) => ({ txt: [p.nome, p.curto, p.slug].filter(Boolean).join(' · ') }));
  const P = fb.lista; qInfo(fb, 'painéis');
  const soma = (k) => P.reduce((s, p) => s + (p[k] || 0), 0);
  const acoes = (p) => `<button class="b" type="button" data-ver="${esc(p.slug)}" data-ir-aba="inicio">Ver como</button>${p.url ? ` <a class="b" href="${escUrl(p.url)}" target="_blank" rel="noopener">Abrir o painel</a>` : ''}`;
  const de = (a, b) => `${a} <span class="mut peq">de ${b}</span>`;
  const cols = [
    { k: 'nome', l: 'Corretor', h: (p) => `<b>${esc(p.nome || p.slug)}</b>${hitBA(p)}` },
    { k: 'abertos', l: 'Leads em aberto', n: 1, h: (p) => de(p.abertos, p.leads) },
    { k: 'atrasados', l: 'Atrasados', n: 1, h: (p) => p.atrasados ? `<b style="color:var(--bad)">${p.atrasados}</b>` : '0' },
    { k: 'hoje', l: 'Para hoje', n: 1 },
    { k: 'fechados', l: 'Fechados', n: 1 },
    { k: 'ofertas', l: 'Ofertas', n: 1 },
    { k: 'acap', l: 'A captar', n: 1 },
    { k: 'ativos', l: 'Imóveis ativos', n: 1, h: (p) => de(p.ativos, p.imoveis) },
    { k: 'pend', l: 'Solicitações', n: 1, h: (p) => `${p.pend}${p.compl ? ` <span class="mut peq">· ${p.compl} a complementar</span>` : ''}` },
    { k: 'ult', l: 'Último registro', h: (p) => p.ult ? dt(p.ult) : '—' },
    { k: 'uso_dias', l: 'Uso do app', n: 1, h: usoApp },
    { k: 'foto_em', l: 'Lido em', h: (p) => p.foto_em ? dt(p.foto_em) : '—' },
    { k: '_ac', l: 'Ações', ord: false, h: acoes },
  ];
  const cartao = (p) => `<div class="linha" style="justify-content:space-between;gap:8px"><b>${esc(p.nome || p.slug)}</b><span class="mut peq">lido em ${p.foto_em ? dt(p.foto_em) : '—'}</span></div>
    <div class="peq" style="display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:4px"><span>Leads em aberto <b>${p.abertos}</b> de ${p.leads}</span><span>Atrasados <b${p.atrasados ? ' style="color:var(--bad)"' : ''}>${p.atrasados}</b></span><span>Para hoje <b>${p.hoje}</b></span><span>Fechados <b>${p.fechados}</b></span><span>Ofertas <b>${p.ofertas}</b></span><span>A captar <b>${p.acap}</b></span><span>Imóveis ativos <b>${p.ativos}</b> de ${p.imoveis}</span><span>Solicitações <b>${p.pend}</b>${p.compl ? ` · ${p.compl} a complementar` : ''}</span><span>Último registro ${p.ult ? dt(p.ult) : '—'}</span><span>Uso do app ${usoApp(p)}</span></div>
    <div class="linha" style="margin-top:8px;gap:6px">${acoes(p)}</div>`;
  return `<section class="sec"><div><h2 style="margin:0">${S.verComo === 'todos' ? 'Visão geral dos painéis' : 'Visão geral · ' + esc(gCurto(S.verComo))}</h2><p class="mut peq" style="margin:2px 0 0">Dados de cada painel ao vivo. Os leads são só para ver, e mudam no painel do corretor; as tarefas a diretoria conclui, edita e exclui daqui.${S.verComo === 'todos' && (S.G.paineis || {}).treinamento ? ' O painel de treinamento não entra nas contas.' : ''}</p></div>
  <div class="cartoes">
    <div class="cartao"><div class="r">Painéis</div><div class="v">${P.length}</div><div class="s">painéis de corretores</div></div>
    <div class="cartao"><div class="r">Leads em aberto</div><div class="v">${soma('abertos')}</div><div class="s">de ${soma('leads')} no total</div></div>
    <div class="cartao${soma('atrasados') ? ' alerta' : ''}"><div class="r">Atrasados</div><div class="v">${soma('atrasados')}</div><div class="s">ação ou tarefa vencida, ou 1º contato</div></div>
    <div class="cartao"><div class="r">Para hoje</div><div class="v">${soma('hoje')}</div><div class="s">ações e tarefas do dia</div></div>
    <div class="cartao"><div class="r">Imóveis ativos</div><div class="v">${soma('ativos')}</div><div class="s">de ${soma('imoveis')} agenciados</div></div>
    <div class="cartao${soma('ofertas') ? ' alerta' : ''}" style="${soma('ofertas') ? 'border-color:var(--brass)' : ''}"><div class="r">Ofertas</div><div class="v">${soma('ofertas')}</div><div class="s">leads com imóveis para ofertar</div></div>
    <div class="cartao"><div class="r">🎯 A captar</div><div class="v">${soma('acap')}</div><div class="s">em captação no A CAPTAR${S.acap ? ' · ' + linkAcap('abrir', 'copiar') : ''}</div></div>
    <div class="cartao"><div class="r">Solicitações</div><div class="v">${soma('pend')}</div><div class="s">aguardando aprovação</div></div>
  </div>
  ${blocoLeadsParados()}
  ${tabela('gestor', cols, P, { padrao: { c: 'nome', d: 1 }, cartao, vazio: 'Nenhum painel para mostrar.' })}</section>`;
}

// ---------- Início ----------
function vInicio() {
  const L = Object.values(S.leads), av0 = todosAvisos();
  const fAv = BA.filtra(av0, qDe(), (a) => { const l = S.leads[a.id] || {}, m = a.imv ? S.meus[a.imv] || {} : null; if (m) { const x = baImv({ ...m, descricao: '' }); return { ...x, txt: [a.t, a.o, x.txt].join(' · ') }; } return { ...baLead(l), txt: [a.t, a.o, baLead(l).txt].join(' · ') }; });
  const av = fAv.lista; qInfo(fAv, 'avisos');
  const nOp = leadsComOfertas().length;
  const abertos = L.filter(abertaL).length;
  const venc = av.filter((a) => a.t === 'Próxima ação vencida' || a.t === 'Primeiro contato atrasado').length;
  const hoje = av.filter((a) => a.t === 'Ação para hoje').length;
  const M = Object.values(S.meus), ativos = M.filter((m) => m.ativo).length;
  const sts = Object.entries(S.sol).map(([id, s]) => statusDe(id, s));
  const pend = sts.filter((x) => x === 'pendente').length, compl = sts.filter((x) => x === 'complemento').length;
  const prim = String(S.info.saudacao || '').trim() || (S.info.corretor || '').split(' ')[0];
  // 16/11/2026 (fatia 2 do CRM): cartões e seções do Início ligam/desligam e mudam de ordem em "🧩 Personalizar" (tela_crm)
  const CART = {
    abertos: () => `<div class="cartao"><div class="r">Leads em aberto</div><div class="v">${abertos}</div><div class="s">de ${L.length} no total</div></div>`,
    atrasados: () => `<div class="cartao${venc ? ' alerta' : ''}"><div class="r">Atrasados</div><div class="v">${venc}</div><div class="s">ação vencida ou 1º contato</div></div>`,
    hoje: () => `<div class="cartao"><div class="r">Para hoje</div><div class="v">${hoje}</div><div class="s">próximas ações marcadas</div></div>`,
    previsao: () => cartaoPrevisaoInicio(),
    imoveis: () => `<div class="cartao"><div class="r">Meus imóveis</div><div class="v">${ativos}</div><div class="s">ativos de ${M.length} agenciados</div></div>`,
    ofertas: () => `<div class="cartao${nOp ? ' alerta' : ''}" style="${nOp ? 'border-color:var(--brass)' : ''}"><div class="r">Ofertas</div><div class="v">${S.opsAquecendo ? '…' : nOp}</div><div class="s">lead${nOp === 1 ? '' : 's'} com imóveis para ofertar · <button class="copiar" type="button" data-aba="oportunidades">ver</button></div></div>`,
    acaptar: () => S.acap ? `<div class="cartao"><div class="r">🎯 A CAPTAR</div><div class="v">${acapMinhas().length}</div><div class="s">em captação por você · ${linkAcap('abrir', 'copiar')}</div></div>` : '',
    solic: () => `<div class="cartao${compl ? ' alerta' : ''}"><div class="r">Solicitações</div><div class="v">${pend}</div><div class="s">aguardando aprovação${compl ? ` · <b>${compl} para complementar</b>` : ''}</div></div>`,
  };
  const fazer = () => {
    let f = '';
    if (!S.ehDono) Object.entries(S.sol).forEach(([sid, s]) => { const dc = S.decisoes[sid]; if (!dc || statusDe(sid, s) !== 'recusada' || !dc.em || dias(dc.em, hojeISO()) > 7) return;
      f += `<div class="aviso"><span class="pill alta">Alta</span><div><b>Pedido recusado</b> · ${esc(s.ref || 'imóvel')}<div class="o">${esc({ novo_imovel: 'Cadastro', fotos: 'Fotos novas', captacao: 'Captação', corretor_anunciante: 'Aviso de corretor anunciante' }[s.tipo] || 'Alteração')} recusada em ${dt(dc.em)}${dc.resposta ? ': ' + esc(dc.resposta) : ''}</div></div><button class="b" type="button" data-abre="sol:${esc(sid)}">Abrir</button></div>`; });
    if (compl && !S.ehDono) f += `<div class="aviso"><span class="pill alta">Alta</span><div><b>Pedido para complementar</b><div class="o">A diretoria devolveu ${compl} pedido${compl > 1 ? 's' : ''} pedindo dados, fotos ou documentos.</div></div><button class="b" type="button" data-aba="solicitacoes">Abrir</button></div>`;
    const fixos = f.length; // avisos fixos (recusa, complemento) contam para o vazio (05/11/2026)
    f += av.length ? av.map((a) => `<div class="aviso"><span class="pill ${a.p}">${a.p === 'alta' ? 'Alta' : a.p === 'media' ? 'Média' : 'Baixa'}</span><div><b>${esc(a.t)}</b> · ${esc(a.nome)}${hitBA(a)}<div class="o">${esc(a.o)}</div></div>${a.imv ? `<button class="b" type="button" data-agenc="${esc(a.imv)}">Atualizar</button>` : `<button class="b" type="button" data-lead="${esc(a.id)}">Abrir</button>`}</div>`).join('') : (fAv.ativo ? '<div class="vazio">Nenhum aviso atende à busca.</div>' : (fixos ? '' : '<div class="vazio">Nenhum aviso. Tudo em dia.</div>'));
    return `<div class="painel"><h2 style="margin-bottom:6px">O que fazer agora</h2>${f}</div>`;
  };
  const SEC = { metas: () => (window.MetasCRM ? MetasCRM.bloco({ doc: (S.metas || {}).atual, eq: (S.metasEq || {}).placar, hoje: hojeISO() }) : ''), tarefas: () => TF.blocoHoje(), fazer, prazos: () => painelPrazos() };   // metas: fatia 7 do CRM (17/11/2026)
  const secs = telaOrdem('inicio_secoes');
  const avisoOculto = !secs.includes('fazer') && venc ? `<p class="mut peq" style="margin:0">“O que fazer agora” está desligado em 🧩 Personalizar, e há ${venc} lead${venc > 1 ? 's' : ''} atrasado${venc > 1 ? 's' : ''}.</p>` : '';
  return `<section class="sec"><div><p class="mut peq" style="margin:0">${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}</p><p style="font:500 24px var(--display);margin:2px 0 0">Olá${prim ? ', ' + esc(prim) : ''}.</p></div>
  <div class="linha"><button class="b p" type="button" data-conversa="">✦ Registrar conversa</button><button class="b" type="button" data-voz="" aria-label="Registrar por voz: como funciona">🎤 Por voz</button><button class="b" type="button" data-tela="inicio" aria-label="Personalizar o Início">🧩 Personalizar</button></div>
  <div class="cartoes">
    ${telaOrdem('inicio_cartoes').map((k) => (CART[k] ? CART[k]() : '')).join('\n    ')}
  </div>
  ${avisoOculto}${secs.map((k) => (SEC[k] ? SEC[k]() : '')).join('')}<p class="status">Dados atualizados em ${dt(S.info.atualizado_em)}. A vitrine e os seus imóveis são atualizados pela rotina diária da Vivere.</p></section>`;
}

// ---------- 🧭 Perfis sugeridos para confirmar (20/11/2026, vis-leads-perfil-completo F1) — trocas-perfil-confirmar ----------
// O banco (privado.perfil_sugerir) grava lead.perfil_sugerido com a campanha, o imóvel de interesse e o que o cliente disse à Vivian.
// O corretor confirma (vira lead.perfil, que é o que as Ofertas e o cruzamento usam) ou ajusta no formulário do lead.
// O perfil confirmado nunca é sobrescrito pelo banco. Na visão do gestor e no ?ver= (só leitura), nada aparece aqui.
const PF_CAMPOS = ['tipo', 'bairros', 'vmin', 'vmax', 'dorm', 'vagas'];
const pfCheio = (p) => !!p && typeof p === 'object' && PF_CAMPOS.some((k) => { const v = p[k]; return v != null && v !== '' && v !== 0 && !(Array.isArray(v) && !v.length); });
const pfSoLeitura = () => S.gestor || !!(window.VIVERE_PONTE && window.VIVERE_PONTE.estado && window.VIVERE_PONTE.estado().ver);   // gestor e visão de outro painel (?ver=)
function pfPendente(l) { return !pfSoLeitura() && !!l && pfCheio(l.perfil_sugerido) && !pfCheio(l.perfil) && abertaL(l); }
function pfPendentes() { return Object.entries(S.leads || {}).filter(([, l]) => pfPendente(l)).sort((a, b) => String(a[1].nome || '').localeCompare(String(b[1].nome || ''), 'pt-BR')); }
const pfDesc = (s) => OP.descrevePerfil(OP.deFormulario(s)) || '—';
const pfDescLead = (id, l) => { const p = OP.perfilDo(leadN(id, l), ctxOp()); return (p && OP.descrevePerfil(p)) || pfDesc(l.perfil_sugerido); };   // o que o Confirmar grava (crítico, 20/11/2026)
const pfFontes = (s) => (Array.isArray(s && s.fontes) ? s.fontes : []).map(String).filter(Boolean).join(' · ');
function avisoPerfis() {
  const n = pfPendentes().length; if (!n) return '';
  return `<div class="painel" style="border-left:3px solid var(--brass,#8c7550)"><div class="linha" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><span>🧭 <b>${n} lead${n > 1 ? 's' : ''} com perfil sugerido para confirmar</b> <span class="mut peq">pela campanha, pelo imóvel de interesse e pelo que o cliente disse à Vivian</span></span><button class="b p" type="button" data-pfconfabre="">Confirmar perfis</button></div></div>`;
}
function gavetaPfConf() {
  const L = pfPendentes();
  const itens = L.slice(0, 100).map(([id, l]) => { const s = l.perfil_sugerido, f = pfFontes(s);
    return `<div class="prop"><div class="linha" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><div style="min-width:0"><b>${esc(l.nome || '—')}</b> ${pillInt(l)}<div class="peq" style="margin-top:2px">${esc(pfDescLead(id, l))}</div>${f ? `<div class="mut peq">De: ${esc(f)}</div>` : ''}</div><div class="linha" style="gap:6px"><button class="b p" type="button" data-pfconf="${esc(id)}">✓ Confirmar</button><button class="b" type="button" data-pfabrir="${esc(id)}">Abrir lead</button></div></div></div>`; }).join('');
  return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Perfis para confirmar">
    <div class="cab"><div><p class="mut peq" style="margin:0">Meus leads</p><h3>🧭 Perfis para confirmar (${L.length})</h3></div><button class="b" type="button" data-fechar>Fechar</button></div>
    <p class="peq mut" style="margin:0 0 8px">Sugestão montada pela campanha de origem, pelo imóvel de interesse e pelo que o cliente disse à Vivian. Ao confirmar, vira o perfil do lead e passa a valer nas Ofertas. Se algo estiver errado, abra o lead e ajuste antes de salvar.</p>
    ${itens || '<p class="mut">Nenhum perfil para confirmar agora.</p>'}${L.length > 100 ? `<p class="mut peq">Mostrando 100 de ${L.length}. Confirme estes e abra de novo.</p>` : ''}
  </div>`;
}
function pfPerfilDe(id, l) {
  const p = OP.perfilDo(leadN(id, l), ctxOp()); if (!p) return null;
  return { finalidade: p.fin || '', tipo: p.tipo || '', bairros: (p.bairros || []).join(', '), vmin: p.vmin || null, vmax: p.vmax || null, dorm: p.dorm || null, vagas: p.vagas || null, obs: p.obs || (l.perfil || {}).obs || '', em: agora().slice(0, 16), por: 'corretor' };
}
async function pfConfirmar(id, b) {
  const l = S.leads[id]; if (!l || pfSoLeitura()) return; const perfil = pfPerfilDe(id, l); if (!perfil) return;
  if (b) b.disabled = true;
  const intN = INT_POR[l.interesse] ? null : interesseDerivado({ ...l, perfil });
  const ok = await gravar(() => db.collection('leads').doc(id).update({ perfil, ...(intN && intN !== 'a_definir' ? { interesse: intN } : {}), atualizado_em: agora(), origem: 'painel' }), 'Perfil confirmado.');
  if (!ok) { if (b) b.disabled = false; return; }
  S.leads[id] = { ...S.leads[id], perfil, ...(intN && intN !== 'a_definir' ? { interesse: intN } : {}) };
  if (S.aberto && S.aberto.tipo === 'pfconf') { if (pfPendentes().length) redesenharGaveta(); else fechar(); }
  render();
}
// no formulário do lead: preenche os campos do perfil; o corretor confere e salva (o formulário não grava sozinho)
function pfPreencher(id) {
  const l = S.leads[id]; if (!l) return; const p = pfPerfilDe(id, l); if (!p) return;
  const put = (el, v) => { const e = document.getElementById(el); if (!e || v == null || v === '') return; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
  const fd = document.getElementById('flDados'); if (fd) fd.open = true;
  put('pFin', p.finalidade); put('pTipo', p.tipo); put('pBairros', p.bairros); put('pMin', p.vmin ? fmtVlr(p.vmin) : ''); put('pMax', p.vmax ? fmtVlr(p.vmax) : '');
  put('pDorm', p.dorm ? String(p.dorm) : ''); put('pVagas', p.vagas ? String(p.vagas) : '');
  const st = document.getElementById('pfUsoSt'); if (st) st.textContent = 'Campos do perfil preenchidos no formulário. Confira e toque em Salvar alterações.';
  const tit = document.getElementById('pTit'); if (tit) tit.scrollIntoView({ block: 'center' });
}
function pfSug(id) {
  const l = S.leads[id]; if (!l || pfSoLeitura() || !pfCheio(l.perfil_sugerido)) return '';
  const s = l.perfil_sugerido, f = pfFontes(s), conf = pfCheio(l.perfil);
  return `<div class="prop" style="margin-top:8px"><div class="t">Perfil para a busca de imóveis</div><div class="peq">${esc(conf ? pfDesc(s) : pfDescLead(id, l))}</div>${f ? `<div class="mut peq">De: ${esc(f)}</div>` : ''}${conf ? '<div class="mut peq" style="margin-top:4px">Este lead já tem perfil confirmado; o formulário abaixo é o que vale.</div>' : `<div class="linha" style="margin-top:6px;flex-wrap:wrap;gap:6px"><button class="b p" type="button" data-pfusar="${esc(id)}">Usar no perfil do lead</button><span class="peq mut" id="pfUsoSt"></span></div>`}</div>`;
}
document.addEventListener('click', (ev) => {
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-pfconfabre],[data-pfconf],[data-pfabrir],[data-pfusar]') : null;
  if (!el) return;
  ev.preventDefault();
  if (el.hasAttribute('data-pfconfabre')) return abrir('pfconf');
  if (el.hasAttribute('data-pfconf')) return pfConfirmar(el.getAttribute('data-pfconf'), el);
  if (el.hasAttribute('data-pfabrir')) return abrir('lead', el.getAttribute('data-pfabrir'));
  if (el.hasAttribute('data-pfusar')) return pfPreencher(el.getAttribute('data-pfusar'));
});

// ---------- Arquivados (20/11/2026, base de leads F3 no app) — trocas-leads-arquivados ----------
// Decisão do Cleiton (20/11/2026): nenhum corretor exclui lead. Arquivar = o corretor larga o lead: ele fica no painel dele em
// "Arquivados", só leitura, e volta à diretoria como arquivado (que pode redistribuir). Perdido segue como etapa, à parte.
// O banco (privado.lead_trava) carimba arquivado_em, arquivado_por e a linha do histórico; o corretor não desarquiva.
const ARQ_MOTIVOS = ['Sem retorno', 'Não quer mais', 'Comprou ou alugou com outro', 'Contato inválido', 'Duplicado', 'Outro'];
S.leadsArq = {}; S.verArq = false;
function arqL(l) { return !!l && (l.arquivado === true || l.arquivado === 'true'); }
function separarArq() {
  const v = {}, a = {};
  Object.entries(S.leads || {}).forEach(([id, l]) => { (arqL(l) ? a : v)[id] = l; });
  S.leads = v; S.leadsArq = a;
}
function arqNomePainel(slug) {
  if (!slug) return '';
  if (S.gestor) return gNome(slug);
  return String(slug).replace(/[-_]+/g, ' ').replace(/\b\p{L}/gu, (c) => c.toUpperCase());
}
function arqLinha(l) {
  const red = l.redistribuido_para ? ` · redistribuído para ${esc(arqNomePainel(l.redistribuido_para))}${l.redistribuido_em ? ' em ' + dt(l.redistribuido_em) : ''}` : '';
  return `Arquivado em ${dt(l.arquivado_em)} · ${esc(l.arquivado_motivo || 'Sem motivo informado')} · voltou à diretoria${red}`;
}
function btnArq() {
  const n = Object.keys(S.leadsArq || {}).length;
  return `<button class="b" type="button" data-arqver="1" aria-label="Ver os leads arquivados">🗄 Arquivados (${n})</button>`;
}
function vArquivados() {
  let L = Object.entries(S.leadsArq || {}).map(([id, l]) => ({ id, ...l, _int: interesseDe(l), _dono: l._dono || '' }));
  const total = L.length;
  L = BA.filtra(L, qDe(), baLead).lista;
  const cols = [
    { k: 'nome', l: 'Nome', h: (r) => `<b>${esc(r.nome || '—')}</b>` },
    ...(S.gestor ? [{ k: '_dono', l: 'Corretor', v: (r) => gNome(r._dono), h: (r) => esc(gExib(r._dono)) }] : []),
    { k: 'interesse', l: 'Interesse', v: (r) => (INT_POR[r._int] || {}).i, h: (r) => pillInt(r) },
    { k: 'etapa', l: 'Etapa', h: (r) => pillEtapa(r) },
    { k: 'arquivado_motivo', l: 'Motivo', h: (r) => esc(r.arquivado_motivo || 'Sem motivo informado') },
    { k: 'arquivado_em', l: 'Arquivado em', h: (r) => dt(r.arquivado_em) },
    { k: 'redistribuido_para', l: 'Redistribuído', v: (r) => r.redistribuido_para || '', h: (r) => r.redistribuido_para ? esc(arqNomePainel(r.redistribuido_para)) : '<span class="mut">—</span>' },
  ];
  const cartao = (r) => `<div><b>${esc(r.nome || '—')}</b> ${pillInt(r)}${pillEtapa(r)}${S.gestor ? ` <span class="mut peq">${esc(gExib(r._dono))}</span>` : ''}</div><div class="mut peq" style="margin-top:4px">${arqLinha(r)}</div>`;
  const hub = S.gestor ? '<button class="b" type="button" data-bl="abrir">📇 Base de leads</button>' : '';   // trocas-base-app
  return `<section class="sec">
    <div class="linha" style="justify-content:space-between"><h2>🗄 Leads arquivados</h2><div class="linha">${hub}<button class="b p" type="button" data-arqver="0">← Voltar a Meus leads</button></div></div>
    <p class="mut peq" style="margin:4px 0 10px">${S.gestor ? 'Arquivados ' + (S.verComo === 'todos' ? 'de todos os corretores' : 'de ' + esc(gCurto(S.verComo))) + '. ' : ''}Só leitura: o histórico fica guardado e o lead volta à diretoria, que pode redistribuí-lo. Arquivados não entram na Lista, no Kanban, no Pipeline, no Funil, na Agenda nem nos avisos. ${total} no total.</p>
    ${tabela('leads_arq', cols, L, { padrao: { c: 'arquivado_em', d: -1 }, abre: (r) => 'lead:' + r.id, vazio: total ? 'Nenhum arquivado nesta busca.' : 'Nenhum lead arquivado.', cartao })}
  </section>`;
}
function gavetaArq(id) {
  const l = S.leadsArq[id]; if (!l) return '';
  const p = l.perfil || {};
  const perfil = [p.finalidade, p.tipo, p.bairros, (p.vmin || p.vmax) ? 'R$ ' + [p.vmin, p.vmax].filter(Boolean).map(fmtVlr).join(' a ') : '', p.dorm ? p.dorm + ' dorm.' : '', p.vagas ? p.vagas + ' vaga(s)' : '', p.obs].filter(Boolean).map((x) => esc(x)).join(' · ');
  return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Lead arquivado">
    <div class="cab"><div><p class="mut peq" style="margin:0">Lead arquivado · ${esc(l.campanha || 'sem origem')}${S.gestor && l._dono ? ' · ' + esc(gExib(l._dono)) : ''}</p><h3>${esc(l.nome || '—')}</h3>${pillFunil(l) + pillInt(l) + pillEtapa(l)}<p class="mut peq" style="margin:4px 0 0">Entrada em ${dt(l.entrada)}</p></div><button class="b" type="button" data-fechar>Fechar</button></div>
    <div class="prop" style="border-left:3px solid var(--brass,#8c7550)"><div class="t">🗄 Arquivado</div><div>${arqLinha(l)}</div>${l.arquivado_obs ? `<div class="mut peq" style="margin-top:4px">${esc(l.arquivado_obs)}</div>` : ''}<div class="mut peq" style="margin-top:6px">${S.gestor ? `Só leitura aqui. <button class="b p" type="button" data-bl-lead="${esc((l._dono || '') + '|' + id)}">Reativar ou redistribuir</button>` : 'Só leitura. Para reativar ou passar a outro corretor, fale com a diretoria.'}</div></div>
    <div class="prop"><div class="t">Contato</div><div class="linha"><b style="font-size:17px">${esc(fone(l.telefone))}</b></div></div>
    ${perfil ? `<div class="prop"><div class="t">Perfil do cliente</div><div>${perfil}</div></div>` : ''}
    <div class="painel"><h2>Histórico</h2><div class="hist" style="margin-top:10px">${htmlHist(l)}</div></div>
  </div>`;
}
function caixaArquivar(id) {
  const l = S.leads[id]; if (!l) return '';
  return `<div class="painel" id="arqCaixa"><h2>🗄 Arquivar ${esc(l.nome || 'lead')}</h2>
    <p class="mut peq" style="margin:4px 0 8px">O lead não é apagado: sai das suas listas, fica em Arquivados com o histórico e volta à diretoria. Depois de arquivar, só a diretoria reativa.</p>
    <div class="form"><label class="c">Motivo<select id="arqMotivo"><option value="">Escolha</option>${ARQ_MOTIVOS.map((m) => `<option>${esc(m)}</option>`).join('')}</select></label>
    <label class="c inteiro">Observação<textarea id="arqObs" maxlength="500" placeholder="Ex.: três tentativas sem resposta; comprou com outra imobiliária"></textarea></label>
    <div class="inteiro linha"><button class="b p" type="button" data-arqok="${esc(id)}">Confirmar o arquivamento</button><button class="b" type="button" data-arqnao="1">Cancelar</button><span class="erro" id="eArq"></span></div></div></div>`;
}
async function confirmarArquivar(id) {
  const err = document.getElementById('eArq'), motivo = (document.getElementById('arqMotivo') || {}).value || '', obs = String((document.getElementById('arqObs') || {}).value || '').trim();
  if (!S.leads[id]) { if (err) err.textContent = 'Lead não encontrado (já arquivado?).'; return; }
  if (!ARQ_MOTIVOS.includes(motivo)) { if (err) err.textContent = 'Escolha o motivo.'; return; }
  if (motivo === 'Outro' && !obs) { if (err) err.textContent = 'Em "Outro", descreva o motivo na observação.'; return; }
  const b = document.querySelector('[data-arqok]'); if (b) b.disabled = true;
  const ok = await gravar(() => db.collection('leads').doc(id).update({ arquivado: true, arquivado_motivo: motivo, arquivado_obs: obs, atualizado_em: agora(), origem: 'painel' }), 'Lead arquivado: está em Arquivados e voltou à diretoria.');
  if (ok) fechar(); else if (b) b.disabled = false;
}
document.addEventListener('click', (ev) => {
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-arqver],[data-arqlead],[data-arqok],[data-arqnao]') : null;
  if (!el) return;
  if (el.hasAttribute('data-arqver')) { S.verArq = el.getAttribute('data-arqver') === '1'; render(); window.scrollTo(0, 0); return; }
  if (el.hasAttribute('data-arqlead')) { const fd = document.getElementById('flDados'); if (fd) fd.open = true; const c = document.getElementById('arqCaixa'); if (c) { c.scrollIntoView({ block: 'center' }); return; } const f = document.getElementById('fLead'); if (f) { f.insertAdjacentHTML('afterend', caixaArquivar(el.getAttribute('data-arqlead'))); const n = document.getElementById('arqCaixa'); if (n) { n.scrollIntoView({ block: 'center' }); const s = document.getElementById('arqMotivo'); if (s) s.focus(); } } return; }
  if (el.hasAttribute('data-arqnao')) { const c = document.getElementById('arqCaixa'); if (c) c.remove(); return; }
  if (el.hasAttribute('data-arqok')) confirmarArquivar(el.getAttribute('data-arqok'));
});

/* trocas-base-app */
// ---------- Base de leads (21/11/2026, vis-base-leads-sobras) ----------
// Só o gestor (diretoria). Uma linha por pessoa (telefone), com os leads de cada corretor, a linha do tempo e o follow-up.
// Lê e grava pelas RPCs base_leads_lista, base_leads_pessoa e base_leads_acao (VIVERE_PONTE.baseLeads); o banco barra quem não é diretoria.
S.verBase = false; S.bl = null; S.blErro = ''; S.blCarreg = false; S.blF = { sit: '', cor: '', q: '' }; S.blP = {}; S.blPErro = {}; S.blConf = ''; S.blOcup = false;
S.blAba = 'pessoas'; S.blSeg = { int: [], fin: '', sit: '', cor: '', bairros: '', desde: '', ate: '' }; S.blSegR = null; S.blSegCarreg = false; S.blSegErro = ''; S.blRmk = ''; S.blRmkNome = ''; S.blRmkMsg = '';   // trocas-followup-app
const BL_SIT = [['', 'Todos'], ['ativo', 'Com lead ativo'], ['arquivado', 'Só arquivados'], ['a_classificar', 'A classificar'], ['revisitar', 'Revisitar até 7 dias'], ['nao_contatar', 'Não contatar'], ['reaproveitar', 'Reaproveitar'], ['combina', 'Combina com imóvel novo']];
const BL_EV = { entrada: 'Entrada', atendimento: 'Atendimento', etapa: 'Etapa', interesse: 'Interesse', arquivado: 'Arquivado', desarquivado: 'Reativado', descartado: 'Descartado', distribuido: 'Distribuído', nao_contatar: 'Não contatar', contato_liberado: 'Contato liberado', lembrete: 'Lembrete de revisita', combina: 'Combina com imóvel novo', remarketing: 'Remarketing' };
const blHoje = () => new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
const blMais7 = () => new Date(Date.now() - 3 * 36e5 + 7 * 864e5).toISOString().slice(0, 10);
function blSit(p) {
  const ld = p.ld || [];
  if (p.situacao === 'a_classificar' && !ld.length) return 'a_classificar';
  return ld.length && ld.every((x) => x.arquivado) ? 'arquivado' : 'ativo';
}
const blRotSit = { ativo: ['Ativo', 'ok'], arquivado: ['Arquivado', 'info'], a_classificar: ['A classificar', 'media'] };
const blPillSit = (p) => { const k = blSit(p), r = blRotSit[k] || [k, '']; return `<span class="pill ${r[1]}">${esc(r[0])}</span>`; };
const blInt = (k) => esc((INT_POR[k] || {}).rot || (k ? String(k) : 'A definir'));
function blCors(p) {
  const at = (p.ld || []).filter((x) => !x.arquivado).map((x) => x.corretor || x.painel), ar = (p.ld || []).filter((x) => x.arquivado && !x.redistribuido_para).map((x) => x.corretor || x.painel);
  return [...new Set(at)].join(', ') + (ar.length ? `${at.length ? ' · ' : ''}arquivado: ${[...new Set(ar)].join(', ')}` : '');
}
async function blCarregar() {
  if (S.blCarreg) return; S.blCarreg = true; S.blErro = '';
  try { const P = window.VIVERE_PONTE; if (!P || !P.baseLeads) throw new Error('função indisponível nesta versão do app'); S.bl = (await P.baseLeads('lista')) || { pessoas: [], corretores: [] }; }
  catch (e) { S.blErro = 'Não foi possível carregar a base de leads: ' + ((e && e.message) || e); }
  S.blCarreg = false; render();
}
async function blPessoa(id, forca) {
  if (!forca && (S.blP[id] || S.blPErro[id] === 'carregando')) return;
  S.blPErro[id] = 'carregando';
  try { S.blP[id] = await window.VIVERE_PONTE.baseLeads('pessoa', id); S.blPErro[id] = ''; }
  catch (e) { S.blPErro[id] = 'Não foi possível abrir: ' + ((e && e.message) || e); }
  if (S.aberto && S.aberto.tipo === 'base' && S.aberto.id === id) redesenharGaveta();
}
function vBaseLeads() {
  const voltar = '<button class="b p" type="button" data-bl="voltar">← Voltar a Meus leads</button>';
  const intro = '<p class="mut peq" style="margin:4px 0 10px">Uma linha por pessoa (telefone), juntando os leads de todos os corretores. Abra a pessoa para ver a linha do tempo, reativar ou redistribuir um lead arquivado e marcar o follow-up (não contatar e revisitar em). Só a diretoria vê esta tela.</p>';
  if (S.bl === null) { if (!S.blCarreg && !S.blErro) setTimeout(blCarregar, 0);
    return `<section class="sec"><div class="linha" style="justify-content:space-between"><h2>📇 Base de leads</h2>${voltar}</div>${intro}${S.blErro ? `<div class="msg erro">${esc(S.blErro)} <button class="b" type="button" data-bl="recarregar">Tentar de novo</button></div>` : '<div class="vazio">Carregando a base…</div>'}</section>`; }
  if (S.blAba === 'segmentos') return vBlSegmentos(voltar);   // trocas-followup-app
  const hoje = blHoje(), ate7 = blMais7(), q = demTx(S.blF.q);
  let L = (S.bl.pessoas || []).map((p) => Object.assign({}, p, { _sit: blSit(p), _cors: blCors(p), _nl: (p.ld || []).length }));
  L = L.filter((p) => {
    const f = S.blF.sit;
    if (f === 'revisitar' && !(p.revisitar_em && p.revisitar_em <= ate7)) return false;
    if (f === 'nao_contatar' && !p.nao_contatar) return false;
    if (f === 'reaproveitar' && !p.reaproveitar) return false;
    if (f === 'combina' && !(p.combina || []).length) return false;
    if (['ativo', 'arquivado', 'a_classificar'].includes(f) && p._sit !== f) return false;
    if (S.blF.cor && !(p.ld || []).some((x) => x.corretor_id === S.blF.cor || x.painel === S.blF.cor)) return false;
    return !q || demTx([p.nome, p.telefone, digitos(p.telefone), p._cors, p.interesse].join(' ')).includes(q);
  });
  const chip = (v, txt) => `<button type="button" class="dm-chip" aria-pressed="${S.blF.sit === v}" data-bl-sit="${esc(v)}">${esc(txt)}</button>`;
  const sel = `<select data-bl-cor="1" aria-label="Filtrar por corretor"><option value="">Todos os corretores</option>${(S.bl.corretores || []).map((c) => `<option value="${esc(c.id)}"${S.blF.cor === c.id ? ' selected' : ''}>${esc(c.nome)}</option>`).join('')}</select>`;
  const busca = `<input type="search" class="dm-busca" data-bl-q="1" placeholder="Nome, telefone ou corretor" value="${esc(S.blF.q)}" aria-label="Buscar na base de leads" style="min-width:200px;flex:1 1 200px">`;
  const rev = (p) => p.revisitar_em ? `<span class="pill ${p.revisitar_em < hoje ? 'alta' : p.revisitar_em <= ate7 ? 'media' : ''}">${dt(p.revisitar_em)}</span>` : '<span class="mut">—</span>';
  const nc = (p) => p.nao_contatar ? ' <span class="pill alta" title="Pediu para não ser contatado (LGPD)">não contatar</span>' : '';
  const cols = [
    { k: 'nome', l: 'Nome', h: (p) => `<b>${esc(p.nome || '—')}</b>${nc(p)}${blSinais(p)}` },
    { k: 'telefone', l: 'Telefone', v: (p) => digitos(p.telefone), h: (p) => esc(fone(p.telefone)) },
    { k: 'interesse', l: 'Interesse', v: (p) => (INT_POR[p.interesse] || {}).i, h: (p) => blInt(p.interesse) },
    { k: '_sit', l: 'Situação', h: blPillSit },
    { k: '_cors', l: 'Corretor', h: (p) => esc(p._cors || '—') },
    { k: '_nl', l: 'Leads', n: 1, h: (p) => String(p._nl) },
    { k: 'ultimo_evento_em', l: 'Último registro', h: (p) => dt(p.ultimo_evento_em) },
    { k: 'revisitar_em', l: 'Revisitar em', h: rev },
  ];
  const cartao = (p) => `<div class="cm-l1"><b>${esc(p.nome || '—')}</b> ${blPillSit(p)}${nc(p)}${blSinais(p)}</div><div class="cm-l2">${esc(fone(p.telefone))} · ${blInt(p.interesse)}</div><div class="cm-l2 mut">${esc(p._cors || 'sem corretor')} · último registro ${dt(p.ultimo_evento_em)}${p.revisitar_em ? ' · revisitar ' + dt(p.revisitar_em) : ''}</div>`;
  return `<section class="sec"><div class="linha" style="justify-content:space-between"><h2>📇 Base de leads</h2><div class="linha"><button class="b" type="button" data-bl="recarregar">Atualizar</button>${voltar}</div></div>${intro}${blAbas()}
    <div class="linha" style="flex-wrap:wrap;gap:6px;margin:0 0 10px">${BL_SIT.map(([v, t]) => chip(v, t + blContaChip(v))).join('')}${sel}${busca}</div>
    ${tabela('base_leads', cols, L, { padrao: { c: 'ultimo_evento_em', d: -1 }, abre: (p) => 'base:' + p.id, cartao, vazio: S.blF.sit || S.blF.cor || q ? 'Ninguém com esses filtros.' : 'A base ainda está vazia.' })}</section>`;
}
function gavetaBase(id) {
  const resumo = ((S.bl && S.bl.pessoas) || []).find((p) => p.id === id) || {};
  const x = S.blP[id];
  if (!x) { if (!S.blPErro[id]) setTimeout(() => blPessoa(id), 0);
    return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Pessoa da base de leads"><div class="cab"><div><h3>${esc(resumo.nome || 'Pessoa')}</h3></div><button class="b" type="button" data-fechar>Fechar</button></div>${S.blPErro[id] && S.blPErro[id] !== 'carregando' ? `<div class="msg erro">${esc(S.blPErro[id])} <button class="b" type="button" data-bl-pes="${esc(id)}">Tentar de novo</button></div>` : '<div class="vazio">Carregando a pessoa…</div>'}</div>`; }
  const cors = ((S.bl && S.bl.corretores) || []);
  const lead = (l) => {
    const ch = (l.painel || '') + '|' + (l.doc_id || ''), conf = S.blConf;
    let st = l.arquivado ? `<span class="pill info">Arquivado</span> <span class="mut peq">${dt(l.arquivado_em)} · ${esc(l.arquivado_motivo || 'Sem motivo informado')}${l.redistribuido_para ? ' · redistribuído para ' + esc(arqNomePainel(l.redistribuido_para)) : ''}</span>` : '<span class="pill ok">Ativo</span>';
    let ac = '';
    if (l.arquivado && !l.redistribuido_para) {
      if (conf === 'reat:' + ch) ac = `<div class="linha" style="gap:6px;margin-top:6px"><span class="peq">O lead volta à lista de ${esc(l.corretor_nome || l.painel)} na mesma etapa.</span><button class="b p" type="button" data-bl-reat="${esc(ch)}" data-bl-id="${esc(id)}"${S.blOcup ? ' disabled' : ''}>Confirmar a reativação</button><button class="b" type="button" data-bl-conf="">Cancelar</button></div>`;
      else if (conf === 'red:' + ch) ac = `<div class="form" style="margin-top:6px"><label class="c">Passar para<select id="blRedCor"><option value="">Escolha o corretor</option>${cors.filter((c) => c.painel !== l.painel).map((c) => `<option value="${esc(c.id)}">${esc(c.nome)}</option>`).join('')}</select></label>
        <label class="c inteiro">Observação<textarea id="blRedObs" maxlength="300" placeholder="Ex.: cliente voltou a procurar; prioridade"></textarea></label>
        <div class="inteiro linha"><button class="b p" type="button" data-bl-red="${esc(ch)}" data-bl-id="${esc(id)}"${S.blOcup ? ' disabled' : ''}>Confirmar a redistribuição</button><button class="b" type="button" data-bl-conf="">Cancelar</button><span class="erro" id="eBlRed"></span></div></div>`;
      else ac = `<div class="linha" style="gap:6px;margin-top:6px"><button class="b" type="button" data-bl-conf="reat:${esc(ch)}"${x.nao_contatar ? ' disabled title="Pessoa marcada como não contatar"' : ''}>Reativar com ${esc(l.corretor_nome || l.painel)}</button><button class="b" type="button" data-bl-conf="red:${esc(ch)}"${x.nao_contatar ? ' disabled title="Pessoa marcada como não contatar"' : ''}>Redistribuir</button></div>`;
    }
    return `<div class="i"><div class="q"><b>${esc(l.corretor_nome || l.painel || '—')}</b> · ${esc(l.etapa || 'Novo')} · entrada ${dt(l.entrada)}${l.campanha ? ' · ' + esc(l.campanha) : ''}</div><div>${st}</div>${ac}</div>`;
  };
  const ev = (e) => `<div class="i"><div class="q">${dt(e.em)} · <b>${esc(BL_EV[e.tipo] || e.tipo || '')}</b>${e.painel ? ' · ' + esc(arqNomePainel(e.painel)) : ''}${e.etapa ? ' · ' + esc(e.etapa) : ''}${e.por ? ' · por ' + esc(e.por) : ''}</div>${e.motivo || e.texto ? `<div class="peq">${esc([e.motivo, e.texto].filter(Boolean).join(' · '))}</div>` : ''}</div>`;
  const LD = x.leads_detalhe || [], EV = x.eventos || [];
  return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Pessoa da base de leads">
    <div class="cab"><div><p class="mut peq" style="margin:0">Base de leads · ${esc(blInt(x.interesse))}</p><h3>${esc(x.nome || '—')}</h3>${blPillSit(Object.assign({}, resumo, { ld: LD.map((l) => ({ arquivado: !!l.arquivado })) }))}${x.nao_contatar ? ' <span class="pill alta">não contatar</span>' : ''}<p class="mut peq" style="margin:4px 0 0">Na base desde ${dt(x.primeiro_em)} · último registro ${dt(x.ultimo_evento_em)}</p></div><button class="b" type="button" data-fechar>Fechar</button></div>
    <div class="prop"><div class="t">Contato</div><div class="linha"><b style="font-size:17px">${esc(fone(x.telefone))}</b></div></div>${blGavSinais(resumo, x)}
    <div class="painel"><h2>Follow-up</h2><div class="form" style="margin-top:8px">
      <label class="c">Revisitar em<input type="date" id="blRev" value="${esc(x.revisitar_em || '')}"></label>
      <label class="c"><span><input type="checkbox" id="blNc"${x.nao_contatar ? ' checked' : ''}> Não contatar (pediu para não receber contato)</span></label>
      <label class="c inteiro">Motivo do não contatar<input type="text" id="blNcMot" maxlength="200" value="${esc(x.nao_contatar_motivo || '')}" placeholder="Ex.: pediu por WhatsApp em 21/11"></label>
      <div class="inteiro linha"><button class="b p" type="button" data-bl-fu="${esc(id)}"${S.blOcup ? ' disabled' : ''}>Salvar o follow-up</button><span class="erro" id="eBlFu"></span></div></div></div>
    <div class="painel"><h2>Leads (${LD.length})</h2><div class="hist" style="margin-top:10px">${LD.length ? LD.map(lead).join('') : '<p class="mut">Nenhum lead em painel de corretor (só a classificar).</p>'}</div></div>
    <div class="painel"><h2>Linha do tempo</h2><div class="hist" style="margin-top:10px">${EV.length ? EV.map(ev).join('') : '<p class="mut">Sem registros.</p>'}</div></div>
  </div>`;
}
async function blAcao(id, dados, okMsg, errId) {
  if (S.blOcup) return; S.blOcup = true; redesenharGaveta();
  try {
    const r = await window.VIVERE_PONTE.baseLeads('acao', id, dados);
    if (r && r.pessoa) S.blP[id] = r.pessoa; else { delete S.blP[id]; S.blPErro[id] = ''; }
    S.blConf = ''; S.blOcup = false; toast(okMsg); redesenharGaveta();
    S.bl = null; S.blCarreg = false; blCarregar();
    return true;
  } catch (e) {
    S.blOcup = false; redesenharGaveta();
    const el = document.getElementById(errId); const m = 'Não foi possível: ' + ((e && e.message) || e);
    if (el) el.textContent = m; else toast(m);
    return false;
  }
}
function blAbrirLead(painel, doc) {
  S.verBase = true; S.verArq = false; render(); window.scrollTo(0, 0);
  const acha = () => ((S.bl && S.bl.pessoas) || []).find((p) => (p.ld || []).some((x) => x.painel === painel && x.doc_id === doc));
  const vai = () => { const p = acha(); if (p) abrir('base', p.id); else toast('Este lead ainda não está na base (a base se atualiza em instantes). Use a busca.'); };
  if (S.bl) return vai();
  let n = 0; const t = setInterval(() => { n++; if (S.bl || S.blErro || n > 40) { clearInterval(t); if (S.bl) vai(); } }, 250);
}
document.addEventListener('click', (e) => {
  const t = e.target.closest && e.target.closest('[data-bl],[data-bl-sit],[data-bl-lead],[data-bl-conf],[data-bl-reat],[data-bl-red],[data-bl-fu],[data-bl-pes]'); if (!t || !S.gestor) return;
  const d = t.dataset;
  if (d.bl === 'abrir') { S.verBase = true; S.verArq = false; render(); window.scrollTo(0, 0); return; }
  if (d.bl === 'voltar') { S.verBase = false; render(); window.scrollTo(0, 0); return; }
  if (d.bl === 'recarregar') { S.bl = null; S.blErro = ''; S.blP = {}; blCarregar(); return render(); }
  if (t.hasAttribute('data-bl-sit')) { S.blF.sit = d.blSit; S.pagGen = S.pagGen || {}; S.pagGen.base_leads = 0; return render(); }
  if (t.hasAttribute('data-bl-lead')) { const [pn, ...rest] = String(d.blLead).split('|'); fechar(); return blAbrirLead(pn, rest.join('|')); }
  if (t.hasAttribute('data-bl-pes')) { S.blPErro[d.blPes] = ''; return blPessoa(d.blPes, true); }
  if (t.hasAttribute('data-bl-conf')) { S.blConf = d.blConf; return redesenharGaveta(); }
  if (t.hasAttribute('data-bl-reat')) { const [pn, ...rest] = String(d.blReat).split('|'); return blAcao(d.blId, { acao: { tipo: 'reativar', painel: pn, doc_id: rest.join('|') } }, 'Lead reativado: voltou à lista do corretor.', 'eBlRed'); }
  if (t.hasAttribute('data-bl-red')) {
    const [pn, ...rest] = String(d.blRed).split('|'), cor = (document.getElementById('blRedCor') || {}).value || '', obs = String((document.getElementById('blRedObs') || {}).value || '').trim();
    if (!cor) { const el = document.getElementById('eBlRed'); if (el) el.textContent = 'Escolha o corretor.'; return; }
    return blAcao(d.blId, { acao: { tipo: 'redistribuir', painel: pn, doc_id: rest.join('|'), corretor: cor, obs } }, 'Lead redistribuído: entrou como Novo no painel escolhido.', 'eBlRed');
  }
  if (t.hasAttribute('data-bl-fu')) {
    const nc = !!(document.getElementById('blNc') || {}).checked, mot = String((document.getElementById('blNcMot') || {}).value || '').trim(), rev = (document.getElementById('blRev') || {}).value || '';
    if (nc && !mot) { const el = document.getElementById('eBlFu'); if (el) el.textContent = 'Informe o motivo do não contatar.'; return; }
    return blAcao(d.blFu, { nao_contatar: nc, nao_contatar_motivo: mot, revisitar_em: rev }, 'Follow-up salvo.', 'eBlFu');
  }
});
document.addEventListener('change', (e) => { const t = e.target; if (!t || !t.dataset || !t.dataset.blCor) return; S.blF.cor = t.value; S.pagGen = S.pagGen || {}; S.pagGen.base_leads = 0; render(); });
document.addEventListener('input', (e) => { const t = e.target; if (!t || !t.dataset || !t.dataset.blQ) return; S.blF.q = t.value; clearTimeout(S.blQt);
  S.blQt = setTimeout(() => { const p = t.selectionStart; S.pagGen = S.pagGen || {}; S.pagGen.base_leads = 0; render(); const n = document.querySelector('[data-bl-q]'); if (n) { n.focus(); try { n.setSelectionRange(p, p); } catch (x) {} } }, 300); });

// ---------- Follow-up e remarketing da base (21/11/2026, vis-base-leads-followup) — trocas-followup-app ----------
// Reaproveitar: arquivados há 30+ dias sem retorno (campo reaproveitar e arquivado_ha_dias de base_leads_lista; o banco já tira o "não contatar").
// Combina: imóvel novo do A CAPTAR que casa com o perfil de quem foi arquivado (campo combina, últimos 30 dias, imóvel ainda livre).
// Segmentos: public.base_leads_segmento(filtros) e public.base_leads_remarketing(ids, campanha), só diretoria (o banco barra os demais).
// Nada é enviado a cliente por aqui: "Marcar como enviado" só anota na linha do tempo depois que a diretoria mandou a campanha por fora.
const BL_SEG_INT = INTERESSES.map((x) => [x[0], x[1]]).concat([['comprador_vendedor', 'Comprador e vendedor']]);
const BL_SEG_FIN = [['', 'Todas'], ['Compra', 'Compra'], ['Locação anual', 'Locação anual'], ['Temporada', 'Temporada']];
const BL_SEG_SIT = [['', 'Todas'], ['ativo', 'Com lead em painel'], ['a_classificar', 'A classificar']];
function blContaChip(v) {
  if (!S.bl || (v !== 'reaproveitar' && v !== 'combina')) return '';
  const n = (S.bl.pessoas || []).filter((p) => (v === 'reaproveitar' ? p.reaproveitar : (p.combina || []).length)).length;
  return ` (${n})`;
}
const blDias = (n) => `${n} dia${n === 1 ? '' : 's'}`;
function blSinais(p) {
  let h = '';
  if (p.reaproveitar) h += ` <span class="pill media" title="Todos os leads arquivados há ${esc(blDias(p.arquivado_ha_dias || 0))}, sem retorno depois disso">reaproveitar · ${esc(blDias(p.arquivado_ha_dias || 0))}</span>`;
  const n = (p.combina || []).length;
  if (n) h += ` <span class="pill ok" title="Imóvel novo do A CAPTAR que combina com o perfil">combina: ${n} imóve${n === 1 ? 'l' : 'is'}</span>`;
  return h;
}
const blPreco = (v) => { const n = Number(v); return n > 0 ? 'R$\u00a0' + n.toLocaleString('pt-BR', { maximumFractionDigits: 0 }) : ''; };
function blGavSinais(resumo, x) {
  const cmb = (resumo && resumo.combina) || [];
  let h = '';
  if (resumo && resumo.reaproveitar) h += `<div class="prop"><div class="t">Reaproveitar</div><div class="peq">Todos os leads desta pessoa estão arquivados há ${esc(blDias(resumo.arquivado_ha_dias || 0))}, sem retorno depois disso. Vale tentar de novo: reative com o mesmo corretor ou redistribua abaixo.</div></div>`;
  if (cmb.length) h += `<div class="painel"><h2>Combina com imóvel novo (${cmb.length})</h2><p class="mut peq" style="margin:4px 0 8px">Imóveis que entraram no A CAPTAR nos últimos 30 dias e casam com o que esta pessoa procurava. O cliente não foi avisado: decida se vale reativar ou redistribuir o lead.</p><div class="hist">${cmb.map((c) => {
    const cod = String(c.cod || c.ref || '');
    const desc = [c.tipo, c.negocio, c.bairro, blPreco(c.preco)].filter(Boolean).map((s) => esc(String(s))).join(' · ');
    return `<div class="i"><div class="q"><a class="b" href="${escUrl('index.html?cod=' + encodeURIComponent(cod))}" data-acapvai>${esc(cod || '—')}</a> ${desc}</div><div class="peq mut">Casou em ${dt(c.em)}</div></div>`; }).join('')}</div></div>`;
  return h;
}
function blAbas() {
  const bt = (k, txt) => `<button type="button" role="tab" data-bls-aba="${k}" aria-pressed="${S.blAba === k}" aria-selected="${S.blAba === k}">${txt}</button>`;
  return `<div class="chips sub-op" role="tablist" aria-label="Base de leads" style="margin:0 0 12px">${bt('pessoas', 'Pessoas')}${bt('segmentos', 'Segmentos')}</div>`;
}
function blSegLer() {
  const v = (id) => String((document.getElementById(id) || {}).value || '').trim();
  if (!document.getElementById('blsFin')) return;
  Object.assign(S.blSeg, { fin: v('blsFin'), sit: v('blsSit'), cor: v('blsCor'), bairros: v('blsBai'), desde: v('blsDe'), ate: v('blsAte') });
}
function blSegFiltros() {
  const f = S.blSeg;
  return { interesse: f.int.slice(), finalidade: f.fin, situacao: f.sit ? [f.sit] : [], corretor_id: f.cor,
    bairros: f.bairros.split(',').map((s) => s.trim()).filter(Boolean), desde: f.desde, ate: f.ate };
}
async function blSegBuscar() {
  if (S.blSegCarreg) return;
  blSegLer();
  if (S.blSeg.desde && S.blSeg.ate && S.blSeg.desde > S.blSeg.ate) { S.blSegErro = 'O período está invertido: a data inicial é depois da final.'; return render(); }
  S.blSegCarreg = true; S.blSegErro = ''; S.blRmk = ''; S.blRmkMsg = ''; render();
  try { const P = window.VIVERE_PONTE; if (!P || !P.baseLeadsSegmento) throw new Error('função indisponível nesta versão do app');
    const r = await P.baseLeadsSegmento(blSegFiltros()); S.blSegR = Object.assign({ pessoas: [], total: 0, nao_contatar_fora: 0 }, r || {}, { filtros: blSegFiltros() }); S.pagGen = S.pagGen || {}; S.pagGen.base_seg = 0; }
  catch (e) { S.blSegErro = 'Não foi possível montar o segmento: ' + ((e && e.message) || e); }
  S.blSegCarreg = false; render();
}
const blSegVelho = () => !!S.blSegR && JSON.stringify(blSegFiltros()) !== JSON.stringify(S.blSegR.filtros);   // filtros mudaram depois da última busca (crítico)
function blSegDesc(f) {
  const p = [];
  if ((f.interesse || []).length) p.push(f.interesse.map((k) => (BL_SEG_INT.find((x) => x[0] === k) || [k, k])[1]).join(', '));
  if (f.finalidade) p.push(f.finalidade); if ((f.situacao || []).length) p.push((BL_SEG_SIT.find((x) => x[0] === f.situacao[0]) || ['', f.situacao[0]])[1]);
  if (f.corretor_id) p.push(blCorNome(f.corretor_id)); if ((f.bairros || []).length) p.push(f.bairros.join(', '));
  if (f.desde || f.ate) p.push('na base ' + (f.desde ? 'desde ' + dt(f.desde) : '') + (f.desde && f.ate ? ' ' : '') + (f.ate ? 'até ' + dt(f.ate) : ''));
  return p.length ? p.join(' · ') : 'sem filtros (toda a base)';
}
const blCorNome = (id) => { const c = ((S.bl && S.bl.corretores) || []).find((x) => x.id === id); return c ? c.nome : id; };
const blLista = (a) => (Array.isArray(a) ? a : []).filter(Boolean);
function blSegLinhas() {
  return ((S.blSegR && S.blSegR.pessoas) || []).map((p) => [p.nome || '', digitos(p.telefone), (INT_POR[p.interesse] || {}).rot || p.interesse || 'A definir',
    blLista(p.finalidades).join(', '), blLista(p.bairros).join(', '), blLista(p.tipos).join(', '), blLista(p.corretores).map(blCorNome).join(', '),
    dt(p.primeiro_em), dt(p.ultimo_evento_em)]);
}
const BL_SEG_CAB = ['Nome', 'Telefone', 'Interesse', 'Finalidades', 'Bairros', 'Tipos', 'Corretores', 'Na base desde', 'Último registro'];
async function blSegCopiar() {
  const cel = (v) => { v = String(v || '').replace(/[\t\r\n]+/g, ' '); return /^[=+\-@]/.test(v) ? "'" + v : v; };
  const txt = ['Nome\tTelefone'].concat(blSegLinhas().map((l) => cel(l[0]) + '\t' + cel(l[1]))).join('\n');
  try { await navigator.clipboard.writeText(txt); toast('Lista copiada: ' + blSegLinhas().length + ' pessoas (nome e telefone).'); }
  catch (e) { toast('Não foi possível copiar. Use o Baixar CSV.'); }
}
function blSegCsv() {
  const RC = window.RelatoriosCRM; if (!RC) return toast('Exportação indisponível nesta versão do app.');
  RC.baixar(RC.csv([{ titulo: 'Segmento', cab: BL_SEG_CAB, linhas: blSegLinhas() }]), RC.nomeArq(['Segmento base de leads', blHoje()], 'csv'));
}
async function blRmkConfirmar() {
  if (S.blOcup || !S.blSegR) return;
  const ids = (S.blSegR.pessoas || []).map((p) => p.id);
  S.blOcup = true; render();
  try { const r = await window.VIVERE_PONTE.baseLeadsRemarketing(ids, S.blRmkNome) || {};
    const ja = r.ja_registrados_hoje || 0, nc = r.nao_contatar_fora || 0;
    S.blRmkMsg = `Campanha “${S.blRmkNome}” anotada na linha do tempo de ${r.registrados || 0} pessoa${(r.registrados || 0) === 1 ? '' : 's'}.` + (ja ? ` ${ja} já tinha${ja === 1 ? '' : 'm'} esta campanha hoje.` : '') + (nc ? ` ${nc} em não contatar ficaram fora.` : '');
    S.blRmk = ''; S.blP = {}; toast('Remarketing registrado.');
  } catch (e) { S.blRmkMsg = 'Não foi possível registrar: ' + ((e && e.message) || e); }
  S.blOcup = false; render();
}
function vBlSegmentos(voltar) {
  const f = S.blSeg, R = S.blSegR, cors = (S.bl && S.bl.corretores) || [];
  const opt = (L, v) => L.map(([k, txt]) => `<option value="${esc(k)}"${v === k ? ' selected' : ''}>${esc(txt)}</option>`).join('');
  const chipI = ([k, txt]) => `<button type="button" class="dm-chip" aria-pressed="${f.int.includes(k)}" data-bls-int="${esc(k)}">${esc(txt)}</button>`;
  const form = `<div class="painel"><h2>Filtros</h2>
    <div class="linha" role="group" aria-label="Interesse" style="flex-wrap:wrap;gap:6px;margin:8px 0">${BL_SEG_INT.map(chipI).join('')}</div>
    <div class="form">
      <label class="c">Finalidade<select id="blsFin">${opt(BL_SEG_FIN, f.fin)}</select></label>
      <label class="c">Situação<select id="blsSit">${opt(BL_SEG_SIT, f.sit)}</select></label>
      <label class="c">Corretor<select id="blsCor"><option value="">Todos os corretores</option>${cors.map((c) => `<option value="${esc(c.id)}"${f.cor === c.id ? ' selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></label>
      <label class="c">Bairros<input type="text" id="blsBai" maxlength="300" value="${esc(f.bairros)}" placeholder="Separe por vírgula: Jurerê, Canasvieiras"></label>
      <label class="c">Na base desde<input type="date" id="blsDe" value="${esc(f.desde)}"></label>
      <label class="c">Até<input type="date" id="blsAte" value="${esc(f.ate)}"></label>
      <div class="inteiro linha" style="flex-wrap:wrap;gap:6px"><button class="b p" type="button" data-bls="buscar"${S.blSegCarreg ? ' disabled' : ''}>${S.blSegCarreg ? 'Montando…' : 'Montar o segmento'}</button><button class="b" type="button" data-bls="limpar">Limpar filtros</button></div>
    </div>${S.blSegErro ? `<div class="msg erro" style="margin-top:8px">${esc(S.blSegErro)}</div>` : ''}</div>`;
  let res = '';
  if (R) {
    const n = R.total != null ? R.total : (R.pessoas || []).length, nc = R.nao_contatar_fora || 0, muitos = n > 1000, velho = blSegVelho();
    let hora = '—'; try { if (R.em) hora = new Date(R.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }); } catch (e) {}
    let rmk = '';
    if (S.blRmk === 'nome') rmk = `<div class="form" style="margin-top:8px"><label class="c inteiro">Nome da campanha<input type="text" id="blRmkNome" maxlength="120" value="${esc(S.blRmkNome)}" placeholder="Ex.: Lançamento Jurerê novembro"></label>
      <div class="inteiro linha" style="flex-wrap:wrap;gap:6px"><button class="b p" type="button" data-bls="rmk-seguir">Continuar</button><button class="b" type="button" data-bls="rmk-cancelar">Cancelar</button><span class="erro" id="eBlRmk"></span></div></div>`;
    else if (S.blRmk === 'conf') rmk = `<div class="prop" style="margin-top:8px"><div class="peq">Anotar o envio da campanha <b>“${esc(S.blRmkNome)}”</b> na linha do tempo de <b>${n} pessoa${n === 1 ? '' : 's'}</b> (filtros: ${esc(blSegDesc(R.filtros || {}))})? Isto só registra que a diretoria já mandou a campanha por fora: nada é enviado ao cliente daqui.</div>
      <div class="linha" style="flex-wrap:wrap;gap:6px;margin-top:6px"><button class="b p" type="button" data-bls="rmk-confirmar"${S.blOcup ? ' disabled' : ''}>Confirmar o registro</button><button class="b" type="button" data-bls="rmk-cancelar">Cancelar</button></div></div>`;
    const acoes = n ? `<div class="linha" style="flex-wrap:wrap;gap:6px;margin:8px 0"><button class="b" type="button" data-bls="copiar"${velho ? ' disabled' : ''}>Copiar lista</button><button class="b" type="button" data-bls="csv"${velho ? ' disabled' : ''}>Baixar CSV</button><button class="b" type="button" data-bls="rmk"${muitos || S.blRmk || velho ? ' disabled' : ''}${muitos ? ' title="No máximo 1000 pessoas por registro: estreite os filtros"' : ''}>Marcar como enviado</button></div>${muitos ? '<p class="mut peq">Mais de 1000 pessoas: estreite os filtros para registrar o envio.</p>' : ''}` : '';
    const cols = [
      { k: 'nome', l: 'Nome', h: (p) => `<b>${esc(p.nome || '—')}</b>` },
      { k: 'telefone', l: 'Telefone', v: (p) => digitos(p.telefone), h: (p) => esc(fone(p.telefone)) },
      { k: 'interesse', l: 'Interesse', v: (p) => ((INT_POR[p.interesse] || {}).i ?? 99), h: (p) => blInt(p.interesse) },
      { k: '_fin', l: 'Finalidade', v: (p) => blLista(p.finalidades).join(', '), h: (p) => esc(blLista(p.finalidades).join(', ') || '—') },
      { k: '_bai', l: 'Bairros', v: (p) => blLista(p.bairros).join(', '), h: (p) => esc(blLista(p.bairros).slice(0, 3).join(', ') + (blLista(p.bairros).length > 3 ? ' +' + (blLista(p.bairros).length - 3) : '') || '—') },
      { k: '_cor', l: 'Corretor', v: (p) => blLista(p.corretores).map(blCorNome).join(', '), h: (p) => esc(blLista(p.corretores).map(blCorNome).join(', ') || '—') },
      { k: 'ultimo_evento_em', l: 'Último registro', h: (p) => dt(p.ultimo_evento_em) },
    ];
    const cartao = (p) => `<div class="cm-l1"><b>${esc(p.nome || '—')}</b> <span class="mut peq">${blInt(p.interesse)}</span></div><div class="cm-l2">${esc(fone(p.telefone))}${blLista(p.finalidades).length ? ' · ' + esc(blLista(p.finalidades).join(', ')) : ''}</div><div class="cm-l2 mut">${esc(blLista(p.bairros).slice(0, 3).join(', ') || 'sem bairro')} · ${esc(blLista(p.corretores).map(blCorNome).join(', ') || 'sem corretor')} · último registro ${dt(p.ultimo_evento_em)}</div>`;
    res = `<div class="painel"><h2>${n} pessoa${n === 1 ? '' : 's'} no segmento</h2><p class="mut peq" style="margin:4px 0 0">${nc ? `${nc} em não contatar ficaram fora. ` : ''}Montado às ${esc(hora)} · ${esc(blSegDesc(R.filtros || {}))}.</p>${R ? `<div class="msg" id="blSegVelho" style="margin-top:8px${velho ? '' : ';display:none'}">Os filtros mudaram depois desta busca. Toque em Montar o segmento para atualizar a lista antes de copiar, baixar ou marcar como enviado.</div>` : ''}${acoes}${rmk}${S.blRmkMsg ? `<div class="msg" style="margin-top:8px">${esc(S.blRmkMsg)}</div>` : ''}</div>
      ${tabela('base_seg', cols, R.pessoas || [], { padrao: { c: 'ultimo_evento_em', d: -1 }, abre: (p) => 'base:' + p.id, cartao, vazio: 'Ninguém com esses filtros.' })}`;
  }
  return `<section class="sec"><div class="linha" style="justify-content:space-between"><h2>📇 Base de leads</h2><div class="linha">${voltar}</div></div>
    <p class="mut peq" style="margin:4px 0 10px">Monte uma lista para remarketing pelos filtros. Quem está em não contatar nunca entra. Depois de mandar a campanha por fora, use "Marcar como enviado" para anotar na linha do tempo de cada pessoa.</p>${blAbas()}${form}${res}</section>`;
}
document.addEventListener('click', (e) => {
  const t = e.target.closest && e.target.closest('[data-bls],[data-bls-aba],[data-bls-int]'); if (!t || !S.gestor) return;
  const d = t.dataset;
  if (t.hasAttribute('data-bls-aba')) { blSegLer(); S.blAba = d.blsAba === 'segmentos' ? 'segmentos' : 'pessoas'; render(); return; }
  if (t.hasAttribute('data-bls-int')) { blSegLer(); const k = d.blsInt, a = S.blSeg.int; S.blSeg.int = a.includes(k) ? a.filter((x) => x !== k) : a.concat([k]); return render(); }
  const op = d.bls;
  if (op === 'buscar') return blSegBuscar();
  if (op === 'limpar') { S.blSeg = { int: [], fin: '', sit: '', cor: '', bairros: '', desde: '', ate: '' }; S.blSegErro = ''; return render(); }
  if (['copiar', 'csv', 'rmk', 'rmk-seguir', 'rmk-confirmar'].includes(op)) { blSegLer(); if (blSegVelho()) { S.blRmk = ''; toast('Os filtros mudaram depois da última busca: toque em Montar o segmento antes.'); return render(); } }
  if (op === 'copiar') return blSegCopiar();
  if (op === 'csv') return blSegCsv();
  if (op === 'rmk') { blSegLer(); S.blRmk = 'nome'; S.blRmkMsg = ''; render(); const n = document.getElementById('blRmkNome'); if (n) n.focus(); return; }
  if (op === 'rmk-cancelar') { S.blRmk = ''; return render(); }
  if (op === 'rmk-seguir') { const v = String((document.getElementById('blRmkNome') || {}).value || '').trim();
    if (!v) { const el = document.getElementById('eBlRmk'); if (el) el.textContent = 'Informe o nome da campanha.'; return; }
    blSegLer(); S.blRmkNome = v.slice(0, 120); S.blRmk = 'conf'; return render(); }
  if (op === 'rmk-confirmar') return blRmkConfirmar();
});

function blSegVivo(e) {
  const t = e.target; if (!t || !t.id || !/^bls(Fin|Sit|Cor|Bai|De|Ate)$/.test(t.id) || !S.gestor) return;
  blSegLer();
  // sem render (perderia o clique em "Montar o segmento"): só trava os botões e mostra o aviso
  const v = blSegVelho();
  document.querySelectorAll('[data-bls="copiar"],[data-bls="csv"],[data-bls="rmk"]').forEach((x) => { if (v) x.disabled = true; else if (x.dataset.bls !== 'rmk' || (!S.blRmk && !((S.blSegR && S.blSegR.total) > 1000))) x.disabled = false; });
  const av = document.getElementById('blSegVelho'); if (av) av.style.display = v ? '' : 'none';
}
document.addEventListener('input', blSegVivo); document.addEventListener('change', blSegVivo);

// ---------- Meus leads ----------
function vLeads() {
  if (S.verBase && S.gestor) return vBaseLeads();   // trocas-base-app
  if (S.verArq) return vArquivados();   // trocas-leads-arquivados
  let L = Object.entries(S.leads).map(([id, l]) => ({ id, ...l, _ult: ultimoReg(l), _av: avisosDe(id, l), _int: interesseDe(l) }));
  L.forEach((l) => { l._f = FC.funilDoInteresse(l._int); l._et = FC.etapaNoFunil(l.etapa, l._f); l._ab = FC.aberta(l.etapa, l._f); });
  // 16/11/2026 (fatia 1 da ampliação do CRM): um funil por vez no topo; "Todos" só para Lista e Agenda
  const contF = {}; L.forEach((l) => { contF[l._f] = (contF[l._f] || 0) + 1; });
  if (!S.funil) { try { S.funil = localStorage.getItem('painel.funil') || ''; } catch (e) {} }
  if (S.funil !== 'todos' && !FC.FUNIS[S.funil]) S.funil = 'todos'; // 19/11/2026: sem escolha guardada, abre em Todos
  const FU = S.funil === 'todos' ? null : FC.def(S.funil);
  const chipsFunil = `<div class="chips funil-chips" role="group" aria-label="Escolher o funil"><button type="button" data-funil="todos" aria-pressed="${S.funil === 'todos'}">Todos (${L.length})</button>${FC.ORDEM.filter((f) => f !== 'definir' || contF.definir || S.funil === 'definir').map((f) => `<button type="button" data-funil="${f}" aria-pressed="${S.funil === f}">${FC.FUNIS[f].icone} ${esc(FC.FUNIS[f].rot)} (${contF[f] || 0})</button>`).join('')}</div>`;
  const Ltodos = L;
  if (FU) L = L.filter((l) => l._f === S.funil);
  const contInt = {}; L.forEach((l) => { contInt[l._int] = (contInt[l._int] || 0) + 1; });
  if (S.filtroInt && !(INT_POR[S.filtroInt] && contInt[S.filtroInt])) S.filtroInt = '';
  if (S.filtroInt) L = L.filter((l) => l._int === S.filtroInt);   // 07/11/2026: o interesse filtra a lista e as outras visões
  const intsVis = INTERESSES.filter(([k]) => contInt[k] || S.filtroInt === k);
  const chipsInt0 = intsVis.length > 1 ? `<div class="chips int-chips" role="group" aria-label="Filtrar por interesse"><button type="button" data-int="" aria-pressed="${!S.filtroInt}">Todos os interesses</button>${intsVis.map(([k, , curto]) => `<button type="button" data-int="${k}" aria-pressed="${S.filtroInt === k}">${esc(curto)} (${contInt[k] || 0})</button>`).join('')}</div>` : '';
  const chipsInt = chipsInt0 && window.innerWidth <= 700 ? `<details class="ld-filtros"${S.filtroInt ? ' open' : ''}><summary>Filtrar por interesse</summary>${chipsInt0}</details>` : chipsInt0;   // varredura-r2 (T10)
  const busca = !!qDe();
  if (busca) L = Ltodos;   // a busca procura em todos os funis e etapas
  const L0 = BA.filtra(L, qDe(), baLead).lista;   // visões (30/10/2026): kanban, pipeline, funil e agenda veem todas as etapas
  const Lf = L;
  if (S.filtroEtapa !== 'abertos' && S.filtroEtapa !== 'todos' && S.filtroEtapa !== 'semprox' && !(FU && FU.etapas.includes(S.filtroEtapa))) S.filtroEtapa = 'abertos';
  if (!busca && S.filtroEtapa === 'abertos') L = L.filter((l) => l._ab);
  else if (!busca && S.filtroEtapa === 'semprox') L = L.filter((l) => l._ab && !l.prox_acao && !l.data_prox);
  else if (!busca && S.filtroEtapa !== 'todos') L = L.filter((l) => l._et === S.filtroEtapa);
  const fL = BA.filtra(L, qDe(), baLead); L = fL.lista; qInfo(fL, 'leads');
  const cont = (f) => Lf.filter(f).length;
  const chips = [['abertos', `Em aberto (${cont((l) => l._ab)})`], ['semprox', `Sem próxima ação (${cont((l) => l._ab && !l.prox_acao && !l.data_prox)})`], ['todos', `Todos (${cont(() => true)})`], ...(FU ? FU.etapas.map((e) => [e, `${e} (${cont((l) => l._et === e)})`]) : [])].filter(([k, t]) => !/\(0\)$/.test(t) || k === 'abertos' || k === 'todos');
  const cols = [
    { k: 'nome', l: 'Nome', h: (r) => `<b>${esc(r.nome)}</b>${dupDe(r.id) ? ' ' + dupDe(r.id) : ''}${r._av.some((a) => a.p === 'alta') ? ' <span class="pill alta">atrasado</span>' : ''}${pillLado(r) ? ' ' + pillLado(r) : ''}${hitBA(r)}${autorLin(r)} ${btnConversaLead(r)}` },
    { k: 'telefone', l: 'Telefone', v: (r) => digitos(r.telefone), h: (r) => esc(fone(r.telefone)) },
    ...(FU && !busca ? [] : [{ k: '_f', l: 'Funil', v: (r) => FC.ORDEM.indexOf(r._f), h: (r) => pillFunil(r) }]),
    { k: 'interesse', l: 'Interesse', v: (r) => INT_POR[r._int].i, h: (r) => pillInt(r) },
    { k: 'etapa', l: 'Etapa', v: (r) => FC.ORDEM.indexOf(r._f) * 100 + FC.ordem(r.etapa, r._f), h: (r) => pillEtapa(r) },
    ...colsValor(),
    { k: 'data_prox', l: 'Próxima ação', h: (r) => r.prox_acao || r.data_prox ? `${esc(r.prox_acao || 'Ação')}<div class="mut peq">${dt(r.data_prox)}</div>` : r._ab ? '<span class="pill sem-prox">sem próxima ação</span>' : '<span class="mut">—</span>' },
    { k: '_ult', l: 'Último registro', h: (r) => dt(r._ult) },
    { k: 'entrada', l: 'Entrada', h: (r) => dt(r.entrada) },
    { k: 'campanha', l: 'Origem', h: (r) => `<span class="peq">${esc(r.campanha || '—')}</span>` },
  ];
  const colsV = colunasDaTela(cols);   // 16/11/2026 (fatia 2): colunas e ordem escolhidas pelo corretor; Nome sempre primeiro
  if (S.gestor && S.verComo === 'todos') colsV.splice(1, 0, { k: '_dono', l: 'Corretor', v: (r) => gExib(r._dono || ''), h: (r) => `<span class="peq" style="white-space:normal">${esc(gExib(r._dono || ''))}</span>` });   // 26/11/2026, sugestão 178
  const blocos = { previsao: () => blocoPrevisao(Ltodos.filter((l) => (!FU || l._f === S.funil) && (!S.filtroInt || l._int === S.filtroInt)), FU ? S.funil : null), interesse: () => chipsInt };
  const etapasVis = telaVis('leads_blocos', 'etapas') || (S.filtroEtapa !== 'abertos');
  return `<section class="sec">
    <div class="linha" style="justify-content:space-between"><h2>Meus leads</h2><div class="linha">${btnArq()}${S.gestor ? '<button class="b" type="button" data-bl="abrir" aria-label="Base de leads da Vivere">📇 <span class="so-pc">Base de leads</span><span class="so-cel">Base</span></button>' : ''}<button class="b" type="button" data-relabre="" aria-label="Relatórios e exportação">📊 Relatórios</button><button class="b" type="button" data-tela="leads" aria-label="Personalizar Meus leads">🧩 Personalizar</button><button class="b" type="button" data-voz="" aria-label="Registrar por voz: como funciona">🎤</button><button class="b" type="button" data-conversa="" aria-label="Registrar conversa">✦ <span class="so-pc">Registrar conversa</span><span class="so-cel">Conversa</span></button>${S.gestor ? '' : '<button class="b p" type="button" id="novoLead">+ Novo lead</button>'}</div></div>
    ${avisoDemora()}${avisoPerfis()}${chipsFunil}${telaOrdem('leads_blocos').map((k) => (blocos[k] ? blocos[k]() : '')).join('')}
    ${VisoesCRM.montar('leads', S.prefs, { lista: () => `${busca ? '<p class="mut peq" style="margin:0">Com a busca, a lista procura em todos os leads, de qualquer funil e etapa.</p>' : ''}${S.gestor && S.verComo === 'todos' ? '<p class="mut peq" style="margin:0">Leads de todos os painéis. Para ver os de um corretor só, escolha o nome no <b>Ver como</b>.</p>' : ''}<div class="chips" role="group" aria-label="Filtrar por etapa"${busca || !etapasVis ? ' hidden' : ''}>${chips.map(([k, t]) => `<button type="button" data-etapa="${esc(k)}" aria-pressed="${S.filtroEtapa === k}">${esc(t)}</button>`).join('')}</div>
    ${tabela('leads', colsV, L, { padrao: { c: 'entrada', d: -1 }, abre: (r) => 'lead:' + r.id, vazio: S.demora ? 'Ainda carregando os seus leads…' : 'Nenhum lead neste filtro.', cartao: (r) => cartaoLeadMovel(r, FU) })}`, ...visoesLeads(L0.filter((l) => !FU || l._f === S.funil).filter((l) => !S.filtroInt || l._int === S.filtroInt), FU) })}
  </section>`;
}
// ---------- Visões dos leads (30/10/2026): Kanban, Pipeline, Funil e Agenda ----------
function itemVisao(r) {
  const alta = r._av.some((a) => a.p === 'alta');
  return { id: r.id, nome: r.nome, etapa: etapaDe(r), aberta: abertaL(r), prox: r.prox_acao, data_prox: r.data_prox, alerta: alta, abre: `data-abre="lead:${esc(r.id)}"`,
    pills: pillInt(r), alertas: (alta ? `<span class="pill alta">${esc((r._av.find((a) => a.parado && a.p === 'alta') || {}).t || 'atrasado')}</span>` : r._av.some((a) => a.parado) ? `<span class="pill media">${esc(r._av.find((a) => a.parado).t)}</span>` : '') + (semProx(r) ? '<span class="pill sem-prox">sem próxima ação</span>' : ''),
    valor: valorCartao(r), fech: r.fechamento_prev && abertaL(r) ? `fecha em ${dt(r.fechamento_prev)}${r.fechamento_prev < hojeISO() ? ' <span class="pill alta">vencido</span>' : ''}` : '', sub: esc([r.campanha, r.imovel_interesse].filter(Boolean).join(' · ')),
    dias: r._ult ? dias(r._ult, hojeISO()) : (r.entrada ? dias(r.entrada, hojeISO()) : null), marca: [r.etapa_por === 'diretoria' ? 'movido pela diretoria' : '', autorTxt(r)].filter(Boolean).join(' · '), acoes: btnConversaLead(r) };
}
// 17/11/2026 (CRM fatia 4, escolha do Cleiton): atalho "✦ Conversa" em cada lead (Kanban, Lista, cartão do celular e ficha do lead)
function btnConversaLead(r) { return `<button class="copiar" type="button" data-conversa="lead:${esc(r.id)}" title="Registrar conversa com ${esc(r.nome || 'o cliente')}" aria-label="Registrar conversa com ${esc(r.nome || 'o cliente')}">✦ Conversa</button>`; }
function visoesLeads(L0, FU) {
  const I = L0.map(itemVisao);
  const pede = `<div class="linha" style="margin:6px 0"><p class="mut" style="margin:0">Kanban, Pipeline e Funil mostram um funil por vez. Escolha:</p>${FC.ORDEM.filter((f) => f !== 'definir').map((f) => `<button class="b" type="button" data-funil="${f}">${FC.FUNIS[f].icone} ${esc(FC.FUNIS[f].rot)}</button>`).join('')}<button class="b" type="button" data-vcrm-tog="leads|lista">ou ver a Lista</button></div>`;
  const notaPz = FU ? ' Prazo de parado por etapa: ' + FU.etapas.filter((e) => FC.paradoDias(e, S.funil, PZ().parado_etapa) != null).map((e) => `${e} ${FC.paradoDias(e, S.funil, PZ().parado_etapa)} d`).join(' · ') + '.' : '';
  // trocas-visoes-todos (22/11/2026): sem funil escolhido ("Todos"), um quadro por funil, um embaixo do outro
  const grupos = FU ? [] : FC.ORDEM.map((f) => ({ f, d: FC.def(f), I: L0.filter((l) => l._f === f).map(itemVisao) })).filter((g) => g.I.length);
  const notaUma = (h) => { let n = 0; const tot = (h.match(/<p class="vcrm-nota">/g) || []).length; return h.replace(/<p class="vcrm-nota">[\s\S]*?<\/p>/g, (m) => (++n === tot ? m : '')); };
  const todos = (fn) => grupos.length ? notaUma(grupos.map((g) => `<div class="vt-funil"><h3 class="vt-tit">${g.d.icone} ${esc(g.d.rot)} <span class="mut peq">· ${g.I.length} lead${g.I.length === 1 ? '' : 's'}</span></h3>${fn(g)}</div>`).join('')) : '<p class="mut">Nenhum lead neste filtro.</p>';
  return {
    kanban: () => FU ? VisoesCRM.kanban('leads', I, { etapas: FU.etapas, podeMover: !S.gestor, notaLeitura: 'Na visão da diretoria os leads são só para ver. Para mudar a etapa, abra o painel do corretor.', campos: telaOrdem('cartao'), somaCol: (e, X) => somaColuna(X, S.funil), notaMover: 'Perdido pede o motivo; a mudança entra no histórico do lead.' + notaPz }) : todos((g) => VisoesCRM.kanban('leads', g.I, { etapas: g.d.etapas, podeMover: !S.gestor, notaLeitura: 'Na visão da diretoria os leads são só para ver. Para mudar a etapa, abra o painel do corretor.', campos: telaOrdem('cartao'), somaCol: (e, X) => somaColuna(X, g.f), notaMover: 'Perdido pede o motivo; a mudança entra no histórico do lead. Para mudar de funil, troque o interesse na ficha do lead.' })),
    pipeline: () => FU ? VisoesCRM.pipeline('leads', I, { etapas: FU.etapas }) : todos((g) => VisoesCRM.pipeline('leads', g.I, { etapas: g.d.etapas })),
    funil: () => FU ? VisoesCRM.funil('leads', VisoesCRM.degrausEtapas(I, FU.etapas, ['Perdido']), { nota: 'Cada degrau conta quem chegou àquela etapa ou passou dela. Perdidos saem do funil.' }) : todos((g) => VisoesCRM.funil('leads', VisoesCRM.degrausEtapas(g.I, g.d.etapas, ['Perdido']), { nota: 'Cada degrau conta quem chegou àquela etapa ou passou dela. Perdidos saem do funil.' })),
    agenda: () => VisoesCRM.agenda('leads', I, { so: (x) => x.aberta, vazio: 'Nenhum lead em aberto.' }),
  };
}
async function moverLead(id, etapa) {
  const l = S.leads[id], f = l ? funilDe(l) : ''; if (!l || !FC.def(f).etapas.includes(etapa)) return; const de = etapaDe(l); if (de === etapa && l.etapa === etapa) return;
  let motivo = '';
  if (etapa === 'Perdido') { motivo = await VisoesCRM.pedeMotivo(FC.def(f).motivos); if (!motivo) return; }
  if (FC.ganho(etapa, f) && !FC.ganho(de, f) && !(await VisoesCRM.pedeConfirma(`Mover ${l.nome || 'este lead'} para ${etapa}?`, 'Marca o negócio como fechado; a mudança entra no histórico do lead.', `Mover para ${etapa}`))) return;   // trocas-usabilidade-f2 (Lucas #14)
  const h = [...histDe(l), { em: agora().slice(0, 16), tipo: 'Observação', texto: `Etapa: ${de} → ${etapa}${motivo ? ' (' + motivo + ')' : ''}.` }];
  const dados = { etapa, motivo: etapa === 'Perdido' ? motivo : '', data_fechamento: FC.ganho(etapa, f) ? (l.data_fechamento || hojeISO()) : '', historico: h, etapa_em: agora(), etapa_por: 'corretor', atualizado_em: agora(), origem: 'painel', ...(l.prob != null && l.prob !== '' ? { prob: null } : {}) };   // fatia 2: % ajustada vale só na etapa em que foi dada
  await gravar(() => db.collection('leads').doc(id).update(dados), `${l.nome}: ${etapa}.`);
}
function mudouVisoes(chave, v) {
  const { todas } = VisoesCRM.alternar(chave, S.prefs, v);
  S.prefs = { ...S.prefs, visoes_crm: todas }; render();
  if (db && S.uid) db.doc(`data/users/${S.uid}/preferencias`).set({ ...S.prefs, atualizado_em: agora() }).catch(() => toast('Não consegui guardar as visões na sua conta: por enquanto valem só neste aparelho.'));
}
VisoesCRM.instalar({ mover: (c, id, et) => moverLead(id, et), mudou: mudouVisoes,
  etapa: (c, et) => { S.filtroEtapa = et; const a = VisoesCRM.ativas('leads', S.prefs); if (!a.includes('lista')) { const r = VisoesCRM.alternar('leads', S.prefs, 'lista'); S.prefs = { ...S.prefs, visoes_crm: r.todas }; } render(); setTimeout(() => { const t = document.querySelector('[data-vcrm-v="lista"]'); if (t) t.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); } });

function htmlHist(l) {
  const hist = [...histDe(l)].sort((a, b) => String(b.em).localeCompare(String(a.em)));
  const li = (x) => `<div class="i"><div class="q">${dt(x.em)} · ${esc(x.tipo || 'Registro')}</div>${esc(x.texto)}</div>`;
  if (!hist.length) return '<p class="mut">Nenhuma tratativa registrada.</p>';
  return hist.slice(0, 4).map(li).join('') + (hist.length > 4 ? `<details class="hist-mais"><summary>Ver mais ${hist.length - 4} registro${hist.length === 5 ? '' : 's'}</summary>${hist.slice(4).map(li).join('')}</details>` : '');
}
// varredura-r2 (C03): o próximo passo que já estava marcado aparece como lembrete, sem entrar nos campos
function proxAtualHTML(l) {
  if (!l || !(l.prox_acao || l.data_prox)) return '';
  const v = l.data_prox && l.data_prox < hojeISO();
  return `Próximo passo atual: <b>${esc(l.prox_acao || 'Ação')}</b>${l.data_prox ? ' em ' + dt(l.data_prox) : ''}${v ? ' <span class="pill alta">vencido</span>' : ''}`;
}
// varredura-r2 (T03): registrar tratativa logo abaixo do contato; dados e perfil recolhidos no celular
function quadroTratativa(id, l) {
  const pedePf = ladoDe(l) === 'procura' && !pfCheio(l.perfil) && !pfCheio(l.perfil_sugerido);
  return `<div class="painel"><h2>Registrar tratativa</h2>
      <p class="mut peq" style="margin:4px 0 0">Conte o que aconteceu, o próximo passo e a data: a Vivian lembra você no dia.</p>
      <form id="fHist" class="form" style="margin-top:10px"><label class="c">Tipo<select id="hTipo">${TIPOS_HIST.map((t) => `<option>${t}</option>`).join('')}</select></label>
      <label class="c inteiro">O que aconteceu<textarea id="hTexto" required placeholder="Digite ou toque no microfone do teclado para ditar. Ex.: liguei, não atendeu; me lembre dia 15/12"></textarea></label>
      <p class="inteiro peq" id="hAtual" style="margin:0">${proxAtualHTML(l)}</p>
      <label class="c">Próximo passo<input id="hProx" placeholder="Ex.: ligar de novo, enviar opções"></label>
      <label class="c">Quando<input id="hData" type="date"><span id="hDataDica" class="mut peq" style="display:block;margin-top:3px" hidden></span></label>
      ${pedePf ? `<div class="inteiro form h-perfil" id="hPerfil"><p class="inteiro peq" style="margin:0"><b>O que ele procura?</b> <span class="mut">Opcional. Com isso o sistema já separa os imóveis para ofertar.</span></p>
        <label class="c">Tipo<input id="hPfTipo" placeholder="Apartamento, casa…"></label><label class="c">Bairros<input id="hPfBairros" placeholder="Separe por vírgula"></label><label class="c">Até quanto (R$)<input id="hPfMax" ${VLR}></label></div>` : ''}
      <div class="inteiro"><button class="b p" type="submit">Registrar</button></div></form>
      <div class="hist" id="histLista" style="margin-top:14px">${htmlHist(l)}</div></div>`;
}
function gavetaLead(id) {
  if (id && !S.leads[id] && S.leadsArq[id]) return gavetaArq(id);   // trocas-leads-arquivados
  const novo = !id, l = novo ? { etapa: 'Novo', perfil: {}, historico: [], entrada: hojeISO() } : S.leads[id];
  if (!l) return '';
  const p = l.perfil || {};
  const op = novo ? null : opsCache(id, l);
  const refs = S.vitrine.map((v) => v.ref).filter(Boolean);
  return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Lead">
    <div class="cab"><div><p class="mut peq" style="margin:0">${novo ? 'Cadastrar' : 'Lead · ' + esc(l.campanha || 'sem origem')}</p><h3>${novo ? 'Novo lead' : esc(l.nome)}</h3>${novo ? '' : pillFunil(l) + pillLado(l) + pillInt(l)}${novo ? '' : `<p class="mut peq" style="margin:4px 0 0">Entrada em ${dt(l.entrada)}</p>${autorLin(l, 'mut peq', 1)}`}</div><button class="b" type="button" data-fechar>Fechar</button></div>
    ${novo ? '' : `<div class="prop"><div class="t">Contato</div><div class="linha"><b style="font-size:17px">${esc(fone(l.telefone))}</b><button class="copiar" type="button" data-copiar="${esc(digitos(l.telefone))}">Copiar</button>${digitos(l.telefone) ? `<a class="b" href="https://wa.me/${esc(zapIntl(l.telefone))}" target="_blank" rel="noopener">Abrir no WhatsApp</a>` : ''}<button class="b p" type="button" data-conversa="lead:${esc(id)}">✦ Atualizar por resumo</button></div></div>`}
    ${novo ? '' : `${blocoRespLead(id)}${quadroTratativa(id, l)}${blocoResumoIA(id)}${blocoPerfilIA(id)}${blocoCorAnun(id, l)}`}
    ${novo ? '' : `<details class="painel fl-dados" id="flDados"${window.innerWidth > 760 ? ' open' : ''}><summary><b>Dados e perfil do lead</b> <span class="mut peq">${esc([etapaDe(l), (INT_POR[interesseDe(l)] || {}).rot, pfCheio(l.perfil) ? pfDesc(l.perfil) : 'sem perfil'].filter(Boolean).join(' · '))}</span></summary>`}
    <form id="fLead" class="form" data-id="${esc(id || '')}">
      ${novo ? `<label class="c inteiro">Nome<input id="lNome" required></label><label class="c">Telefone<input id="lTel" inputmode="tel" required></label><label class="c">E-mail (opcional)<input id="lMail" type="email" inputmode="email"></label><label class="c">Origem<select id="lOrig" required><option value="">Escolha</option>${ORIGENS_LEAD.map((o) => `<option>${o}</option>`).join('')}</select></label><label class="c">Campanha ou detalhe (opcional)<input id="lOrigDet" maxlength="120" placeholder="Ex.: Canal Pro, indicação da Ana"></label>` : `<label class="c inteiro">Nome<input id="lNomeEd" value="${esc(l.nome || '')}" required></label><label class="c">Telefone<input id="lTelEd" inputmode="tel" value="${esc(l.telefone || '')}"></label><label class="c">E-mail<input id="lMailEd" type="email" value="${esc(l.email || '')}"></label>`}
      <label class="c">Interesse<select id="lInt">${optInt(novo ? 'a_definir' : interesseDe(l))}</select></label>
      <label class="c">Etapa<select id="lEtapa">${optEtapas(novo ? 'definir' : funilDe(l), novo ? 'Novo' : etapaDe(l))}</select><span id="dicaDefinir" class="mut peq" style="display:block;margin-top:3px"${(novo ? 'definir' : funilDe(l)) === 'definir' ? '' : ' hidden'}>Para Visita, Proposta e as demais etapas, escolha antes o Interesse (ex.: Comprador).</span></label>
      <label class="c" id="wMotivo" ${etapaDe(l) === 'Perdido' ? '' : 'hidden'}>Motivo da perda<select id="lMotivo"><option value="">Escolha</option>${optMotivos(novo ? 'definir' : funilDe(l), l.motivo)}</select></label>
      <label class="c">Próxima ação<input id="lProx" value="${esc(l.prox_acao || '')}" placeholder="Ex.: ligar, enviar opções"></label>
      <label class="c">Data da próxima ação<input id="lData" type="date" value="${esc(l.data_prox || '')}"></label>
      <label class="c">Imóvel de interesse (ref.)<input id="lImovel" list="refsVit" value="${esc(l.imovel_interesse || '')}"></label>
      <label class="c" id="wFech" ${!novo && ganhoL(l) ? '' : 'hidden'}>Data do fechamento<input id="lFech" type="date" value="${esc(l.data_fechamento || '')}"></label>
      <div class="camp-funil" id="campValor">${camposValorHTML(novo ? 'definir' : funilDe(l), l)}</div>
      <div class="camp-funil" id="campFunil">${camposFunilHTML(novo ? 'definir' : funilDe(l), l.campos)}</div>
      <div class="inteiro"><h2 style="margin:6px 0 0" id="pTit">Perfil do cliente</h2><p class="peq mut" id="pFinAuto" style="margin:2px 0 0" hidden></p></div>
      <label class="c" id="pFinBox">Finalidade<select id="pFin">${['', 'Venda', 'Locação', 'Temporada'].map((o) => `<option ${o === (p.finalidade || '') ? 'selected' : ''} value="${o}">${o || 'Escolha'}</option>`).join('')}</select></label>
      <label class="c">Tipo<input id="pTipo" value="${esc(p.tipo || '')}" placeholder="Apartamento, casa…"></label>
      <label class="c">Bairros (separe por vírgula)<input id="pBairros" value="${esc(p.bairros || '')}"></label>
      <label class="c">Valor mínimo (R$)<input id="pMin" ${VLR} value="${esc(fmtVlr(p.vmin))}"></label>
      <label class="c">Valor máximo (R$)<input id="pMax" ${VLR} value="${esc(fmtVlr(p.vmax))}"></label>
      <label class="c">Dormitórios (mín.)<input id="pDorm" type="number" min="0" inputmode="numeric" value="${esc(p.dorm ?? '')}"></label>
      <label class="c">Vagas (mín.)<input id="pVagas" type="number" min="0" inputmode="numeric" value="${esc(p.vagas ?? '')}"></label>
      <label class="c inteiro">Observações (vista, andar, piscina…)<input id="pObs" value="${esc(p.obs || '')}"></label>
      <label class="c inteiro">Redes que o próprio cliente informou (opcional)<input id="pRedes" maxlength="300" value="${esc(l.redes || '')}" placeholder="@perfil ou link que ele passou"></label>
      <label class="c inteiro peq" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="pCons" style="width:auto" ${l.consentimento && l.consentimento.ok ? 'checked' : ''}> O cliente autorizou usar as redes que ele informou no perfil da Vivian (LGPD)</label>
      ${novo ? '<label class="c inteiro">Primeiro registro (opcional)<textarea id="lObsNovo" placeholder="Como chegou, o que procura"></textarea></label>' : ''}
      <div class="inteiro linha"><button class="b p" type="submit">${novo ? 'Cadastrar lead' : 'Salvar alterações'}</button>${novo || S.gestor ? '' : `<button class="b" type="button" data-arqlead="${esc(id)}">🗄 Arquivar lead</button>`}<span class="erro" id="eLead"></span></div>
    </form>
    ${novo ? '' : '</details>'}
    <datalist id="refsVit">${refs.slice(0, 800).map((r) => `<option value="${esc(r)}">`).join('')}</datalist>
    ${novo ? '' : `${blocoNegocios(id, l)}
    <div class="painel"><div class="linha" style="justify-content:space-between"><h2>${ladoDe(l) === 'tem' ? '🏠 Imóvel que tem' : 'Ofertas para este lead'}</h2>${ladoDe(l) === 'tem' ? '' : `<button class="b" type="button" data-opver="${esc(id)}">Abrir em Ofertas</button>`}</div>${ladoDe(l) === 'tem' ? fichaTem(id, l) : !op.p ? '<p class="mut">Sem perfil ainda. Preencha em Dados e perfil do lead ou use "Pedir à IA" na aba Ofertas.</p>' : `<p class="peq mut" style="margin:6px 0 0">Perfil usado: ${esc(OP.descrevePerfil(op.p))}</p>${op.capt.length ? `<div class="op-ofs" style="margin-top:10px">${op.capt.slice(0, 3).map((x) => htmlCapt(id, x)).join('')}</div>` : ''}${op.novas.length ? `<div class="op-ofs" style="margin-top:10px">${op.novas.slice(0, 4).map((x) => htmlOferta(id, x)).join('')}</div>` : op.capt.length ? '' : '<p class="mut">Nenhum imóvel combina com o perfil agora.</p>'}`}</div>`}
  </div>`;
}

// ---------- Oportunidades: aba ----------
function htmlOferta(leadId, x) {
  const it = x.it, l = S.leads[leadId] || {}, tel = zapIntl(l.telefone), msg = OP.mensagem(l, it, (String(S.info.saudacao || '').trim() || S.info.corretor || '').split(' ')[0]);
  const fat = it.origem === 'emp' ? `<span>${esc(it.tipologias || 'tipologias a confirmar')}</span>${it.entrega ? `<span>entrega ${esc(it.entrega)}</span>` : ''}` : fatosCurtos(it);
  const det = it.origem === 'site' ? `<button class="b" type="button" data-abre="vit:${esc(it.id)}">Detalhes</button>` : S.meus[it.id] ? `<button class="b" type="button" data-pmver="${esc(it.id)}">Detalhes</button>` : '';
  return `<div class="op-of cap${x.ia ? ' ia' : ''}"><span class="selo-cap">🟢 PAUTA · pode ofertar</span><div class="com-capa">${capaHtml(it.id, it)}<div class="txt"><div class="l1"><span class="ref">${esc(it.ref || '')}</span><span class="peq mut">${esc(it.origem === 'emp' ? 'Empreendimento' : it.tipo || '')} · ${esc(it.bairro || '')}</span><span class="v">${it.valor ? curtoBRL(it.valor) : it.origem === 'emp' ? 'sob consulta' : '—'}</span></div>
    <div class="cm-fat">${fat}</div>
    ${x.ia ? `<div class="mot">✦ ${esc(x.ia)}</div>` : ''}${x.motivos && x.motivos.length ? `<div class="chips2">${x.motivos.map((m) => `<span>${esc(m)}</span>`).join('')}</div>` : ''}
    ${x.alerta ? `<div class="falta">${esc(x.alerta)}</div>` : ''}</div></div>
    <div class="acoes">${tel ? `<a class="b p" href="https://wa.me/${esc(tel)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener" data-opof="${esc(leadId)}|${esc(it.id)}">Ofertar no WhatsApp</a>` : ''}<button class="b${tel ? '' : ' p'}" type="button" data-opcopia="${esc(leadId)}|${esc(it.id)}">${tel ? 'Copiar mensagem' : 'Copiar e marcar ofertado'}</button><button class="b" type="button" data-opdesc="${esc(leadId)}|${esc(it.id)}">Descartar</button>${det}${it.link && it.origem !== 'fora' ? `<a class="b" href="${escUrl(it.link)}" target="_blank" rel="noopener">${it.origem === 'emp' ? 'Site' : 'Anúncio'}</a>` : ''}${it.lat != null ? `<button class="b" type="button" data-vermapa="${esc(it.id)}">🗺</button>` : ''}</div></div>`;
}
const OPL_CSS = `.opl-wrap{container-type:inline-size;min-width:0;display:grid;gap:8px}
.opl-res{display:grid;gap:4px;font-size:13px;padding:10px 12px;background:var(--soft);border-radius:8px}
.opl-gr{display:flex;flex-wrap:wrap;gap:2px 12px;align-items:baseline;min-width:0}.opl-gr>span{white-space:nowrap}
.opl-gr .rot,.opl-ord .rot,.opl-fil .rot{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}.opl-gr .mut{color:var(--muted)}
.opl-fil{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;min-width:0}
.opl-fil input[type=search]{flex:1 1 220px;min-width:0}.opl-fil select,.opl-fil input{max-width:100%;min-width:0}
.opl-fil label{display:inline-flex;gap:4px;align-items:center;font-size:12px;color:var(--muted);min-width:0}
.opl-fil .alvo{outline:2px solid var(--brass);outline-offset:1px}
.opl-ord{display:none;align-items:center;gap:6px;flex-wrap:wrap}
.opl{border:1px solid var(--line);border-radius:8px;background:var(--panel);min-width:0}
.opl-lin{all:unset;box-sizing:border-box;width:100%;cursor:pointer;font-size:13px}
.opl-cab,.opl-lin{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(104px,.9fr) minmax(0,1.3fr) 96px 132px minmax(0,2.3fr) 64px 104px 14px;gap:10px;align-items:center;padding:7px 12px}
.opl-cab{font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}
.opl-cab button{all:unset;cursor:pointer;white-space:normal;overflow-wrap:break-word;min-width:0}.opl-cab button:focus-visible{outline:2px solid var(--brass);outline-offset:2px}
.opl-cab .hc{display:flex;gap:4px;align-items:center;min-width:0}.opl-cab .hc.n{justify-content:center}
.opl-cab .fil{flex:none;opacity:.5;font-size:12px;padding:0 2px}.opl-cab .fil:hover{opacity:1}.opl-cab .fil.on{opacity:1;color:var(--brass)}
.opl-item{border-top:1px solid var(--line)}
.opl-lin:hover,.opl-lin[aria-expanded="true"]{background:var(--soft)}.opl-lin:focus-visible{outline:2px solid var(--brass);outline-offset:-2px}
.opl .c{min-width:0;white-space:normal;overflow-wrap:break-word}
.opl .c-etapa .pill{max-width:100%;white-space:normal;overflow-wrap:break-word;vertical-align:middle}
.opl .n{text-align:center;font-variant-numeric:tabular-nums;font-weight:600}.opl .n.zero{color:var(--muted);font-weight:400}
.opl .c-capt:not(.zero){color:var(--warn)}.opl .c-ofertas i,.opl .c-capt i,.opl .rt{display:none;font-style:normal;font-weight:400}.opl .rt{color:var(--muted)}
.opl .c-meta{display:none}
.opl .c-int .pill{white-space:normal;overflow-wrap:break-word}.opl .falta{color:var(--warn)}.opl .c-seta{color:var(--muted);text-align:right}
.opl-det{padding:10px;border-top:1px dashed var(--line);background:var(--soft)}.opl-det .op-lead{margin:0}
.opl-pag{display:flex;align-items:center;gap:8px;justify-content:flex-end;flex-wrap:wrap}
/* 23/11/2026 (revisão de responsividade): no tablet a lista fica em linhas de duas faixas, sem virar cartão; Origem e Entrada sob o nome, Interesse sob a Etapa */
@container (min-width:640px) and (max-width:1000px){
  .opl-cab,.opl-lin{grid-template-columns:minmax(0,1.4fr) 132px minmax(0,1.7fr) 56px 72px 12px;grid-template-areas:"nome etapa perfil of ca seta" "meta int perfil of ca seta";gap:3px 10px}
  .opl-cab{grid-template-areas:"nome etapa perfil of ca seta" "nome int perfil of ca seta"}
  .opl-cab>:nth-child(1){grid-area:nome}.opl-cab>:nth-child(2){grid-area:etapa}.opl-cab>:nth-child(3),.opl-cab>:nth-child(4){display:none}.opl-cab>:nth-child(5){grid-area:int}
  .opl-cab>:nth-child(6){grid-area:perfil}.opl-cab>:nth-child(7){grid-area:of}.opl-cab>:nth-child(8){grid-area:ca}.opl-cab>:nth-child(9){grid-area:seta}
  .opl .c-campanha,.opl .c-data{display:none}
  .opl .c-meta{display:block;grid-area:meta;color:var(--muted);font-size:12px;white-space:normal}
  .opl .c-nome{grid-area:nome}.opl .c-etapa{grid-area:etapa}.opl .c-int{grid-area:int}.opl .c-perfil{grid-area:perfil}.opl .c-ofertas{grid-area:of}.opl .c-capt{grid-area:ca}.opl .c-seta{grid-area:seta}
}
@container (max-width:639px){
  .opl-cab{display:none}.opl-ord{display:flex}
  .opl-lin{grid-template-columns:minmax(0,1fr) auto auto 12px;grid-template-areas:"nome of ca seta" "int int int int" "meta meta meta meta" "perfil perfil etapa etapa";gap:3px 10px;padding:9px 12px}
  .opl .c-campanha,.opl .c-data{display:none}
  .opl .c-meta{display:block;grid-area:meta;color:var(--muted);font-size:12px;white-space:normal}
  .opl .c-nome{grid-area:nome}.opl .c-ofertas{grid-area:of}.opl .c-capt{grid-area:ca}.opl .c-seta{grid-area:seta}
  .opl .c-int{grid-area:int}.opl .c-perfil{grid-area:perfil;font-size:12px}.opl .c-etapa{grid-area:etapa;justify-self:end}.opl .c-ofertas i,.opl .c-capt i,.opl .rt{display:inline}
  .opl .c{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}
}`;
// lista compacta das Oportunidades (01/11/2026, pedido do Cleiton): uma linha por lead, 20 por página; o toque abre o cartão completo de antes logo abaixo, um por vez
(function () { if (document.getElementById('opl-css')) return; const s = document.createElement('style'); s.id = 'opl-css'; s.textContent = OPL_CSS; (document.head || document.documentElement).appendChild(s); })();
const ORD_OPP = { nome: ['Lead', (x) => x.l.nome || null], etapa: ['Etapa', (x) => x.l.etapa || 'Novo'], campanha: ['Origem', (x) => x.l.campanha || null], data: ['Entrada', (x) => x.l.entrada || null], interesse: ['Interesse', (x) => INT_POR[interesseDe(x.l, x.o.p)].i],
  perfil: ['Perfil', (x) => (x.o.p ? OP.descrevePerfil(x.o.p, 1) || null : null)], ofertas: ['🟢 Pauta', (x) => x.o.novas.length], capt: ['🟠 A captar', (x) => x.o.capt.length] };
const proxOrdP = (o, k) => (!o || o.k !== k ? { k, dir: 'desc' } : o.dir === 'desc' ? { k, dir: 'asc' } : null);
const cmpOrdP = (a, b, dir) => { const va = a == null || a === '', vb = b == null || b === ''; if (va || vb) return va && vb ? 0 : va ? 1 : -1;
  const r = typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'pt-BR', { numeric: true, sensitivity: 'base' }); return dir === 'asc' ? r : -r; };
const setaOpP = (k) => { const o = S.opOrd; return o && o.k === k ? (o.dir === 'asc' ? ' ▲' : ' ▼') : ' ↕'; };
// filtros dentro da lista (01/11/2026, volta 2): busca só da lista, etapa, origem, entrada de/até e com/sem 🔶; o funil ⏷ do título leva ao filtro da coluna
const FL_VAZIO = () => ({ q: '', etapa: '', origem: '', de: '', ate: '', capt: '' });
const FL_OPP = () => S.opFl || (S.opFl = FL_VAZIO());
const isoOpP = (v) => { const s = String(v || ''); let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return m[0]; m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
const semAcOpP = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const VAL_OPP = { etapa: (x) => x.l.etapa || 'Novo', origem: (x) => x.l.campanha || '', data: (x) => isoOpP(x.l.entrada), capt: (x) => x.o.capt.length,
  txt: (x) => [x.l.nome, x.l.telefone, x.l.whatsapp, x.l.email, x.l.campanha, x.o.p ? OP.descrevePerfil(x.o.p) : '', x.l.etapa || 'Novo'].filter(Boolean).join(' ') };
const FIL_OPP = { nome: 'q', etapa: 'etapa', campanha: 'origem', data: 'de', perfil: 'q', capt: 'capt' };
let OPLBP = [];
function filtraOplP(L, f) { const q = semAcOpP(f.q).trim(), t = q ? q.split(/\s+/) : [];
  return L.filter((x) => { const d = VAL_OPP.data(x), c = VAL_OPP.capt(x);
    return (!f.etapa || VAL_OPP.etapa(x) === f.etapa) && (!f.origem || (f.origem === '—' ? !x.l.campanha : VAL_OPP.origem(x) === f.origem)) && (!f.de || (d && d >= f.de)) && (!f.ate || (d && d <= f.ate))
      && (!f.capt || (f.capt === 'com' ? c > 0 : c === 0)) && (!t.length || ((s) => t.every((w) => s.includes(w)))(semAcOpP(VAL_OPP.txt(x)))); }); }
const filOnP = (k) => { const f = FL_OPP(), a = FIL_OPP[k]; return a === 'de' ? !!(f.de || f.ate) : !!(a && f[a]); };
function barraOpP() { const f = FL_OPP(), uniq = (g) => [...new Set(OPLBP.map(g).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), 'pt-BR'));
  const uniqS = (g, s) => { const v = uniq(g); if (s && s !== '—' && !v.includes(s)) v.unshift(s); return v; }; // valor escolhido fica no select mesmo fora da lista atual (crítico, volta 2)
  const opt = (v, t, s) => `<option value="${esc(v)}"${s === v ? ' selected' : ''}>${esc(t)}</option>`, n = ['q', 'etapa', 'origem', 'de', 'ate', 'capt'].filter((k) => f[k]).length;
  return `<div class="opl-fil" role="search" aria-label="Filtrar a lista"><span class="rot">Filtrar a lista</span><input type="search" id="oplf-q" placeholder="Buscar na lista: nome, perfil, origem…" value="${esc(f.q)}" aria-label="Buscar na lista">`
    + `<select id="oplf-etapa" aria-label="Etapa">${opt('', 'Todas as etapas', f.etapa)}${uniqS(VAL_OPP.etapa, f.etapa).map((v) => opt(v, v, f.etapa)).join('')}</select>`
    + `<select id="oplf-origem" aria-label="Origem">${opt('', 'Todas as origens', f.origem)}${uniqS(VAL_OPP.origem, f.origem).map((v) => opt(v, v, f.origem)).join('')}${OPLBP.some((x) => !x.l.campanha) ? opt('—', 'Sem origem', f.origem) : ''}</select>`
    + `<label>Entrada de <input type="date" id="oplf-de" value="${esc(f.de)}"></label><label>até <input type="date" id="oplf-ate" value="${esc(f.ate)}"></label>`
    + `<select id="oplf-capt" aria-label="A captar">${opt('', '🟠 A captar: todos', f.capt)}${opt('com', 'Com 🟠 a captar', f.capt)}${opt('sem', 'Sem 🟠 a captar', f.capt)}</select>`
    + `${n ? `<button type="button" class="b" data-oplimpa="1">Limpar filtros (${n})</button>` : ''}</div>`; }
function focaFilOpP(k) { const a = FIL_OPP[k]; if (!a) return; const el = document.getElementById('oplf-' + a); if (!el) return;
  el.scrollIntoView({ block: 'nearest' }); el.focus(); el.classList.add('alvo'); setTimeout(() => el.classList.remove('alvo'), 1500); }
let TOPLQP;
document.addEventListener('input', (e) => { if (e.target.id !== 'oplf-q') return; FL_OPP().q = e.target.value; S.opPg = 0; clearTimeout(TOPLQP);
  TOPLQP = setTimeout(() => { const s = [e.target.selectionStart, e.target.selectionEnd]; render(); const el = document.getElementById('oplf-q'); if (el) { el.focus(); try { el.setSelectionRange(s[0], s[1]); } catch (_) {} } }, 250); });
document.addEventListener('change', (e) => { const id = e.target && e.target.id; if (!id || !id.startsWith('oplf-') || id === 'oplf-q') return; FL_OPP()[id.slice(5)] = e.target.value; S.opPg = 0; S.opAb = ''; render(); });
function listaOpP(L, cardOp, busca) {
  const POR = busca ? 1e9 : pagTamApp(), nPg = Math.max(1, Math.ceil(L.length / POR)); S.opPg = Math.min(Math.max(0, S.opPg || 0), nPg - 1);
  const ini = S.opPg * POR, V = L.slice(ini, ini + POR); if (!busca) S.opAuto = ''; if (busca && L.length === 1 && S.opAuto !== L[0].id) { S.opAb = L[0].id; S.opAuto = L[0].id; } // um lead só (busca pelo nome, "ver nas Oportunidades"): já abre o cartão
  const m = new Map(); L.forEach(({ l }) => { const b = l.campanha || 'sem origem'; m.set(b, (m.get(b) || 0) + 1); });
  const orig = [...m].sort((x, y) => y[1] - x[1] || String(x[0]).localeCompare(String(y[0]), 'pt-BR'));
  const nOf = L.filter((x) => x.o.novas.length).length, nCa = L.filter((x) => x.o.capt.length).length;
  const res = `<div class="opl-res"><div><b>${L.length}</b> lead${L.length === 1 ? '' : 's'} · <b>${nOf}</b> com 🟢 na pauta · <b>${nCa}</b> com 🟠 a captar</div>${orig.length ? `<div class="opl-gr"><span class="rot">Por origem</span>${orig.slice(0, 6).map(([k, v]) => `<span><b>${v}</b> ${esc(k)}</span>`).join('')}${orig.length > 6 ? `<span class="mut">+${orig.length - 6} outr${orig.length - 6 === 1 ? 'a' : 'as'}</span>` : ''}</div>` : ''}</div>`;
  const nav = (nPg > 1 || (!busca && L.length > 50)) ? `<div class="opl-pag"><span class="mut peq">${ini + 1}–${Math.min(ini + POR, L.length)} de ${L.length} · página ${S.opPg + 1} de ${nPg}</span><button class="b" type="button" data-oppg="-1" ${S.opPg === 0 ? 'disabled' : ''} aria-label="Página anterior">‹</button><button class="b" type="button" data-oppg="1" ${S.opPg >= nPg - 1 ? 'disabled' : ''} aria-label="Próxima página">›</button><span class="pp-app" role="group" aria-label="Itens por página"><span class="mut peq">Por página</span>${[50, 100].map((n) => `<button class="b" type="button" data-pagtam="${n}" aria-pressed="${pagTamApp() === n}">${n}</button>`).join('')}</span></div>` : '';
  const ordCel = `<div class="opl-ord chips" role="group" aria-label="Ordenar por"><span class="rot">Ordenar por</span>${Object.entries(ORD_OPP).filter(([k]) => k !== 'perfil').map(([k, [r]]) => `<button type="button" data-opord="${k}" aria-pressed="${!!(S.opOrd && S.opOrd.k === k)}">${r}${setaOpP(k)}</button>`).join('')}<button type="button" data-oplfil="nome">⏷ Filtrar</button></div>`;
  const cab = Object.entries(ORD_OPP).map(([k, [r]]) => `<span class="c hc${k === 'ofertas' || k === 'capt' ? ' n' : ''}"><button type="button" data-opord="${k}" title="${k === 'capt' ? 'A captar: capte antes de ofertar · ' : k === 'ofertas' ? 'Pauta: pode ofertar · ' : ''}Ordenar: 1º toque maior → menor, 2º menor → maior, 3º volta à ordem original">${r}${setaOpP(k)}</button>${FIL_OPP[k] ? `<button type="button" class="fil${filOnP(k) ? ' on' : ''}" data-oplfil="${k}" title="Filtrar por ${esc(r.replace(/^[🟢🟠] /u, ''))}" aria-label="Filtrar por ${esc(r.replace(/^[🟢🟠] /u, ''))}">⏷</button>` : ''}</span>`).join('') + '<span></span>';
  const lin = V.map((x) => { const { id, l, o } = x, ab = S.opAb === id, et = l.etapa || 'Novo', per = o.p ? OP.descrevePerfil(o.p, 1) || '—' : 'sem perfil';
    return `<div class="opl-item"><button type="button" class="opl-lin" data-opab="${esc(id)}" aria-expanded="${ab}" aria-label="${esc(l.nome + ': ' + o.novas.length + ' na pauta, ' + o.capt.length + ' a captar. ' + (ab ? 'Fechar' : 'Abrir') + ' as oportunidades')}">`
      + `<span class="c c-nome"><b>${esc(l.nome)}</b>${hitBA(x)}</span><span class="c c-etapa"><i class="rt">Etapa: </i><span class="pill ${et === 'Fechado' ? 'ok' : et === 'Perdido' ? 'perdido' : ''}">${esc(et)}</span></span>`
      + `<span class="c c-campanha" title="${esc(l.campanha || '')}">${esc(l.campanha || 'sem origem')}</span><span class="c c-data">${dt(l.entrada)}</span>`
      + `<span class="c c-meta">${esc('Origem: ' + (l.campanha || 'sem origem') + ' · Entrada: ' + dt(l.entrada))}</span>`
      + `<span class="c c-int"><i class="rt">Interesse: </i>${pillInt(l, o.p)}</span>`
      + `<span class="c c-perfil${o.p ? '' : ' falta'}" title="${esc(per)}"><i class="rt">Perfil: </i>${esc(per)}</span>`
      + `<span class="c c-ofertas n${o.novas.length ? '' : ' zero'}" title="Pauta: pode ofertar">🟢 ${o.novas.length}<i> na pauta</i></span><span class="c c-capt n${o.capt.length ? '' : ' zero'}" title="A captar: capte antes de ofertar">🟠 ${o.capt.length}<i> a captar</i></span><span class="c c-seta" aria-hidden="true">${ab ? '▾' : '▸'}</span>`
      + `</button>${ab ? `<div class="opl-det">${cardOp(x)}</div>` : ''}</div>`; }).join('');
  return `<div class="opl-wrap">${res}${barraOpP()}${ordCel}${nav}${V.length ? `<div class="opl"><div class="opl-cab">${cab}</div>${lin}</div>` : '<div class="painel vazio">Nenhum lead atende aos filtros da lista.</div>'}${V.length ? nav : ''}</div>`;
}
function vOport() {
  if (!S.prontos.has('vitrine')) return '<div class="vazio">Carregando os imóveis…</div>';
  if (S.opLado === 'tem') return vOportTem();
  const base = Object.entries(S.leads).filter(([, l]) => ladoDe(l) !== 'tem').map(([id, l]) => ({ id, l, o: opsCache(id, l) }));
  const busca = !!qDe();
  const F = { ofertas: (x) => abertaL(x.l) && (x.o.novas.length || nCaptAcao(x.o)), abertos: (x) => abertaL(x.l), sem_perfil: (x) => abertaL(x.l) && !x.o.p, todos: () => true };
  const cont = (k) => base.filter(F[k]).length;
  let L = busca ? base : base.filter(F[S.opFiltro] || F.ofertas);
  const fO = BA.filtra(L, qDe(), (x) => { const b = baLead(x.l); return { txt: [b.txt, ...x.o.novas.map((n) => baImv(n.it).txt)].join(' · '), docs: b.docs, valores: [...b.valores, ...x.o.novas.map((n) => n.it.valor)], nums: {} }; });
  L = fO.lista; qInfo(fO, 'leads');
  L.sort((a, b) => (fO.ativo ? 0 : (b.o.novas.length || nCaptAcao(b.o) ? 1 : 0) - (a.o.novas.length || nCaptAcao(a.o) ? 1 : 0)) || String(b.l.entrada || '').localeCompare(String(a.l.entrada || '')));
  OPLBP = L.slice(); L = filtraOplP(L, FL_OPP());
  if (S.opOrd && ORD_OPP[S.opOrd.k]) { const f = ORD_OPP[S.opOrd.k][1]; L.sort((a, b) => cmpOrdP(f(a), f(b), S.opOrd.dir)); }
  const chips = [['ofertas', `Com ofertas (${cont('ofertas')})`], ['abertos', `Em aberto (${cont('abertos')})`], ['sem_perfil', `Sem perfil (${cont('sem_perfil')})`], ['todos', `Todos (${cont('todos')})`]];
  const ORIG = { confirmado: ['Perfil confirmado', 'ok'], ia: ['Sugerido pela IA · confirme', 'ia'], auto: ['Automático · confirme', 'media'] };
  let h = `<section class="sec"><div class="linha" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><h2>Ofertas</h2><span class="mut peq">${S.ia ? 'IA disponível neste acesso' : 'Sem IA neste acesso: cruzamento automático'}</span></div>
    ${LEG_OP}<details class="op-como"><summary>Como funciona</summary><p class="peq mut" style="margin:0">Imóveis que combinam com cada lead: anúncios do site, empreendimentos em lançamento e agenciamentos fora do site. O perfil vem da campanha, do imóvel de interesse e do histórico; ${S.ia ? 'toque em <b>✦ Pedir à IA</b> para a IA ler a conversa e escolher as ofertas.' : 'preencha o perfil do lead para refinar.'} <b>Ofertar</b> abre o WhatsApp com a mensagem pronta e registra no histórico. <b>⚡ Captar este imóvel primeiro</b> pede o imóvel 🟠 a captar à diretoria.</p></details>${ladosOp()}
    ${busca ? '<p class="mut peq" style="margin:0">Com a busca, a lista procura em todos os leads e nos imóveis sugeridos.</p>' : `<div class="chips" role="group" aria-label="Filtrar">${chips.map(([k, t]) => `<button type="button" data-opfiltro="${k}" aria-pressed="${S.opFiltro === k}">${esc(t)}</button>`).join('')}</div>`}`;
  if (!L.length && !OPLBP.length) h += `<div class="painel vazio">${busca ? 'Nenhum lead ou imóvel atende à busca.' : S.opFiltro === 'ofertas' ? 'Nenhum lead em aberto com oferta nova agora.' : 'Nenhum lead neste filtro.'}</div>`;
  const cardOp = (xL) => { const { id, l, o } = xL; let h = '';
    const og = o.p ? (o.p.origem === 'confirmado' && (l.perfil || {}).por === 'diretoria' ? ['Perfil confirmado pela diretoria', 'ok'] : ORIG[o.p.origem]) : null, st = S.opStatus[id] || '', mais = S.opMais[id];
    const vis = mais ? o.novas : o.novas.slice(0, 4);
    h += `<article class="painel op-lead"><div class="cab"><h3>${esc(l.nome)}</h3>${pillInt(l, o.p)}${pillEtapa(l)}${pillLado(l)}${hitBA(xL)}<span class="mut peq">${esc(l.campanha || 'sem origem')} · entrada ${dt(l.entrada)}</span><button class="b" type="button" data-lead="${esc(id)}" style="margin-left:auto">Abrir lead</button></div>
      <div class="op-perfil"><div class="linha" style="justify-content:space-between"><span class="t">Perfil</span>${og ? `<span class="pill ${og[1]}">${og[0]}</span>` : ''}</div>
        <div>${o.p ? esc(OP.descrevePerfil(o.p, 1)) || '—' : '<span class="falta">Sem perfil: preencha no lead ou peça à IA.</span>'}</div>
        ${o.p && o.p.fontes && o.p.fontes.length && o.p.origem === 'auto' ? `<div class="mut peq">De onde veio: ${esc(o.p.fontes.join(' · '))}</div>` : ''}
        ${o.ia && o.ia.comentario ? `<div class="peq">✦ ${esc(o.ia.comentario)} <span class="mut">(${dt(o.ia.em)})</span></div>` : ''}
        <div class="linha">${S.ia ? `<button class="b p" type="button" data-opia="${esc(id)}">✦ ${o.ia ? 'Pedir à IA de novo' : 'Pedir à IA'}</button>` : ''}${o.p && o.p.origem !== 'confirmado' ? `<button class="b" type="button" data-opconf="${esc(id)}">Confirmar perfil</button>` : ''}<button class="b" type="button" data-lead="${esc(id)}">Editar perfil</button><span class="mut peq">${esc(st)}</span></div></div>
      ${vis.length ? `<div class="op-bt cap">🟢 Pauta · pode ofertar agora · ${o.novas.length}</div><div class="op-ofs">${vis.map((x) => htmlOferta(id, x)).join('')}</div>${o.novas.length > 4 ? `<button class="copiar" type="button" data-opmais="${esc(id)}">${mais ? 'Mostrar menos' : `Mostrar mais ${o.novas.length - 4}`}</button>` : ''}` : o.p && !o.capt.length ? '<p class="mut" style="margin:0">Nenhum imóvel captado novo combina com o perfil agora.</p>' : ''}
      ${o.capt.length ? `<div class="op-bt nao">🟠 A captar · capte antes de ofertar · ${o.capt.length > 3 ? '3 de ' + o.capt.length : o.capt.length}</div><div class="op-ofs">${o.capt.slice(0, 3).map((x) => htmlCapt(id, x)).join('')}</div>` : ''}
      ${o.ofertados.length ? `<details><summary>Já ofertados (${o.ofertados.length})</summary><div class="hist" style="margin-top:8px">${o.ofertados.map((m) => `<div class="i"><div class="q">${dt(m.em)} · ${m.por === 'diretoria' ? 'pela diretoria, no HUB' : esc(m.via || 'ofertado')}</div><span class="ref">${esc(m.it ? m.it.ref : m.id)}</span> ${m.it ? `· ${esc(m.it.tipo || '')} · ${esc(m.it.bairro || '')} · ${curtoBRL(m.it.valor) || ''}` : ''} <button class="copiar" type="button" data-opreabre="${esc(id)}|${esc(m.id)}">voltar para a lista</button></div>`).join('')}</div></details>` : ''}
      ${o.descartados.length ? `<details><summary>Descartados (${o.descartados.length})</summary><div class="hist" style="margin-top:8px">${o.descartados.map((m) => `<div class="i"><div class="q">${dt(m.em)}</div><span class="ref">${esc(m.it ? m.it.ref : m.id)}</span> ${m.it ? `· ${esc(m.it.bairro || '')}` : ''} <button class="copiar" type="button" data-opreabre="${esc(id)}|${esc(m.id)}">voltar para a lista</button></div>`).join('')}</div></details>` : ''}
    </article>`;
    return h; };
  if (L.length || OPLBP.length) h += listaOpP(L, cardOp, busca);
  return h + '<p class="status">Os imóveis vêm da rotina diária da Vivere. Agenciamento fora do site e lançamento: confirme disponibilidade e tabela antes de ofertar.</p></section>';
}
async function opMarca(leadId, itemId, st, via) {
  const l = S.leads[leadId]; if (!l) return false; const ctx = ctxOp(), it = ctx.porId.get(itemId) || {};
  const oport = JSON.parse(JSON.stringify(l.oport || {})); oport.marcas = oport.marcas || {};
  const dados = { atualizado_em: agora(), origem: 'painel' };
  oport.marcas[itemId] = { st: st || 'reaberto', em: agora().slice(0, 16), via: via || '', ref: it.ref || '', por: 'corretor' }; // 'reaberto' em vez de apagar: o espelho com o HUB respeita a ação mais recente
  dados.oport = oport;
  if (st === 'ofertado') dados.historico = [...histDe(l), { em: agora().slice(0, 16), tipo: via === 'WhatsApp' ? 'WhatsApp' : 'Observação', texto: `Ofertado ${it.origem === 'emp' ? 'o empreendimento ' + (it.nome || '') : (it.ref || itemId) + ' (' + [it.tipo, it.bairro, curtoBRL(it.valor)].filter(Boolean).join(', ') + ')'} pela aba Ofertas.` }];
  return gravar(() => db.collection('leads').doc(leadId).update(dados), st === 'ofertado' ? 'Oferta registrada no histórico do lead.' : st === 'descartado' ? 'Imóvel descartado para este lead.' : 'Imóvel voltou para a lista.');
}
async function opPedirIA(leadId) {
  const l = S.leads[leadId]; if (!l || !S.ia) return;
  S.opStatus[leadId] = 'A IA está lendo o lead e escolhendo os imóveis…'; render();
  try {
    const ctx = ctxOp(), r = await S.ia.json(OP.promptIA(leadN(leadId, l), ctx, hojeISO()), { modelTier: 'default' });
    const v = OP.validaIA(r, ctx);
    const oport = JSON.parse(JSON.stringify(l.oport || {})); oport.ia = { em: agora().slice(0, 16), ofertas: v.ofertas, comentario: v.comentario };
    const ok = await gravar(() => db.collection('leads').doc(leadId).update({ perfil_sugerido: { ...v.perfil, em: agora().slice(0, 16), por: 'ia' }, oport, atualizado_em: agora(), origem: 'painel' }), `A IA sugeriu ${v.ofertas.length} imóve${v.ofertas.length === 1 ? 'l' : 'is'}. Confira o perfil.`);
    S.opStatus[leadId] = ok ? '' : 'Não consegui salvar a sugestão.';
  } catch (e) { S.opStatus[leadId] = e && e.code === 'rate_limited' ? 'Limite de uso da IA atingido agora. Tente mais tarde.' : e && e.code === 'not_granted' ? 'A IA não foi liberada neste acesso.' : 'A IA não respondeu agora. Tente de novo.'; }
  render();
}
async function opConfirmar(leadId) {
  const l = S.leads[leadId]; if (!l) return; const p = OP.perfilDo(leadN(leadId, l), ctxOp()); if (!p) return;
  const perfil = { finalidade: p.fin || '', tipo: p.tipo || '', bairros: (p.bairros || []).join(', '), vmin: p.vmin || null, vmax: p.vmax || null, dorm: p.dorm || null, vagas: p.vagas || null, obs: p.obs || (l.perfil || {}).obs || '', em: agora().slice(0, 16), por: 'corretor' };
  const intN = INT_POR[l.interesse] ? null : interesseDerivado({ ...l, perfil });
  await gravar(() => db.collection('leads').doc(leadId).update({ perfil, ...(intN && intN !== 'a_definir' ? { interesse: intN } : {}), atualizado_em: agora(), origem: 'painel' }), 'Perfil confirmado. Ajuste no lead se precisar.');
}

// ---------- R$/m² de área privativa (07/11/2026, pedido do Cleiton; marca m2-privativa-20261107) ----------
// valor de venda (ou do aluguel anual) ÷ área privativa; a mesma regra do HUB. Área: a do anúncio (em Meus imóveis, a privativa do
// Imobibrasil). Fica de fora: temporada, terreno, lote, gleba, sítio, chácara, fazenda e área fora de 10 a 3.000 m².
function m2Fin(x) { const m = String((x && x.id) || '').match(/_([AVT])(?:_\d+)?$/); if (m) return m[1];
  const f = String((x && x.fin) || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); return /venda/.test(f) ? 'V' : /tempor/.test(f) ? 'T' : /alug|loca/.test(f) ? 'A' : ''; }
function m2De(x) { if (!x) return null; const f = m2Fin(x); if (f !== 'V' && f !== 'A') return null; const v = +x.valor, a = +x.area;
  if (!(v > 0) || !(a >= 10 && a <= 3000)) return null;
  if (/^(terreno|lote|gleba|area|sitio|chacara|fazenda)/.test(String(x.tipo || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase())) return null;
  return v / a; }
function m2Fmt(v) { return v == null || !isFinite(v) ? '' : 'R$ ' + Math.round(v).toLocaleString('pt-BR') + '/m²'; }
function m2Fx(a, b) { return 'R$ ' + Math.round(a).toLocaleString('pt-BR') + ' – ' + Math.round(b).toLocaleString('pt-BR') + '/m²'; }
function m2Rot(x) { const v = m2De(x); return v == null ? '' : m2Fmt(v) + (m2Fin(x) === 'A' ? ' (aluguel)' : ''); }
function m2Stats(vals) { const v = (vals || []).filter((n) => n > 0).sort((a, b) => a - b); if (!v.length) return null; const n = v.length;
  return { n, media: v.reduce((a, b) => a + b, 0) / n, min: v[0], max: v[n - 1] }; }
// prédio: empreendimento ligado; sem ele, o nome entre parênteses do endereço; sem ele, rua e número
function m2Predio(x) { try { const C = S.prontos.has('empDocs') ? empCtx() : null; const e = C ? C.empDoAnuncio.get(x.id) : null; if (e && e.nome) return e.nome; } catch (e) {}
  const m = String(x.end || '').match(/\(([^()]+)\)\s*$/); if (m) return m[1].trim(); const r = String(x.end || '').split(' — ')[0].trim(); return /\d/.test(r) ? r : ''; }
function m2Bloco(L) { const G = { V: [], A: [] }; let tot = 0;
  L.forEach((x) => { const f = m2Fin(x); if (f !== 'V' && f !== 'A') return; tot++; const v = m2De(x); if (v != null) G[f].push({ x, v }); });
  const fins = ['V', 'A'].filter((f) => G[f].length); if (!fins.length) return '';
  const rot = { V: 'Venda', A: 'Aluguel' };
  const tab = (f, tipo) => { const M = new Map(); G[f].forEach(({ x, v }) => { const g = tipo === 'bairro' ? String(x.bairro || '').trim() : m2Predio(x); if (!g) return; if (!M.has(g)) M.set(g, []); M.get(g).push(v); });
    const R = [...M.entries()].map(([g, v]) => ({ g, ...m2Stats(v) }));
    if (!R.length) return '<p class="mut peq">Sem dados.</p>';
    const cols = [{ k: 'g', l: tipo === 'bairro' ? 'Bairro' : 'Prédio / empreendimento' }, { k: 'n', l: 'Anúncios', n: true },
      { k: 'media', l: 'Média', n: true, h: (r) => `<b>${m2Fmt(r.media)}</b>` }, { k: 'min', l: 'Mínimo – máximo', n: true, h: (r) => r.n > 1 ? `${m2Fx(r.min, r.max)}` : '—' }];
    return tabela('m2' + f + tipo, cols, R, { padrao: { c: 'n', d: -1 }, pag: 10, pagina: (S.pagM2 || {})['m2' + f + tipo] || 0, vazio: 'Sem dados.',
      cartao: (r) => `<div class="cm-l1"><span class="cm-nome">${esc(r.g)}</span><b class="cm-v">${m2Fmt(r.media)}</b></div><div class="cm-fat"><span>${r.n} anúncio${r.n > 1 ? 's' : ''}</span>${r.n > 1 ? `<span>${m2Fx(r.min, r.max)}</span>` : ''}</div>` }); };
  return `<details class="m2-med"${S.m2ab ? ' open' : ''}><summary><b>R$/m² médio por bairro e por prédio</b> <span class="mut peq">${G.V.length + G.A.length} de ${tot} anúncios desta lista têm área privativa</span> ${fins.map((f) => { const st = m2Stats(G[f].map((o) => o.v)); return `<span class="pill">${rot[f]}: média ${m2Fmt(st.media)} · ${st.n}</span>`; }).join(' ')}</summary>
    ${fins.map((f) => `<h3 class="m2-h">${rot[f]}</h3><div class="m2-gr"><div>${tab(f, 'bairro')}</div><div>${tab(f, 'predio')}</div></div>`).join('')}
    <p class="mut peq" style="margin:8px 0 0">Valor do anúncio ÷ área privativa. Segue os filtros e a busca de cima. Sem temporada, terrenos e lotes.</p></details>`; }
document.addEventListener('toggle', (e) => { const t = e.target; if (t && t.matches && t.matches('details.m2-med')) S.m2ab = t.open; }, true);
if (!document.getElementById('css-m2')) { const st = document.createElement('style'); st.id = 'css-m2'; st.textContent = 'details.m2-med{border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin:0 0 12px}details.m2-med>summary{cursor:pointer;line-height:1.8}details.m2-med>summary .pill{margin-right:6px}.m2-h{font-size:12px;letter-spacing:.14em;text-transform:uppercase;margin:12px 0 6px}.m2-gr td.num{white-space:nowrap}.m2-gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:12px;align-items:start}'; document.head.appendChild(st); }

// ---------- Meus imóveis ----------
const curtoBRL = (v) => v == null || v === '' ? '' : v >= 1e6 ? 'R$ ' + num(v / 1e6, 2) + ' mi' : v >= 1e3 ? 'R$ ' + num(v / 1e3, 0) + ' mil' : brl(v);
function fatosCurtos(x) {
  const f = [x.dorm ? `<span><b>${esc(x.dorm)}</b> dorm.${x.suites ? ` (${esc(x.suites)} suíte${x.suites > 1 ? 's' : ''})` : ''}</span>` : '', x.banh ? `<span><b>${esc(x.banh)}</b> banh.</span>` : '', x.vagas ? `<span><b>${esc(x.vagas)}</b> vaga${x.vagas > 1 ? 's' : ''}</span>` : '', x.area ? `<span><b>${num(x.area, 0)}</b> m²</span>` : '', x.area_total ? `<span>total ${num(x.area_total, 0)} m²</span>` : '', m2De(x) != null ? `<span><b>${m2Rot(x)}</b></span>` : '',
    x.mobilia ? `<span>${esc(x.mobilia)}</span>` : ''].filter(Boolean); // 03/12/2026: mobília só quando a Vivere sabe
  return f.join('');
}
function valoresCurtos(x) {
  return [x.valor != null ? `<span><b>${brl(x.valor)}</b></span>` : '', x.cond ? `<span>cond. ${brl(x.cond)}</span>` : '', x.iptu ? `<span>IPTU ${brl(x.iptu)}</span>` : ''].filter(Boolean).join('');
}
function fatos(m) {
  const f = [['Valor', brl(m.valor)], ['Condomínio', brl(m.cond)], ['IPTU', brl(m.iptu)], ['Área privativa', m.area ? num(m.area, 2) + ' m²' : '—'], ['Área total', m.area_total ? num(m.area_total, 2) + ' m²' : '—'], ['Dormitórios', num(m.dorm)], ['Suítes', num(m.suites)], ['Banheiros', num(m.banh)], ['Vagas', num(m.vagas)], ['R$/m² (área privativa)', m2De(m) != null ? m2Rot(m) : '—']];
  if (m.mobilia) f.push(['Mobília', esc(m.mobilia)]); // 03/12/2026: Mobiliado, Semimobiliado ou Sem mobília; vazio não aparece
  return `<div class="fatos">${f.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
}
// WhatsApp do proprietário (Nicolas, 26/10/2026): conversa em branco ou com a mensagem de atualização do agenciamento
const nomeProprio = (s) => String(s || '').trim().split(/\s+/)[0].toLowerCase().replace(/(^|[-'])\p{L}/gu, (c) => c.toUpperCase());
function zapProp(m, pr) {
  let d = digitos(pr.celular); if (d.startsWith('55') && d.length >= 12) d = d.slice(2); d = d.replace(/^0+/, '');
  if (d.length < 10 || d.length > 11) return '<span class="mut peq">(número incompleto para o WhatsApp)</span>';
  const eu = nomeProprio(String(S.info.saudacao || '').trim() || S.info.corretor), end = [m.logradouro || m.end, m.numero].filter(Boolean).join(', ');
  const msg = `Olá${pr.nome ? ', ' + nomeProprio(pr.nome) : ''}! Aqui é ${eu || 'o corretor'}, da Vivere Imóveis. Estou atualizando o cadastro do seu imóvel ${m.ref || ''}${end ? ' (' + end + ')' : ''}. Ele continua disponível${m.valor ? ' pelo valor de ' + brl(m.valor) : ''}?`;
  return `<span class="zap"><a href="https://wa.me/55${d}" target="_blank" rel="noopener">WhatsApp</a><a href="https://wa.me/55${d}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener" title="${esc(msg)}" aria-label="WhatsApp com mensagem"><span class="so-pc">WhatsApp com mensagem</span><span class="so-cel">Com mensagem</span></a></span>`;
}
// trocas-p3b (16/11/2026): selo de placa da Vivere e áreas de lazer (imoveis_divulgacao, resumido pelo banco em m.divulgacao)
const DIV_DT = (s) => { const x = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return x ? `${x[3]}/${x[2]}/${x[1].slice(2)}` : ''; };
function seloDivulg(m) {
  const dv = m && m.divulgacao; if (!dv) return '';
  const p = dv.placa || {}, l = dv.lazer, out = [], dica = 'Resolva em Pendências › Placa e lazer ou mande à Vivian';
  if (!m.ativo && !p.s && !(l && l.s)) return '';
  const pl = (cls, txt, tit) => `<span class="pill ${cls}" title="${esc(tit || '')}">${esc(txt)}</span>`;
  if (m.ativo) { const nv = nivelAgenc(m); out.push(pl(nv.k === 'n10' ? '' : 'ok', '⭐ Nível ' + nv.pct + '%' + (nv.falta.length ? ' · falta: ' + nv.falta.join(', ') : ''), nv.falta.length ? 'Para subir de nível: ' + nv.falta.join(', ') : 'Nível máximo do agenciamento')); }
  // anúncio inativo não é cobrado nas Pendências: mostra só a resposta, sem falta (crítico da P3b)
  if (p.falta && m.ativo) out.push(pl('media', '🪧 ' + (p.falta === 'Placa da Vivere' ? 'Placa: falta informar' : p.falta), dica));
  else if (p.s === 'ainda_nao') out.push(pl('', '🪧 Placa ainda não colocada', 'Placa ainda não colocada'));
  else if (p.s === 'sim') out.push(pl('ok', '🪧 Placa' + (p.data ? ' desde ' + DIV_DT(p.data) : '') + (p.fotos ? ' · ' + p.fotos + ' foto' + (p.fotos > 1 ? 's' : '') : ''), 'Placa da Vivere colocada'));
  else if (p.s === 'nao_permitido') out.push(pl('', '🪧 Sem placa' + (p.motivo ? ': ' + p.motivo : ''), 'Placa não permitida (falta sanada)'));
  if (l) {
    if (l.falta && m.ativo) out.push(pl('media', '🏊 ' + (l.falta === 'Fotos das áreas de lazer' ? 'Lazer: falta informar' : l.falta), dica));
    else if (l.s === 'tem') out.push(pl('ok', '🏊 Lazer · ' + (l.fotos || 0) + ' foto' + (l.fotos === 1 ? '' : 's'), 'Fotos das áreas de lazer'));
    else if (l.s === 'nao_tem') out.push(pl('', '🏊 Sem área de lazer', 'Declarado: o condomínio não tem área de lazer'));
    else if (l.s === 'ja_no_anuncio') out.push(pl('ok', '🏊 Lazer já no anúncio', 'Fotos do lazer já estão no anúncio'));
    else if (l.s === 'nao_e_cond') out.push(pl('', '🏊 Não é condomínio', 'Declarado: não é condomínio, prédio nem loteamento'));
  }
  return out.join('');
}
// ---------- Pizza da atualização dos agenciamentos (18/11/2026) ----------
const PZA = { verde: ['Atualizados', 'até 30 dias', 'var(--ok)'], amarelo: ['Falta atualizar', '31 a 59 dias', 'var(--warn)'], vermelho: ['Desatualizados', '60 dias ou mais', 'var(--bad)'] };
const fxAgenc = (m) => !m.ativo || m._dag == null ? '' : m._dag <= 30 ? 'verde' : m._dag < 60 ? 'amarelo' : 'vermelho';   // 23/12/2026 (Cleiton): desatualizado no 60º dia, igual ao aviso e ao HUB
function pizzaAgenc(todos, sel) {
  const ks = ['verde', 'amarelo', 'vermelho'], c = { verde: 0, amarelo: 0, vermelho: 0 };
  todos.forEach((m) => { const f = fxAgenc(m); if (f) c[f]++; });
  const tot = c.verde + c.amarelo + c.vermelho; if (!tot) return '';
  const T = 132, r = T / 2 - 1, cx = T / 2, cy = T / 2, pt = (a) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  let a0 = -Math.PI / 2, fat = '';
  ks.forEach((k) => {
    const n = c[k]; if (!n) return; const tit = `${PZA[k][0]} (${PZA[k][1]}): ${n} — ${Math.round(n * 100 / tot)}%`, op = sel && sel !== k ? ' opacity="0.35"' : '';
    if (n === tot) { fat += `<a data-fm="fx|${k}" role="button" aria-label="${tit}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${PZA[k][2]}"${op}><title>${tit}</title></circle></a>`; return; }
    const a1 = a0 + 2 * Math.PI * n / tot;
    fat += `<a data-fm="fx|${k}" role="button" aria-label="${tit}"><path d="M ${cx} ${cy} L ${pt(a0)} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${pt(a1)} Z" fill="${PZA[k][2]}" stroke="var(--panel)" stroke-width="1.5"${op}><title>${tit}</title></path></a>`;
    a0 = a1;
  });
  const leg = ks.map((k) => `<button type="button" data-fm="fx|${k}" aria-pressed="${sel === k}" style="display:flex;justify-content:space-between;gap:8px;align-items:center;width:100%;box-sizing:border-box;text-align:left"><span style="display:flex;gap:6px;align-items:center;min-width:0"><span style="width:11px;height:11px;border-radius:3px;background:${PZA[k][2]};flex:0 0 11px"></span><b>${PZA[k][0]}</b> <span class="mut peq">${PZA[k][1]}</span></span><span><b>${c[k]}</b> · ${Math.round(c[k] * 100 / tot)}%</span></button>`).join('');
  return `<div class="painel" style="display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center"><svg width="${T}" height="${T}" viewBox="0 0 ${T} ${T}" role="img" aria-label="Atualização dos agenciamentos" style="flex:0 0 auto;cursor:pointer">${fat}</svg>
    <div style="flex:1 1 220px;min-width:0;display:flex;flex-direction:column;gap:6px"><b>Atualização dos agenciamentos</b><div class="chips" style="flex-direction:column;align-items:stretch" role="group" aria-label="Filtrar pela atualização">${leg}</div>
    <p class="mut peq" style="margin:0">${tot} imóve${tot === 1 ? 'l' : 'is'} ativo${tot === 1 ? '' : 's'} no site. ${sel ? `Mostrando só: <b>${PZA[sel][0].toLowerCase()}</b> · toque de novo na cor para ver todos.` : 'Toque numa cor para ver só esses imóveis.'}</p></div></div>`;
}
// ---------- Nível do agenciamento (trocas-agenc-nivel, 03/12/2026; reunião de 23/11/2026) ----------
const PZN = { n20: ['Com exclusividade', '20%', 'var(--ok)'], n15: ['Bem feito', '15%', 'var(--teal)'], n10: ['Base', '10%', 'var(--brass)'] };
const COND_OK = ['tem', 'ja_no_anuncio', 'nao_tem', 'nao_e_cond'];
function nivelAgenc(m) {
  const dv = (m && m.divulgacao) || {}, p = dv.placa || {}, l = dv.lazer, fb = dv.fotos_boas || {}, ex = dv.exc || {};
  const placa = p.s === 'sim', fotos = fb.s === 'sim', cond = !l || COND_OK.includes(l.s);
  const exc = ex.s === 'valida' && (!ex.vence || ex.vence >= hojeISO());
  const falta = [];
  if (!placa) falta.push('placa da Vivere');
  if (!fotos) falta.push(fb.s === 'duvida' ? 'fotos (em análise pela diretoria)' : fb.s === 'nao' ? 'fotos melhores do imóvel' : 'fotos boas (aguardando avaliação)');
  if (!cond) falta.push('fotos do condomínio');
  const bem = placa && fotos && cond;
  if (bem && !exc) falta.push('exclusividade assinada');
  return { k: bem ? (exc ? 'n20' : 'n15') : 'n10', pct: bem ? (exc ? 20 : 15) : 10, falta };
}
function pizzaNivel(todos, sel, attr) {
  const A = attr || 'data-fm="nv|', ks = ['n20', 'n15', 'n10'], c = { n20: 0, n15: 0, n10: 0 };
  todos.forEach((m) => { if (m.ativo) c[nivelAgenc(m).k]++; });
  const tot = c.n20 + c.n15 + c.n10; if (!tot) return '';
  const T = 132, r = T / 2 - 1, cx = T / 2, cy = T / 2, pt = (a) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  let a0 = -Math.PI / 2, fat = '';
  ks.forEach((k) => {
    const n = c[k]; if (!n) return; const tit = `${PZN[k][0]} (${PZN[k][1]}): ${n} — ${Math.round(n * 100 / tot)}%`, op = sel && sel !== k ? ' opacity="0.35"' : '';
    if (n === tot) { fat += `<a ${A}${k}" role="button" aria-label="${tit}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${PZN[k][2]}"${op}><title>${tit}</title></circle></a>`; return; }
    const a1 = a0 + 2 * Math.PI * n / tot;
    fat += `<a ${A}${k}" role="button" aria-label="${tit}"><path d="M ${cx} ${cy} L ${pt(a0)} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${pt(a1)} Z" fill="${PZN[k][2]}" stroke="var(--panel)" stroke-width="1.5"${op}><title>${tit}</title></path></a>`;
    a0 = a1;
  });
  const leg = ks.map((k) => `<button type="button" ${A}${k}" aria-pressed="${sel === k}" style="display:flex;justify-content:space-between;gap:8px;align-items:center;width:100%;box-sizing:border-box;text-align:left"><span style="display:flex;gap:6px;align-items:center;min-width:0"><span style="width:11px;height:11px;border-radius:3px;background:${PZN[k][2]};flex:0 0 11px"></span><b>${PZN[k][0]}</b> <span class="mut peq">${PZN[k][1]}</span></span><span><b>${c[k]}</b> · ${Math.round(c[k] * 100 / tot)}%</span></button>`).join('');
  const dica = attr ? 'Toque numa cor para abrir esses imóveis.' : sel ? `Mostrando só: <b>${PZN[sel][0].toLowerCase()}</b> · toque de novo na cor para ver todos.` : 'Toque numa cor para ver só esses imóveis.';
  return `<div class="painel" style="display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center"><svg width="${T}" height="${T}" viewBox="0 0 ${T} ${T}" role="img" aria-label="Nível dos agenciamentos" style="flex:0 0 auto;cursor:pointer">${fat}</svg>
    <div style="flex:1 1 220px;min-width:0;display:flex;flex-direction:column;gap:6px"><b>Nível dos agenciamentos</b><div class="chips" style="flex-direction:column;align-items:stretch" role="group" aria-label="Filtrar pelo nível">${leg}</div>
    <p class="mut peq" style="margin:0">${tot} imóve${tot === 1 ? 'l' : 'is'} ativo${tot === 1 ? '' : 's'} no site. Bem feito = placa + fotos boas + fotos do condomínio. ${dica}</p></div></div>`;
}
function vImoveis() {
  const st = S.sort.meus || { c: 'atu', d: -1 }; S.sort.meus = st;
  const cols = [['ref', 'Ref.'], ['_end', 'Endereço'], ['bairro', 'Bairro'], ['valor', 'Valor'], ['_m2', 'R$/m²'], ['atu', 'Atualizado'], ['_dag', 'Dias sem atualizar'], ['ativo', 'No site (ativo/inativo)']];
  const fm = S.fm || (S.fm = { fin: '', sit: '' });
  const todos = Object.entries(S.meus).map(([id, m]) => ({ id, ...m, _m2: m2De({ id, ...m }), _dag: ultimoAgenc(id).dias, _end: [m.logradouro || m.end, m.numero, m.complemento].filter(Boolean).join(', ') }));
  const M0 = todos.filter((m) => (!fm.fin || m.fin === fm.fin) && (!fm.sit || (fm.sit === 'ativo') === !!m.ativo) && (!fm.fx || fxAgenc(m) === fm.fx) && (!fm.nv || (m.ativo && nivelAgenc(m).k === fm.nv)))
    .sort((a, b) => { const x = a[st.c], y = b[st.c]; if (x == null || x === '') return 1; if (y == null || y === '') return -1; return (typeof x === 'number' || typeof x === 'boolean' ? (x - y) : String(x).localeCompare(String(y), 'pt-BR', { numeric: true })) * st.d; });
  const fM = BA.filtra(M0, qDe(), baImv), M = fM.lista; qInfo(fM, 'imóveis');
  // trocas-paginacao-meus (22/11/2026): 50 ou 100 por página; filtro, ordem ou busca novos voltam à 1ª página
  const ppM = pagTamApp(), sigM = JSON.stringify([fm, st, qDe()]); S.pagGen = S.pagGen || {}; if (S.pagSigM !== sigM) { S.pagSigM = sigM; S.pagGen.meus_imv = 0; }
  const nPgM = Math.max(1, Math.ceil(M.length / ppM)), pgM = Math.min(S.pagGen.meus_imv || 0, nPgM - 1); S.pagGen.meus_imv = pgM;
  const iniM = pgM * ppM, MV = M.length > 50 ? M.slice(iniM, iniM + ppM) : M;
  const navM = (baixo) => M.length > 50 ? `<div class="pag pag-meus${baixo ? ' baixo' : ''}"><span class="mut peq">${iniM + 1}–${Math.min(iniM + ppM, M.length)} de ${M.length} · página ${pgM + 1} de ${nPgM}</span><button class="b" type="button" data-pag="meus_imv|-1" ${pgM === 0 ? 'disabled' : ''} aria-label="Página anterior">‹</button><button class="b" type="button" data-pag="meus_imv|1" ${pgM >= nPgM - 1 ? 'disabled' : ''} aria-label="Próxima página">›</button><span class="pp-app" role="group" aria-label="Itens por página"><span class="mut peq">Por página</span>${[50, 100].map((n) => `<button class="b" type="button" data-pagtam="${n}" aria-pressed="${ppM === n}">${n}</button>`).join('')}</span></div>` : '';
  const pendDe = (id) => Object.entries(S.sol).filter(([sid, s]) => s.imovel_id === id && statusDe(sid, s) === 'pendente').length;
  const fins = [...new Set(todos.map((m) => m.fin).filter(Boolean))];
  let h = `<section class="sec"><div class="linha" style="justify-content:space-between"><h2>Meus imóveis agenciados</h2><button class="b p" type="button" id="novoImovel">+ Cadastrar imóvel</button></div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:12px">${pizzaAgenc(todos, fm.fx)}${pizzaNivel(todos, fm.nv)}</div>
  ${regrasAgencHTML(false)}
  <div class="chips" role="group" aria-label="Filtrar"><button type="button" data-fm="sit|" aria-pressed="${!fm.sit}">Todos (${todos.length})</button><button type="button" data-fm="sit|ativo" aria-pressed="${fm.sit === 'ativo'}">Ativos no site (${todos.filter((m) => m.ativo).length})</button><button type="button" data-fm="sit|inativo" aria-pressed="${fm.sit === 'inativo'}">Inativos (${todos.filter((m) => !m.ativo).length})</button>${fins.length > 1 ? fins.map((f) => `<button type="button" data-fm="fin|${esc(f)}" aria-pressed="${fm.fin === f}">${esc(f)}</button>`).join('') : ''}</div>
  <div class="chips" role="group" aria-label="Ordenar"><span class="mut peq" style="align-self:center">Ordenar por</span>${cols.map(([k, l]) => `<button type="button" data-ordm="${k}" aria-pressed="${st.c === k}">${l}${st.c === k ? (st.d > 0 ? ' ▲' : ' ▼') : ' ↕'}</button>`).join('')}</div>
  <p class="mut peq" style="margin:0">${M.length} de ${todos.length} imóve${todos.length === 1 ? 'l' : 'is'}</p>`; /* trocas-premium-f7 */
  if (!todos.length) h += '<div class="painel vazio">Nenhum imóvel agenciado por você no site ainda.</div>';
  else if (!M.length) h += '<div class="painel vazio">Nenhum imóvel com essa busca.</div>';
  h += navM(false);
  for (const m of MV) {
    const pr = m.proprietario || {}, pd = pendDe(m.id);
    h += `<article class="painel imv">
      <div class="com-capa abre-meu" data-abre="meu:${esc(m.id)}" title="Abrir a ficha completa">${capaHtml(m.id, m)}<div class="txt"><div class="cab"><button class="ref ref-abre" type="button" data-abre="meu:${esc(m.id)}" style="font-size:18px" aria-label="Abrir a ficha de ${esc(m.ref)}">${esc(m.ref)}</button><span>${esc(m.tipo || '')} · ${esc(m.fin || '')}</span><span class="pill ${m.ativo ? 'ok' : ''}">${m.ativo ? 'Ativo no site' : 'Inativo'}</span>${hitBA(m)}${pd ? `<span class="pill media">${pd} pedido${pd > 1 ? 's' : ''} aguardando</span>` : ''}${m.ativo ? seloAgenc(m.id) : ''}${seloDivulg(m)}</div>
      <div class="cm-lin" style="white-space:normal"><span data-sens>${esc(m._end)}</span> · ${esc(m.bairro || '')}, ${esc(m.cidade || '')}${m.cep ? ' · ' + esc(m.cep) : ''}</div>
      <div class="cm-fat">${valoresCurtos(m)}</div>
      <div class="cm-fat">${fatosCurtos(m)}</div></div></div>
      <div class="prop"><div class="cm-lin" style="white-space:normal"><span class="t">Proprietário</span> <b>${esc(pr.nome || '—')}</b> · ${pr.celular ? `<b>${esc(pr.celular)}</b> <button class="copiar" type="button" data-copiar="${esc(digitos(pr.celular))}">copiar</button> ${zapProp(m, pr)}` : 'celular não cadastrado'} · CPF ${pr.cpf ? `<b>${esc(pr.cpf)}</b>` : 'não cadastrado'}</div>${faltaProp(pr).length ? `<div class="linha prop-falta"><span class="pill media">Faltam dados: ${esc(faltaProp(pr).join(' · '))}</span><button class="b" type="button" data-alterar="${esc(m.id)}">Informar dados</button></div>` : ''}</div>
      ${m.comodos || m.cond_itens || m.descricao ? `<details><summary>Itens e descrição</summary>${m.comodos || m.cond_itens ? `<p class="peq">${esc([...(m.comodos || []), ...(m.cond_itens || [])].join(' · '))}</p>` : ''}${m.descricao ? `<p class="desc">${esc(m.descricao)}</p>` : ''}</details>` : ''}
      <div class="linha acoes-imv"><button class="b p" type="button" data-alterar="${esc(m.id)}"><span class="so-pc">Solicitar alteração</span><span class="so-cel">Alterar</span></button><button class="b" type="button" data-fotosimv="${esc(m.id)}"><span class="so-pc">Adicionar fotos</span><span class="so-cel">+ Fotos</span></button><button class="b" type="button" data-agenc="${esc(m.id)}" aria-label="Atualizar agenciamento"><span class="so-pc">Atualizar agenciamento</span><span class="so-cel">Agenc.</span></button>${btnsMapa(m.id, m).replace('🗺 Mapa', '🗺 <span class="so-pc">Mapa</span>').replace('data-vermapa=', 'aria-label="Ver no mapa" data-vermapa=').replace('rel="noopener">📍 Google Maps', 'rel="noopener" aria-label="Abrir no Google Maps">📍 <span class="so-pc">Google Maps</span>')}${m.link ? `<a class="b" href="${escUrl(m.link)}" target="_blank" rel="noopener" aria-label="Ver no site"><span class="so-pc">Ver no site</span><span class="so-cel">Site</span></a>` : ''}<span class="mut peq data-imv">Cadastrado ${dt(m.cad).slice(0, 10)} · atualizado ${dt(m.atu).slice(0, 10)}</span></div>
    </article>`;
  }
  return h + navM(true) + '</section>';
}
const CAMPOS_ALT = [['valor', 'Valor (R$)', 'number'], ['cond', 'Condomínio (R$)', 'number'], ['iptu', 'IPTU (R$)', 'number'], ['area', 'Área privativa (m²)', 'number'], ['area_total', 'Área total (m²)', 'number'], ['dorm', 'Dormitórios', 'number'], ['suites', 'Suítes', 'number'], ['banh', 'Banheiros', 'number'], ['vagas', 'Vagas', 'number'], ['situacao', 'Situação no site', 'sel'], ['descricao', 'Descrição do anúncio', 'texto']];
const VLR_ALT = new Set(['valor', 'cond', 'iptu']);
// Dados do proprietário no pedido de alteração (02/11/2026): o que falta vira selo no cartão e pedido à corretora
const CAMPOS_PROP = [['nome', 'Nome do proprietário', 'text'], ['celular', 'Celular com DDD', 'tel'], ['cpf', 'CPF ou CNPJ', 'text']];
function faltaProp(pr) {
  pr = pr || {}; const f = [], c = digitos(pr.celular || '');
  if (!String(pr.nome || '').trim()) f.push('nome');
  if (!c) f.push('celular'); else if (c.length < 11) f.push('celular incompleto');
  if (!digitos(pr.cpf || '')) f.push('CPF');
  return f;
}
// CARD-IMOVEL (05/11/2026): os campos da alteração servem à gaveta antiga e ao card único do imóvel (gavetaMeu)
function camposAlterar(m) {
  const v = (k) => k === 'situacao' ? (m.ativo ? 'Ativo' : 'Inativo') : (m[k] ?? '');
  return `<fieldset class="inteiro prop-alt"><legend>Dados do proprietário${faltaProp(m.proprietario).length ? ` · faltam: ${esc(faltaProp(m.proprietario).join(', '))}` : ''}</legend>${CAMPOS_PROP.map(([k, l, t]) => `<label class="c">${l}<input id="ap_${k}" type="${t}" ${t === 'tel' ? 'inputmode="tel"' : ''} autocomplete="off" value="${esc((m.proprietario || {})[k] || '')}"></label>`).join('')}</fieldset>
      ${CAMPOS_ALT.map(([k, l, t]) => t === 'texto' ? `<label class="c inteiro">${l}<textarea id="a_${k}" rows="8">${esc(v(k))}</textarea></label><div class="inteiro linha"><button class="b" type="button" data-ia="a_descricao">${iaDesc() ? '✦ Reescrever a descrição com IA' : 'Pedir nova descrição à Vivere'}</button></div>` : t === 'sel' ? `<label class="c">${l}<select id="a_${k}">${['Ativo', 'Inativo'].map((o) => `<option ${o === v(k) ? 'selected' : ''}>${o}</option>`).join('')}</select></label>${m.ativo ? `<label class="c">Motivo da retirada (obrigatório se Inativo)<select id="a_motivo_ret"><option value="">—</option>${MOTIVOS_RET.map((o) => `<option>${o}</option>`).join('')}</select></label><label class="c">Detalhe do motivo<input id="a_motivo_det" autocomplete="off" placeholder="Vendido: por quem e por quanto"></label>` : ''}` : `<label class="c">${l}<input id="a_${k}" ${VLR_ALT.has(k) ? `${VLR} value="${esc(fmtVlr(v(k)))}"` : `type="number" step="any" inputmode="decimal" value="${esc(v(k))}"`}></label>`).join('')}`;
}
// RETIRADA-MOTIVO (04/12/2026, decisão do Cleiton, caso Hugo): tirar do site exige o motivo de cada imóvel; desde 26/12/2026 basta um OK: do agenciador, do William ou do Nícollas
const MOTIVOS_RET = ['Vendido', 'Alugado', 'Proprietário desistiu', 'Exclusividade com outra imobiliária', 'Sem contato com o proprietário', 'Outro'];
function motivoRetirada(alt, err, pre) {
  if (!(alt.situacao && alt.situacao.para === 'Inativo')) return '';
  const mot = val((pre || 'a') + '_motivo_ret'), det = val((pre || 'a') + '_motivo_det');
  if (!mot) { err.textContent = 'Para tirar do site, escolha o motivo da retirada.'; return null; }
  if ((mot === 'Vendido' || mot === 'Outro') && !det) { err.textContent = mot === 'Vendido' ? 'Vendido: informe por quem e por quanto no detalhe.' : 'Explique o motivo no detalhe.'; return null; }
  return 'Motivo da retirada: ' + mot + (det ? ' (' + det + ')' : '') + '.';
}
// UM-OK (Cleiton, 26/12/2026): alterar ou tirar do site basta o OK do corretor agenciador, do William ou do Nícollas. O banco aplica na hora o
// pedido do próprio agenciador e grava a decisão junto; aqui a tela lê a decisão e diz o que aconteceu de verdade.
const TXT_UM_OK = 'No seu imóvel, a mudança entra no site na hora, inclusive tirar do site (com o motivo). Esperam o William ou o Nícollas: baixa de preço acima de 20%, voltar ao site e dados do proprietário.';
async function pedirAlteracao(doc) {
  const sid = 's-' + Date.now().toString(36);
  if (!await gravar(() => db.collection('solicitacoes').doc(sid).set(doc), '')) return null;
  let dc = null; try { const f = await db.collection('decisoes').doc(sid).get(); dc = f.exists ? f.data() : null; } catch (e) {}
  const feito = !!(dc && dc.aplicado_em), saiu = !!(dc && dc.saiu_do_site_em), prop = Object.keys(doc.alteracoes || {}).some((k) => /^proprietario_/.test(k));
  return { feito, saiu, msg: saiu ? 'Feito: o imóvel saiu do site. A página some em 5 a 10 minutos.' : feito ? 'Feito: a mudança entra no site em 5 a 10 minutos.' + (prop ? ' Os dados do proprietário foram para a diretoria.' : '') : 'Enviado para aprovação: o William ou o Nícollas confere.',
    hist: saiu ? 'Tirado do site pelo agenciador' : feito ? 'Alteração feita pelo agenciador' : 'Pedido de alteração enviado à diretoria' };
}
// compara o formulário com o imóvel: { campo: {de, para} } (mesma regra do envio antigo)
function lerAlteracoes(m) {
  const alt = {};
  for (const [k, , t] of CAMPOS_ALT) {
    const el = document.getElementById('a_' + k); if (!el) continue;
    const antes = k === 'situacao' ? (m.ativo ? 'Ativo' : 'Inativo') : (m[k] ?? '');
    let depois = val('a_' + k);
    if (t === 'number') { const a = antes === '' ? null : Number(antes), d = depois === '' ? null : VLR_ALT.has(k) ? numVlr(depois) : Number(depois.replace(',', '.')); if (a !== d) alt[k] = { de: a, para: d }; }
    else if (String(antes).trim() !== depois) alt[k] = { de: k === 'descricao' ? String(antes).slice(0, 60) + '…' : antes, para: depois };
  }
  const pr0 = m.proprietario || {};
  for (const [k] of CAMPOS_PROP) { if (!document.getElementById('ap_' + k)) continue; const antes = String(pr0[k] || '').trim(), depois = val('ap_' + k); if (antes !== depois) alt['proprietario_' + k] = { de: antes, para: depois }; }
  return alt;
}
const ROT_ALT = Object.fromEntries([...CAMPOS_ALT.map(([k, l]) => [k, l.replace(/ \(.*\)$/, '')]), ...CAMPOS_PROP.map(([k, l]) => ['proprietario_' + k, l])]);
const fmtAlt = (k, x) => x == null || x === '' ? '—' : VLR_ALT.has(k) ? brl(x) : String(x);
function gavetaAlterar(id) {
  const m = S.meus[id]; if (!m) return '';
  return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Solicitar alteração">
    <div class="cab"><div><p class="mut peq" style="margin:0">Alterar ou tirar do site</p><h3>${esc(m.ref)} · ${esc(m.bairro || '')}</h3></div><button class="b" type="button" data-fechar>Fechar</button></div>
    <p class="peq mut" style="margin:0">Mude só o que precisa ser corrigido. ${TXT_UM_OK}</p>
    <form id="fAlt" class="form" data-id="${esc(id)}">
      ${camposAlterar(m)}
      <label class="c inteiro">Observação<textarea id="a_obs" placeholder="Ex.: proprietário baixou o preço em 20/10"></textarea></label>
      <div class="inteiro linha"><button class="b p" type="submit">Salvar alteração</button><span class="erro" id="eAlt"></span></div>
    </form></div>`;
}

// ---------- Pesquisar imóveis ----------
const listaSel = (x) => (Array.isArray(x) ? x : (x ? [x] : []));   // filtro de vários valores (bairros)
const bairroNoFiltro = (sel, b) => (window.VIVERE_REGIOES ? window.VIVERE_REGIOES.noFiltro(sel, b) : sel.includes(b));   // 171: região escolhida traz as sub-regiões
function filtrarVitrine() {
  const f = S.fv;
  const L0 = S.vitrine.filter((v) => {
    if (f.fin && v.fin !== f.fin) return false;
    if (f.tipo && v.tipo !== f.tipo) return false;
    if (listaSel(f.bairro).length && !bairroNoFiltro(listaSel(f.bairro), v.bairro)) return false;   // vários bairros (26/10/2026)
    if (f.dorm && !(v.dorm >= Number(f.dorm))) return false;
    if (f.vagas && !(v.vagas >= Number(f.vagas))) return false;
    if (f.vmin && !(v.valor >= Number(f.vmin))) return false;
    if (f.vmax && !(v.valor <= Number(f.vmax))) return false;
    if ((f.m2min || f.m2max) && !((m2v) => m2v != null && (!f.m2min || m2v >= Number(f.m2min)) && (!f.m2max || m2v <= Number(f.m2max)))(m2De(v))) return false;
    return true;
  });
  const fV = BA.filtra(L0, qDe('pesquisa'), baImv); if (S.aba === 'pesquisa') qInfo(fV, 'anúncios');
  return fV.lista;
}
function formFiltrosVit() {   // Pesquisar e Mapa usam os mesmos filtros (Nicolas, 26/10/2026)
  const f = S.fv, uniq = (k) => [...new Set(S.vitrine.map((v) => v[k]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const sel = (id, k, rot) => `<label class="c">${rot}<select id="${id}"><option value="">Todos</option>${uniq(k).map((o) => `<option ${o === f[k === 'fin' ? 'fin' : k] ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
  return `<div class="painel form">
      ${sel('fvFin', 'fin', 'Finalidade')}${sel('fvTipo', 'tipo', 'Tipo')}<div class="c">Bairros${MultiSel.html('fvBairro', (window.VIVERE_REGIOES ? window.VIVERE_REGIOES.opcoes(uniq('bairro')) : (uniq('bairro')).map((b) => [b, b])), listaSel(f.bairro), 'Todos', 'bairros')}</div>
      <label class="c">Dormitórios (mín.)<input id="fvDorm" type="number" min="0" inputmode="numeric" value="${esc(f.dorm)}"></label>
      <label class="c">Vagas (mín.)<input id="fvVagas" type="number" min="0" inputmode="numeric" value="${esc(f.vagas)}"></label>
      <label class="c">Valor mínimo (R$)<input id="fvMin" ${VLR} value="${esc(fmtVlr(f.vmin))}"></label>
      <label class="c">Valor máximo (R$)<input id="fvMax" ${VLR} value="${esc(fmtVlr(f.vmax))}"></label>
      <label class="c">R$/m² mínimo<input id="fvM2Min" ${VLR} value="${esc(fmtVlr(f.m2min))}"></label>
      <label class="c">R$/m² máximo<input id="fvM2Max" ${VLR} value="${esc(fmtVlr(f.m2max))}"></label>
      <div class="inteiro"><button class="b" type="button" id="fvLimpar">Limpar filtros</button></div>
    </div>`;
}
const nFiltrosVit = () => ['fin', 'tipo', 'dorm', 'vagas', 'vmin', 'vmax', 'm2min', 'm2max'].filter((k) => S.fv[k] !== '' && S.fv[k] != null).length + (listaSel(S.fv.bairro).length ? 1 : 0);
function vPesquisa() {
  const f = S.fv, uniq = (k) => [...new Set(S.vitrine.map((v) => v[k]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const L = filtrarVitrine();
  const sel = (id, k, rot) => `<label class="c">${rot}<select id="${id}"><option value="">Todos</option>${uniq(k).map((o) => `<option ${o === f[k === 'fin' ? 'fin' : k] ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
  const cols = [
    { k: '_foto', l: 'Foto', ord: false, h: (r) => capaHtml(r.id, r, 'p') },
    { k: 'ref', l: 'Ref.', h: (r) => `<span class="ref">${esc(r.ref)}</span>${hitBA(r)}<div class="mut peq">${esc(r.fin || '')}</div>` },
    { k: 'tipo', l: 'Tipo' },
    { k: 'bairro', l: 'Bairro', h: (r) => `${esc(r.bairro || '—')}<div class="mut peq" data-sens>${esc(r.end || '')}</div>` },
    { k: 'valor', l: 'Valor', n: true, h: (r) => `<b>${brl(r.valor)}</b>${r.cond ? `<div class="mut peq">cond. ${brl(r.cond)}</div>` : ''}` },
    { k: '_m2', l: 'R$/m²', n: true, v: (r) => m2De(r), h: (r) => m2De(r) != null ? `<span style="white-space:nowrap">${m2Fmt(m2De(r))}</span>${m2Fin(r) === 'A' ? '<div class="mut peq">aluguel</div>' : ''}` : '—' },
    { k: 'dorm', l: 'Dorm.', n: true, h: (r) => r.dorm ? `${r.dorm}${r.suites ? ` <span class="mut peq">(${r.suites} suíte${r.suites > 1 ? 's' : ''})</span>` : ''}` : '—' },
    { k: 'vagas', l: 'Vagas', n: true, h: (r) => num(r.vagas) },
    { k: 'area', l: 'Área', n: true, h: (r) => r.area ? num(r.area, 1) + ' m²' : '—' },
    { k: 'cor', l: 'Agenciador', h: (r) => esc(r.cor || '—') },
    { k: 'cad', l: 'Cadastrado / Atualizado', ords: [['cad', 'Cadastrado'], ['atu', 'Atualizado']], h: (r) => `<span style="white-space:nowrap"><span class="mut peq">Cad.</span> ${dt(r.cad)}</span><br><span style="white-space:nowrap"><span class="mut peq">Atu.</span> ${dt(r.atu)}</span>` },
    { k: 'link', l: 'Links', ord: false, h: (r) => [r.link ? `<a href="${escUrl(r.link)}" target="_blank" rel="noopener">site</a>` : '', r.lat != null ? `<button class="copiar" type="button" data-vermapa="${esc(r.id)}">🗺 mapa</button>` : '', gmapsDe(r) ? `<a href="${escUrl(gmapsDe(r))}" target="_blank" rel="noopener">📍 Google</a>` : ''].filter(Boolean).join(' · ') || '—' },
  ];
  return `<section class="sec"><div class="linha" style="justify-content:space-between"><h2>Pesquisar imóveis</h2><span class="mut peq">${L.length} de ${S.vitrine.length} anúncios ativos · catálogo geral</span><button class="b pv-filt-bt${nFiltrosVit() ? ' p' : ''}" type="button" data-pvfiltro aria-expanded="${!!S.pvFiltro}">Filtros${nFiltrosVit() ? ` (${nFiltrosVit()})` : ''} ${S.pvFiltro ? '▲' : '▼'}</button></div>
    ${S.gestor && S.verComo !== 'todos' ? `<p class="mut peq" style="margin:4px 0 8px">Esta é a lista geral do site, igual para todos os corretores: o <b>Ver como</b> não muda o que aparece aqui. Os imóveis de ${esc(gCurto(S.verComo))} estão em <button type="button" class="dm-lk" data-aba="imoveis">Meus imóveis</button>.</p>` : ''}
    <div class="pv-filtros${S.pvFiltro ? ' aberto' : ''}">${formFiltrosVit()}</div>
    ${m2Bloco(L)}
    ${tabela('vit', cols, L, { padrao: { c: 'atu', d: -1 }, pag: qDe() ? 0 : 50, pagina: S.pagVit, abre: (r) => 'vit:' + r.id, vazio: 'Nenhum imóvel com esses filtros.', cartao: (r) => `<div class="com-capa">${capaHtml(r.id, r)}<div class="txt">
      <div class="cm-l1"><span class="ref">${esc(r.ref)}</span>${hitBA(r)}<span class="cm-lin">${esc(r.tipo || '')} · ${esc(r.fin || '')}</span><b class="cm-v">${curtoBRL(r.valor) || '—'}</b></div>
      <div class="cm-lin">${esc(r.bairro || '—')}${r.end ? ' · <span data-sens>' + esc(r.end) + '</span>' : ''}</div>
      <div class="cm-fat">${fatosCurtos(r)}${r.cond ? `<span>cond. ${curtoBRL(r.cond)}</span>` : ''}</div>
      <div class="cm-acoes"><span class="mut">${esc(r.cor || 'sem agenciador')} · cad. ${dt(r.cad)} · atu. ${dt(r.atu)}</span>${r.link ? `<a href="${escUrl(r.link)}" target="_blank" rel="noopener">site</a>` : ''}${r.lat != null ? `<button class="copiar" type="button" data-vermapa="${esc(r.id)}">🗺 mapa</button>` : ''}${gmapsDe(r) ? `<a href="${escUrl(gmapsDe(r))}" target="_blank" rel="noopener">📍 Google</a>` : ''}</div></div></div>` })}
    <p class="status">Proprietário e contato aparecem só nos imóveis que você agenciou (aba Meus imóveis).</p></section>`;
}
/* FICHA-IMOVEL-GALERIA: fotos, titulo e descricao do anuncio do site (31/10/2026, pedido do Cleiton).
   Alta qualidade editada e marca d'agua padrao: em standby (Nicollas e William). Ate la, maior tamanho publicado no site. */
const GAL = { fotos: [], i: 0, ref: '', id: '', dados: null };
// fatia B2 (02/11/2026): fotos do anúncio na coleção galeria_fotos (1 doc por anúncio, partes <id>~2…), lidas só quando o corretor abre o anúncio
const GALF = {}, GALV = {};
function galFotos(id) {
  if (GALF[id] || !db) return GALF[id] || null;
  const col = db.collection('galeria_fotos'); GALF[id] = { carregando: true, p: [], f: [] };
  col.doc(id).get().then((s) => {
    if (!s.exists) { GALF[id] = { falta: true, p: [], f: [] }; galRedesenha(id); return; }
    const d = s.data() || {}, n = Number(d.partes) || 1;
    if (Array.isArray(d.s) && d.s.length) { // fotos-arquivos (02/11/2026): uma imagem por anúncio nos arquivos do painel; o banco guarda só o endereço e os recortes
      GALF[id] = { p: [], f: [], n: d.n || 0, carregando: true }; galRedesenha(id);
      Promise.all(d.s.filter((x) => x && /^\/_blob\/[0-9a-f]{32}$/.test(x.a || '') && Array.isArray(x.o)).map(galRecorta))
        .then((ll) => { GALF[id].p = [].concat(...ll); GALF[id].carregando = false; if (!GALF[id].p.length) GALF[id].falta = true; galRedesenha(id); });
      return;
    }
    GALF[id] = { p: (d.p || []).filter((x) => /^data:image\//.test(x)), f: (d.f || []).slice(), n: d.n || 0, carregando: n > 1 }; galRedesenha(id);
    if (n > 1) Promise.all(Array.from({ length: n - 1 }, (_, i) => col.doc(id + '~' + (i + 2)).get()))
      .then((ss) => { ss.forEach((x) => { if (x.exists) GALF[id].p.push(...((((x.data() || {}).p) || []).filter((y) => /^data:image\//.test(y)))); }); })
      .catch(() => {}).then(() => { GALF[id].carregando = false; galRedesenha(id); });
  }).catch(() => { GALF[id] = { falta: true, p: [], f: [] }; galRedesenha(id); });
  return GALF[id];
}
function galRecorta(x) {
  return new Promise((ok) => { const im = new Image(); const tm = setTimeout(() => { im.src = ''; ok([]); }, 20000);
    im.onload = () => { const out = [], w = im.naturalWidth; try { x.o.forEach((r) => { const y = Number(r[0]) || 0, h = Number(r[1]) || 0; if (!h) return; const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, y, w, h, 0, 0, w, h); out.push(c.toDataURL('image/jpeg', 0.85)); }); } catch (e) {} clearTimeout(tm); ok(out); };
    im.onerror = () => { clearTimeout(tm); ok([]); }; im.src = x.a; });
}
function galRedesenha(id) {
  const v = GALV[id] || (S.vitrine || []).find((x) => x.id === id);
  document.querySelectorAll('[data-galbloco]').forEach((el) => { if (el.dataset.galbloco === id && v) el.outerHTML = galeriaHTML(v); });
  if (GAL.id === id && document.getElementById('gal-vis') && GALF[id] && GALF[id].p.length) { GAL.dados = GALF[id].p; galDesenha(); }
}
function galUrl(f) { return /^https:\/\//.test(f || '') ? f : ''; } /* trocas-galeria-sem-cdn (vis-site-42, 28/11/2026) */ /* só endereço completo (Storage do site próprio); o CDN do site antigo saiu */
function galeriaHTML(v) {
  const g = (S.galeria || {})['i-' + v.id]; if (!g) return '';
  const F = g.f || []; const n = F.length; const ver = F.slice(0, 9);
  const m2 = m2De(v) != null ? ' · ' + m2Rot(v) : '';
  GALV[v.id] = v; const gf = n ? galFotos(v.id) : null;
  return `<div class="prop" data-galbloco="${esc(v.id)}"><div class="t">Fotos do anúncio <span class="mut peq">${n} foto${n === 1 ? '' : 's'}${m2}</span></div>
    ${g.t ? `<p style="margin:0 0 6px;font-weight:600">${esc(g.t)}</p>` : ''}
    ${n ? (() => { // ajustes-3 fatia B (02/11/2026): o artefato não carrega imagem de site de fora; as fotos abrem no site, e as miniaturas gravadas no banco (g.m, data:) aparecem quando existirem
      const site = v.link || galUrl(F[0]);
      if (gf && gf.p.length) { const tot = gf.carregando ? Math.max(gf.n || 0, gf.p.length) : gf.p.length, mini = gf.p.slice(0, 3);
        return `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:6px">${mini.map((x, i) => `<button type="button" class="b" data-gal="${esc(v.id)}|${i}" aria-label="Ver a foto ${i + 1} de ${tot}" style="padding:0;overflow:hidden;aspect-ratio:4/3;border-radius:6px;min-width:0"><img src="${esc(x)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></button>`).join('')}</div><div class="linha"><button type="button" class="b p" data-gal="${esc(v.id)}|0">📷 Ver as ${tot} fotos</button><a class="b" href="${escUrl(site)}" target="_blank" rel="noopener">Ver no site ↗</a>${gf.carregando ? '<span class="mut peq">carregando o restante…</span>' : ''}</div>`; }
      if (gf && gf.carregando) return `<div class="mut peq" style="margin-bottom:6px">Carregando as fotos…</div><div class="linha"><a class="b p" href="${escUrl(site)}" target="_blank" rel="noopener">📷 Ver as ${n} fotos no site</a></div>`;
      return `<div class="linha"><a class="b p" href="${escUrl(site)}" target="_blank" rel="noopener">📷 Ver as ${n} fotos no site</a></div>`; })() : '<p class="mut peq">Sem fotos lidas no site.</p>'}
    ${g.d ? `<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:600">Descrição do anúncio</summary><div class="peq" style="white-space:pre-line;margin-top:6px">${esc(g.d)}</div></details>` : ''}</div>`;
}
function galFecha() { const el = document.getElementById('gal-vis'); if (el) el.remove(); GAL.id = ''; GAL.dados = null; document.removeEventListener('keydown', galTecla); }
function galTecla(e) { if (e.key === 'Escape') galFecha(); else if (e.key === 'ArrowRight') galPasso(1); else if (e.key === 'ArrowLeft') galPasso(-1); }
function galPasso(n) { const t = GAL.dados ? GAL.dados.length : GAL.fotos.length; if (!t) return; GAL.i = (GAL.i + n + t) % t; galDesenha(); }
function galDesenha() {
  let el = document.getElementById('gal-vis');
  if (!el) { el = document.createElement('div'); el.id = 'gal-vis'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Fotos do anúncio');
    el.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.92);display:flex;flex-direction:column;color:#fff';
    document.body.appendChild(el); document.addEventListener('keydown', galTecla);
    let x0 = null; el.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) galPasso(dx < 0 ? 1 : -1); x0 = null; }, { passive: true });
    el.addEventListener('click', (e) => { const p = e.target.closest('[data-galp]'); if (p) { galPasso(Number(p.dataset.galp)); return; } if (e.target.closest('[data-galx]') || e.target === el) galFecha(); }); }
  const u = galUrl(GAL.fotos[GAL.i] || GAL.fotos[0]), src = GAL.dados && GAL.dados[GAL.i] ? GAL.dados[GAL.i] : u;
  el.innerHTML = `<div style="display:flex;align-items:center;gap:8px;padding:10px 12px;flex-wrap:wrap"><b style="flex:1;min-width:0">${esc(GAL.ref)} · foto ${GAL.i + 1} de ${GAL.dados ? GAL.dados.length : GAL.fotos.length}</b>
      <a href="${escUrl(u)}" target="_blank" rel="noopener" style="color:#fff;border:1px solid rgba(255,255,255,.5);border-radius:6px;padding:6px 10px;text-decoration:none;white-space:nowrap">Abrir no maior tamanho ↗</a>
      <button type="button" data-galx="1" aria-label="Fechar" style="background:none;border:1px solid rgba(255,255,255,.5);color:#fff;border-radius:6px;padding:6px 12px;font-size:16px">✕</button></div>
    <div style="flex:1;display:flex;align-items:center;justify-content:center;gap:6px;min-height:0;padding:0 6px 10px">
      <button type="button" data-galp="-1" aria-label="Anterior" style="background:rgba(255,255,255,.12);border:0;color:#fff;font-size:26px;width:40px;height:64px;border-radius:6px;flex:none">‹</button>
      <img src="${esc(src)}" alt="Foto ${GAL.i + 1} do anúncio ${esc(GAL.ref)}" style="max-width:calc(100% - 92px);max-height:100%;object-fit:contain;border-radius:4px">
      <button type="button" data-galp="1" aria-label="Próxima" style="background:rgba(255,255,255,.12);border:0;color:#fff;font-size:26px;width:40px;height:64px;border-radius:6px;flex:none">›</button></div>`;
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-gal]'); if (!b) return; const [id, i] = b.dataset.gal.split('|');
  const g = (S.galeria || {})['i-' + id]; if (!g || !(g.f || []).length) return; const v = (S.vitrine || []).find((x) => x.id === id) || {};
  const gf = GALF[id]; GAL.id = id; GAL.dados = gf && gf.p.length ? gf.p : null; GAL.fotos = gf && gf.f.length ? gf.f : g.f;
  GAL.i = Number(i) || 0; GAL.ref = v.ref || id; galDesenha(); });
function gavetaVitrine(id, v0) {
  const v = v0 || S.vitrine.find((x) => x.id === id); if (!v) return '';
  return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Imóvel"><div class="cab"><div><p class="mut peq" style="margin:0">${esc(v.fin || '')} · agenciado por ${esc(v.cor || '—')}</p><h3>${esc(v.ref)} · ${esc(v.tipo || '')}</h3></div><button class="b" type="button" data-fechar>Fechar</button></div>
    <div><span data-sens>${esc(v.end || '')}</span><div class="mut peq">${esc(v.bairro || '')} · ${esc(v.cidade || '')}</div></div>
    ${fatos(v)}
    ${galeriaHTML(v)}
    ${(() => { const e = S.prontos.has('empDocs') ? empCtx().empDoAnuncio.get(v.id) : null; return e ? `<div class="prop"><div class="t">Empreendimento</div><div class="linha"><button class="b" type="button" data-abre="emp:${esc(e.id)}">${esc(e.nome)}</button>${pillEmp(e.sit)}<span class="mut peq">${esc(e.construtora || '')}</span></div></div>` : ''; })()}
    ${v.comodos || v.cond_itens || v.posicao ? `<div class="peq">${v.comodos ? `<p><span class="mut">Cômodos:</span> ${esc(v.comodos.join(' · '))}</p>` : ''}${v.cond_itens ? `<p><span class="mut">Condomínio:</span> ${esc(v.cond_itens.join(' · '))}</p>` : ''}${v.posicao ? `<p><span class="mut">Posição solar:</span> ${esc(v.posicao.join(', '))}</p>` : ''}</div>` : ''}
    <div class="linha">${v.link ? `<a class="b p" href="${escUrl(v.link)}" target="_blank" rel="noopener">Ver anúncio no site</a>` : ''}${btnsMapa(v.id, v)}<span class="mut peq">Atualizado em ${dt(v.atu)}</span></div></div>`;
}

// ficha de Meus imóveis (ajustes-3, 02/11/2026): a mesma ficha da pesquisa, com os botões do agenciamento
function gavetaMeu(id) {
  const m = S.meus[id]; if (!m) return gavetaVitrine(id);
  const v = S.vitrine.find((x) => x.id === id) || { ...m, id, end: [m.logradouro || m.end, m.numero, m.complemento].filter(Boolean).join(', ') };
  const h = gavetaVitrine(id, v), k = h.lastIndexOf('</div>'); if (k < 0) return h;
  const u = ultimoAgenc(id), ev = eventosDe(id), pd = Object.entries(S.sol).filter(([sid, s]) => s.imovel_id === id && statusDe(sid, s) === 'pendente').length;
  const card = `<div class="linha acoes-imv" style="margin-top:4px"><button class="b" type="button" data-fotosimv="${esc(id)}">Adicionar fotos</button><span class="mut peq">${m.ativo ? 'Ativo no site' : 'Inativo no site'}${u && u.dias != null ? ' · agenciamento atualizado há ' + u.dias + ' dia' + (u.dias === 1 ? '' : 's') : ''}${pd ? ` · <b>${pd} pedido${pd > 1 ? 's' : ''} aguardando a diretoria</b>` : ''}</span></div>
    <div class="painel sec" id="secAgenc" style="gap:10px"><h2>Atualizar agenciamento</h2><p style="margin:0">${seloAgenc(id)}${seloDivulg(m)}</p>
      <form id="fMeu" class="form" data-id="${esc(id)}">
        <label class="c inteiro">O que foi feito<select id="agTipo">${TIPOS_AGENC.map((t) => `<option>${t}</option>`).join('')}</select></label>
        <label class="c inteiro">Resumo<textarea id="agTexto" placeholder="Digite ou toque no microfone do teclado para ditar. Ex.: falei com o proprietário, mantém o valor e libera visitas aos sábados"></textarea></label>
        <details class="inteiro" id="detAlt"><summary><b>Mudou algum dado?</b> <span class="mut peq">valor, condomínio, IPTU, áreas, quartos, situação, descrição ou proprietário</span></summary>
          <div class="form" style="margin-top:10px">${camposAlterar(m)}</div></details>
        <div class="inteiro linha"><button class="b p" type="submit">Salvar</button><button class="b" type="button" data-conversa="imv:${esc(id)}">✦ Registrar por conversa</button><span class="erro" id="eMeu"></span></div>
        <p class="inteiro peq mut" style="margin:0">Só conversa: vai para o histórico e conta para o prazo de ${PZ().agenc_limite_dias} dias. Mudou dado: ${TXT_UM_OK}</p>
      </form></div>
    <div class="painel"><h2>Histórico do agenciamento</h2><div class="hist" style="margin-top:10px">${ev.length ? ev.map((e) => `<div class="i"><div class="q">${dt(e.em)} · ${esc(e.tipo)}${e.origem === 'ia' ? ' · organizado com IA' : ''}${autorTxt(e) ? ' · ' + esc(autorTxt(e)) : ''}</div>${esc(e.texto)}</div>`).join('') : '<p class="mut">Nenhum registro ainda.</p>'}</div></div>`;
  return h.slice(0, k) + card + h.slice(k);
}
// salvar do card único: histórico sempre; solicitação só quando algum dado mudou (decisão do Cleiton, 05/11/2026)
async function salvarCardImovel(form) {
  const id = form.dataset.id, m = S.meus[id], err = document.getElementById('eMeu'); err.textContent = '';
  if (!m) return;
  const texto = val('agTexto'), tipo = val('agTipo'), alt = lerAlteracoes(m), nAlt = Object.keys(alt).length;
  if (!texto && !nAlt) { err.textContent = 'Escreva o resumo ou mude algum dado.'; return; }
  const motRet = motivoRetirada(alt, err); if (motRet === null) return;
  const em = agora().slice(0, 16), resumoAlt = Object.entries(alt).map(([k, x]) => `${ROT_ALT[k] || k}: ${k === 'descricao' ? 'nova descrição' : fmtAlt(k, x.de) + ' → ' + fmtAlt(k, x.para)}`).join('; ');
  let ped = null;
  if (nAlt) {
    ped = await pedirAlteracao({ imovel_id: id, ref: m.ref, alteracoes: alt, obs: [motRet, texto].filter(Boolean).join(' '), motivo_retirada: motRet || null, status: 'pendente', criado_em: agora(), corretor: S.info.slug || '', origem: 'card' });
    if (!ped) return;
  }
  const textoEv = [texto, ped ? ped.hist + ' (' + resumoAlt + ').' : ''].filter(Boolean).join(' ');
  const ok2 = await gravar(() => db.collection('eventos_agenciamento').doc('e-' + Date.now().toString(36)).set({ imovel_id: id, ref: m.ref || '', tipo, texto: textoEv, em, corretor: S.info.slug || '', origem: 'painel' }), ped ? ped.msg : 'Atualização registrada.');
  if (ped && !ok2) toast((ped.feito ? 'A alteração foi feita' : 'Pedido enviado à diretoria') + ', mas o histórico não foi gravado: registre a atualização de novo.');
  if (ok2 || nAlt) fechar();
}

// ---------- Solicitações ----------
function vSolic() {
  const L0 = Object.entries(S.sol).map(([id, s]) => ({ id, ...s, _st: statusDe(id, s), _em: s.enviado_em || s.criado_em }));
  const TIPO0 = { novo_imovel: 'cadastro de imóvel', fotos: 'fotos novas', alteracao: 'alteração', captacao: 'captação de imóvel', corretor_anunciante: 'corretor anunciante' }, ST0 = { rascunho: 'rascunho', pendente: 'aguardando aprovação', complemento: 'complementar', aprovada: 'aprovada', recusada: 'recusada', aplicada: 'aplicada', cancelada: 'cancelada' };
  const fS = BA.filtra(L0, qDe(), (r) => ({ txt: [r.ref, S.gestor && r._dono ? gNome(r._dono) : '', TIPO0[r.tipo || 'alteracao'], ST0[r._st] || r._st, r.obs, r.descricao, r.imovel, r.cliente_nome, ...Object.keys(r.alteracoes || {}), ...Object.values(r.dados || {}).map((v) => Array.isArray(v) ? v.join(' ') : v)].filter((x) => x != null).join(' · '), valores: [(r.dados || {}).valor], nums: { dorm: (r.dados || {}).dormitorios, vagas: (r.dados || {}).vagas } }));
  const L = fS.lista; qInfo(fS, 'solicitações');
  const TIPO = { novo_imovel: 'Cadastro de imóvel', fotos: 'Fotos novas', alteracao: 'Alteração', captacao: 'Captação de imóvel', corretor_anunciante: 'Corretor anunciante' };
  const resumo = (r) => r.tipo === 'corretor_anunciante' ? 'Lead de captação: ' + ((S.leads[r.lead_painel] || {}).nome || 'lead') : r.tipo === 'captacao' ? [r.imovel || r.ref || 'Imóvel captado', r.cliente_nome ? 'para ' + r.cliente_nome : ''].filter(Boolean).join(' · ') : r.tipo === 'novo_imovel' ? [[(r.dados || {}).tipo, (r.dados || {}).bairro].filter(Boolean).join(' em '), qtdN((r.fotos || []).length, 'foto'), qtdN((r.docs || []).length, 'documento'), r._st === 'rascunho' ? `faltam ${faltantes(r).length} itens` : ''].filter(Boolean).join(' · ') : r.tipo === 'fotos' ? qtdN((r.fotos || []).length, 'foto') : Object.keys(r.alteracoes || {}).map((k) => ROT_ALT[k] || k).join(', ') || (r.obs ? 'observação' : '—');
  const cols = [
    { k: '_em', l: 'Data', v: (r) => (S.ehDono || S.gestor ? (r._st === 'pendente' ? '1 ' : '0 ') : '') + (r._em || ''), h: (r) => dt(r._em) },   // varredura-r4 (P10): na diretoria, primeiro o que espera decisão
    { k: 'tipo', l: 'Tipo', v: (r) => TIPO[r.tipo || 'alteracao'], h: (r) => esc(TIPO[r.tipo || 'alteracao']) },
    { k: 'ref', l: 'Imóvel', h: (r) => `<span class="ref">${esc(r.ref || '—')}</span>` },
    { k: 'resumo', l: 'Conteúdo', ord: false, h: (r) => `<span class="peq">${esc(resumo(r))}</span>${autorLin(r)}` },
    { k: '_st', l: 'Situação', h: (r) => pillSit(r._st) },
  ];
  if (S.gestor && S.verComo === 'todos') cols.splice(1, 0, { k: '_dono', l: 'Corretor', v: (r) => gExib(r._dono || ''), h: (r) => `<span class="peq" style="white-space:normal">${esc(gExib(r._dono || '') || '—')}</span>` });
  const pend = L.filter((r) => r._st === 'pendente').length;
  return `<section class="sec"><div class="linha" style="justify-content:space-between"><h2>Solicitações</h2>${S.ehDono ? '' : '<button class="b p" type="button" id="novoImovel">+ Cadastrar imóvel</button>'}</div>
    ${S.ehDono || S.gestor ? `<div class="faixa-dono">Você está como diretoria: ${pend} pedido${pend === 1 ? '' : 's'} aguardando${pend && S.gestor ? ', no começo da lista' : ''}. Toque num pedido para ${S.gestor ? 'ver e decidir no painel do corretor' : 'aprovar ou recusar'}.</div>` : ''}
    ${tabela('sol', cols, L, { padrao: { c: '_em', d: -1 }, abre: (r) => 'sol:' + r.id, vazio: 'Nenhuma solicitação. Use "Cadastrar imóvel", "Solicitar alteração" ou "Adicionar fotos" em Meus imóveis.', cartao: (r) => `
      <div class="cm-l1"><span class="cm-nome">${esc(TIPO[r.tipo || 'alteracao'])} · <span class="ref">${esc(r.ref || '—')}</span></span><span class="cm-v">${pillSit(r._st)}</span></div>
      <div class="cm-lin">${S.gestor && S.verComo === 'todos' && r._dono ? `<b>${esc(gExib(r._dono))}</b> · ` : ''}${esc(resumo(r))} · ${dt(r._em)}</div>${autorLin(r, 'cm-lin mut peq')}` })}
    <p class="status">Imóvel novo só vai ao site com o OK do William ou do Nícollas. Para alterar ou tirar do site, basta o OK do corretor agenciador ou o de um dos dois.</p></section>`;
}

// ---------- Cadastro de imóvel novo, fotos e aprovação ----------
const naoTerreno = (d) => d.tipo !== 'Terreno';
const ehVenda = (d) => d.finalidade === 'Venda';
const ehLoc = (d) => d.finalidade === 'Locação anual';
const naoVenda = (d) => !!d.finalidade && d.finalidade !== 'Venda';
const temConjuge = (d) => /Casad|União/.test(d.p_estado_civil || '');
const temMatricula = (d) => /matrícula/.test(d.escritura || '');
// trocas-f3b: placa e áreas de lazer (16/11/2026)
const temPlaca = (d) => /^Sim/.test(d.placa || ''), semPlaca = (d) => /^Não é permitido/.test(d.placa || ''), lazerSim = (d) => /^Sim/.test(d.lazer || '');
const pareceCond = (d) => /Apartamento|Cobertura|condomínio|Sala|Terreno/.test(d.tipo || '') || !!String(d.condominio_nome || '').trim();
const SECOES = [
  ['Proprietário', [
    { k: 'p_nome', l: 'Nome completo', obr: 1 },
    { k: 'p_cpf', l: 'CPF (ou CNPJ)', inp: 'numeric', doc: 'cpfcnpj' },
    { k: 'p_celular', l: 'Celular com DDD', obr: 1, t: 'tel' },
    { k: 'p_email', l: 'E-mail', t: 'email' },
    { k: 'p_estado_civil', l: 'Estado civil', t: 'sel', op: ['Solteiro(a)', 'Casado(a)', 'União estável', 'Divorciado(a)', 'Separado(a)', 'Viúvo(a)', 'Pessoa jurídica'] },
    { k: 'p_conjuge_nome', l: 'Nome do cônjuge ou companheiro(a)', obr: temConjuge, se: temConjuge },
    { k: 'p_conjuge_cpf', l: 'CPF do cônjuge ou companheiro(a)', obr: temConjuge, se: temConjuge, inp: 'numeric', doc: 'cpf' },
    { k: 'p_endereco', l: 'Endereço residencial com CEP', rec: 1, w: 1 }, // 17/11/2026: recomendado, não obrigatório (decisão do Cleiton; PR #7)
    { k: 'p_rg', l: 'RG ou outro documento', rec: 1 },
    { k: 'p_profissao', l: 'Profissão' },
    { k: 'p_nascimento', l: 'Data de nascimento', t: 'date' },
    { k: 'p_nacionalidade', l: 'Nacionalidade' },
    { k: 'p_tel2', l: 'Outro telefone', t: 'tel', rec: 1 },
  ]],
  ['Imóvel', [
    { k: 'finalidade', l: 'Finalidade', obr: 1, t: 'sel', op: ['Venda', 'Locação anual', 'Temporada'] },
    { k: 'uso', l: 'Uso', obr: 1, t: 'sel', op: ['Residencial', 'Comercial'] },
    { k: 'tipo', l: 'Tipo', obr: 1, t: 'sel', op: ['Apartamento', 'Cobertura', 'Casa', 'Casa em condomínio', 'Geminado/Duplex', 'Terreno', 'Sala comercial', 'Loja', 'Galpão', 'Outro'] },
    { k: 'cep', l: 'CEP', obr: 1, inp: 'numeric' },
    { k: 'logradouro', l: 'Rua ou avenida', obr: 1 },
    { k: 'numero', l: 'Número', obr: 1 },
    { k: 'complemento', l: 'Unidade, bloco ou casa', obr: (d) => /Apartamento|Cobertura|Sala|condomínio|Geminado/.test(d.tipo || '') },
    { k: 'bairro', l: 'Bairro', obr: 1 },
    { k: 'cidade', l: 'Cidade', obr: 1, ph: 'Florianópolis' },
    { k: 'condominio_nome', l: 'Nome do condomínio, loteamento ou edifício', obr: (d) => /Apartamento|Cobertura|condomínio|Sala/.test(d.tipo || '') },
    // 2026-12-03 (Cleiton, caso NV-025: Bali Eco Residence, da EcoBuilding, dentro do Loteamento Pamplona): o empreendimento de casas
    // que fica DENTRO de um loteamento ou condomínio vai aqui; no site ele é o nome do empreendimento e o loteamento vai junto do endereço
    { k: 'empreendimento', l: 'Empreendimento das casas, quando fica dentro de um loteamento ou condomínio (ex.: Bali Eco Residence)' },
  ]],
  ['Características', [
    { k: 'dorm', l: 'Dormitórios', t: 'number', obr: naoTerreno },
    { k: 'suites', l: 'Suítes', t: 'number', obr: naoTerreno },
    { k: 'banh', l: 'Banheiros', t: 'number', obr: naoTerreno },
    { k: 'vagas', l: 'Vagas de garagem', t: 'number', obr: naoTerreno },
    { k: 'box', l: 'Identificação das vagas e do box' },
    { k: 'area_privativa', l: 'Área privativa (m²)', t: 'number', obr: naoTerreno },
    { k: 'area_total', l: 'Área total (m²)', t: 'number' },
    { k: 'area_terreno', l: 'Área do terreno (m²)', t: 'number', obr: (d) => /^(Casa|Terreno|Galpão)$/.test(d.tipo || '') },
    { k: 'cond_itens', l: 'Condomínio', t: 'multi', w: 1, op: ['Elevador', 'Gás central', 'Hobby box', 'Segurança 24h', 'Academia', 'Piscina', 'Fireplace', 'Portão eletrônico', 'Salão de festas', 'Sauna', 'SPA / Hidromassagem'] },
    { k: 'infra', l: 'Infraestrutura', t: 'multi', w: 1, op: ['Ar-condicionado', 'Hidromassagem', 'Área de serviço', 'Copa', 'Cozinha', 'Dependência de empregada', 'Despensa', 'Escritório', 'Móveis planejados', 'Churrasqueira', 'Piscina'] },
    { k: 'orientacao', l: 'Posição solar', t: 'multi', obr: naoTerreno, w: 1, op: ['Leste', 'Norte', 'Oeste', 'Sul'] },
    { k: 'padrao', l: 'Padrão', t: 'sel', op: ['Alto', 'Médio', 'Baixo'] },
    { k: 'conservacao', l: 'Conservação', t: 'sel', op: ['Excelente', 'Bom', 'Ruim'] },
    { k: 'mobilia', l: 'Mobília', t: 'sel', op: ['Mobiliado', 'Semimobiliado', 'Sem mobília'] },
    { k: 'situacao', l: 'Situação', t: 'sel', op: ['Usado', 'Novo', 'Na planta', 'Em construção'] },
    { k: 'ano', l: 'Ano de construção ou previsão de entrega', t: 'number' },
    { k: 'construtora', l: 'Construtora', obr: (d) => /planta|construção/i.test(d.situacao || ''), se: (d) => /planta|construção/i.test(d.situacao || '') },
    { k: 'ocupacao', l: 'Ocupação', t: 'sel', op: ['Desocupado', 'Ocupado pelo proprietário', 'Ocupado por inquilino'] },
    { k: 'diferenciais', l: 'Diferenciais do imóvel e do condomínio (vista, distância do mar, lazer…)', t: 'area', obr: 1, w: 1 },
  ]],
  ['Valores e condições', [
    { k: 'valor', l: (d) => d.finalidade === 'Venda' ? 'Valor de venda (R$)' : d.finalidade === 'Temporada' ? 'Valor da diária (R$)' : d.finalidade ? 'Valor do aluguel (R$)' : 'Valor (R$)', t: 'number', vlr: 1, obr: 1 },
    { k: 'condominio', l: 'Condomínio mensal (R$; 0 se não há)', t: 'number', vlr: 1, obr: 1 },
    { k: 'iptu', l: 'IPTU anual (R$)', t: 'number', vlr: 1, obr: 1 },
    { k: 'aceita', l: 'Aceita na negociação', t: 'multi', w: 1, se: ehVenda, op: ['Financiamento bancário', 'Parcelamento direto', 'Imóvel (permuta)', 'Veículo'] },
    { k: 'entrada_min', l: 'Entrada mínima (R$)', t: 'number', vlr: 1, se: ehVenda },
    { k: 'parcelas_max', l: 'Número máximo de parcelas', t: 'number', se: ehVenda },
    { k: 'pets', l: 'Aceita animais', t: 'sel', op: ['Sim', 'Não', 'A combinar'], se: naoVenda, obr: naoVenda },
    { k: 'garantias', l: 'Garantias que o proprietário aceita', t: 'multi', w: 1, se: ehLoc, obr: ehLoc, op: ['Título de capitalização', 'Fiador', 'Seguro fiança'] },
  ]],
  ['Documentação e regularidade', [
    { k: 'escritura', l: 'Situação do registro', t: 'sel', obr: 1, op: ['Escriturado com matrícula', 'Contrato particular ou cessão', 'Na planta (contrato com a construtora)'] },
    { k: 'matricula', l: 'Número da matrícula', obr: temMatricula, se: temMatricula },
    { k: 'cartorio', l: 'Ofício de registro de imóveis', obr: temMatricula, se: temMatricula },
    { k: 'inscricao_iptu', l: 'Inscrição imobiliária (IPTU)', obr: 1 },
    { k: 'averbacao', l: 'Construção averbada na matrícula', t: 'sel', obr: 1, op: ['Sim', 'Não', 'Não se aplica'] },
    { k: 'onus', l: 'Ônus, dívidas ou restrições conhecidas', t: 'area', w: 1 },
  ]],
  ['Placa e áreas de lazer', [
    // 2026-12-03 (Cleiton): placa e exclusividade em branco = não tem; não são cobradas nem contam como faltantes
    { k: 'placa', l: 'Placa da Vivere no imóvel', t: 'sel', op: ['Sim, já colocada', 'Ainda não', 'Não é permitido'] },
    { k: 'placa_data', l: 'Data em que a placa foi colocada', t: 'date', obr: temPlaca, se: temPlaca },
    { k: 'placa_motivo', l: 'Por que não pode ter placa', t: 'sel', obr: semPlaca, se: semPlaca, op: ['Proprietário não autoriza', 'Condomínio não permite', 'Outro motivo (explique nas observações)'] },
    { k: 'lazer', l: 'Condomínio, prédio ou loteamento com área de lazer', t: 'sel', obr: 1, op: ['Sim, tem área de lazer', 'Não tem área de lazer', 'Não é condomínio, prédio nem loteamento'] },
  ]],
  ['Agenciamento e visitas', [
    { k: 'exclusivo', l: 'Exclusividade (em branco = não)', t: 'sel', op: ['Sim', 'Não'] },
    { k: 'prazo_dias', l: 'Prazo da autorização (dias)', t: 'number', obr: (d) => d.exclusivo === 'Sim' },
    { k: 'comissao', l: 'Comissão acordada', obr: 1, ph: 'Venda: 6% · Locação: adm. 10% + 1 aluguel' },
    { k: 'chaves', l: 'Onde estão as chaves' },
    { k: 'horario_visita', l: 'Horário para visitas' },
    { k: 'contato_visita', l: 'Quem marca a visita (nome e telefone)' },
    { k: 'obs', l: 'Observações para a diretoria', t: 'area', w: 1 },
  ]],
];
const TIPOS_DOC = ['Autorização ou ficha de agenciamento assinada', 'Matrícula ou contrato de aquisição', 'Carnê ou certidão do IPTU', 'Documento do proprietário (RG ou CNH)', 'Boleto do condomínio', 'Outro'];
const docsObrig = (d) => TIPOS_DOC.slice(0, 4).concat(Number(d.condominio) > 0 ? [TIPOS_DOC[4]] : []);
const MIN_FOTOS = 8;
const MIN_FOTOS_LAZER = 3; // trocas-f3b
const nFotosAll = (n) => (n.fotos || []).length + (n.fotos_vivian || []).length;
const docsAll = (n) => [...(n.docs || []), ...(n.docs_vivian || [])];
const arrF = (x) => (Array.isArray(x) ? x : []);
const nLazer = (n) => arrF(n.fotos_lazer).length + arrF(n.fotos_lazer_vivian).length;
const nPlaca = (n) => arrF(n.foto_placa).length + arrF(n.foto_placa_vivian).length;
// trava do Aprovar (o envio passa): lazer sem as fotos, ou condomínio sem dizer se tem lazer
// 11/12/2026 (Cleiton): aprovação de diretor sobe ao site com a área de lazer pendente, desde que o essencial esteja certo;
// as pendências vão ao corretor com prazo de 48 h (mesma regra da Vivian e do banco, privado.cad_f3_trava)
function essenciaisSite(n) {
  const d = (n && n.dados) || {}, f = [], tipo = String(d.tipo || ''), terreno = /terreno/i.test(tipo), comercial = /sala|loja|galp/i.test(tipo);
  if (!tipo) f.push('tipo do imóvel'); if (!d.finalidade) f.push('finalidade'); if (!String(d.bairro || '').trim()) f.push('bairro');
  if (!String(d.logradouro || '').trim()) f.push('endereço'); if (!(Number(d.valor) > 0)) f.push('valor');
  if (!(Number(d.area_privativa) > 0) && !(terreno && Number(d.area_terreno || d.area_total) > 0)) f.push(terreno ? 'área do terreno' : 'área privativa');
  if (!terreno && !comercial && (d.dorm === undefined || d.dorm === null || d.dorm === '')) f.push('dormitórios');
  if (!String(d.p_nome || '').trim()) f.push('nome do proprietário'); if (!String(d.p_celular || '').trim()) f.push('celular do proprietário');
  if (nFotosAll(n) + ((n && n.fotos_drive) || []).length < 5) f.push('pelo menos 5 fotos');
  return f;
}
const travaAprovar = (n) => (travaLazer(n) && essenciaisSite(n).length ? `${travaLazer(n)}; e falta o essencial do site: ${essenciaisSite(n).join(', ')}` : '');
function textoPendencias48(n) {
  const f = faltantes(n).slice(0, 12); if (!f.length) return '';
  const p = new Date(Date.now() + 48 * 3600e3).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às');
  return `Aprovado para o site com pendências. Completem até ${p} (48 h): ${f.join('; ')}.`;
}
function travaLazer(n) { const d = (n && n.dados) || {}; if (lazerSim(d) && nLazer(n) < MIN_FOTOS_LAZER) return `faltam as fotos das áreas de lazer (${nLazer(n)} de ${MIN_FOTOS_LAZER})`; if (vazio_(d.lazer) && pareceCond(d)) return 'falta dizer se o condomínio, prédio ou loteamento tem área de lazer (e mandar as fotos)'; return ''; }
// quem decide cadastro novo (16/11/2026): Cleiton, William e Nicollas; fora do app (artefato do Cleiton) vale
const APROVADORES_CAD = ['cleiton', 'william', 'nicollas'];
const euPonte = () => { try { return (window.VIVERE_PONTE && window.VIVERE_PONTE.estado && window.VIVERE_PONTE.estado()) || null; } catch (e) { return null; } };
const podeDecidirCad = () => { const e = euPonte(); return !e || APROVADORES_CAD.includes(String(e.eu_corretor || '')); };
const rotulo = (c, d) => typeof c.l === 'function' ? c.l(d) : c.l;
const vazio_ = (v) => v == null || v === '' || (Array.isArray(v) && !v.length);
const SITUACOES = { rascunho: 'Rascunho', complemento: 'Complementar', pendente: 'Aguardando aprovação', aprovada: 'Aprovada', aplicada: 'Aplicada no site', recusada: 'Recusada', cancelada: 'Cancelada' };
// Status vem da decisão da diretoria (coleção que só a diretoria grava); o corretor só põe rascunho, pendente ou cancelada.
// retirada do site: o próprio agenciador tira na hora (26/12/2026); pedido que ficou pendente, Cleiton, William ou Nícollas aprovam e o banco aplica
const ehRetirada = (s) => !!s && !s.tipo && ((s.alteracoes || {}).situacao || {}).para === 'Inativo';
function statusDe(id, s) {
  const dc = S.decisoes[id];
  if (s.status === 'cancelada') return 'cancelada';
  // Pedido de complemento: volta a "aguardando" quando o corretor reenviar depois da decisão.
  if (dc && dc.status === 'complemento') return s.status === 'pendente' && (s.enviado_em || '') > (dc.em || '') ? 'pendente' : 'complemento';
  if (dc && dc.status) return dc.status;
  return ['rascunho', 'pendente', 'cancelada'].includes(s.status) ? s.status : 'pendente';
}
const pillSit = (st) => `<span class="pill ${st === 'aplicada' || st === 'aprovada' ? 'ok' : st === 'recusada' || st === 'complemento' ? 'alta' : st === 'pendente' ? 'media' : ''}">${esc(SITUACOES[st] || st)}</span>`;

function faltantes(n) {
  const d = n.dados || {}, out = [];
  for (const [, campos] of SECOES) for (const c of campos) {
    if (c.se && !c.se(d)) continue;
    const ob = typeof c.obr === 'function' ? c.obr(d) : !!c.obr;
    if (ob && vazio_(d[c.k])) out.push(rotulo(c, d));
  }
  const fotos = nFotosAll(n);
  if (fotos < MIN_FOTOS) out.push(`Fotos (${fotos} de ${MIN_FOTOS})`);
  const tem = new Set(docsAll(n).map((x) => x.tipo));
  for (const t of docsObrig(d)) if (!tem.has(t)) out.push('Documento: ' + t);
  if (temPlaca(d) && !nPlaca(n)) out.push('Foto da placa');
  if (lazerSim(d) && nLazer(n) < MIN_FOTOS_LAZER) out.push(`Fotos das áreas de lazer (${nLazer(n)} de ${MIN_FOTOS_LAZER})`);
  if (!(n.descricao || '').trim() && !n.pede_descricao) out.push('Descrição do anúncio');
  return out;
}
function totalObrig(n) {
  const d = n.dados || {}; let t = 0;
  for (const [, campos] of SECOES) for (const c of campos) { if (c.se && !c.se(d)) continue; if (typeof c.obr === 'function' ? c.obr(d) : c.obr) t++; }
  return t + 1 + docsObrig(d).length + 1 + (temPlaca(d) ? 1 : 0) + (lazerSim(d) ? 1 : 0);
}
function campoHTML(c, d) {
  const id = 'c_' + c.k, v = d[c.k], l = esc(rotulo(c, d)), ob = (typeof c.obr === 'function' ? c.obr(d) : c.obr) ? ' *' : '';
  const cls = 'c' + (c.w ? ' inteiro' : '');
  if (c.t === 'sel') return `<label class="${cls}">${l}${ob}<select id="${id}" data-campo="${c.k}"><option value="">Escolha</option>${c.op.map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
  if (c.t === 'multi') return `<div class="${cls}"><span>${l}${ob}</span><div class="opcoes">${c.op.map((o, i) => `<label><input type="checkbox" id="${id}_${i}" data-multi="${c.k}" value="${esc(o)}" ${(v || []).includes(o) ? 'checked' : ''}>${esc(o)}</label>`).join('')}</div></div>`;
  if (c.t === 'area') return `<label class="${cls}">${l}${ob}<textarea id="${id}" data-campo="${c.k}" rows="3">${esc(v || '')}</textarea></label>`;
  if (c.vlr) return `<label class="${cls}">${l}${ob}<input id="${id}" data-campo="${c.k}" ${VLR} value="${esc(fmtVlr(v))}" placeholder="${esc(c.ph || '')}"></label>`;
  return `<label class="${cls}">${l}${ob}<input id="${id}" data-campo="${c.k}"${/^(logradouro|numero|complemento|comissao)$/.test(c.k) ? ' data-sens' : ''} type="${c.t === 'number' ? 'number' : c.t || 'text'}" ${c.t === 'number' ? 'step="any" inputmode="decimal"' : c.inp ? `inputmode="${c.inp}"` : ''}${c.doc ? ` data-doc="${c.doc}" maxlength="${c.doc === 'cpf' ? 14 : 18}" autocomplete="off"` : ''} value="${esc(c.doc ? fmtDoc(v, c.doc) : v ?? '')}" placeholder="${esc(c.ph || '')}"></label>`;
}
// trocas-bloco3-form (187): campos raros recolhidos, abrem num toque; abertos quando já têm valor
function secCampos(campos, d) {
  const vis = campos.filter((c) => !c.se || c.se(d)), rec = vis.filter((c) => c.rec);
  let h = vis.filter((c) => !c.rec).map((c) => campoHTML(c, d)).join('');
  if (rec.length) h += `<details class="rec-campos"${rec.some((c) => !vazio_(d[c.k])) || (S.novo && S.novo.recAberto) ? ' open' : ''}><summary>${esc(rec.map((c) => rotulo(c, d)).join(' e '))} (opcional)</summary><div class="form">${rec.map((c) => campoHTML(c, d)).join('')}</div></details>`;
  return h;
}
// trocas-bloco3-form (185): CPF 000.000.000-00 e CNPJ 00.000.000/0000-00; texto com letras fica como está
function fmtDoc(v, modo) {
  const s = String(v ?? ''); if (/[a-z]/i.test(s)) return s;
  const d = s.replace(/\D/g, '').slice(0, modo === 'cpf' ? 11 : 14);
  if (d.length <= 11) return d.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4');
  return d.replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/^(\d{2})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3/$4').replace(/\/(\d{4})(\d)/, '/$1-$2');
}
const htmlFotos = (fotos, rem) => fotos.length ? `<div class="fotos">${fotos.map((f, i) => `<figure><img src="${esc('/_blob/' + f.id)}" alt="Foto ${i + 1}" loading="lazy">${i === 0 ? '<span class="pill ok capa">Capa</span>' : ''}${rem ? `<button type="button" data-remfoto="${i}" aria-label="Remover foto ${i + 1}">×</button>${i ? `<button type="button" class="fcapa" data-capa="${i}" aria-label="Usar como capa">★</button>` : ''}` : ''}</figure>`).join('')}</div>` : '<p class="mut peq">Nenhuma foto ainda.</p>';
const htmlDocs = (docs, rem) => docs.length ? `<div class="hist">${docs.map((x, i) => `<div class="i"><div class="q">${esc(x.tipo)}</div><a href="${escUrl('/_blob/' + x.id)}" target="_blank" rel="noopener">${esc(x.nome || 'arquivo')}</a>${rem ? ` <button class="copiar" type="button" data-remdoc="${i}">Remover</button>` : ''}</div>`).join('')}</div>` : '<p class="mut peq">Nenhum documento ainda.</p>';

function progressoHTML(n) {
  const f = faltantes(n), tot = totalObrig(n), pct = Math.max(0, Math.round((1 - f.length / tot) * 100));
  return `<div class="barra-prog" aria-label="Cadastro ${pct}% completo"><i style="width:${pct}%"></i></div>
    <p class="peq" style="margin:6px 0 0"><b>${pct}% completo</b>${f.length ? ` · faltam ${f.length} itens (os campos com * são essenciais; dá para enviar assim mesmo, mas a diretoria pode pedir o complemento)` : ' · completo'}</p>
    ${f.length ? `<details><summary>Ver o que falta</summary><p class="falta">${f.map(esc).join(' · ')}</p></details>` : ''}`;
}
function gavetaNovoImovel() {
  const n = S.novo, d = n.dados;
  return `<div class="gaveta larga" role="dialog" aria-modal="true" aria-label="Cadastrar imóvel">
    <div class="cab"><div><p class="mut peq" style="margin:0">Cadastro de imóvel · vai para aprovação antes de ir ao site</p><h3>${esc(d.tipo || 'Imóvel novo')}${d.bairro ? ' · ' + esc(d.bairro) : ''}</h3></div><button class="b" type="button" data-fechar>Fechar</button></div>
    ${n.status_atual === 'complemento' && (S.decisoes[n.id] || {}).resposta ? `<div class="faixa-dono"><b>A diretoria pediu:</b> ${esc(S.decisoes[n.id].resposta)}</div>` : ''}
    ${soVerOutro() ? AVISO_VER_FORM : S.gestor ? gestorFormHTML(n) : ''}
    ${soVerOutro() || (S.gestor && n.criado_em && !gestorPodeEditar(n)) ? '' : coagFormHTML(n)}
    <div class="painel" id="progNovo">${progressoHTML(n)}</div>
    <p class="peq mut" style="margin:0">🎤 Dica: toque no microfone do teclado para ditar os campos. <button class="copiar" type="button" data-voz="">Como funciona e o que vem por aí</button></p>
    <form id="fNovo" class="sec" novalidate>
      ${SECOES.map(([t, campos]) => `<fieldset class="sec-f"><legend>${t}</legend><div class="form">${secCampos(campos, d)}</div></fieldset>`).join('')}
      <fieldset class="sec-f"><legend>Fotos do anúncio</legend>
        <p class="peq mut" style="margin:0">Mínimo de ${MIN_FOTOS} fotos, na horizontal e com boa luz. A primeira é a capa (★ troca a capa).</p>
        <div id="listaFotos">${htmlFotos(n.fotos || [], true)}</div>
        <div class="linha"><label class="b" for="upFotos">+ Adicionar fotos</label><input id="upFotos" type="file" accept="image/*" multiple hidden><label class="b p" for="camFotos">📷 Tirar fotos</label><input id="camFotos" type="file" accept="image/*" capture="environment" hidden></div>
      </fieldset>
      ${lazerSim(d) || temPlaca(d) || (vazio_(d.lazer) && pareceCond(d)) ? `<fieldset class="sec-f"><legend>Fotos das áreas de lazer e da placa</legend>
        <p class="peq mut" style="margin:0">${lazerSim(d) ? `Áreas de lazer e de uso comum: pelo menos ${MIN_FOTOS_LAZER} fotos (piscina, salão, academia, playground, fachada, hall…). Sem elas o cadastro não é aprovado. ` : vazio_(d.lazer) ? 'Diga acima se o condomínio, prédio ou loteamento tem área de lazer. ' : ''}${temPlaca(d) ? 'Placa: uma foto da placa colocada.' : ''} Pelo WhatsApp, é só mandar à Vivian dizendo se são do lazer ou da placa.</p>
        ${lazerSim(d) ? `<p class="peq" style="margin:8px 0 0"><b>Áreas de lazer</b> · <span id="nLazer">${nLazer(n)}</span> de ${MIN_FOTOS_LAZER}${(n.fotos_lazer_vivian || []).length ? ` (${n.fotos_lazer_vivian.length} pela Vivian)` : ''}</p><div id="listaLazer">${htmlFotosX(n.fotos_lazer || [], 'remlazer')}</div>
        <div class="linha"><label class="b" for="upLazer">+ Fotos do lazer</label><input id="upLazer" type="file" accept="image/*" multiple hidden><label class="b" for="camLazer">📷 Tirar</label><input id="camLazer" type="file" accept="image/*" capture="environment" hidden></div>` : ''}
        ${temPlaca(d) ? `<p class="peq" style="margin:8px 0 0"><b>Placa</b> · <span id="nPlaca">${nPlaca(n) ? nPlaca(n) + ' foto(s)' : 'sem foto'}</span>${(n.foto_placa_vivian || []).length ? ' (pela Vivian)' : ''}</p><div id="listaPlaca">${htmlFotosX(n.foto_placa || [], 'remplaca')}</div>
        <div class="linha"><label class="b" for="upPlaca">+ Foto da placa</label><input id="upPlaca" type="file" accept="image/*" hidden><label class="b" for="camPlaca">📷 Tirar</label><input id="camPlaca" type="file" accept="image/*" capture="environment" hidden></div>` : ''}
      </fieldset>` : ''}
      <fieldset class="sec-f"><legend>Documentos da captação</legend>
        <p class="peq mut" style="margin:0">Obrigatórios: ${docsObrig(d).map(esc).join(' · ')}.</p>
        <div id="listaDocs">${htmlDocs(n.docs || [], true)}</div>
        <div class="linha"><select id="tipoDoc" aria-label="Tipo do documento">${TIPOS_DOC.map((t) => `<option>${esc(t)}</option>`).join('')}</select><label class="b" for="upDocs">+ Anexar</label><input id="upDocs" type="file" accept="image/*,application/pdf" multiple hidden></div>
      </fieldset>
      <fieldset class="sec-f"><legend>Descrição do anúncio</legend>
        <textarea id="c_descricao" data-raiz="descricao" rows="10" placeholder="Escreva a descrição ou use o botão para gerar um rascunho">${esc(n.descricao || '')}</textarea>
        <div class="linha"><button class="b" type="button" data-ia="c_descricao">${iaDesc() ? '✦ Gerar descrição com IA' : 'Pedir a descrição à Vivere'}</button><span class="mut peq" id="iaStatus">${n.pede_descricao ? 'A Vivere vai escrever a descrição na aprovação.' : ''}</span></div>
      </fieldset>
      <div class="linha"><button class="b" type="button" id="salvarRasc">Salvar rascunho</button><button class="b p" type="button" id="enviarNovo">${n.status_atual === 'complemento' ? 'Reenviar com o complemento' : 'Enviar para aprovação'}</button><span class="mut peq" id="rascInfo">${rascTexto(n)}</span><span class="erro" id="eNovo"></span></div>
    </form></div>`;
}
function gavetaFotosImv() {
  const n = S.novo, m = S.meus[n.imovel_id] || {};
  return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Adicionar fotos">
    <div class="cab"><div><p class="mut peq" style="margin:0">Fotos novas · vão para aprovação</p><h3>${esc(m.ref || '')} · ${esc(m.bairro || '')}</h3></div><button class="b" type="button" data-fechar>Fechar</button></div>
    ${soVerOutro() ? AVISO_VER_FORM : S.gestor ? AVISO_GESTOR_FORM : ''}
    <div id="listaFotos">${htmlFotos(n.fotos || [], true)}</div>
    <div class="linha"><label class="b" for="upFotos">+ Escolher fotos</label><input id="upFotos" type="file" accept="image/*" multiple hidden><label class="b p" for="camFotos">📷 Tirar fotos</label><input id="camFotos" type="file" accept="image/*" capture="environment" hidden></div>
    <p class="peq mut" style="margin:0">Escolher fotos abre a galeria, os arquivos e o Google Drive do celular; no computador, as pastas do computador. Tirar fotos abre a câmera.</p>
    <label class="c">Observação (ex.: substituir as fotos antigas da sala)<textarea id="fotosObs">${esc(n.obs || '')}</textarea></label>
    <div class="linha"><button class="b p" type="button" id="enviarFotos">${n.status_atual === 'complemento' ? 'Reenviar com o complemento' : 'Enviar para aprovação'}</button><span class="erro" id="eNovo"></span></div></div>`;
}
function novoRegistro(tipo, extra = {}) {
  return { id: (tipo === 'fotos' ? 'f-' : 'c-') + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), tipo, dados: {}, fotos: [], docs: [], descricao: '', pede_descricao: false, ...extra };
}
async function gravarNovo(status, silencioso) {
  if (soVerOutro()) { if (!silencioso) toast('Só leitura: você está vendo o painel de outro corretor. Volte ao seu painel para cadastrar.'); return false; }
  if (S.gestor && !gestorPodeGravar(S.novo, silencioso)) return false;
  const n = S.novo; if (!n) return false;
  // Pedido devolvido para complemento: os salvamentos intermediários mantêm a situação de complemento (o corretor reenvia no botão).
  if ((status === 'rascunho' || status === 'complemento_rascunho') && n.status_atual === 'complemento') status = 'pendente_rasc';
  const d = n.dados || {};
  const doc = {
    tipo: n.tipo, status: status === 'pendente_rasc' ? (n.status_orig || 'pendente') : status === 'complemento_rascunho' ? 'rascunho' : status, dados: d, fotos: n.fotos || [], docs: n.docs || [], fotos_lazer: n.fotos_lazer || [], foto_placa: n.foto_placa || [], descricao: n.descricao || '', pede_descricao: !!n.pede_descricao,
    descricao_origem: n.descricao_origem || '', obs: n.obs || '', corretor: S.gestor ? n.agenciador : S.info.slug || '', coagenciador: (n.coagenciador && n.coagenciador.id && n.coagenciador.id !== (S.gestor ? n.agenciador : S.info.slug)) ? n.coagenciador : null, atualizado_em: agora(),
    ref: n.tipo === 'fotos' ? (S.meus[n.imovel_id] || {}).ref || '' : [d.tipo, d.bairro].filter(Boolean).join(' · ') || 'Imóvel novo',
    imovel_id: n.imovel_id || '', criado_em: n.criado_em || agora(), faltantes: n.tipo === 'novo_imovel' ? faltantes(n) : [],
  };
  if (S.gestor) { n.feito_por = n.feito_por || { uid: S.uid, nome: S.info.nome || S.info.curto || 'Diretoria', painel: S.info.slug || '', em: agora() }; n.agFixo = true; const sa = document.getElementById('nvAgenciador'); if (sa) sa.disabled = true; }
  if (n.feito_por) {   // trocas-bloco3-fatiaB: o registro acompanha o documento, também quando o corretor continua
    const novoLog = status === 'pendente' || !silencioso || !(n.log || []).length;
    doc.feito_por = n.feito_por; doc.log = (n.log || []).concat(novoLog ? [{ quem: S.info.nome || S.info.slug || '', em: agora(), acao: status === 'pendente' ? 'enviou para aprovação' : 'salvou o rascunho' }] : []); n.log = doc.log;
  }
  if (status === 'pendente') doc.enviado_em = agora(); else if (n.enviado_em) doc.enviado_em = n.enviado_em;
  n.criado_em = doc.criado_em;
  const fn = () => S.gestor ? window.VIVERE_PONTE.gravarSolEm(n.agenciador, n.id, doc) : db.collection('solicitacoes').doc(n.id).set(doc);
  if (silencioso) { try { await fn(); n.salvoEm = Date.now(); n.erroSalvar = false; pintaRasc(n); return true; } catch (e) { n.erroSalvar = true; pintaRasc(n); toast('Não foi possível salvar o rascunho.'); return false; } }
  const okMsg = status === 'pendente' ? (S.gestor ? `Enviado para aprovação em nome de ${gExib(n.agenciador)}.` : 'Enviado para aprovação.') : 'Rascunho salvo.';
  const ok = S.gestor ? await (async () => { try { await fn(); toast(okMsg); return true; } catch (e) { toast('Não foi possível gravar: ' + ((e && e.message) || 'erro')); return false; } })() : await gravar(fn, okMsg);
  if (ok) { n.salvoEm = Date.now(); n.erroSalvar = false; pintaRasc(n); }
  return ok;
}
// trocas-bloco3-form (184): onde a pessoa vê que o rascunho está guardado
function rascTexto(n) {
  if (S.gestor && !(n.tipo === 'novo_imovel' && n.agenciador && (!n.criado_em || gestorPodeEditar(n)))) return n.tipo === 'novo_imovel' && !n.agenciador ? 'Escolha o agenciador para salvar' : 'Não fica salvo no painel do gestor';
  if (soVerOutro()) return 'Só leitura: painel de outro corretor';
  if (n.erroSalvar) return 'Rascunho não salvo: confira a internet';
  const t = n.salvoEm || (n.atualizado_em ? Date.parse(n.atualizado_em) : 0);
  return t ? 'Rascunho salvo às ' + new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : 'O rascunho se salva sozinho enquanto você digita';
}
function pintaRasc(n) { const el = document.getElementById('rascInfo'); if (el && S.novo === n) el.textContent = rascTexto(n); }
function novoTemConteudo(n) {
  return Object.entries(n.dados || {}).some(([k, v]) => k !== 'cidade' && !vazio_(v)) || ['fotos', 'docs', 'fotos_lazer', 'foto_placa'].some((k) => (n[k] || []).length) || !!String(n.descricao || '').trim() || !!String(n.obs || '').trim();
}
async function comprimir(file) {
  if (!/^image\//.test(file.type) || file.size < 900000) return file;
  try {
    const bmp = await createImageBitmap(file); const max = 2560, s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86)); return b || file;
  } catch (e) { return file; }
}
async function enviarArquivos(files, destino, tipoDoc) {
  if (S.gestor && !gestorPodeGravar(S.novo)) return;
  if (S.gestor) { S.novo.agFixo = true; const sa = document.getElementById('nvAgenciador'); if (sa) sa.disabled = true; }   // o agenciador trava já no início do envio
  if (!S.assets) { toast('Envio de arquivos indisponível neste acesso. Fale com a diretoria.'); return; }
  const err = document.getElementById('eNovo'); if (err) err.textContent = '';
  let n = 0;
  for (const f of files) {
    toast(`Enviando ${++n} de ${files.length}…`);
    try {
      const b = await comprimir(f);
      const r = await S.assets.upload(b, { type: b.type || f.type, painel: S.gestor ? S.novo.agenciador : undefined });
      const item = { id: r.id, nome: f.name, tam: r.sizeBytes };
      if (destino === 'fotos') S.novo.fotos.push(item); else if (destino === 'lazer') (S.novo.fotos_lazer || (S.novo.fotos_lazer = [])).push(item); else if (destino === 'placa') (S.novo.foto_placa || (S.novo.foto_placa = [])).push(item); else S.novo.docs.push({ ...item, tipo: tipoDoc });
    } catch (e) { if (err) err.textContent = `Não foi possível enviar ${f.name}: ${e && (e.code || e.message) || 'erro'}.`; }
  }
  await gravarNovo(S.novo.status_atual === 'complemento' ? 'complemento_rascunho' : 'rascunho', true);
  atualizarArquivos(); toast('Arquivos guardados no rascunho.');
}
function atualizarArquivos() {
  const lf = document.getElementById('listaFotos'); if (lf) lf.innerHTML = htmlFotos(S.novo.fotos || [], true);
  const ld = document.getElementById('listaDocs'); if (ld) ld.innerHTML = htmlDocs(S.novo.docs || [], true);
  const ll = document.getElementById('listaLazer'); if (ll) ll.innerHTML = htmlFotosX(S.novo.fotos_lazer || [], 'remlazer');
  const lp = document.getElementById('listaPlaca'); if (lp) lp.innerHTML = htmlFotosX(S.novo.foto_placa || [], 'remplaca');
  const cl = document.getElementById('nLazer'); if (cl) cl.textContent = nLazer(S.novo);
  const cp = document.getElementById('nPlaca'); if (cp) cp.textContent = nPlaca(S.novo) ? nPlaca(S.novo) + ' foto(s)' : 'sem foto';
  const pg = document.getElementById('progNovo'); if (pg) pg.innerHTML = progressoHTML(S.novo);
}
function textoParaIA(d, m) {
  const base = m ? { tipo: m.tipo, finalidade: m.fin, bairro: m.bairro, cidade: m.cidade, area_privativa: m.area, dormitorios: m.dorm, suites: m.suites, banheiros: m.banh, vagas: m.vagas, itens: [...(m.comodos || []), ...(m.cond_itens || [])], descricao_atual: m.descricao }
    : Object.fromEntries(Object.entries(d).filter(([k, v]) => !/^p_|^(cep|numero|complemento|matricula|cartorio|inscricao_iptu|onus|chaves|horario_visita|contato_visita|comissao|prazo_dias|obs|condominio|iptu|entrada_min|parcelas_max)$/.test(k) && !vazio_(v)));
  return `Você redige descrições de anúncios da Vivere Imóveis Selecionados, imobiliária de Florianópolis.
Siga o estilo da casa:
- 1ª linha: título curto com exclamação, no formato "Apartamento à venda em Kobrasol!" (use a finalidade: à venda, para locação anual, para temporada).
- Depois, três parágrafos: (1) apresentação e localização, sem número da rua; (2) o imóvel: área privativa, dormitórios e suítes com dois dígitos (03 suítes, 02 vagas), ambientes e acabamento; (3) condomínio, lazer e diferenciais.
- Última linha fixa: "Agende uma visita com um dos consultores VIVERE e venha conhecer este imóvel único!"
- Português do Brasil, tom elegante e direto, sem exageros e sem emojis.
- Use só os dados abaixo. Não invente nada. Não cite proprietário, valores de condomínio ou IPTU, nem endereço com número.
Responda só com o texto do anúncio.

Dados do imóvel (JSON):
${JSON.stringify(base)}`;
}
// 22/11/2026 (F3 do agenciamento pelo celular): no app (sem S.ia) a descrição sai pela painel-ia (ponte ia.texto, 30 por dia)
function iaDesc() { return S.ia || (S.iaApp && S.iaApp.texto ? (p, op) => S.iaApp.texto(p, { tipo: 'descricao', signal: op && op.signal }) : null); }
async function gerarIA(alvo) {
  const ta = document.getElementById(alvo), st = document.getElementById('iaStatus') || document.getElementById('eAlt');
  const ia = iaDesc();
  if (!ia) {
    if (S.novo) { S.novo.pede_descricao = true; await gravarNovo('rascunho', true); atualizarArquivos(); }
    if (st) st.textContent = 'Pedido registrado: a Vivere vai escrever a descrição na aprovação.';
    if (!S.novo) { ta.value = (ta.value ? ta.value + '\n\n' : '') + '[Pedido: a Vivere escreve a descrição]'; }
    return;
  }
  const m = S.aberto && (S.aberto.tipo === 'alt' || S.aberto.tipo === 'meu') ? S.meus[S.aberto.id] : null;
  if (st) st.textContent = 'Gerando o rascunho…';
  try {
    const r = await ia(textoParaIA(S.novo ? S.novo.dados : {}, m), { modelTier: 'default', onText: ({ text }) => { ta.value = text; } });
    ta.value = r.text.trim();
    if (!ta.value) throw Object.assign(new Error('vazio'), { code: 'unavailable' });
    if (S.novo) { S.novo.descricao = ta.value; S.novo.descricao_origem = 'ia'; S.novo.pede_descricao = false; await gravarNovo('rascunho', true); atualizarArquivos(); }
    const u = !S.ia && S.iaApp && S.iaApp.ultimo;
    if (st) st.textContent = 'Rascunho gerado. Revise antes de enviar: a diretoria aprova o texto.' + (u && u.usados ? ` Descrições hoje: ${u.usados} de ${u.limite}.` : '');
  } catch (e) {
    if (st) st.textContent = e && e.code === 'rate_limited' ? (!S.ia ? `Você usou as ${e.limite || 30} descrições com IA de hoje. Amanhã libera de novo; até lá, escreva o texto ou peça à Vivere.` : 'Limite de uso da IA atingido agora. Tente mais tarde ou escreva o texto.') : 'Não foi possível gerar agora. Escreva o texto ou tente mais tarde.';
  }
}

// ---------- trocas-f3b: fotos de lazer e placa, pasta do Drive e arquivos da Vivian (16/11/2026) ----------
function htmlFotosX(fotos, attr) {
  return fotos.length ? `<div class="fotos">${fotos.map((f, i) => `<figure><img src="${esc('/_blob/' + f.id)}" alt="Foto ${i + 1}" loading="lazy">${attr ? `<button type="button" data-${attr}="${i}" aria-label="Remover foto ${i + 1}">×</button>` : ''}</figure>`).join('')}</div>` : '';
}
function blocoPlacaLazer(s) {
  const d = s.dados || {}, L = [];
  if (!vazio_(d.placa)) L.push(`<div><span>Placa da Vivere no imóvel</span><b>${esc(d.placa)}${temPlaca(d) && d.placa_data ? ' em ' + esc(String(d.placa_data).split('-').reverse().join('/')) : ''}${semPlaca(d) && d.placa_motivo ? ' · ' + esc(d.placa_motivo) : ''}${temPlaca(d) ? ` · ${nPlaca(s) ? nPlaca(s) + ' foto(s)' : 'sem foto'}` : ''}</b></div>`);
  if (!vazio_(d.lazer)) L.push(`<div><span>Área de lazer</span><b>${esc(d.lazer)}${lazerSim(d) ? ` · ${nLazer(s)} de ${MIN_FOTOS_LAZER} fotos` : ''}</b></div>`);
  const tr = travaLazer(s);
  if (!L.length && !tr) return '';
  const fotos = [...(s.fotos_lazer || []), ...(s.foto_placa || [])];
  return `<div class="painel"><h2>Placa e áreas de lazer</h2>${tr ? `<p class="falta" style="margin:6px 0 0">${esc(tr.charAt(0).toUpperCase() + tr.slice(1))}</p>` : ''}${L.length ? `<div class="fatos" style="margin-top:10px">${L.join('')}</div>` : ''}${fotos.length ? `<div style="margin-top:10px">${htmlFotosX(fotos, '')}</div>` : ''}</div>`;
}
function blocoDriveVivian(id, s) {
  const cd = (S.cadDrive || {})[id] || null;
  const url = cd && /^https:\/\/drive\.google\.com\//.test(String(cd.url || '')) ? cd.url : '';
  const arqs = cd && Array.isArray(cd.arquivos) && cd.arquivos.length ? cd.arquivos.map((a) => `<div class="i"><div class="q">${esc(a.sub || '')}</div>${esc(a.nome || '')}</div>`) : [];
  if (!arqs.length) {
    const nf = (s.fotos_vivian || []).length, nl = (s.fotos_lazer_vivian || []).length, np = (s.foto_placa_vivian || []).length;
    if (nf) arqs.push(`<div class="i"><div class="q">Fotos do anúncio</div>${nf} foto(s)</div>`);
    if (nl) arqs.push(`<div class="i"><div class="q">Áreas de lazer</div>${nl} foto(s)</div>`);
    if (np) arqs.push(`<div class="i"><div class="q">Placa</div>${np} foto(s)</div>`);
    (s.docs_vivian || []).forEach((x) => arqs.push(`<div class="i"><div class="q">${esc(x.tipo || 'Documento')}</div>${esc(x.nome || 'arquivo')}</div>`));
  }
  if (!url && !arqs.length) return '';
  return `<div class="painel"><h2>Pasta no Drive e arquivos da Vivian</h2>${url ? `<div class="linha" style="margin-top:8px"><a class="b p" href="${escUrl(url)}" target="_blank" rel="noopener noreferrer">Pasta no Drive${cd.pasta_nome ? ' · ' + esc(cd.pasta_nome) : ''}</a></div>` : `<p class="peq mut" style="margin:6px 0 0">A pasta no Drive nasce quando o cadastro feito pela Vivian vai à diretoria.</p>`}${arqs.length ? `<div class="hist" style="margin-top:10px">${arqs.join('')}</div>` : ''}</div>`;
}

// ---------- trocas-sol-detalhe (19/11/2026): campo do cadastro no detalhe ----------
const qtdN = (n, pal) => `${n} ${pal}${n === 1 ? '' : 's'}`;
const SOL_SENS = /^(logradouro|numero|complemento|comissao|valor|condominio|iptu|entrada_min|p_cpf|p_celular|p_email|p_endereco|p_rg|p_tel2|p_conjuge_cpf)$/;
function fatoSol(c, d) {
  const v = d[c.k], sens = SOL_SENS.test(c.k) ? ' data-sens' : '';
  let h;
  if (Array.isArray(v)) h = `<div class="vchips">${v.map((x) => `<span class="vchip">${esc(x)}</span>`).join('')}</div>`;
  else if (c.t === 'number' && /valor|condominio|iptu|entrada/.test(c.k)) h = esc(brl(v));
  else if (/^area_/.test(c.k) && v !== '' && !isNaN(Number(v))) h = esc(Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 2 }));
  else if (c.t === 'tel') h = esc(fone(v));
  else h = esc(v);
  const largo = Array.isArray(v) || c.t === 'area' || !!c.w || String(v).length > 60;
  return `<div class="${largo ? 'fl' : ''}"><span>${esc(rotulo(c, d))}</span><b${sens}${c.t === 'area' ? ' class="txt-longo"' : ''}>${h}</b></div>`;
}
(function () { const st = document.createElement('style'); st.id = 'css-sol-detalhe'; st.textContent = '.fatos>div{align-content:start}.fatos-sol{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}.fatos-sol .fl{grid-column:1/-1}.fatos-sol .txt-longo{white-space:pre-line;line-height:1.45}.vchips,.fatos .vchips{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}.vchip,.fatos .vchip{display:inline-block;letter-spacing:0;color:var(--ink);padding:2px 10px;border-radius:999px;background:var(--soft,rgba(0,0,0,.05));border:1px solid var(--line);font-size:13px;font-weight:500;line-height:1.5}.falta-chip{color:var(--warn,#8a6100);border-color:currentColor;background:transparent}.alt-sol{display:grid;gap:10px;margin-top:10px}.alt-it{display:grid;gap:4px;padding:10px 12px;border:1px solid var(--line);border-radius:10px}.alt-de,.alt-para{white-space:pre-line;overflow-wrap:anywhere}@media(max-width:560px){.fatos-sol{grid-template-columns:repeat(2,minmax(0,1fr))}}'; document.head.appendChild(st); })();
// ---------- Detalhe de uma solicitação (corretor vê; diretoria aprova) ----------
function gavetaSol(id) {
  const s = S.sol[id]; if (!s) return '';
  const st = statusDe(id, s), dc = S.decisoes[id] || {}, d = s.dados || {}, tipo = s.tipo || 'alteracao';
  let corpo = '';
  if (tipo === 'novo_imovel') {
    corpo = SECOES.filter(([t]) => t !== 'Placa e áreas de lazer').map(([t, campos]) => { const linhas = campos.filter((c) => !vazio_(d[c.k])).map((c) => fatoSol(c, d)).join(''); return linhas ? `<div class="painel"><h2>${t}</h2><div class="fatos fatos-sol" style="margin-top:10px">${linhas}</div></div>` : ''; }).join('');   // trocas-sol-detalhe: placa e lazer só no bloco próprio
    corpo += `<div class="painel"><h2>Descrição${s.descricao_origem === 'ia' ? ' (gerada com IA e revisada pelo corretor)' : ''}</h2>${s.pede_descricao ? '<p class="falta">O corretor pediu que a Vivere escreva a descrição.</p>' : `<p class="desc">${esc(s.descricao || '—')}</p>`}</div>`;
    corpo += `<div class="painel"><h2>Documentos</h2>${htmlDocs(s.docs || [], false)}</div>`;
    corpo += blocoPlacaLazer(s) + blocoDriveVivian(id, s);
    const f = faltantes(s); if (f.length) corpo = `<div class="painel"><p class="falta" style="margin:0 0 8px"><b>Faltando (${f.length})</b></p><div class="vchips">${f.map((x) => `<span class="vchip falta-chip">${esc(x)}</span>`).join('')}</div></div>` + corpo;
  } else if (tipo === 'corretor_anunciante') {
    corpo = `<div class="painel peq"><p style="margin:0">Aviso de que o lead de captação <b>${esc((S.leads[s.lead_painel] || {}).nome || '—')}</b> é corretor ou imobiliária. A entrega diária registra o telefone no cadastro de corretores anunciantes do HUB.</p></div>`;
  } else if (tipo === 'captacao') {
    corpo = captSolCorpo(s, dc);
  } else if (tipo === 'fotos') {
    corpo = s.obs ? `<p class="peq">Obs.: ${esc(s.obs)}</p>` : '';
  } else {
    corpo = `<div class="painel"><h2>O que muda</h2><div class="alt-sol">${Object.entries(s.alteracoes || {}).map(([k, x]) => `<div class="alt-it"${VLR_ALT.has(k) || /^proprietario_/.test(k) ? ' data-sens' : ''}><span class="mut peq">${esc(ROT_ALT[k] || k)}</span><div class="alt-de"><span class="mut peq">Antes</span> ${esc(fmtAlt(k, x.de))}</div><div class="alt-para"><span class="mut peq">Depois</span> <b>${esc(fmtAlt(k, x.para))}</b></div></div>`).join('') || '<p class="mut">—</p>'}</div>${s.obs ? `<p class="peq" style="margin:10px 0 0"><span class="mut">Obs.:</span> ${esc(s.obs)}</p>` : ''}</div>`;
  }
  if ((s.fotos || []).length) corpo += `<div class="painel"><h2>Fotos (${s.fotos.length})</h2><div style="margin-top:10px">${htmlFotos(s.fotos, false)}</div></div>`;
  const falta = tipo === 'novo_imovel' ? faltantes(s) : [];
  const aprova = S.gestor && st === 'pendente' && tipo !== 'corretor_anunciante' ? decNoPainel(s) : S.ehDono && st === 'pendente' && tipo === 'corretor_anunciante' ? '<div class="painel peq faixa-dono">Registro automático: a entrega diária marca o telefone no cadastro de corretores anunciantes do HUB (Captação), onde a diretoria pode liberar.</div>' : S.ehDono && st === 'pendente' && tipo === 'captacao' ? decCapt(id, s) : S.ehDono && st === 'pendente' && ehRetirada(s) && !podeDecidirCad() ? '<div class="painel peq faixa-dono">Retirada do site que ficou esperando: quem decide é o Cleiton, o William ou o Nícollas.</div>' : S.ehDono && st === 'pendente' && tipo === 'novo_imovel' && !podeDecidirCad() ? '<div class="painel peq faixa-dono">Cadastro de imóvel novo: quem decide é o Cleiton, o William ou o Nicollas (aqui ou pela Vivian).</div>' : S.ehDono && st === 'pendente' ? `<div class="painel"><h2>Decisão da diretoria</h2>${tipo === 'novo_imovel' && travaLazer(s) ? `<p class="falta" style="margin:8px 0 0">Aprovar travado: ${esc(travaLazer(s))}. Peça o complemento.</p>` : ''}
    <label class="c" style="margin-top:10px">Mensagem ao corretor (obrigatória para pedir complemento ou recusar)<textarea id="respDec" placeholder="Ex.: insira mais 10 fotos, com a fachada e a área de lazer"></textarea></label>
    ${falta.length ? `<button class="copiar" type="button" data-inserirfalta="${esc(id)}" style="justify-self:start">Inserir na mensagem o que falta (${falta.length})</button>` : ''}
    <div class="linha" style="margin-top:10px"><button class="b p" type="button" data-decidir="${esc(id)}|aprovada"${tipo === 'novo_imovel' && travaAprovar(s) ? ' disabled' : ''}>Aprovar</button><button class="b" type="button" data-decidir="${esc(id)}|complemento">Pedir complemento</button><button class="b" type="button" data-decidir="${esc(id)}|recusada">Recusar</button><span class="erro" id="eDec"></span></div></div>` : '';
  const editavel = tipo !== 'alteracao' && (st === 'rascunho' || st === 'complemento');
  const editar = !S.ehDono && editavel ? `<button class="b p" type="button" data-continuar="${esc(id)}">${st === 'complemento' ? 'Complementar o pedido' : 'Continuar o cadastro'}</button>` : !S.ehDono && st === 'complemento' ? '<span class="peq mut">Envie uma nova alteração com o que a diretoria pediu.</span>' : '';
  const cancelar = !S.ehDono && st === 'pendente' ? `<button class="b" type="button" data-cancelar="${esc(id)}">Cancelar pedido</button>` : '';
  return `<div class="gaveta larga" role="dialog" aria-modal="true" aria-label="Solicitação">
    <div class="cab"><div><p class="mut peq" style="margin:0">${esc({ novo_imovel: 'Cadastro de imóvel', fotos: 'Fotos novas', alteracao: 'Alteração de imóvel', captacao: 'Pedido de captação', corretor_anunciante: 'Aviso de corretor anunciante' }[tipo] || tipo)} · enviada em ${dt(s.enviado_em || s.criado_em)}</p><h3>${esc(s.ref || 'Imóvel')}</h3><p style="margin:6px 0 0">${pillSit(st)}${S.gestor && s._dono ? ` <span class="peq" style="margin-left:6px">Pedido por <b>${esc(gNome(s._dono))}</b></span>` : ''}</p>${autorLin(s, 'mut peq', 1)}</div><button class="b" type="button" data-fechar>Fechar</button></div>
    ${dc.resposta ? `<div class="painel peq ${st === 'complemento' ? 'faixa-dono' : ''}"><b>${st === 'complemento' ? 'A diretoria pediu complemento:' : dc.por === 'agenciador' ? 'Resultado:' : 'Resposta da diretoria:'}</b> ${esc(dc.resposta)}</div>` : ''}
    ${dc.por_nome && dc.status ? `<p class="peq mut" style="margin:0">Decidido por ${esc(dc.por_nome)}${dc.origem === 'vivian' ? ' pela Vivian' : ''}${dc.em ? ' em ' + esc(dt(dc.em)) : ''}${dc.auto ? ' (pedido da diretoria)' : ''}${dc.por === 'agenciador' ? ' (o próprio corretor agenciador)' : ''}${dc.aplicado_em && !dc.saiu_do_site_em ? ' · <b>mudou no site em ' + esc(dt(dc.aplicado_em)) + '</b>' : ''}${dc.saiu_do_site_em ? ' · <b>saiu do site em ' + esc(dt(dc.saiu_do_site_em)) + '</b>' : ''}</p>` : ''}
    ${corpo}${aprova}<div class="linha">${editar}${cancelar}</div></div>`;
}
// decisão do pedido de captação pelo dono (05/11/2026): recusar vale na hora; aprovar fica marcado e a entrega das 7h43
// distribui o lead (o painel não cria proprietário). Imóvel com outro corretor ou fora da Captação: só recusar.
// Painel do gestor (05/11/2026): só leitura; a decisão se toma no painel do corretor, pelo botão abaixo (vale na hora)
function decNoPainel(s) {
  const quem = s._dono ? gCurto(s._dono) : 'o corretor';
  const url = s._dono ? 'painel.html?ver=' + encodeURIComponent(s._dono) : '';   // trocas-sol-detalhe: o painel do corretor abre aqui mesmo
  return `<div class="painel"><h2>Decisão da diretoria</h2>
    <p class="peq mut" style="margin:6px 0 0">Aprovar ou recusar se faz no painel de ${esc(quem)}, que abre aqui mesmo, e vale na hora.</p>
    <div class="linha" style="margin-top:10px">${url ? `<a class="b p" href="${esc(url)}">Decidir no painel de ${esc(quem)}</a>` : `<span class="falta">Este pedido não diz de qual painel veio: abra o painel do corretor em “Abrir o painel”.</span>`}</div></div>`;
}
function decCapt(id, s) {
  const c = (S.capt || {})[s.capt_id] || null;
  const bloq = !c || c.ativo === false || c.situacao === 'outro';
  return `<div class="painel"><h2>Decisão da diretoria</h2>
    <p class="peq mut" style="margin:6px 0 0">Recusar vale na hora. Aprovar reserva o imóvel para este corretor: a entrega das 7h43 distribui o lead e o proprietário chega em Meus leads, com telefone e roteiro.</p>
    ${bloq ? `<p class="falta" style="margin:8px 0 0">${!c || c.ativo === false ? 'O imóvel saiu da Captação' : 'Este imóvel já está com outro corretor'}: só dá para recusar.</p>` : ''}
    <label class="c" style="margin-top:10px">Mensagem ao corretor (obrigatória para recusar)<textarea id="respDec" placeholder="Ex.: este imóvel fica com o corretor da região"></textarea></label>
    <div class="linha" style="margin-top:10px">${bloq ? '' : `<button class="b p" type="button" data-decidir="${esc(id)}|aprovada">Aprovar</button>`}<button class="b" type="button" data-decidir="${esc(id)}|recusada">Recusar</button><span class="erro" id="eDec"></span></div></div>`;
}
async function decidir(id, status) {
  const resp = val('respDec'), e = document.getElementById('eDec');
  const sol0 = S.sol[id] || {};
  if (sol0.tipo === 'novo_imovel' && !podeDecidirCad()) { e.textContent = 'Cadastro de imóvel novo: só o Cleiton, o William ou o Nicollas decidem.'; return; }
  if (status === 'aprovada' && sol0.tipo === 'novo_imovel' && travaAprovar(sol0)) { e.textContent = 'Não dá para aprovar: ' + travaAprovar(sol0) + '. Peça o complemento.'; return; }
  if (status !== 'aprovada' && !resp) { e.textContent = status === 'complemento' ? 'Escreva o que o corretor precisa completar.' : 'Escreva o motivo da recusa para o corretor.'; return; }
  const capt = (S.sol[id] || {}).tipo === 'captacao', doc = { status, resposta: resp, em: agora(), por: 'diretoria' };
  { const eu = euPonte(); if (eu && eu.eu_nome) { doc.por_nome = eu.eu_nome; if (eu.eu_corretor) doc.por_id = eu.eu_corretor; } doc.origem = doc.origem || 'painel'; }
  if (status === 'aprovada' && sol0.tipo === 'novo_imovel' && textoPendencias48(sol0)) { doc.resposta = [resp, textoPendencias48(sol0)].filter(Boolean).join(' '); doc.com_pendencias = true; doc.prazo_pendencias = new Date(Date.now() + 48 * 3600e3).toISOString(); } // 11/12/2026
  if (capt) {
    doc.origem = 'painel';
    if (status === 'aprovada') { doc.entrega = 'pendente'; doc.resposta = (resp ? resp + ' · ' : '') + 'Captação aprovada: o proprietário chega em Meus leads, com telefone e roteiro, na entrega das 7h43.'; }
  }
  const ok = await gravar(() => db.collection('decisoes').doc(id).set(doc), capt && status === 'aprovada' ? 'Aprovado. O lead chega ao corretor na entrega das 7h43.' : status === 'aprovada' ? (ehRetirada(sol0) ? `Aprovado. ${sol0.ref || 'O imóvel'} saiu do site; a página some em 5 a 10 minutos.` : sol0.tipo ? 'Aprovado.' : podeDecidirCad() && Object.keys(sol0.alteracoes || {}).some((k) => !/^proprietario_/.test(k)) ? 'Aprovado. A mudança entra no site em 5 a 10 minutos.' : 'Aprovado. Falta mudar o dado: Gestão do site, botão Editar.') : status === 'complemento' ? 'Pedido de complemento enviado ao corretor.' : 'Recusa registrada.');
  if (ok) fechar();
}

// ---------- Prazos da Vivere ----------
const PRAZOS_PADRAO = { primeiro_contato_h: 1, info_cliente_dias: 1, proposta_retorno_dias: 3, lead_parado_dias: 7, recontato_dias: 15, agenc_aviso_dias: 30, agenc_limite_dias: 60, agenc_inicio: '2026-12-06' };   // 23/12/2026: cobrança adiada para 05/01/2027 (Cleiton); início em 06/12, igual ao HUB (era 25/11)
const PRAZOS_ROT = [
  ['primeiro_contato_h', 'Primeiro contato com lead novo', 'horas'],
  ['info_cliente_dias', 'Enviar informações pedidas pelo cliente', 'dias'],
  ['proposta_retorno_dias', 'Retorno em proposta ou negociação', 'dias'],
  ['lead_parado_dias', 'Lead em aberto sem nenhum registro', 'dias'],
  ['recontato_dias', 'Recontato de todos os leads (inclusive fechados)', 'dias'],
  ['agenc_aviso_dias', 'Agenciamento sem atualização: aviso (falta atualizar)', 'dias'],
  ['agenc_limite_dias', 'Agenciamento sem atualização: anúncio considerado desatualizado', 'dias'],
];
// a contagem do agenciamento nunca começa antes de 06/12/2026 (sem retroagir; aviso a partir de 05/01/2027), mesmo com data antiga gravada em controle/prazos
const PZ = () => { const p = { ...PRAZOS_PADRAO, ...(S.prazos || {}) }; if (!(p.agenc_inicio > PRAZOS_PADRAO.agenc_inicio)) p.agenc_inicio = PRAZOS_PADRAO.agenc_inicio; return p; };
const somaDias = (iso, n) => { const d = new Date(iso.slice(0, 10) + 'T12:00'); d.setDate(d.getDate() + Number(n || 0)); return d.toISOString().slice(0, 10); };
// trocas-agenc-60d (03/12/2026): regras do agenciamento (reunião de 23/11/2026, vigência dez/2026) — texto para o corretor
function regrasAgencHTML(aberto) {
  const p = PZ();
  return `<details class="painel" style="margin-top:10px"${aberto ? ' open' : ''}><summary><b>Regras do agenciamento</b> <span class="mut peq">(a partir de dez/2026)</span></summary>
    <table style="margin-top:8px;width:100%;border-collapse:collapse"><tr><th style="text-align:left">Nível</th><th style="text-align:left">O que precisa ter</th><th class="n">Ganho</th></tr>
      <tr><td><b>Base</b></td><td>Agenciamento normal</td><td class="n"><b>10%</b></td></tr>
      <tr><td><b>Bem feito</b></td><td>Placa da Vivere no imóvel + fotos boas do imóvel + fotos do condomínio</td><td class="n"><b>15%</b></td></tr>
      <tr><td><b>Bem feito com exclusividade</b></td><td>Tudo do “bem feito” + autorização com exclusividade assinada pelo proprietário</td><td class="n"><b>20%</b></td></tr></table>
    <ul class="peq" style="margin:8px 0 0;padding-left:18px;display:grid;gap:3px">
      <li>O ganho é a parte do agenciador na comissão e vale a situação do imóvel no dia do fechamento do negócio.</li>
      <li>Imóvel com dois agenciadores: o ganho é dividido meio a meio e o imóvel conta na meta dos dois. O lead do site vai para quem cadastrou.</li>
      <li>Fotos boas: a Vivian e a diretoria avaliam pelo padrão de qualidade das fotos do site; na dúvida, a diretoria decide.</li>
      <li>Atualize cada agenciamento (conversa com o proprietário, visita, fotos, valor) pelo app, pelo CRM ou pela Vivian: cada registro zera a contagem.</li>
      <li>Gráfico da atualização: <b>até 30 dias</b> atualizado · <b>31 a ${p.agenc_limite_dias - 1} dias</b> falta atualizar · <b>${p.agenc_limite_dias} dias ou mais</b> o anúncio é considerado <b>desatualizado</b>.</li>
      <li>Imóveis bem precificados e com pouca concorrência recebem investimento da Vivere em divulgação, e os clientes desses imóveis vão para o agenciador. No site novo, cada imóvel mostra o contato do agenciador, e a diretoria acompanha a qualidade do atendimento.</li>
    </ul></details>`;
}
function painelPrazos() {
  const p = PZ();
  return `<div class="painel"><h2>Prazos da Vivere</h2>
    <div class="fatos" style="margin-top:10px">${PRAZOS_ROT.map(([k, l, u]) => `<div><span>${esc(l)}</span>${S.ehDono ? `<input id="pz_${k}" type="number" min="0" inputmode="numeric" value="${esc(p[k])}" style="max-width:110px" aria-label="${esc(l)} (${u})"> <span class="mut peq">${u}</span>` : `<b>${esc(p[k])} ${u}</b>`}</div>`).join('')}</div>
    ${regrasAgencHTML(true)}
    ${blocoAutoTarefas()}
    ${blocoParadoEtapas(p)}
    ${S.ehDono ? '<div class="linha" style="margin-top:10px"><button class="b p" type="button" id="salvarPrazos">Salvar prazos</button><span class="mut peq">Valem para os avisos de todos os corretores deste painel.</span></div>' : '<p class="status" style="margin:8px 0 0">Os avisos do painel seguem estes prazos. A contagem dos agenciamentos começa em ' + dt(p.agenc_inicio) + '.</p>'}</div>`;
}
// trocas-bloco4-crm (166, 26/11/2026): cada painel liga ou desliga as tarefas automáticas ao mudar a etapa (padrão: ligadas)
const autoTarefasLigadas = () => !(S.ajCrm && S.ajCrm.auto_tarefas === false);
function blocoAutoTarefas() {
  if (S.gestor) return '';
  const lig = autoTarefasLigadas();
  return `<div class="linha" style="margin-top:12px;gap:8px;flex-wrap:wrap;align-items:center"><span><b>Tarefas automáticas do CRM:</b> ${lig ? 'ligadas' : 'desligadas'}</span><button class="b" type="button" id="autoTarefasTg" aria-pressed="${lig}">${lig ? 'Desligar' : 'Ligar'}</button></div>
    <p class="mut peq" style="margin:4px 0 0">${lig ? `Ao mudar a etapa de um lead, o CRM cria sozinho a próxima ação e a tarefa; no Perdido, agenda Reativar contato em ${FC.REATIVAR.dias} dias.` : 'Ao mudar a etapa, o CRM não preenche a próxima ação nem cria tarefa sozinho. As tarefas que você criar ou pedir à Vivian continuam normalmente.'}</p>`;
}
async function alternarAutoTarefas() {
  const lig = autoTarefasLigadas();
  const novo = { ...(S.ajCrm || {}), auto_tarefas: !lig, por: S.info.nome || S.info.slug || '', atualizado_em: agora() };
  const ok = await gravar(() => db.doc('ajustes/crm').set(novo), lig ? 'Tarefas automáticas desligadas: o CRM não cria mais tarefas sozinho.' : 'Tarefas automáticas ligadas.');
  if (ok) { S.ajCrm = novo; renderLogo(); if (window.ABA_APP && ABA_APP.atual && ABA_APP.atual() === 'prazos') window.VIVERE_RD.prazos(); }   // a aba Prazos aberta é desenhada uma vez: redesenha
}
// 16/11/2026 (ampliação do CRM, fatia 1): alerta de parado etapa a etapa, por funil (padrão em funis-crm.js; o dono ajusta aqui)
function blocoParadoEtapas(p) {
  const pe = p.parado_etapa || {};
  const pb = p.prob_etapa || {};   // 16/11/2026 (fatia 2): probabilidade de fechar por etapa, ao lado do parado
  const pa = p.auto_etapa || {};   // 17/11/2026 (fatia 6): próxima ação automática ao entrar na etapa (o banco aplica)
  return `<details class="pz-etapas"><summary><b>Por etapa: alerta de parado, probabilidade e ação automática</b> <span class="mut peq">(dias sem registro até o lead ficar parado · chance de fechar usada na previsão do mês · próxima ação e tarefa criadas sozinhas ao entrar na etapa; vazio = sem ação)</span></summary>${FC.ORDEM.map((f) => { const F = FC.FUNIS[f];
    const linhas = F.etapas.filter((e) => e !== 'Perdido' && e !== F.final).map((e, i) => { const v = FC.paradoDias(e, f, pe), pr = FC.probEtapa(e, f, pb), fixa = FC.ganho(e, f) || f === 'definir';
      return `<tr><td>${esc(e)}</td><td class="n">${S.ehDono ? `<input id="pze_${f}_${i}" data-pze="${f}|${esc(e)}" type="number" min="0" inputmode="numeric" value="${v == null ? '' : esc(v)}" placeholder="sem alerta" style="max-width:110px" aria-label="${esc(F.rot + ' · ' + e)} (dias)">` : v == null ? '<span class="mut">sem alerta</span>' : `<b>${esc(v)} dia${v === 1 ? '' : 's'}</b>`}</td><td class="n">${S.ehDono && !fixa ? `<input id="pbe_${f}_${i}" data-pbe="${f}|${esc(e)}" type="number" min="0" max="100" inputmode="numeric" value="${esc(pr)}" style="max-width:80px" aria-label="${esc(F.rot + ' · ' + e)} (probabilidade em %)"> %` : `<b>${esc(pr)}%</b>${FC.ganho(e, f) ? ' <span class="mut peq">ganho</span>' : ''}`}</td><td class="pz-auto">${(() => { const a = FC.autoEtapa(e, f, pa);
        return S.ehDono ? `<input id="pae_${f}_${i}" data-pae="${f}|${esc(e)}" maxlength="120" value="${esc(a ? a.acao : '')}" placeholder="sem ação" aria-label="${esc(F.rot + ' · ' + e)} (ação automática)"> <input id="pad_${f}_${i}" data-pad="${f}|${esc(e)}" type="number" min="0" max="60" inputmode="numeric" value="${esc(a ? a.dias : '')}" style="max-width:64px" aria-label="${esc(F.rot + ' · ' + e)} (dias para a ação)"> <span class="mut peq">d</span>`
          : a ? `${esc(a.acao)} <span class="mut peq">(+${esc(a.dias)}d)</span>` : '<span class="mut">—</span>'; })()}</td></tr>`; }).join('');
    return `<div><b>${esc(F.rot)}</b><table><tr><th></th><th class="n peq mut">Parado</th><th class="n peq mut">Chance</th><th class="peq mut">Ação automática</th></tr>${linhas}</table></div>`; }).join('')}<p class="peq mut" style="margin:8px 0 0">No ganho, a diretoria recebe a pendência no HUB; no Perdido, o lead volta como tarefa de reativação em ${FC.REATIVAR.dias} dias (menos ${esc(FC.REATIVAR.exceto.join(' e '))}).${autoTarefasLigadas() ? '' : ' <b>Neste painel as tarefas automáticas estão desligadas:</b> a próxima ação, a tarefa e a reativação não são criadas sozinhas (o aviso de ganho à diretoria continua).'}</p></details>`;
}
async function salvarPrazos() {
  const novo = { ...PZ() };
  for (const [k] of PRAZOS_ROT) { const v = val('pz_' + k); if (v !== '') novo[k] = Number(v); }
  const pe = {}; document.querySelectorAll('[data-pze]').forEach((i) => { const [f, e] = i.dataset.pze.split('|'); const v = i.value.trim(); const pad = (FC.FUNIS[f].parado || {})[e];
    if (v === '' ? pad != null : Number(v) !== pad) (pe[f] = pe[f] || {})[e] = v === '' ? null : Number(v); });
  if (document.querySelector('[data-pze]')) novo.parado_etapa = pe;
  const pb = {}; document.querySelectorAll('[data-pbe]').forEach((i) => { const [f, e] = i.dataset.pbe.split('|'); const v = i.value.trim(); const pad = (FC.FUNIS[f].prob || {})[e];
    if (v !== '' && Number(v) !== pad) (pb[f] = pb[f] || {})[e] = Math.max(0, Math.min(100, Number(v))); });
  if (document.querySelector('[data-pbe]')) novo.prob_etapa = pb;
  // 17/11/2026 (fatia 6): só grava o que difere do padrão; vazio num campo que tinha ação padrão = desligar (null)
  const pa = {}; document.querySelectorAll('[data-pae]').forEach((i) => { const [f, e] = i.dataset.pae.split('|'); const ac = i.value.trim().slice(0, 120);
    const dEl = document.querySelector(`[data-pad="${CSS.escape(f + '|' + e)}"]`), dv = dEl && dEl.value !== '' ? Math.max(0, Math.min(60, Math.round(Number(dEl.value)))) : 1;
    const pad = (FC.FUNIS[f].auto || {})[e];
    if (!ac) { if (pad) (pa[f] = pa[f] || {})[e] = null; return; }
    if (!pad || pad[0] !== ac || pad[1] !== dv) (pa[f] = pa[f] || {})[e] = { acao: ac, dias: dv }; });
  if (document.querySelector('[data-pae]')) novo.auto_etapa = pa;
  novo.atualizado_em = agora();
  await gravar(() => db.doc('controle/prazos').set(novo), 'Prazos salvos.');
}

// ---------- Agenciamento: últimas atualizações; aviso no 30º dia, desatualizado no 60º (trocas-agenc-60d, 03/12/2026: sem divisão 50/50) ----------
const TIPOS_AGENC = ['Conversa com o proprietário', 'Visita ao imóvel', 'Fotos novas', 'Ajuste de valor', 'Proposta recebida', 'Atualização do anúncio', 'Outro'];
function eventosDe(imovelId) { return Object.values(S.eventos).filter((e) => e.imovel_id === imovelId).sort((a, b) => String(b.em).localeCompare(String(a.em))); }
function ultimoAgenc(imovelId) {
  const p = PZ(), datas = [p.agenc_inicio], cad = String((S.meus[imovelId] || {}).cad || '').slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(cad) && cad <= hojeISO()) datas.push(cad);   // imóvel novo conta desde o cadastro
  eventosDe(imovelId).forEach((e) => datas.push(e.em));
  Object.entries(S.sol).forEach(([sid, s]) => { if (s.imovel_id === imovelId && ['pendente', 'aprovada', 'aplicada', 'complemento'].includes(statusDe(sid, s))) datas.push(s.enviado_em || s.criado_em); });
  const ult = datas.filter(Boolean).sort().pop();
  return { em: ult, dias: dias(ult, hojeISO()) };
}
function seloAgenc(imovelId) {
  const p = PZ(), u = ultimoAgenc(imovelId);
  const cls = u.dias >= p.agenc_limite_dias ? 'alta' : u.dias >= p.agenc_aviso_dias ? 'media' : 'ok';
  if (u.dias >= p.agenc_limite_dias) return `<span class="pill alta" title="Último registro em ${dt(u.em)}">Anúncio desatualizado (${u.dias} dias sem atualização)</span>`;
  return `<span class="pill ${cls}" title="Último registro em ${dt(u.em)}">Agenciamento: ${u.dias} dia${u.dias === 1 ? '' : 's'} sem atualização</span>`;
}
function avisosAgenc() {
  const p = PZ(), out = [];
  for (const [id, m] of Object.entries(S.meus)) {
    if (!m.ativo) continue;
    const u = ultimoAgenc(id);
    if (u.dias >= p.agenc_limite_dias) out.push({ p: 'alta', t: 'Anúncio desatualizado', o: `${m.ref}: ${u.dias} dias sem atualização (a partir de ${p.agenc_limite_dias} dias o anúncio é considerado desatualizado)`, imv: id, nome: m.ref });
    else if (u.dias >= p.agenc_aviso_dias) out.push({ p: 'media', t: 'Atualizar agenciamento', o: `${m.ref}: faltam ${p.agenc_limite_dias - u.dias} dias; no ${p.agenc_limite_dias}º dia sem atualização o anúncio passa a ser considerado desatualizado`, imv: id, nome: m.ref });
  }
  return out;
}
function gavetaAgenc(id) {
  const m = S.meus[id]; if (!m) return '';
  const ev = eventosDe(id);
  return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Atualizar agenciamento">
    <div class="cab"><div><p class="mut peq" style="margin:0">Registro do agenciamento · conta para o prazo de ${PZ().agenc_limite_dias} dias</p><h3>${esc(m.ref)} · ${esc(m.bairro || '')}</h3><p style="margin:6px 0 0">${seloAgenc(id)}</p></div><button class="b" type="button" data-fechar>Fechar</button></div>
    <form id="fAgenc" class="form" data-id="${esc(id)}">
      <label class="c">O que foi feito<select id="agTipo">${TIPOS_AGENC.map((t) => `<option>${t}</option>`).join('')}</select></label>
      <label class="c inteiro">Resumo<textarea id="agTexto" required placeholder="Digite ou toque no microfone do teclado para ditar. Ex.: falei com o proprietário, mantém o valor e libera visitas aos sábados"></textarea></label>
      <div class="inteiro linha"><button class="b p" type="submit">Registrar</button><button class="b" type="button" data-conversa="imv:${esc(id)}">✦ Registrar por conversa</button></div>
    </form>
    <div class="painel"><h2>Histórico do agenciamento</h2><div class="hist" style="margin-top:10px">${ev.length ? ev.map((e) => `<div class="i"><div class="q">${dt(e.em)} · ${esc(e.tipo)}${e.origem === 'ia' ? ' · organizado com IA' : ''}${autorTxt(e) ? ' · ' + esc(autorTxt(e)) : ''}</div>${esc(e.texto)}</div>`).join('') : '<p class="mut">Nenhum registro ainda.</p>'}</div></div></div>`;
}
async function registrarAgenc(form) {
  const id = form.dataset.id, texto = val('agTexto'); if (!texto) return;
  const ok = await gravar(() => db.collection('eventos_agenciamento').doc('e-' + Date.now().toString(36)).set({ imovel_id: id, ref: (S.meus[id] || {}).ref || '', tipo: val('agTipo'), texto, em: agora().slice(0, 16), corretor: S.info.slug || '', origem: 'painel' }), 'Atualização registrada.');
  if (ok) fechar();
}

// ---------- Registrar conversa (resumo ou conversa colada → IA organiza → corretor confirma) ----------
function gavetaConversa(alvo) {
  const [tp, id] = (alvo || '').split(/:(.*)/s);
  const nomeAlvo = tp === 'lead' ? (S.leads[id] || {}).nome : tp === 'imv' ? (S.meus[id] || {}).ref : '';
  return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Registrar conversa">
    <div class="cab"><div><p class="mut peq" style="margin:0">Registrar conversa${nomeAlvo ? ' · ' + esc(nomeAlvo) : ''}</p><h3>Conte o que aconteceu</h3></div><button class="b" type="button" data-fechar>Fechar</button></div>
    <p class="peq mut" style="margin:0">🎤 Escreva um resumo, dite pelo 🎤 Ditar (ou pelo microfone do teclado do celular), cole a conversa do WhatsApp ou anexe a conversa exportada. ${iaConv() ? 'A IA organiza etapa, próxima ação, data e perfil do cliente; você confere antes de salvar.' : 'Sem IA neste acesso: o texto vai para o histórico e você ajusta os campos à mão.'}</p>
    <div class="form" id="fConversa" data-alvo="${esc(alvo || '')}">
      <label class="c inteiro">Resumo ou conversa<textarea id="cvTexto" rows="8" placeholder="Toque no microfone do teclado e fale. Ex.: Liguei para a Esmeralda. Procura apto de 3 quartos no Itacorubi até R$ 1,3 mi, quer visitar sábado de manhã."></textarea></label>
      <div class="inteiro linha"><button class="b" type="button" id="cvMic" aria-pressed="false" aria-label="Ditar o resumo pelo microfone">🎤 Ditar</button><span class="mut peq" id="cvMicSt"></span></div>
      <label class="c inteiro">Conversa exportada do WhatsApp (opcional, .txt ou .zip)<input id="cvArquivo" type="file" accept=".txt,.zip,text/plain,application/zip,application/x-zip-compressed"></label>
      <p class="inteiro peq mut" id="cvArqSt" style="margin:0">No WhatsApp, abra a conversa: no Android, ⋮ › Mais › Exportar conversa; no iPhone, toque no nome do contato › Exportar conversa. Escolha "Sem mídia", salve o arquivo e anexe aqui.</p>
      ${S.iaImagens ? `<label class="c inteiro">Prints da conversa (opcional, até ${S.iaImagens.maxCount})<input id="cvPrints" type="file" accept="${esc((S.iaImagens.mediaTypes || ['image/png', 'image/jpeg']).join(','))}" multiple></label>` : ''}
      <div class="inteiro linha"><button class="b p" type="button" id="cvAnalisar">${iaConv() ? '✦ Organizar com IA' : 'Salvar no histórico'}</button><span class="mut peq" id="cvStatus"></span></div>
    </div>
    <div id="cvProposta"></div></div>`;
}
function promptConversa(texto, alvo) {
  const p = PZ(), hoje = hojeISO();
  const leads = Object.entries(S.leads).map(([id, l]) => ({ id, nome: l.nome, fone_final: digitos(l.telefone).slice(-4), funil: FC.def(funilDe(l)).rot, etapa: etapaDe(l), entrada: l.entrada }));
  const imoveis = Object.entries(S.meus).map(([id, m]) => ({ id, ref: m.ref, endereco: [m.logradouro || m.end, m.numero, m.complemento].filter(Boolean).join(', '), bairro: m.bairro, proprietario: (m.proprietario || {}).nome, valor: m.valor ?? null, cond: m.cond ?? null, iptu: m.iptu ?? null, situacao: m.ativo ? 'Ativo' : 'Inativo' }));
  return `Você organiza registros do CRM de uma corretora de imóveis da Vivere (Florianópolis). Hoje é ${hoje}.
A corretora contou, ditou ou colou uma conversa (pode haver prints anexos). Descubra a quem se refere e o que mudou.
- Se for sobre um cliente (lead), use um id da lista de leads; se for sobre um imóvel que ela agenciou (conversa com proprietário, visita, fotos, valor), use um id da lista de imóveis; se for um cliente que não está na lista, use alvo "novo_lead".
${alvo ? `- A corretora já indicou o alvo: ${alvo}.` : ''}
- Cada lead está num funil (campo funil da lista). Etapas possíveis por funil: ${FC.ORDEM.map((f) => FC.FUNIS[f].rot + ': ' + FC.FUNIS[f].etapas.join(', ')).join(' | ')}. Use só etapas do funil do lead (se o interesse mudar, use as do funil novo). Motivos de perda: ${FC.todosMotivos().join(', ')}.
- Tipos de registro do lead: ${TIPOS_HIST.join(', ')}. Tipos de registro do imóvel: ${TIPOS_AGENC.join(', ')}.
- Defina sempre a próxima ação e a data (AAAA-MM-DD). Se a conversa já marcou data, use-a. Se o cliente pediu informações, a data é hoje + ${p.info_cliente_dias} dias. Em proposta ou negociação, no máximo hoje + ${p.proposta_retorno_dias} dias. Sem nada combinado, hoje + 7 dias.
- "interesse" do lead, só se a conversa deixar claro: ${INTERESSES.filter(([k]) => k !== 'a_definir').map(([k, rot]) => k + ' (' + rot + ')').join(', ')}. No aluguel, diga se é anual ou temporada; na dúvida, null.
- Preencha o perfil só com o que a conversa disser (finalidade: Venda, Locação ou Temporada; tipo; bairros separados por vírgula; valores em reais como números).
- O resumo tem até 3 frases, objetivas, em português, sem telefone, CPF ou e-mail.
- Se for sobre um imóvel e a corretora pedir para MUDAR um dado do anúncio (valor, condomínio, IPTU, área privativa, área total, dormitórios, suítes, banheiros, vagas ou situação Ativo/Inativo), ponha em "alteracoes" só o NOVO valor desses campos (números sem pontos, em reais ou m²; situação "Ativo" ou "Inativo"). Conversa sem mudança de dado: "alteracoes" null.
- Não invente nada. Use null no que não souber.
Responda só com JSON neste formato:
{"alvo":"lead|imovel|novo_lead","lead_id":null,"imovel_id":null,"novo_lead":{"nome":null,"telefone":null},"tipo":"WhatsApp","resumo":"...","etapa":null,"motivo":null,"proxima_acao":null,"data_proxima_acao":null,"imovel_interesse":null,"interesse":null,"perfil":{"finalidade":null,"tipo":null,"bairros":null,"vmin":null,"vmax":null,"obs":null},"alteracoes":{"valor":null,"cond":null,"iptu":null,"area":null,"area_total":null,"dorm":null,"suites":null,"banh":null,"vagas":null,"situacao":null},"confianca":"alta|media|baixa","duvida":null}

Leads da corretora: ${JSON.stringify(leads)}
Imóveis agenciados por ela: ${JSON.stringify(imoveis)}

Texto da corretora:
"""
${texto}
"""`;
}
// 17/11/2026 (CRM fatia 4, escolha do Cleiton): 🎤 Ditar dentro do Registrar conversa e conversa exportada do WhatsApp (.txt ou .zip)
const CV_MAX = 30000;   // caracteres da conversa exportada que vão à IA (as mensagens mais recentes)
let cvRec = null;
function ditarConversa() {
  const ta = document.getElementById('cvTexto'), st = document.getElementById('cvMicSt'), b = document.getElementById('cvMic'); if (!ta || !st || !b) return;
  if (cvRec) { try { cvRec.stop(); } catch (e) {} return; }
  const movel = (() => { try { return matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } })();
  const C = window.SpeechRecognition || window.webkitSpeechRecognition;
  const dica = () => { try { ta.focus(); } catch (e) {} st.textContent = movel ? 'Toque no 🎤 do teclado e fale; o texto aparece no campo.' : 'Este navegador não liberou o microfone: dite com Win + H (Windows) ou digite.'; };
  if (movel || !C) return dica();
  let r; try { r = new C(); } catch (e) { return dica(); }
  r.lang = 'pt-BR'; r.interimResults = true; r.continuous = true; r.maxAlternatives = 1;
  const base = ta.value.trim() ? ta.value.replace(/\s*$/, '') + ' ' : ''; let fin = '', negado = false;
  r.onresult = (e) => { let inter = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) fin += x[0].transcript.trim() + ' '; else inter += x[0].transcript; } ta.value = base + fin + inter; };
  r.onerror = (e) => { if (e && (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture')) negado = true; };
  r.onend = () => { cvRec = null; b.classList.remove('ouvindo'); b.setAttribute('aria-pressed', 'false'); b.textContent = '🎤 Ditar';
    if (negado) return dica();
    st.textContent = fin.trim() ? 'Pronto. Confira o texto e toque em Organizar.' : 'Não ouvi nada. Toque em 🎤 Ditar e fale de novo.'; };
  try { r.start(); cvRec = r; b.classList.add('ouvindo'); b.setAttribute('aria-pressed', 'true'); b.textContent = '⏹ Parar'; st.textContent = 'Ouvindo… fale e toque em Parar quando terminar.'; }
  catch (e) { cvRec = null; dica(); }
}
// lê o .txt da exportação; no .zip, acha o .txt dentro (sem biblioteca: diretório central + DecompressionStream)
async function lerConversaExportada(f) {
  if (!/\.zip$/i.test(f.name || '') && !/zip/.test(f.type || '')) return await f.text();
  const b = new Uint8Array(await f.arrayBuffer()), dv = new DataView(b.buffer, b.byteOffset, b.byteLength), dec = new TextDecoder();
  let e = -1; for (let i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('zip inválido');
  let p = dv.getUint32(e + 16, true); const n = dv.getUint16(e + 10, true); let achou = null;
  for (let k = 0; k < n && p + 46 <= b.length; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const met = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    const nm = dec.decode(b.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
    if (/\.txt$/i.test(nm) && (!achou || /chat|conversa/i.test(nm))) achou = { met, csz, lo };
  }
  if (!achou) throw new Error('sem .txt');
  const ini = achou.lo + 30 + dv.getUint16(achou.lo + 26, true) + dv.getUint16(achou.lo + 28, true), dados = b.subarray(ini, ini + achou.csz);
  if (achou.met === 0) return dec.decode(dados);
  if (achou.met === 8 && window.DecompressionStream) return await new Response(new Blob([dados]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  throw new Error('compressão não suportada');
}
document.addEventListener('change', async (ev) => {
  const i = ev.target; if (!i || i.id !== 'cvArquivo') return;
  const st = document.getElementById('cvArqSt'), f = i.files && i.files[0]; S.cvArq = null; if (!f) return;
  if (f.size > 20 * 1024 * 1024) { st.textContent = 'Arquivo grande demais (mais de 20 MB). Exporte "Sem mídia".'; i.value = ''; return; }
  st.textContent = 'Lendo a conversa…';
  try {
    const txt = String(await lerConversaExportada(f)).replace(/\r\n/g, '\n').replace(/[\u200e\u200f]/g, '').trim();
    if (!txt) throw new Error('vazio');
    const n = (txt.match(/^\[?\d{1,2}\/\d{1,2}\/\d{2,4}/gm) || []).length || txt.split('\n').length;
    S.cvArq = { nome: f.name, texto: txt, n, cortada: txt.length > CV_MAX };
    st.textContent = `📎 ${f.name}: ${n} mensagens.${txt.length > CV_MAX ? ' Conversa longa: a IA lê as mensagens mais recentes.' : ''} Toque em Organizar.`;
  } catch (e) { S.cvArq = null; i.value = ''; st.textContent = 'Não consegui ler este arquivo. Use a exportação do WhatsApp (.txt ou .zip, "Sem mídia").'; }
});
let ctrlIA = null;
async function analisarConversa() {
  const box = document.getElementById('fConversa'), alvo = box.dataset.alvo || '', st = document.getElementById('cvStatus'); let texto = val('cvTexto');
  const prints = document.getElementById('cvPrints'); const imgs = prints && prints.files.length ? [...prints.files].slice(0, S.iaImagens.maxCount) : [];
  if (cvRec) { try { cvRec.stop(); } catch (e) {} }
  const arq = S.cvArq || null;
  if (!texto && !imgs.length && !arq) { st.textContent = 'Escreva o resumo, anexe os prints ou a conversa exportada.'; return; }
  if (!iaConv()) { // sem IA: vai direto para o histórico do alvo indicado
    const [tp, id] = alvo.split(/:(.*)/s);
    if (arq) texto = [texto, `[Conversa exportada do WhatsApp: ${arq.nome}, ${arq.n} mensagens; últimas linhas]`, arq.texto.slice(-3000)].filter(Boolean).join('\n');
    if (tp === 'lead') { const l = S.leads[id]; await gravar(() => db.collection('leads').doc(id).update({ historico: [...histDe(l), { em: agora().slice(0, 16), tipo: 'Observação', texto }], atualizado_em: agora(), origem: 'painel' }), 'Registrado no histórico.'); return fechar(); }
    if (tp === 'imv') { await gravar(() => db.collection('eventos_agenciamento').doc('e-' + Date.now().toString(36)).set({ imovel_id: id, ref: (S.meus[id] || {}).ref || '', tipo: 'Outro', texto, em: agora().slice(0, 16), corretor: S.info.slug || '', origem: 'painel' }), 'Registrado.'); return fechar(); }
    st.textContent = 'Abra o lead ou o imóvel e registre por lá.'; return;
  }
  st.textContent = 'Organizando…'; document.getElementById('cvAnalisar').disabled = true;
  if (ctrlIA) ctrlIA.abort(); ctrlIA = new AbortController();
  try {
    const textoIA = arq ? [texto, `Conversa exportada do WhatsApp (${arq.nome}, ${arq.n} mensagens${arq.cortada ? '; só as mais recentes, a conversa é longa' : ''}):`, arq.texto.slice(-CV_MAX)].filter(Boolean).join('\n\n') : texto;
    const r = await iaJson(promptConversa(textoIA, alvo), { modelTier: 'default', signal: ctrlIA.signal, ...(imgs.length ? { images: imgs } : {}) }, 'organizar');
    if (alvo) { const [tp, id] = alvo.split(/:(.*)/s); if (tp === 'lead') { r.alvo = 'lead'; r.lead_id = id; } if (tp === 'imv') { r.alvo = 'imovel'; r.imovel_id = id; } }
    S.proposta = { ...r, texto_original: texto || (arq ? 'Conversa exportada do WhatsApp: ' + arq.nome : '') };
    st.textContent = r.confianca === 'baixa' ? 'Confiança baixa: confira com atenção.' : '';
    document.getElementById('cvProposta').innerHTML = htmlProposta(S.proposta); ajustarProposta();
  } catch (e) {
    if (e && e.code === 'cancelled') return;
    st.textContent = e && e.code === 'rate_limited' ? (S.iaApp && !S.ia ? `Você usou os ${e.limite || 30} Organizar com IA de hoje. Amanhã libera de novo; até lá, registre à mão.` : 'Limite de uso da IA atingido agora. Tente mais tarde.') : e && e.code === 'not_granted' ? 'A IA não foi liberada neste acesso.' : 'Não consegui organizar. Tente de novo ou escreva mais detalhes.';
  } finally { const b = document.getElementById('cvAnalisar'); if (b) b.disabled = false; }
}
function htmlProposta(r) {
  const leadsOpt = Object.entries(S.leads).map(([id, l]) => `<option value="lead:${esc(id)}" ${r.alvo === 'lead' && r.lead_id === id ? 'selected' : ''}>${esc(l.nome)} · ${esc(FC.def(funilDe(l)).rot)} · ${esc(etapaDe(l))}</option>`).join('');
  const imvOpt = Object.entries(S.meus).map(([id, m]) => `<option value="imv:${esc(id)}" ${r.alvo === 'imovel' && r.imovel_id === id ? 'selected' : ''}>${esc(m.ref)} · ${esc(m.bairro || '')}</option>`).join('');
  const pf = r.perfil || {};
  return `<div class="painel sec" style="gap:12px"><h2>Confira e salve</h2>${r.duvida ? `<p class="falta" style="margin:0">${esc(r.duvida)}</p>` : ''}
    <div class="form">
      <label class="c inteiro">Registrar em<select id="ppAlvo"><option value="novo" ${r.alvo === 'novo_lead' ? 'selected' : ''}>Novo lead</option><optgroup label="Meus leads">${leadsOpt}</optgroup><optgroup label="Meus imóveis (agenciamento)">${imvOpt}</optgroup></select></label>
      <label class="c" data-pp="novo">Nome do novo lead<input id="ppNome" value="${esc((r.novo_lead || {}).nome || '')}"></label>
      <label class="c" data-pp="novo">Telefone<input id="ppTel" inputmode="tel" value="${esc((r.novo_lead || {}).telefone || '')}"></label>
      <label class="c">Tipo<select id="ppTipo">${[...new Set([...TIPOS_HIST, ...TIPOS_AGENC])].map((t) => `<option ${t === r.tipo ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="c inteiro">Resumo para o histórico<textarea id="ppResumo" rows="3">${esc(r.resumo || '')}</textarea></label>
      <label class="c" data-pp="lead">Etapa<select id="ppEtapa"><option value="">Manter</option>${FC.ORDEM.map((f) => `<optgroup label="${esc(FC.FUNIS[f].rot)}">${FC.FUNIS[f].etapas.map((e) => `<option value="${esc(e)}" ${e === r.etapa ? 'selected' : ''}>${esc(e)}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label class="c" data-pp="lead">Motivo da perda<select id="ppMotivo"><option value="">—</option>${FC.todosMotivos().map((m) => `<option ${m === r.motivo ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></label>
      <label class="c" data-pp="lead">Próxima ação<input id="ppProx" value="${esc(r.proxima_acao || '')}"></label>
      <label class="c" data-pp="lead">Data da próxima ação<input id="ppData" type="date" value="${esc(r.data_proxima_acao || '')}"></label>
      <label class="c" data-pp="lead">Imóvel de interesse (ref.)<input id="ppImovel" value="${esc(r.imovel_interesse || '')}"></label>
      <label class="c" data-pp="lead">Interesse<select id="ppInt"><option value="">${r.interesse && INT_POR[r.interesse] ? 'Manter' : 'Manter (sem mudança)'}</option>${optInt(INT_POR[r.interesse] ? r.interesse : '')}</select></label>
      <label class="c" data-pp="lead">Perfil: finalidade<input id="ppFin" value="${esc(pf.finalidade || '')}"></label>
      <label class="c" data-pp="lead">Perfil: tipo<input id="ppPTipo" value="${esc(pf.tipo || '')}"></label>
      <label class="c" data-pp="lead">Perfil: bairros<input id="ppBairros" value="${esc(pf.bairros || '')}"></label>
      <label class="c" data-pp="lead"${pf.vmin ? ' data-iapre style="outline:2px solid var(--brass);outline-offset:3px;border-radius:6px"' : ''}>${pf.vmin ? '✦ ' : ''}Valor mínimo (R$)<input id="ppMin" ${VLR} value="${esc(fmtVlr(pf.vmin))}"></label>
      <label class="c" data-pp="lead"${pf.vmax ? ' data-iapre style="outline:2px solid var(--brass);outline-offset:3px;border-radius:6px"' : ''}>${pf.vmax ? '✦ ' : ''}Valor máximo (R$)<input id="ppMax" ${VLR} value="${esc(fmtVlr(pf.vmax))}"></label>
      <label class="c inteiro" data-pp="lead">Perfil: observações<input id="ppObs" value="${esc(pf.obs || '')}"></label>
      <div class="inteiro" data-pp="imv" id="ppAlt" data-imv="${r.alvo === 'imovel' ? esc(r.imovel_id || '') : ''}">${htmlPedidoAlt(r)}</div>
    </div>
    <div class="linha"><button class="b p" type="button" id="ppSalvar">Salvar</button><span class="mut peq">Campos vazios não apagam o que já está no lead.${pf.vmin || pf.vmax ? ' ✦ = valor que a IA tirou da conversa: confira.' : ''}</span></div><p id="ppConfVal" class="falta peq" style="margin:0" role="status"></p></div>`;
}
// VOZ-SOLICITACAO (05/11/2026): mudança de dado dita na conversa vira pedido à diretoria (solicitacoes), além do histórico
const CAMPOS_VOZ = CAMPOS_ALT.filter(([k, , t]) => t !== 'texto');
function htmlPedidoAlt(r) {
  const a = { ...(r.alteracoes || {}) }; if (typeof a.situacao === 'string') a.situacao = /^inativ/i.test(a.situacao) ? 'Inativo' : /^ativ/i.test(a.situacao) ? 'Ativo' : null;
  const ks = CAMPOS_VOZ.filter(([k]) => a[k] != null && a[k] !== '').map(([k]) => k);
  const imv = r.alvo === 'imovel' ? S.meus[r.imovel_id] || {} : {};
  const atual = (k) => k === 'situacao' ? (imv.ativo ? 'Ativo' : 'Inativo') : imv[k];
  const campo = ([k, l, t]) => `<label class="c">${esc(l)}${atual(k) != null && atual(k) !== '' ? ` <span class="mut peq">(hoje ${esc(fmtAlt(k, atual(k)))})</span>` : ''}${t === 'sel' ? `<select id="pa_${k}"><option value="">Não mudar</option>${['Ativo', 'Inativo'].map((o) => `<option ${o === a[k] ? 'selected' : ''}>${o}</option>`).join('')}</select>${imv.ativo ? `<span class="mut peq">Para tirar do site, o motivo é obrigatório:</span><select id="pa_motivo_ret" aria-label="Motivo da retirada"><option value="">—</option>${MOTIVOS_RET.map((o) => `<option>${o}</option>`).join('')}</select><input id="pa_motivo_det" autocomplete="off" aria-label="Detalhe do motivo" placeholder="Vendido: por quem e por quanto">` : ''}` : `<input id="pa_${k}" ${VLR_ALT.has(k) ? `${VLR} value="${esc(a[k] != null ? fmtVlr(a[k]) : '')}"` : `type="number" step="any" inputmode="decimal" value="${esc(a[k] ?? '')}"`} placeholder="não mudar">`}</label>`;
  return `<fieldset class="prop-alt"><legend>Alterar o imóvel${ks.length ? ` · a IA achou ${ks.length} mudança${ks.length > 1 ? 's' : ''}` : ''}</legend>
    <p class="peq mut" style="margin:0 0 6px">Preencha só o que muda; vazio não muda nada. ${TXT_UM_OK}</p>
    ${ks.length ? '<p class="peq" style="margin:0 0 6px">✦ = valor que a IA tirou da conversa: confira cada um. Mudança de valor pede um 2º toque em Salvar.</p>' : ''}<div class="form">${CAMPOS_VOZ.filter(([k]) => ks.includes(k)).map((c) => campo(c).replace('<label class="c">', '<label class="c" data-iapre style="outline:2px solid var(--brass);outline-offset:3px;border-radius:6px">✦ ')).join('')}</div>
    ${ks.length < CAMPOS_VOZ.length ? `<details><summary class="peq">Outros dados</summary><div class="form" style="margin-top:8px">${CAMPOS_VOZ.filter(([k]) => !ks.includes(k)).map(campo).join('')}</div></details>` : ''}</fieldset>`;
}
function lerPedidoAlt(m) {
  const alt = {};
  for (const [k, , t] of CAMPOS_VOZ) {
    const d0 = val('pa_' + k); if (d0 === '') continue;
    if (t === 'sel') { const a = m.ativo ? 'Ativo' : 'Inativo'; if (d0 !== a) alt[k] = { de: a, para: d0 }; continue; }
    const a = m[k] == null || m[k] === '' ? null : Number(m[k]), d = VLR_ALT.has(k) ? numVlr(d0) : Number(d0.replace(',', '.'));
    if (d != null && !Number.isNaN(d) && a !== d) alt[k] = { de: a, para: d };
  }
  return alt;
}
function ajustarProposta() {
  const v = val('ppAlvo'), tp = v === 'novo' ? 'novo' : v.split(':')[0];
  document.querySelectorAll('[data-pp]').forEach((el) => { el.hidden = !(el.dataset.pp === tp || (el.dataset.pp === 'lead' && tp === 'novo')); });
  const pa = document.getElementById('ppAlt'); if (pa && tp === 'imv' && S.proposta) { const id = v.split(/:(.*)/s)[1]; if (pa.dataset.imv !== id) { pa.dataset.imv = id; pa.innerHTML = htmlPedidoAlt({ ...S.proposta, alvo: 'imovel', imovel_id: id }); } }
}
async function salvarProposta() {
  const v = val('ppAlvo'), [tp, id] = v === 'novo' ? ['novo', ''] : v.split(/:(.*)/s);
  const resumo = val('ppResumo') || (S.proposta || {}).texto_original || '', tipo = val('ppTipo');
  const reg = { em: agora().slice(0, 16), tipo, texto: resumo, origem: 'ia' };
  if (tp === 'imv') {
    const m = S.meus[id] || {}, alt = lerPedidoAlt(m), nAlt = Object.keys(alt).length;
    if (alt.valor && alt.valor.para > 0 && alt.valor.para < 100) { toast('Valor do imóvel muito baixo. Escreva o valor cheio (1.500.000) ou "1,5 mi".'); return; }   // trocas-usabilidade-f2 (Lucas #12)
    if (!confirmaValores(Object.entries(alt).filter(([k]) => VLR_ALT.has(k)).map(([k, x]) => `${ROT_ALT[k] || k}: ${fmtAlt(k, x.de)} → ${fmtAlt(k, x.para)}`))) return;
    const resumoAlt = Object.entries(alt).map(([k, x]) => `${ROT_ALT[k] || k}: ${fmtAlt(k, x.de)} → ${fmtAlt(k, x.para)}`).join('; ');
    const errRet = {}, motRet = motivoRetirada(alt, errRet, 'pa'); if (motRet === null) { toast(errRet.textContent); return; }
    let ped = null;
    if (nAlt) {
      ped = await pedirAlteracao({ imovel_id: id, ref: m.ref || '', alteracoes: alt, obs: [motRet, resumo].filter(Boolean).join(' '), motivo_retirada: motRet || null, status: 'pendente', criado_em: agora(), corretor: S.info.slug || '', origem: 'ia' });
      if (!ped) return;
    }
    const texto = [resumo, ped ? ped.hist + ' (' + resumoAlt + ').' : ''].filter(Boolean).join(' ');
    const ok = await gravar(() => db.collection('eventos_agenciamento').doc('e-' + Date.now().toString(36)).set({ imovel_id: id, ref: m.ref || '', tipo: TIPOS_AGENC.includes(tipo) ? tipo : 'Conversa com o proprietário', texto, em: reg.em, corretor: S.info.slug || '', origem: 'ia' }), ped ? ped.msg : 'Atualização do agenciamento registrada.');
    if (ped && !ok) toast((ped.feito ? 'A alteração foi feita' : 'Pedido enviado à diretoria') + ', mas o histórico não foi gravado: registre a atualização de novo.');
    if (ok || nAlt) fechar(); return;
  }
  const base = tp === 'lead' ? (S.leads[id] || {}) : {};
  const perfil = { ...(base.perfil || {}) };
  const setP = (k, x, n) => { if (x !== '') perfil[k] = n ? Number(x) : x; };
  perfil.em = agora().slice(0, 16); perfil.por = 'corretor'; setP('finalidade', val('ppFin')); setP('tipo', val('ppPTipo')); setP('bairros', val('ppBairros')); setP('vmin', numVlr(val('ppMin')) ?? '', 1); setP('vmax', numVlr(val('ppMax')) ?? '', 1); setP('obs', val('ppObs'));
  if ([perfil.vmin, perfil.vmax].some((x) => typeof x === 'number' && x > 0 && x < 100)) { toast('Valor do perfil muito baixo. Escreva o valor cheio (1.500.000) ou "1,5 mi".'); return; }   // trocas-usabilidade-f2 (trava 0-100)
  if (!confirmaValores(['vmin', 'vmax'].filter((k) => typeof perfil[k] === 'number' && perfil[k] !== Number((base.perfil || {})[k] || 0)).map((k) => `${k === 'vmin' ? 'Valor mínimo' : 'Valor máximo'} do perfil: ${fmtAlt('valor', (base.perfil || {})[k])} → ${fmtAlt('valor', perfil[k])}`))) return;   // trocas-usabilidade-f2 (Lucas #12)
  const dados = { perfil, atualizado_em: agora(), origem: 'painel', historico: [...histDe(base), reg] };
  const etapa = val('ppEtapa'); if (etapa) { dados.etapa = etapa; if (etapa === 'Perdido') dados.motivo = val('ppMotivo'); }
  if (val('ppProx')) dados.prox_acao = val('ppProx');
  if (val('ppData')) dados.data_prox = val('ppData');
  if (val('ppImovel')) dados.imovel_interesse = val('ppImovel').toUpperCase();
  if (INT_POR[val('ppInt')]) dados.interesse = val('ppInt');
  if (dados.etapa) dados.etapa = FC.etapaNoFunil(dados.etapa, FC.funilDoInteresse(dados.interesse || interesseDe(base)));   // 16/11/2026: etapa sempre do funil do lead
  if (tp === 'lead') { const ok = await gravar(() => db.collection('leads').doc(id).update(dados), 'Lead atualizado.'); if (ok) fechar(); return; }
  if (!val('ppNome') || digitos(val('ppTel')).length < 10) { toast('Para lead novo, informe nome e telefone com DDD.'); return; }
  const novoId = 'n-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const ok = await gravar(() => db.collection('leads').doc(novoId).set({ etapa: 'Contato feito', motivo: '', prox_acao: '', data_prox: '', imovel_interesse: '', data_fechamento: '', ...dados, nome: val('ppNome'), telefone: digitos(val('ppTel')), campanha: 'Cadastrado pelo corretor', entrada: hojeISO(), criado_no_painel: true }), 'Lead cadastrado.');
  if (ok) { fechar(); S.aba = 'leads'; render(); }
}


// ---------- ✦ Resumo da Vivian do lead (CRM fatia 5, 17/11/2026, decisões do Cleiton) ----------
// Sob pedido, por lead: resumo, chance de ganho e próxima ação. A chance e a próxima ação são SUGESTÕES: o corretor aplica com 1 toque.
// O último resumo fica no lead (campo resumo_ia) para não gastar outro pedido; no app o limite é de 30 por pessoa por dia (função painel-ia).
const iaConv = () => S.ia || S.iaApp || null;
function iaJson(prompt, op, tipo) { return S.ia ? S.ia.json(prompt, op) : S.iaApp.json(prompt, { ...op, tipo }); }
S.rvTemp = S.rvTemp || {};
function promptResumoLead(id, l) {
  const f = funilDe(l), F = FC.def(f), e = etapaDe(l), tab = tabProb(), hoje = hojeISO();
  const diasEtapa = l.etapa_em ? Math.max(0, Math.round((Date.parse(hoje) - Date.parse(String(l.etapa_em).slice(0, 10))) / 864e5)) : null;
  const hist = [...histDe(l)].sort((a, b) => String(a.em).localeCompare(String(b.em))).slice(-40).map((x) => ({ em: String(x.em || '').slice(0, 16), tipo: x.tipo || 'Registro', texto: String(x.texto || '').replace(/(\(?\d{2}\)?[\s-]?)?\d{4,5}[-\s]?\d{4}\b/g, '[tel]').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[e-mail]').slice(0, 600) }));
  const tabela = f === 'definir' ? null : Object.fromEntries(F.etapas.filter((x) => x !== 'Perdido').map((x) => [x, FC.probEtapa(x, f, tab)]));
  const lead = { primeiro_nome: String(l.nome || '').trim().split(/\s+/)[0] || null, funil: F.rot, etapa: e, dias_na_etapa: diasEtapa, alerta_parado_dias: f === 'definir' ? null : FC.paradoDias(e, f, PZ().parado_etapa), interesse: (INT_POR[interesseDe(l)] || {}).rot || null, origem: l.campanha || null, entrada: l.entrada || null,
    prob_atual: f === 'definir' ? null : FC.probDe(l, f, tab), prob_ajustada: f === 'definir' ? false : FC.ajustada(l, f), valor: f === 'definir' ? null : FC.valorDe(l, f), fechamento_previsto: l.fechamento_prev || null,
    proxima_acao: l.prox_acao || null, data_proxima_acao: l.data_prox || null, imovel_interesse: l.imovel_interesse || null, perfil: l.perfil ? { finalidade: l.perfil.finalidade, tipo: l.perfil.tipo, bairros: l.perfil.bairros, vmin: l.perfil.vmin, vmax: l.perfil.vmax, dorm: l.perfil.dorm, vagas: l.perfil.vagas, obs: l.perfil.obs } : null, campos_do_funil: l.campos || null, historico: hist };
  return `Hoje é ${hoje}. Analise este lead do CRM de uma corretora da Vivere e devolva um resumo para ela agir agora.
- Funil "${F.rot}"${tabela ? `, etapas e probabilidade padrão de cada uma (tabela da Vivere): ${JSON.stringify(tabela)}` : ' (interesse ainda a definir)'}.
- "resumo": até 4 frases objetivas: quem é o cliente, o que procura ou oferece, em que pé está e o que pesa a favor ou contra.
- "situacao": "quente", "morno" ou "frio".
- "chance": a sua estimativa de ganho do negócio, de 0 a 100, partindo da probabilidade padrão da etapa e ajustando pelo que o histórico mostra (interesse real, resposta do cliente, visita, proposta, tempo parado, objeções). Se a etapa for de ganho ou perda, ou o funil estiver a definir, use null.
- "motivo_chance": 1 frase com o porquê da chance (cite o fato do histórico que pesou).
- "proxima_acao": a próxima ação concreta (verbo no infinitivo, até 12 palavras) e "data_proxima_acao" (AAAA-MM-DD, de hoje em diante; se já houver data combinada no histórico, use-a).
- "alertas": até 3 pontos de atenção curtos (ex.: parado além do prazo, sem próxima ação, falta perfil ou valor); lista vazia se não houver.
- Não invente fatos; se o histórico for pobre, diga isso no resumo e mantenha a chance perto da padrão.
Responda só com JSON neste formato:
{"resumo":"...","situacao":"morno","chance":null,"motivo_chance":null,"proxima_acao":null,"data_proxima_acao":null,"alertas":[]}

Lead: ${JSON.stringify(lead)}`;
}
function blocoResumoIA(id) {
  const l = S.leads[id]; if (!l) return '';
  const r = S.rvTemp[id] || l.resumo_ia || null, ia = iaConv(), f = funilDe(l);
  const cab = `<div class="linha" style="justify-content:space-between"><h2 style="margin:0">✦ Resumo da Vivian</h2>${ia ? `<button class="b${r ? '' : ' p'}" type="button" data-rvgerar="${esc(id)}">${r ? 'Atualizar resumo' : 'Gerar resumo'}</button>` : ''}</div>`;
  if (!r) return `<div class="painel" id="rvBox">${cab}<p class="peq mut" id="rvSt" style="margin:6px 0 0">${ia ? 'A Vivian lê o histórico do lead e devolve o resumo, a chance de ganho e a próxima ação. Você decide o que aplicar.' : 'Resumo pela IA indisponível neste acesso.'}</p></div>`;
  const pAt = f === 'definir' ? null : FC.probDe(l, f, tabProb()), pEt = f === 'definir' ? null : FC.probEtapa(l.etapa, f, tabProb());
  const ch = r.chance == null || r.chance === '' || !isFinite(Number(r.chance)) ? null : Math.max(0, Math.min(100, Math.round(Number(r.chance))));
  const podeProb = ch != null && f !== 'definir' && FC.aberta(l.etapa, f) && !S.gestor, podeProx = r.proxima_acao && !S.gestor;
  const proxIgual = podeProx && (l.prox_acao || '') === r.proxima_acao && (l.data_prox || '') === (r.data_proxima_acao || '');
  const sit = { quente: '🔥 Quente', morno: '🌤️ Morno', frio: '❄️ Frio' }[String(r.situacao || '').toLowerCase()] || '';
  return `<div class="painel" id="rvBox">${cab}
    <p style="margin:8px 0 0">${sit ? `<span class="pill">${esc(sit)}</span> ` : ''}${esc(r.resumo || '')}</p>
    ${ch != null ? `<div class="linha" style="margin-top:8px;flex-wrap:wrap;gap:8px"><span>Chance de ganho: <b>${ch}%</b>${pAt != null ? ` <span class="mut peq">(hoje ${pAt}%${pEt != null && pEt !== pAt ? `, padrão da etapa ${pEt}%` : ''})</span>` : ''}</span>${podeProb ? (Number(l.prob) === ch ? '<span class="mut peq">✓ aplicada</span>' : `<button class="b" type="button" data-rvprob="${esc(id)}">Aplicar ${ch}%</button>`) : ''}</div>${r.motivo_chance ? `<p class="peq mut" style="margin:2px 0 0">${esc(r.motivo_chance)}</p>` : ''}` : ''}
    ${r.proxima_acao ? `<div class="linha" style="margin-top:8px;flex-wrap:wrap;gap:8px"><span>Próxima ação: <b>${esc(r.proxima_acao)}</b>${r.data_proxima_acao ? ' · ' + dt(r.data_proxima_acao) : ''}</span>${podeProx ? (proxIgual ? '<span class="mut peq">✓ aplicada</span>' : `<button class="b" type="button" data-rvprox="${esc(id)}">Aplicar próxima ação</button>`) : ''}</div>` : ''}
    ${(r.alertas || []).length ? `<ul class="peq" style="margin:8px 0 0;padding-left:18px">${r.alertas.slice(0, 3).map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
    <p class="peq mut" id="rvSt" style="margin:8px 0 0">Gerado em ${dt(r.em)}${S.gestor ? ' · só leitura na visão do gestor' : ''}. Confira antes de aplicar.</p></div>`;
}
function atualizaRV(id) { const b = document.getElementById('rvBox'); if (b) b.outerHTML = blocoResumoIA(id); }

// ---------- 🧭 Perfil do cliente pela Vivian (tarefa vivere-ia-perfil-amplo-leads, F2, 17/11/2026) ----------
// Gerado no servidor (função lead-perfil) a cada lead novo e conversa nova, com teto diário; o corretor dono vê aqui.
// Fontes só da Vivere e as redes que o próprio cliente informou, com consentimento (decisão do Cleiton, LGPD). Sugestão, não decisão.
S.pfTemp = S.pfTemp || {};
const PF_MOM = { explorando: 'Explorando', comparando: 'Comparando', decidido: 'Decidido', parado: 'Parado', indefinido: 'Momento indefinido' };
const PF_URG = { alta: 'Urgência alta', media: 'Urgência média', baixa: 'Urgência baixa', indefinida: 'Urgência indefinida' };
const PF_CONF = { alta: 'confiança alta', media: 'confiança média', baixa: 'confiança baixa' };
const PF_FONTE = { lead: 'cadastro', historico: 'conversas', site: 'site', carteira: 'carteira', redes_informadas: 'redes informadas' };
const pfLista = (t, a) => { const v = (Array.isArray(a) ? a : []).map(String).filter((x) => x.trim()); return v.length ? `<div style="margin-top:8px"><b class="peq">${esc(t)}</b><ul class="peq" style="margin:4px 0 0;padding-left:18px">${v.slice(0, 8).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''; };
function blocoPerfilIA(id) {
  if (S.gestor) return '';   // na visão do gestor o perfil fica no HUB (decisão: app só para o corretor do lead)
  const l = S.leads[id]; if (!l) return '';
  const doc = S.pfTemp[id] || S.perfilIA[id] || null, p = doc && doc.perfil, pode = !!(window.VIVERE_PONTE && window.VIVERE_PONTE.perfil);
  const cab = `<div class="linha" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><h2 style="margin:0">🧭 Perfil do cliente</h2>${pode ? `<button class="b${p ? '' : ' p'}" type="button" data-pfgerar="${esc(id)}">${p ? 'Atualizar perfil' : 'Gerar perfil'}</button>` : ''}</div>`;
  if (!p) return `<div class="painel" id="pfBox">${cab}<p class="peq mut" id="pfSt" style="margin:6px 0 0">${pode ? 'A Vivian monta o perfil sozinha quando o lead entra e a cada conversa nova. Se ainda não apareceu, toque em Gerar perfil.' : 'O perfil aparece aqui quando a Vivian gerar.'}</p>${pfSug(id)}</div>`;
  const b = p.busca || {}, ab = p.abordagem || {};
  const pills = [PF_MOM[p.momento], PF_URG[p.urgencia]].filter(Boolean).map((x) => `<span class="pill">${esc(x)}</span>`).join(' ');
  const buscaTx = [b.finalidade, (b.tipos || []).join(', '), (b.bairros || []).length ? 'em ' + b.bairros.join(', ') : '', b.quartos ? b.quartos + ' quartos' : '', b.faixa, b.prazo ? 'prazo: ' + b.prazo : ''].map((x) => String(x || '').trim()).filter(Boolean).join(' · ');
  const ims = (p.imoveis || []).filter((x) => x && x.ref);
  return `<div class="painel" id="pfBox">${cab}
    <p style="margin:8px 0 0">${pills ? pills + ' ' : ''}${esc(p.resumo || '')}</p>
    ${buscaTx ? `<p class="peq" style="margin:8px 0 0"><b>O que busca:</b> ${esc(buscaTx)}</p>` : ''}
    ${pfLista('Obrigatório para ele', b.obrigatorios)}${pfLista('Desejável', b.desejaveis)}
    ${ab.tom || (ab.ganchos || []).length ? `<div style="margin-top:8px"><b class="peq">Como abordar</b>${ab.tom ? `<p class="peq" style="margin:4px 0 0">${esc(ab.tom)}</p>` : ''}${pfLista('Assuntos para criar conexão', ab.ganchos)}${pfLista('Evitar', ab.evitar)}${ab.canal_horario ? `<p class="peq mut" style="margin:4px 0 0">Canal e horário: ${esc(ab.canal_horario)}</p>` : ''}</div>` : ''}
    ${pfLista('O que ele contou', p.quem_e)}${pfLista('Motivações', p.motivacoes)}${pfLista('Objeções', p.objecoes)}
    ${pfLista('Perguntas para completar o perfil', p.perguntas)}
    ${p.amplitude ? `<p class="peq" style="margin:8px 0 0"><b>Além do imóvel que ele viu:</b> ${esc(p.amplitude)}</p>` : ''}
    ${ims.length ? `<div style="margin-top:8px"><b class="peq">Imóveis da carteira que combinam</b><ul class="peq" style="margin:4px 0 0;padding-left:18px">${ims.map((x) => `<li><b>${esc(x.ref)}</b> · ${esc(x.porque || '')}</li>`).join('')}</ul></div>` : ''}
    ${pfLista('Falta saber', p.lacunas)}
    ${pfSug(id)}
    <p class="peq mut" id="pfSt" style="margin:8px 0 0">Sugestão da IA${p.confianca ? ' (' + esc(PF_CONF[p.confianca] || p.confianca) + ')' : ''}, só com o que o cliente informou nos canais da Vivere${(p.fontes || []).length ? ': ' + p.fontes.map((f) => PF_FONTE[f] || f).join(', ') : ''}. Gerado em ${dt(String(doc.gerado_em_local || doc.gerado_em || '').slice(0, 16))}. Confira antes de usar.</p></div>`;
}
// ---------- ✍️ 1ª resposta pronta (tarefa vivere-resposta-rapida-leads, F2, 18/11/2026) ----------
// Gerada no servidor (função lead-resposta) quando o lead entra; só o servidor grava (coleção lead_resposta). Nada vai ao cliente sem o corretor.
const LR_CLASSE = { quente: ['🔥 Lead quente', 'alta'], qualificado: ['✅ Qualificado', 'ok'], incompleto: ['❓ Falta 1 dado', 'media'], fora_do_perfil: ['Fora do perfil', ''], fora: ['Fora do perfil', ''] };
function blocoRespLead(id) {
  if (S.gestor) return '';   // como o perfil: no app, só o corretor do lead
  const r = (S.leadResp || {})[id]; if (!r || !String(r.resposta || '').trim()) return '';
  const c = LR_CLASSE[r.classe] || [r.classe ? String(r.classe) : '', ''];
  const pill = c[0] ? `<span class="pill${c[1] ? ' ' + c[1] : ''}">${esc(c[0])}</span> ` : '';
  const perg = String(r.pergunta || '').trim(), l = S.leads[id] || {};
  const zap = digitos(l.telefone) ? `<a class="b" href="https://wa.me/${esc(zapIntl(l.telefone))}?text=${encodeURIComponent(r.resposta)}" target="_blank" rel="noopener">Abrir no WhatsApp com o texto</a>` : '';
  return `<div class="painel" id="lrBox"><div class="linha" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><h2 style="margin:0">✍️ 1ª resposta pronta</h2><span class="linha" style="flex-wrap:wrap;gap:6px"><button class="b p" type="button" data-copiar="${esc(r.resposta)}">Copiar resposta</button>${zap}</span></div>
    ${pill || r.motivo ? `<p class="peq" style="margin:8px 0 0">${pill}${esc(r.motivo || '')}</p>` : ''}
    <div style="margin-top:8px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;white-space:pre-wrap;overflow-wrap:anywhere">${esc(r.resposta)}</div>
    ${perg ? `<div class="linha" style="margin-top:8px;flex-wrap:wrap;gap:6px"><span class="peq"><b>Pergunta que falta:</b> ${esc(perg)}</span><button class="copiar" type="button" data-copiar="${esc(perg)}">Copiar</button></div>` : ''}
    <p class="peq mut" style="margin:8px 0 0">Sugestão da Vivian${r.via === 'modelo' ? ' (texto-modelo)' : ''}, gerada em ${dt(String(r.gerado_em_local || r.gerado_em || '').slice(0, 16))}. Revise antes de enviar: nada vai ao cliente sozinho.</p></div>`;
}
function atualizaLR(id) { const b = document.getElementById('lrBox'), h = blocoRespLead(id); if (b) b.outerHTML = h || ''; }
function atualizaPF(id) { const b = document.getElementById('pfBox'); if (b) b.outerHTML = blocoPerfilIA(id); }
async function gerarPerfilIA(id) {
  const P = window.VIVERE_PONTE; if (!P || !P.perfil || !S.leads[id]) return;
  const st = document.getElementById('pfSt'), b = document.querySelector('[data-pfgerar]');
  if (st) st.textContent = 'A Vivian está montando o perfil (uns 20 segundos)…'; if (b) b.disabled = true;
  try {
    const r = await P.perfil(id);
    S.pfTemp[id] = { perfil: r.perfil, gerado_em_local: agora().slice(0, 16) };
    atualizaPF(id);
    const st2 = document.getElementById('pfSt'); if (st2 && r.usados) st2.textContent += ` Perfis pedidos hoje: ${r.usados} de ${r.limite}.`;
  } catch (e) {
    const st3 = document.getElementById('pfSt'); if (st3) st3.textContent = e && e.code === 'rate_limited' ? `Você usou os ${e.limite || 30} pedidos de perfil de hoje. Amanhã libera de novo.` : e && e.code === 'not_granted' ? 'O perfil não foi liberado neste acesso.' : 'Não consegui gerar o perfil agora. Tente de novo em instantes.';
  } finally { const b2 = document.querySelector('[data-pfgerar]'); if (b2) b2.disabled = false; }
}
document.addEventListener('click', (ev) => { const b = ev.target.closest && ev.target.closest('[data-pfgerar]'); if (b) { ev.preventDefault(); gerarPerfilIA(b.dataset.pfgerar); } });
let ctrlRV = null;
async function gerarResumoIA(id) {
  const l = S.leads[id], ia = iaConv(), st = document.getElementById('rvSt'), b = document.querySelector('[data-rvgerar]'); if (!l || !ia) return;
  if (st) st.textContent = 'A Vivian está lendo o histórico…'; if (b) b.disabled = true;
  if (ctrlRV) ctrlRV.abort(); ctrlRV = new AbortController();
  try {
    const r = await iaJson(promptResumoLead(id, l), { modelTier: 'default', signal: ctrlRV.signal }, 'resumo');
    const al = Array.isArray(r.alertas) ? r.alertas.map(String).filter(Boolean).slice(0, 3) : [];
    const res = { em: agora().slice(0, 16), resumo: String(r.resumo || '').slice(0, 900), situacao: r.situacao || null, chance: r.chance ?? null, motivo_chance: r.motivo_chance || null, proxima_acao: r.proxima_acao ? String(r.proxima_acao).slice(0, 160) : null, data_proxima_acao: /^\d{4}-\d{2}-\d{2}$/.test(r.data_proxima_acao || '') ? r.data_proxima_acao : null, alertas: al, por: S.info.slug || '' };
    S.rvTemp[id] = res;
    if (S.aberto && S.aberto.tipo === 'lead' && S.aberto.id === id) atualizaRV(id);
    if (!S.gestor) { try { await db.collection('leads').doc(id).update({ resumo_ia: res }); delete S.rvTemp[id]; } catch (e) { /* fica só nesta tela */ } }
    const u = S.iaApp && !S.ia && S.iaApp.ultimo; const st2 = document.getElementById('rvSt'); if (st2 && u && u.usados) st2.textContent += ` Resumos hoje: ${u.usados} de ${u.limite}.`;
  } catch (e) {
    if (e && e.code === 'cancelled') return;
    const st3 = document.getElementById('rvSt'); if (st3) st3.textContent = e && e.code === 'rate_limited' ? `Você usou os ${e.limite || 30} resumos de hoje. Amanhã libera de novo.` : e && e.code === 'not_granted' ? 'A IA não foi liberada neste acesso.' : 'Não consegui gerar o resumo agora. Tente de novo em instantes.';
  } finally { const b2 = document.querySelector('[data-rvgerar]'); if (b2) b2.disabled = false; }
}
async function aplicarRV(id, oque) {
  const l = S.leads[id], r = S.rvTemp[id] || (l && l.resumo_ia); if (!l || !r) return;
  if (oque === 'prob') {
    const f = funilDe(l), ch = Math.max(0, Math.min(100, Math.round(Number(r.chance)))); if (!isFinite(ch) || f === 'definir') return;
    const ok = await gravar(() => db.collection('leads').doc(id).update({ prob: ch, historico: [...histDe(l), { em: agora().slice(0, 16), tipo: 'Observação', texto: `Chance ajustada pela Vivian: ${FC.probDe(l, f, tabProb())}% → ${ch}%${r.motivo_chance ? ' (' + r.motivo_chance + ')' : ''}.`, origem: 'ia' }], atualizado_em: agora(), origem: 'painel' }), `Chance de ${ch}% aplicada.`);
    if (ok) { S.leads[id] = { ...S.leads[id], prob: ch }; const i = document.getElementById('lProb'); if (i) { i.value = ch; i.dataset.probOrig = String(ch); } atualizaRV(id); const hl = document.getElementById('histLista'); if (hl && S.leads[id]) hl.innerHTML = htmlHist(S.leads[id]); }
    return;
  }
  const dados = { prox_acao: r.proxima_acao, atualizado_em: agora(), origem: 'painel' }; if (r.data_proxima_acao) dados.data_prox = r.data_proxima_acao;
  const ok = await gravar(() => db.collection('leads').doc(id).update(dados), 'Próxima ação aplicada.');
  if (ok) { S.leads[id] = { ...S.leads[id], ...dados }; const a = document.getElementById('lProx'), d = document.getElementById('lData'); if (a) a.value = dados.prox_acao; if (d && dados.data_prox) d.value = dados.data_prox; atualizaRV(id); if (S.aberto && S.aberto.tipo === 'lead' && S.aberto.id === id) gavSnap('lead', id); }   // trocas-usabilidade-f1
}

// ---------- Voz: o que já dá para fazer no painel e com a Vivian no WhatsApp ----------
// 17/11/2026 (CRM fatia 4): texto atualizado — a Vivian já recebe áudio; 🎤 Ditar e conversa exportada no Registrar conversa
function gavetaVoz() {
  return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Registrar por voz">
    <div class="cab"><div><p class="mut peq" style="margin:0">Registrar por voz</p><h3>🎤 Fale em vez de digitar</h3></div><button class="b" type="button" data-fechar>Fechar</button></div>
    <div class="painel sec" style="gap:10px"><h2>No painel</h2>
      <ul class="peq" style="margin:0;padding-left:18px;display:grid;gap:4px">
        <li><b>Registrar conversa:</b> toque em <b>🎤 Ditar</b> (no computador) ou no 🎤 do teclado do celular e conte o contato com o cliente; também dá para colar a conversa do WhatsApp ou anexar a conversa exportada. A IA organiza etapa, próxima ação, data e perfil, e você confere antes de salvar.</li>
        <li><b>Atalho em cada lead:</b> o botão <b>✦ Conversa</b> no Kanban e na Lista já abre o registro com o cliente escolhido.</li>
        <li><b>Atualizar agenciamento:</b> fale o que combinou com o proprietário; zera a contagem dos 60 dias.</li>
        <li><b>Cadastrar imóvel:</b> dite os campos e a descrição; fotos e documentos você anexa no próprio formulário.</li>
      </ul>
      <div class="linha"><button class="b p" type="button" data-conversa="">✦ Registrar conversa agora</button></div>
    </div>
    <div class="painel sec" style="gap:10px"><h2>Com a Vivian, no WhatsApp da Vivere</h2>
      <ul class="peq" style="margin:0;padding-left:18px;display:grid;gap:4px">
        <li>Mande <b>áudio</b> ou texto: ela entende o áudio e responde.</li>
        <li>Conte a conversa com o cliente: ela confirma com você e registra na hora no seu CRM (histórico, etapa, próxima ação e data). Lead novo também: nome e celular com DDD.</li>
        <li>Peça a resposta em áudio, se preferir ouvir.</li>
      </ul>
      <p class="peq mut" style="margin:0">Em construção: cadastro de imóvel novo pela Vivian com áudio, fotos e documentos. Tudo que vai ao site continua passando pela aprovação da diretoria.</p>
    </div></div>`;
}

// ---------- Mapa (mesmo desenho do HUB: Ilha, bairros, vias e ruas; pontos já calculados pela rotina) ----------
// Só aparecem os anúncios ativos da vitrine (sem proprietário) e os imóveis do próprio corretor (com destaque).
const MAPA_CDN = ['vendor/leaflet-1.9.4.js', 'vendor/leaflet.markercluster-1.5.3.js'];
const gmapsDe = (x) => x && (x.gmaps || (x.consulta ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(x.consulta) : ''));
const btnsMapa = (id, x) => `<button class="b" type="button" data-vermapa="${esc(id)}" ${x && x.lat != null ? '' : 'disabled title="Sem ponto no mapa ainda"'}>🗺 Mapa</button>${gmapsDe(x) ? `<a class="b" href="${escUrl(gmapsDe(x))}" target="_blank" rel="noopener">📍 Google Maps</a>` : ''}`;
const PREC = { numero: 'no número', metrica: 'no número', link: 'marcado no Google Maps', empreendimento: 'no empreendimento', rua: 'na rua (sem número)', bairro: 'aproximado, no bairro', cidade: 'aproximado, na cidade' };
let MP = null, MPC = null, MPK = {}, MP_ESTADO = 'novo', MP_SIG = '';
const MP_ROOT = document.createElement('div'); MP_ROOT.id = 'mp-raiz';
MP_ROOT.innerHTML = `<div class="linha" style="justify-content:space-between;margin-bottom:8px"><span class="mut peq" id="pmResumo"></span>
  <div class="chips m3d-vista" role="group" aria-label="Vista do mapa"><button type="button" data-pmvista="2d" title="Mapa plano">2D</button><button type="button" data-pmvista="3d" title="Maquete 3D com relevo e prédios">3D</button></div><div class="chips" role="group" aria-label="O que mostrar"><button type="button" data-pmcam="todos">Todos os anúncios</button><button type="button" data-pmcam="meus">Só os meus</button><button type="button" data-pmemp="1">◆ Empreendimentos</button></div></div>
  <div class="linha pm-filtros" id="pmChips" role="group" aria-label="Filtrar o mapa" style="margin-bottom:8px"></div>
  <div id="pmRot" class="rot-barra" hidden></div><div id="pm-mapa" role="region" aria-label="Mapa dos imóveis"></div><div id="pm-mapa3d" class="m3d-caixa" role="region" aria-label="Mapa 3D dos imóveis" hidden></div><p class="mut peq m3d-aviso" id="pm3dAviso" hidden></p>
  <div class="mp-legenda"><span><span class="mp-ponto" style="--c:var(--mp-c1)"></span> Venda</span><span><span class="mp-ponto" style="--c:var(--mp-c2)"></span> Locação</span><span><span class="mp-ponto" style="--c:var(--mp-c4)"></span> Temporada</span><span><span class="mp-ponto pm-meu" style="--c:var(--brass)"></span> Agenciado por você</span><span><span class="mp-ponto mp-emp" style="--c:var(--emp-l)"></span> Lançamento</span><span><span class="mp-ponto mp-emp" style="--c:var(--warn)"></span> Em construção</span><span><span class="mp-ponto mp-emp" style="--c:var(--ok)"></span> Entregue</span><span>Ponto vazado = localização aproximada</span></div>`;
function scriptMapa(src) { return new Promise((ok, er) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => er(new Error(src)); document.head.appendChild(s); }); }
async function carregaMapa() {
  if (MP_ESTADO !== 'novo') return; MP_ESTADO = 'carregando';
  try {
    if (!window.L) await scriptMapa(MAPA_CDN[0]);
    if (!window.L.markerClusterGroup) await scriptMapa(MAPA_CDN[1]);
    if (!window.HUB_MAPA_BASE) await scriptMapa('modulos/mapa-base.js').catch(() => {});
    if (!window.HUB_MAPA_EXTRA) await scriptMapa('modulos/mapa-extra.js').catch(() => {});
    if (!window.VivereRoteiro) await scriptMapa('roteiro-mapa.js?v=69bb4eae').catch(() => {});
    MP_ESTADO = 'pronto';
  } catch (e) { MP_ESTADO = 'erro'; }
  if (S.aba === 'mapa') render();
}
const decMp = (a) => { const o = []; let la = 0, ln = 0; for (let i = 0; i < a.length; i += 2) { la += a[i]; ln += a[i + 1]; o.push([la / 1e5, ln / 1e5]); } return o; };
const RUAS_PED = {};
function iniciaMapa() {
  const L = window.L, el = MP_ROOT.querySelector('#pm-mapa'); if (MP || !L || !el.isConnected) return;
  MP = L.map(el, { zoomControl: true, minZoom: 10, maxZoom: 18, attributionControl: true });
  MP.attributionControl.setPrefix(false); MP.attributionControl.addAttribution('Desenho: © colaboradores do OpenStreetMap');
  MP.fitBounds([[-27.84, -48.58], [-27.38, -48.36]]); MP.setMaxBounds([[-28.3, -49.7], [-26.9, -48.1]]);
  const B = window.HUB_MAPA_BASE;
  if (B) {
    const g = L.layerGroup().addTo(MP);
    (B.terra || []).forEach((p) => L.polygon(p.map((r) => decMp(r)), { className: 'mp-terra', interactive: false }).addTo(g));
    (B.agua || []).forEach((p) => L.polygon(p.map((r) => decMp(r)), { className: 'mp-lago', interactive: false }).addTo(g));
    (B.vias || []).slice().sort((a, b) => b.t - a.t).forEach((v) => L.polyline(v.g.map((r) => decMp(r)), { className: 'mp-via mp-via-' + v.t, interactive: false, smoothFactor: 1.5 }).addTo(g));
    (B.bai || []).forEach((b) => { b.g.forEach((r) => L.polygon(decMp(r), { className: 'mp-bairro', interactive: false }).addTo(g)); if (b.c) L.tooltip({ permanent: true, direction: 'center', className: 'mp-rot-bairro', interactive: false }).setLatLng([b.c[0] / 1e5, b.c[1] / 1e5]).setContent(esc(b.n)).addTo(g); });
  }
  const EX = window.HUB_MAPA_EXTRA, ruas = L.layerGroup();
  if (EX) {
    const g = L.layerGroup().addTo(MP);
    (EX.ilhas || []).forEach((il) => { (il.g || []).forEach((r) => L.polygon(decMp(r), { className: 'mp-terra mp-ilha', interactive: false }).addTo(g)); if (il.n && il.c) L.tooltip({ permanent: true, direction: 'center', className: 'mp-rot-ilha', interactive: false }).setLatLng([il.c[0] / 1e5, il.c[1] / 1e5]).setContent(esc(il.n)).addTo(g); });
    const naTela = () => {
      const z = MP.getZoom(); if (z < 14) { if (MP.hasLayer(ruas)) MP.removeLayer(ruas); return; } if (!MP.hasLayer(ruas)) ruas.addTo(MP);
      const b = MP.getBounds().pad(0.2), P = EX.passo, O = EX.origem;
      (EX.blocos || []).forEach((k) => { if (RUAS_PED[k]) return; const [li, co] = k.split('-').map(Number), s = O[0] + li * P, w = O[1] + co * P; if (!b.intersects([[s, w], [s + P, w + P]])) return; RUAS_PED[k] = true;
        scriptMapa('modulos/mapa-ruas-' + k + '.js').then(() => { const R = (window.HUB_MAPA_RUAS || {})[k]; (R && R.v || []).slice().sort((a, c) => c.t - a.t).forEach((v) => L.polyline(v.g.map((r) => decMp(r)), { className: 'mp-rua mp-rua-' + v.t, interactive: false }).addTo(ruas)); }).catch(() => { delete RUAS_PED[k]; }); });
    };
    MP.on('moveend', naTela);
  }
  const zm = () => { const z = MP.getZoom(); el.classList.toggle('mp-perto', z >= 13); el.classList.toggle('mp-z12', z >= 12); el.classList.toggle('mp-z15', z >= 15); }; MP.on('zoomend', zm); zm();
  MPC = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: (z) => (z >= 17 ? 6 : 38), spiderfyOnMaxZoom: true, iconCreateFunction: (c) => L.divIcon({ html: '<span>' + c.getChildCount() + '</span>', className: 'mp-grupo', iconSize: [34, 34] }) });
  MP.addLayer(MPC);
}
function itensMapa() {
  const meus = Object.entries(S.meus).map(([id, m]) => ({ ...m, id, _meu: true }));
  const idsMeus = new Set(meus.map((m) => m.id));
  const base = S.pmCam === 'meus' ? [] : filtrarVitrine().filter((v) => !idsMeus.has(v.id));
  // varredura-r4 (P03): a ficha do agenciador sem ponto usa o ponto do anúncio, em vez de sumir do mapa
  const ponto = new Map(S.vitrine.filter((v) => v.lat != null).map((v) => [String(v.id), v]));
  meus.forEach((m) => { if (m.lat != null) return; const v = ponto.get(String(m._id || m.id)); if (v) { m.lat = v.lat; m.lng = v.lng; m.prec = v.prec; } });
  const its0 = base.concat(meus.filter((m) => S.pmCam === 'meus' || m.ativo)).filter((x) => x.lat != null);
  MP_CONT = { Venda: 0, 'Locação': 0, Temporada: 0 }; its0.forEach((x) => { MP_CONT[finMapa(x.fin)]++; });
  const its = its0.filter((x) => !(S.pmFinOff || {})[finMapa(x.fin)]);
  const fP = BA.filtra(its, qDe('mapa'), baImv); if (S.aba === 'mapa') qInfo(fP, 'pontos'); return fP.lista;
}
// 02/12/2026 (pedido do Cleiton): foto de quem está logado (a mesma do site, tela Minha foto) no topo do painel; uma leitura só
let FOTO_TOPO = null;
function fotoTopo() {
  const a = document.getElementById('fotoTopo'); if (!a) return;
  // varredura-r4 (P15): vendo o painel de outro corretor, o círculo leva a inicial dele (a foto é sempre a de quem entrou)
  const vendo = S.gestor && S.verComo !== 'todos' && S.verComo !== rdMeuSlug() ? gNome(S.verComo) : document.getElementById('faixaVer') ? S.info.corretor || '' : '';
  if (vendo) { a.textContent = vendo.trim().charAt(0).toUpperCase(); a.title = 'Vendo o painel de ' + vendo; a.hidden = false; return; }
  const P = window.VIVERE_PONTE, sb = P && P.contextoApp && P.contextoApp().sb;
  if (!sb) return;
  if (P && P.contextoApp && !window.__artefatoLoja) { a.onclick = (e) => { if (window.ABA_APP && window.ABA_APP.abre) { e.preventDefault(); window.ABA_APP.abre('foto'); } }; }
  const pinta = (d) => {
    const nome = String((d && d.nome) || S.info.corretor || '').trim();
    a.innerHTML = d && d.url ? `<img src="${esc(d.url)}" alt="Sua foto">` : esc(nome.charAt(0).toUpperCase() || '+');
    a.title = d && d.url ? 'Minha foto (a mesma do site)' : 'Pôr a minha foto (aparece no site)';
    a.hidden = false;
  };
  if (FOTO_TOPO) return pinta(FOTO_TOPO);
  FOTO_TOPO = { carregando: true };
  sb.rpc('minha_foto').then((r) => { FOTO_TOPO = (!r.error && r.data) || {}; pinta(FOTO_TOPO); }).catch(() => { FOTO_TOPO = null; });
}
// Perto daqui (23/11/2026, vis-mapa-proximidades-imovel fatia B): proximidades prontas do HUB (mapa_proximidades) no cartão.
const PX_V = '75404c05';
let PX_CARGA = null;
function pmPertoLeitor(ref) { const P = window.VIVERE_PONTE, sb = P && P.contextoApp && P.contextoApp().sb; if (!sb) return Promise.reject(new Error('sem conexão'));
  return sb.rpc('hub_consultar', { p_colecao: 'mapa_proximidades', p_doc: ref, p_limite: 1 }).then((r) => { if (r.error) throw r.error; const it = ((r.data || {}).itens || [])[0]; return it ? it.dados : null; }); }
// sem update(): no Leaflet ele roda de novo a função do bindPopup e recria o bloco (laço; crítico 23/11). Só reposiciona.
function pmPertoDepois() { try { const p = MP && MP._popup; if (p && p.isOpen()) { p._updateLayout(); p._updatePosition(); if (p._adjustPan) p._adjustPan(); } } catch (e) {} }
function pmPerto(x) {
  if (!x || !x.ref || !(window.VIVERE_PONTE && VIVERE_PONTE.contextoApp)) return '';
  const vai = () => window.VivereProx.encherDepois(pmPertoLeitor, pmPertoDepois);
  if (window.VivereProx) vai(); else (PX_CARGA || (PX_CARGA = scriptMapa('perto-imovel.js?v=' + PX_V).catch((e) => { PX_CARGA = null; throw e; }))).then(vai, () => {});
  return `<div class="pxp-caixa" data-pxpref="${esc(String(x.ref).toUpperCase())}"></div>`;
}
function popupMapa(x) {
  const fatos = [x.dorm ? `${x.dorm} dorm.` : '', x.suites ? `${x.suites} suíte${x.suites > 1 ? 's' : ''}` : '', x.vagas ? `${x.vagas} vaga${x.vagas > 1 ? 's' : ''}` : '', x.area ? num(x.area, 1) + ' m²' : ''].filter(Boolean).join(' · ');
  // endereço e empreendimento no card (31/10/2026, pedido do Cleiton): só o que a vitrine ou o próprio imóvel do corretor já trazem
  const end = x._meu ? (x.end || [x.logradouro, x.numero, x.complemento].filter(Boolean).join(', ')) : (x.end || '');
  let emp = ''; try { const C = S.prontos.has('empDocs') ? empCtx() : null; const e = C ? (C.empDoAnuncio.get(x.id) || (x.emp ? C.porId.get(x.emp) : null)) : null; emp = (e && e.nome) || (x._meu && x.condominio_nome) || ''; } catch (e) { emp = ''; }
  return `<div class="pm-pop">${capaHtml(x.id, x, 'pop')}<b class="ref">${esc(x.ref)}</b> · ${esc(x.tipo || '')} · ${esc(x.fin || '')}<br><b>${brl(x.valor)}</b>${m2De(x) != null ? ' · ' + esc(m2Rot(x)) : ''}${fatos ? '<br>' + esc(fatos) : ''}${end ? '<br><span class="peq" data-sens>' + esc(end) + '</span>' : ''}${emp ? '<br><span class="peq">Empreendimento: <b>' + esc(emp) + '</b></span>' : ''}<br><span class="mut">${esc(x.bairro || '')}${x._meu ? ' · agenciado por você' : x.cor ? ' · ' + esc(x.cor) : ''}</span><br><span class="mut peq">Ponto ${esc(PREC[x.prec] || 'aproximado')}</span>${pmPerto(x)}
    <div class="linha" style="margin-top:8px;gap:6px"><button class="b" type="button" data-pmver="${esc(x.id)}">Detalhes</button><button class="b" type="button" data-pmrot="${esc(x.id)}">${pmRot() && pmRot().tem(x.id) ? 'Tirar do roteiro' : '+ Roteiro'}</button>${NO_ARTEFATO ? '' : `<button class="b" type="button" data-pmtour="${esc(x.id)}" title="Abre a vista 3D e gira em volta do imóvel">🎥 Tour 3D</button><button class="b" type="button" data-pmperto="${esc(x.id)}" title="Essenciais, lazer, transporte e serviços perto do imóvel, no 3D">📍 Por perto</button>`}${gmapsDe(x) ? `<a class="b" href="${escUrl(gmapsDe(x))}" target="_blank" rel="noopener">📍 Google Maps</a>` : ''}</div></div>`;
}
function pontosMapa() {
  if (!MP) return; const L = window.L, its = itensMapa();
  const ems = empsMapa();
  const sig = its.map((x) => x.id).join('|') + S.pmCam + '#' + ems.map((e) => e.id).join('|') + JSON.stringify([S.pmFinOff, S.pmSitOff, S.pmEmp]); if (sig === MP_SIG) return; MP_SIG = sig;
  MPC.clearLayers(); MPK = {};
  const cor = (f) => /Venda/.test(f || '') ? 'var(--mp-c1)' : /Temporada/.test(f || '') ? 'var(--mp-c4)' : 'var(--mp-c2)';
  its.forEach((x) => {
    const aprox = /bairro|cidade/.test(x.prec || '');
    const mk = L.marker([x.lat, x.lng], { icon: L.divIcon({ className: 'mp-pino', iconSize: [20, 20], html: `<span class="mp-ponto${aprox ? ' mp-p-cidade' : ''}${x._meu ? ' pm-meu' : ''}" style="--c:${x._meu ? 'var(--brass)' : cor(x.fin)}"></span>` }), title: x.ref, keyboard: true });
    mk.bindPopup(() => popupMapa(x), { maxWidth: 280 }); MPC.addLayer(mk); MPK[x.id] = mk;
  });
  ems.forEach((e) => {
    const aprox = /bairro|cidade/.test(e.prec || '');
    const mk = L.marker([e.lat, e.lng], { icon: L.divIcon({ className: 'mp-pino', iconSize: [20, 20], html: `<span class="mp-ponto mp-emp${aprox ? ' mp-p-bairro' : ''}" style="--c:${SIT_COR[e.sit] || 'var(--muted)'}"></span>` }), title: e.nome, keyboard: true });
    mk.bindPopup(() => popupEmp(e), { maxWidth: 280 }); MPC.addLayer(mk); MPK['E:' + e.id] = mk;
  });
  const r = MP_ROOT.querySelector('#pmResumo'); if (r) r.textContent = `${its.length} imóveis${ems.length ? ` e ${ems.length} empreendimentos` : ''} no mapa${S.pmCam === 'meus' ? ' (só os seus)' : ' · use o Filtro de pesquisa para refinar'}`;
  MP_ROOT.querySelectorAll('[data-pmcam]').forEach((b) => b.setAttribute('aria-pressed', String((S.pmCam || 'todos') === b.dataset.pmcam)));
  MP_ROOT.querySelectorAll('[data-pmemp]').forEach((b) => b.setAttribute('aria-pressed', String(S.pmEmp !== false)));
  const ch = MP_ROOT.querySelector('#pmChips'); if (ch) ch.innerHTML = chipsMapa();
  pm3dGuarda(its, ems);
  pmRotPinta();
}
// Filtros do mapa como no HUB (05/11/2026, pedido do Cleiton): finalidade dos anúncios e situação dos empreendimentos
let MP_CONT = {}, MP_CONT_E = {};
const finMapa = (f) => (/Venda/.test(f || '') ? 'Venda' : /Temporada/.test(f || '') ? 'Temporada' : 'Locação');
const FIN_COR = { Venda: 'var(--mp-c1)', 'Locação': 'var(--mp-c2)', Temporada: 'var(--mp-c4)' };
function chipsMapa() {
  const b = (attr, val, on, cor, rot, n, emp) => `<button type="button" ${attr}="${esc(val)}" aria-pressed="${on}"><span class="mp-ponto${emp ? ' mp-emp' : ''}" style="--c:${cor};display:inline-block;vertical-align:middle;margin-right:4px"></span>${esc(rot)}<span class="peq" style="margin-left:5px;opacity:.7">${n || 0}</span></button>`;
  let h = `<span class="mut peq">Anúncios</span><div class="chips" role="group" aria-label="Finalidade">${['Venda', 'Locação', 'Temporada'].map((f) => b('data-pmfin', f, !(S.pmFinOff || {})[f], FIN_COR[f], f, MP_CONT[f])).join('')}</div>`;
  if (S.pmEmp !== false) h += `<span class="mut peq">Empreendimentos</span><div class="chips" role="group" aria-label="Situação do empreendimento">${Object.keys(SIT).map((s) => b('data-pmsit', s, !(S.pmSitOff || {})[s], SIT_COR[s] || 'var(--muted)', SIT[s], MP_CONT_E[s], true)).join('')}</div>`;
  return h;
}
function vMapa() {
  return `<section class="sec"><div class="linha" style="justify-content:space-between"><h2>Mapa dos imóveis</h2><button class="b${nFiltrosVit() ? ' p' : ''}" type="button" data-pmfiltro aria-expanded="${!!S.pmFiltro}">Filtro de pesquisa${nFiltrosVit() ? ` (${nFiltrosVit()})` : ''} ${S.pmFiltro ? '▲' : '▼'}</button></div>
    ${S.pmFiltro ? `${formFiltrosVit()}<p class="mut peq" style="margin:0">Os mesmos filtros valem na aba Pesquisar imóveis.</p>` : ''}
    ${MP_ESTADO === 'erro' ? '<div class="painel vazio">Não consegui carregar o mapa agora. Recarregue a página.</div>' : MP_ESTADO !== 'pronto' ? '<div class="painel vazio">Carregando o mapa…</div>' : '<div id="pmSlot"></div>'}
    <p class="status">Mostra os anúncios ativos, os imóveis que você agenciou e os empreendimentos (◆, na cor da situação). Endereços sem número aparecem com ponto aproximado; o 📍 Google Maps abre o endereço do prédio.</p></section>`;
}
function montaMapa() {
  if (S.aba !== 'mapa') return;
  if (MP_ESTADO === 'novo') { carregaMapa(); return; }
  const slot = document.getElementById('pmSlot'); if (!slot) return;
  slot.appendChild(MP_ROOT); iniciaMapa(); MP_SIG = ''; pontosMapa(); setTimeout(() => MP && MP.invalidateSize(), 50);
  if (S.pmFoco && pm3dLigado()) PM3D_FOCO = S.pmFoco;
  pm3dVista(null);
  if (S.pmFoco) { const id = S.pmFoco; S.pmFoco = null; const mk = MPK[id], x = [...S.vitrine, ...Object.entries(S.meus).map(([i, m]) => ({ ...m, id: i })), ...(S.prontos.has('empDocs') ? empCtx().emps.map((e) => ({ ...e, id: 'E:' + e.id })) : [])].find((y) => y.id === id);
    if (mk) setTimeout(() => MPC.zoomToShowLayer(mk, () => mk.openPopup()), 120); else if (x && x.lat != null) setTimeout(() => MP.setView([x.lat, x.lng], 16), 120); }
}

// ---------- Roteiro de visitas (23/11/2026, tarefa vis-mapa-crm-video-otimizacao, fatia 1) ----------
// O corretor marca os imóveis (cartão do 2D ou do 3D), o roteiro fica guardado no aparelho e abre a rota no Google Maps.
let PMR = null, PMR_L = null;
const pmRot = () => { if (!PMR && window.VivereRoteiro) { PMR = window.VivereRoteiro.criar('painel', () => pmRotPinta());
  PMR.visivel((id) => { const r = PM3D_IX.get(String(id)); return r && r[0] === 'i' && r[1].lat != null ? { lat: r[1].lat, lng: r[1].lng } : null; }); } return PMR; };
function pmRotPinta() {
  const R = pmRot(), el = MP_ROOT.querySelector('#pmRot'); if (!R || !el) return;
  const h = R.html('pmrot'); el.innerHTML = h; el.hidden = !h;
  const L = window.L, lista = R.lista();
  if (MP && L) { if (PMR_L) MP.removeLayer(PMR_L); PMR_L = L.layerGroup().addTo(MP);
    if (lista.length > 1) L.polyline(lista.map((x) => [x.lat, x.lng]), { color: '#1C2739', weight: 3, dashArray: '6 6', interactive: false }).addTo(PMR_L);
    lista.forEach((x, i) => L.marker([x.lat, x.lng], { interactive: false, keyboard: false, zIndexOffset: 1000, icon: L.divIcon({ className: 'mp-pino', iconSize: [24, 24], html: `<span class="rot-num">${i + 1}</span>` }) }).addTo(PMR_L)); }
  if (PM3D) PM3D.roteiro(lista);
}
function pmRotClique(t, d) {
  const R = pmRot(); if (!R) return;
  if (d.pmrotTira !== undefined) R.tirar(d.pmrotTira);
  else if (d.pmrotAcao === 'limpar') R.limpar();
  else if (d.pmrotAcao === 'organizar') R.organizar();
  else if (d.pmrot !== undefined) { const r = PM3D_IX.get(String(d.pmrot)), x = r && r[1]; if (x) R.alternar({ id: d.pmrot, lat: x.lat, lng: x.lng, titulo: x.ref || x.nome });
    t.textContent = R.tem(d.pmrot) ? 'Tirar do roteiro' : '+ Roteiro'; }
}

// ---------- Vista 3D ao lado do mapa 2D (23/11/2026, tarefa vis-mapa-3d-hub-painel) ----------
// Maquete grátis (MapLibre + relevo da AWS + prédios do OpenFreeMap), escolhida pelo Cleiton em 22/11/2026. Recebe os mesmos
// pontos já filtrados do 2D; a escolha 2D/3D fica guardada no aparelho.
const PM3D_V = 'e2d6effb';
let PM3D = null, PM3D_EST = 'fechado', PM3D_FOCO = null, PM3D_L = [], PM3D_IX = new Map();
const pm3dLigado = () => { if (NO_ARTEFATO) return false; try { return localStorage.getItem('painel.mapa.vista') === '3d'; } catch (e) { return false; } };
function pm3dGuarda(its, ems) {
  const cor = (f) => /Venda/.test(f || '') ? 'var(--mp-c1)' : /Temporada/.test(f || '') ? 'var(--mp-c4)' : 'var(--mp-c2)';
  PM3D_IX = new Map(); its.forEach((x) => PM3D_IX.set(String(x.id), ['i', x])); ems.forEach((e) => PM3D_IX.set('E:' + e.id, ['e', e]));
  PM3D_L = its.map((x) => ({ id: x.id, lat: x.lat, lng: x.lng, cor: x._meu ? 'var(--brass)' : cor(x.fin), aprox: /bairro|cidade/.test(x.prec || ''), destaque: !!x._meu, titulo: x.ref }))
    .concat(ems.map((e) => ({ id: 'E:' + e.id, lat: e.lat, lng: e.lng, cor: SIT_COR[e.sit] || 'var(--muted)', aprox: /bairro|cidade/.test(e.prec || ''), emp: true, titulo: e.nome })));
  if (PM3D) PM3D.pontos(PM3D_L);
}
function pm3dCartao(id) { const r = PM3D_IX.get(String(id)); return !r ? null : r[0] === 'e' ? popupEmp(r[1]) : popupMapa(r[1]); }
function pm3dAviso(t) { const a = MP_ROOT.querySelector('#pm3dAviso'); if (a) { a.textContent = t || ''; a.hidden = !t; } }
function pm3dMostra(tres) { const c2 = MP_ROOT.querySelector('#pm-mapa'), c3 = MP_ROOT.querySelector('#pm-mapa3d'); if (!c2 || !c3) return false;
  c2.hidden = tres; c2.style.display = tres ? 'none' : ''; c3.hidden = !tres; c3.style.display = tres ? '' : 'none';
  MP_ROOT.querySelectorAll('[data-pmvista]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.pmvista === '3d') === tres))); return true; }
function pm3dFalhou(msg) {
  PM3D_EST = 'falhou'; PM3D_FOCO = null; PM3D_ACAO = null; if (PM3D) { try { PM3D.destruir(); } catch (e) {} PM3D = null; }
  pm3dMostra(false); setTimeout(() => MP && MP.invalidateSize(), 30);
  pm3dAviso((msg || 'Não consegui abrir o mapa 3D agora.') + ' Voltei para a vista 2D; toque em 3D para tentar de novo.');
}
// Tour 3D e O que há por perto (23/11/2026, fatias 2 e 3): o cartão pede, o 3D abre se estiver no 2D e faz.
let PM3D_ACAO = null;
function pm3dRodaAcao() { if (!PM3D || !PM3D_ACAO) return; const [t, id] = PM3D_ACAO; PM3D_ACAO = null; PM3D[t](id); }
function pm3dAcao(t, id) { PM3D_ACAO = [t, id]; try { if (MP) MP.closePopup(); } catch (e) {}
  if (!pm3dLigado() || PM3D_EST !== 'aberto') return pm3dVista('3d'); pm3dRodaAcao(); }
function pm3dVista(v) {
  if (NO_ARTEFATO) {   // varredura-r4 (P07): o claude.ai não deixa a página buscar o relevo; o 3D abre no app
    pm3dMostra(false); setTimeout(() => MP && MP.invalidateSize(), 30);
    const a = MP_ROOT.querySelector('#pm3dAviso'); if (a) { a.hidden = v !== '3d'; a.innerHTML = 'O mapa 3D não abre dentro do claude.ai. <a class="b" href="https://vivere-imoveis.github.io/app-vivere/painel.html" target="_blank" rel="noopener">Abrir no app da Vivere</a> e tocar em Imóveis, Mapa, 3D.'; }
    return;
  }
  if (v) { try { localStorage.setItem('painel.mapa.vista', v); } catch (e) {} if (v === '3d' && PM3D_EST === 'falhou') PM3D_EST = 'fechado'; }
  const tres = pm3dLigado() && PM3D_EST !== 'falhou', c3 = MP_ROOT.querySelector('#pm-mapa3d');
  if (!pm3dMostra(tres)) return;
  if (!tres) { if (PM3D_EST !== 'falhou' || v === '2d') pm3dAviso(''); setTimeout(() => MP && MP.invalidateSize(), 30); return; }
  if (PM3D) { setTimeout(() => { if (PM3D) { PM3D.redimensionar(); pm3dRodaAcao(); } }, 30); PM3D.pontos(PM3D_L); if (PM3D_FOCO) { const f = PM3D_FOCO; PM3D_FOCO = null; PM3D.focar(f); } return; }
  if (PM3D_EST === 'abrindo') return; PM3D_EST = 'abrindo'; pm3dAviso('Abrindo o mapa 3D…');
  (window.VivereMapa3D ? Promise.resolve() : scriptMapa('mapa3d.js?v=' + PM3D_V))
    .then(() => window.VivereMapa3D.montar(c3, { aoClicar: pm3dCartao, aoFalhar: pm3dFalhou,
      aoAbrir: () => { if (PM3D_EST === 'falhou') return; pm3dAviso(''); if (PM3D) PM3D.pontos(PM3D_L); if (PM3D_FOCO && PM3D) { const f = PM3D_FOCO; PM3D_FOCO = null; PM3D.focar(f); } } }))
    .then((m) => { if (PM3D_EST === 'falhou') { m.destruir(); return; } PM3D = m; PM3D_EST = 'aberto'; m.pontos(PM3D_L); if (PMR) m.roteiro(PMR.lista()); pm3dRodaAcao(); })
    .catch(() => pm3dFalhou(''));
}

// ---------- Empreendimentos e construtoras (26/10/2026) ----------
/* Decisões do Cleiton (26/10/2026): todos os empreendimentos, separados por situação (lançamentos, em construção com a
   previsão de entrega, entregues); construtoras com os dados da empresa; revenda de terceiros (anúncios ativos da Vivere
   ligados ao empreendimento); empreendimentos no Mapa; material das construtoras (tabela de vendas, plantas, memorial,
   book, imagens e vídeos) em cópias guardadas no próprio painel. Nunca: contato de proprietário, dono ou responsável. */
const SIT = { lancamento: 'Lançamento', obras: 'Em construção', entregue: 'Entregue', a_classificar: 'A classificar' };
const SIT_PL = { lancamento: 'Lançamentos', obras: 'Em construção', entregue: 'Entregues', a_classificar: 'A classificar' };
const SIT_ORD = ['lancamento', 'obras', 'entregue', 'a_classificar'];
const SIT_COR = { lancamento: 'var(--emp-l)', obras: 'var(--warn)', entregue: 'var(--ok)', a_classificar: 'var(--muted)' };
const MAT_TIPOS = [['tabela_precos', 'Tabela de vendas', '💲'], ['plantas', 'Plantas', '📐'], ['memorial', 'Memorial descritivo', '📋'], ['book', 'Book e apresentação', '📘'], ['imagens', 'Imagens', '🖼'], ['video', 'Vídeos', '🎬']];
const pillEmp = (s) => `<span class="pill emp-${esc(s)}">${esc(SIT[s] || s)}</span>`;
const entOrd = (s) => { const m = String(s || '').match(/(\d{2})\/(\d{4})/); if (m) return +m[2] * 100 + +m[1]; const y = String(s || '').match(/\b(20\d{2})\b/); return y ? +y[1] * 100 + 12 : null; };
const faixa = (a, b) => a == null ? '—' : a === b ? curtoBRL(a) : `${curtoBRL(a)} a ${curtoBRL(b)}`;
const urlMat = (m) => /^https?:\/\//.test(m.url || '') ? m.url : ((window.VIVERE_PONTE && window.VIVERE_PONTE.arquivo(m.a)) || 'data:,'); /* trocas-f5: material no Storage do app, por link assinado */
const urlMin = (m) => (!/^https?:\/\//.test(m.url || '') && window.VIVERE_PONTE && window.VIVERE_PONTE.miniatura && window.VIVERE_PONTE.miniatura(m.a)) || urlMat(m); /* trocas-f5: miniatura na grade, arquivo cheio no clique */
const semTabela = (e) => (e.sit === 'lancamento' || e.sit === 'obras') && !e._tab;
let EMC = { d: null, v: null, r: null };
function empCtx() {
  if (EMC.r && EMC.d === S.empDocs && EMC.v === S.vitrine) return EMC.r;
  const emps = [], cons = [];
  // o banco entrega os dados congelados: trabalhar sempre em cópias (sem isso a aba e o mapa quebravam — 26/10/2026)
  Object.entries(S.empDocs || {}).forEach(([k, d]) => { const its = ((d && d.itens) || []).map((x) => ({ ...x })); if (k === 'construtoras') cons.push(...its); else if (/^e\d+$/.test(k)) emps.push(...its); });
  const vit = new Map(S.vitrine.map((v) => [v.id, v])), porC = new Map(cons.map((c) => [c.id, c])), empDoAnuncio = new Map();
  emps.forEach((e) => {
    e._rev = (e.revenda || []).map((r) => vit.get(r.id)).filter(Boolean); // só o que segue ativo na vitrine
    const vs = e._rev.map((r) => r.valor).filter((x) => x > 0);
    e._vmin = vs.length ? Math.min(...vs) : null; e._vmax = vs.length ? Math.max(...vs) : null; e._n = e._rev.length;
    { const fora = new Map(); Object.entries(S.catalogo || {}).forEach(([k, d]) => { if (k.startsWith('fora')) ((d && d.itens) || []).forEach((x) => fora.set(x.id, x)); });
      const its = (e.revenda || []).map((r) => vit.get(r.id) || fora.get(r.id)).filter(Boolean); e._m2s = m2Stats(its.filter((x) => m2Fin(x) === 'V').map(m2De)); e._m2 = e._m2s ? e._m2s.media : null; }
    e._mat = (e.material || []).length; e._tab = (e.material || []).some((m) => m.tipo === 'tabela_precos');
    e._c = porC.get(e.construtora_id) || null; e._ent = entOrd(e.entrega);
    e._rev.forEach((r) => empDoAnuncio.set(r.id, e));
  });
  cons.forEach((c) => { c._emps = emps.filter((e) => e.construtora_id === c.id); c._n = c._emps.length; });
  EMC = { d: S.empDocs, v: S.vitrine, r: { emps, cons, porId: new Map(emps.map((e) => [e.id, e])), porC, empDoAnuncio } };
  return EMC.r;
}
const baEmp = (e) => ({ txt: [e.nome, ...(e.outros || []), e.construtora, e._c && e._c.razao_social, e.bairro, e.cidade, e.endereco, e.tipologias, e.estagio, SIT[e.sit], SIT_PL[e.sit], e.entrega, e.descricao, ...(e._rev || []).map((r) => r.ref), ...(e.material || []).map((m) => m.titulo)].filter(Boolean).join(' · '), valores: (e._rev || []).map((r) => r.valor), nums: {} });
const baCons = (c) => ({ txt: [c.nome, c.razao_social, c.cnpj, c.sede, c.resumo, ...(c._emps || []).map((e) => e.nome)].filter(Boolean).join(' · '), docs: [c.cnpj], nums: {} });

function vEmp() {
  if (!S.prontos.has('empDocs')) return '<section class="sec"><div class="painel vazio">Carregando os empreendimentos…</div></section>';
  const C = empCtx(), sub = S.empSub || 'emps';
  if (!C.emps.length) return '<section class="sec"><h2>Empreendimentos e construtoras</h2><div class="painel vazio">Os empreendimentos ainda não foram carregados neste painel. A rotina diária da Vivere faz isso.</div></section>';
  const nRev = C.emps.reduce((s, e) => s + e._n, 0);
  const subs = [['emps', `Empreendimentos (${C.emps.length})`], ['cons', `Construtoras (${C.cons.length})`], ['rev', `Revenda de terceiros (${nRev})`]];
  const corpo = sub === 'cons' ? vEmpCons(C) : sub === 'rev' ? vEmpRev(C) : vEmpLista(C);
  return `<section class="sec sec-emp"><h2>Empreendimentos e construtoras</h2>
    <div class="chips sub-emp" role="group" aria-label="O que ver">${subs.map(([k, t]) => `<button type="button" data-empsub="${k}" aria-pressed="${sub === k}">${esc(t)}</button>`).join('')}</div>
    ${corpo}
    <p class="status">Material das construtoras guardado no próprio painel (tabelas de vendas, plantas, memoriais, books, imagens e vídeos). Contato de proprietário, dono ou responsável das construtoras não aparece aqui. Atualizado pela rotina diária da Vivere.</p></section>`;
}
function vEmpLista(C) {
  const f = S.fe, busca = !!qDe();
  let L = C.emps.filter((e) => (busca || !f.sit || e.sit === f.sit) && (!f.cons || e.construtora_id === f.cons) && (!listaSel(f.bairro).length || bairroNoFiltro(listaSel(f.bairro), e.bairro)) && (!f.disp || e._n) && (!f.mat || e._mat));
  const fL = BA.filtra(L, qDe(), baEmp); L = fL.lista; qInfo(fL, 'empreendimentos');
  const cont = (s) => C.emps.filter((e) => !s || e.sit === s).length;
  const chips = [['', `Todos (${cont('')})`], ...SIT_ORD.map((s) => [s, `${SIT_PL[s]} (${cont(s)})`])];
  const consOp = C.cons.filter((c) => c._n).sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
  const bairros = [...new Set(C.emps.map((e) => e.bairro).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const matIcones = (e) => (e.material || []).length ? MAT_TIPOS.filter(([t]) => e.material.some((m) => m.tipo === t)).map(([, l, i]) => `<span title="${esc(l)}">${i}</span>`).join(' ') : '';
  const cols = [
    { k: 'nome', l: 'Empreendimento', h: (r) => `<b>${esc(r.nome)}</b>${hitBA(r)}<div class="mut peq">${esc(r.construtora || 'construtora não identificada')}</div>` },
    { k: 'sit', l: 'Situação', v: (r) => SIT_ORD.indexOf(r.sit), h: (r) => pillEmp(r.sit) },
    { k: '_ent', l: 'Entrega', h: (r) => r.entrega ? `${esc(r.entrega)}${r.estagio ? `<div class="mut peq">${esc(r.estagio)}</div>` : ''}` : (r.estagio ? `<span class="peq">${esc(r.estagio)}</span>` : '—') },
    { k: 'bairro', l: 'Bairro', h: (r) => `${esc(r.bairro || '—')}${r.cidade && r.cidade !== 'Florianópolis' ? `<div class="mut peq">${esc(r.cidade)}</div>` : ''}` },
    { k: '_n', l: 'Disponíveis', n: true, h: (r) => r._n ? `<b>${r._n}</b> <span class="mut peq">na Vivere</span>` : '<span class="mut">—</span>' },
    { k: '_vmin', l: 'Valores', n: true, h: (r) => r._n ? `<span class="peq">${faixa(r._vmin, r._vmax)}</span>` : '<span class="mut">—</span>' },
    { k: '_m2', l: 'R$/m² venda', n: true, h: (r) => r._m2s ? `<b>${m2Fmt(r._m2s.media)}</b><div class="mut peq">média de ${r._m2s.n}${r._m2s.n > 1 ? ' · ' + m2Fx(r._m2s.min, r._m2s.max) : ''}</div>` : '<span class="mut">—</span>' },
    { k: '_mat', l: 'Material', n: true, h: (r) => r._mat ? `${matIcones(r)} <span class="mut peq">${r._mat}</span>` : (semTabela(r) ? '<span class="pill media">sem tabela</span>' : '<span class="mut">—</span>') },
    { k: 'mapa', l: 'Mapa', ord: false, h: (r) => [r.lat != null ? `<button class="copiar" type="button" data-vermapa="E:${esc(r.id)}">🗺 mapa</button>` : '', r.gmaps ? `<a href="${escUrl(r.gmaps)}" target="_blank" rel="noopener">📍 Google</a>` : ''].filter(Boolean).join(' · ') || '—' },
  ];
  return `<div class="chips" role="group" aria-label="Situação"${busca ? ' hidden' : ''}>${chips.map(([k, t]) => `<button type="button" data-fesit="${k}" aria-pressed="${f.sit === k}">${esc(t)}</button>`).join('')}</div>
    ${busca ? '<p class="mut peq" style="margin:0">Com a busca, a lista procura em todas as situações.</p>' : ''}
    <div class="painel form">
      <label class="c">Construtora<select id="feCons"><option value="">Todas</option>${consOp.map((c) => `<option value="${esc(c.id)}" ${f.cons === c.id ? 'selected' : ''}>${esc(c.nome)} (${c._n})</option>`).join('')}</select></label>
      <div class="c">Bairros${MultiSel.html('feBairro', (window.VIVERE_REGIOES ? window.VIVERE_REGIOES.opcoes(bairros) : (bairros).map((b) => [b, b])), listaSel(f.bairro), 'Todos', 'bairros')}</div>
      <label class="c chk"><input type="checkbox" id="feDisp" ${f.disp ? 'checked' : ''}> Só com imóveis disponíveis</label>
      <label class="c chk"><input type="checkbox" id="feMat" ${f.mat ? 'checked' : ''}> Só com material</label>
    </div>
    ${tabela('emps', cols, L, { padrao: f.sit === 'lancamento' || f.sit === 'obras' ? { c: '_ent', d: 1 } : { c: '_n', d: -1 }, abre: (r) => 'emp:' + r.id, vazio: 'Nenhum empreendimento com esses filtros.', cartao: (r) => `
      <div class="cm-l1"><span class="cm-nome">${esc(r.nome)}</span>${hitBA(r)}<span class="cm-v">${pillEmp(r.sit)}</span></div>
      <div class="cm-lin">${esc(r.construtora || 'construtora não identificada')}</div>
      <div class="cm-fat"><span>${esc(r.bairro || 'bairro não informado')}${r.cidade && r.cidade !== 'Florianópolis' ? ' · ' + esc(r.cidade) : ''}</span><span>${r.entrega ? `Entrega <b>${esc(r.entrega)}</b>` : esc(r.estagio ? '' : 'entrega não informada')}${r.entrega && r.estagio ? ' · ' : ''}${r.estagio ? `<span class="mut">${esc(r.estagio)}</span>` : ''}</span></div>
      <div class="cm-fat">${r._n ? `<span><b>${r._n}</b> disponíve${r._n > 1 ? 'is' : 'l'} na Vivere</span><span>${faixa(r._vmin, r._vmax)}</span>` : '<span class="mut">sem imóvel disponível na Vivere</span>'}${r._m2s ? `<span>R$/m² <b>${m2Fmt(r._m2s.media)}</b> (média de ${r._m2s.n})</span>` : ''}</div>
      <div class="cm-acoes"><span>${r._mat ? `Material ${matIcones(r)} <span class="mut">(${r._mat})</span>` : semTabela(r) ? '<span class="pill media">sem tabela</span>' : '<span class="mut">sem material</span>'}</span>${r.lat != null ? `<button class="copiar" type="button" data-vermapa="E:${esc(r.id)}">🗺 mapa</button>` : ''}${r.gmaps ? `<a href="${escUrl(r.gmaps)}" target="_blank" rel="noopener">📍 Google</a>` : ''}</div>` })}`;
}
function vEmpCons(C) {
  let L = C.cons.slice();
  const fL = BA.filtra(L, qDe(), baCons); L = fL.lista; qInfo(fL, 'construtoras');
  const contSit = (c) => SIT_ORD.map((s) => [s, c._emps.filter((e) => e.sit === s).length]).filter(([, n]) => n).map(([s, n]) => `${n} ${(n === 1 ? SIT[s] : SIT_PL[s]).toLowerCase()}`).join(' · ');
  const links = (c) => [c.site ? `<a href="${escUrl(c.site)}" target="_blank" rel="noopener">site</a>` : '', c.portal ? `<a href="${escUrl(c.portal)}" target="_blank" rel="noopener">portal do corretor</a>` : '', c.instagram ? `<a href="${escUrl(c.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ''].filter(Boolean).join(' · ') || '—';
  const cols = [
    { k: 'nome', l: 'Construtora', h: (r) => `<b>${esc(r.nome)}</b>${hitBA(r)}${r.razao_social ? `<div class="mut peq">${esc(r.razao_social)}</div>` : ''}` },
    { k: 'cnpj', l: 'CNPJ', h: (r) => esc(r.cnpj || '—') },
    { k: 'sede', l: 'Sede', h: (r) => `<span class="peq">${esc(r.sede || '—')}</span>` },
    { k: '_n', l: 'Empreend.', n: true, h: (r) => r._n ? `<b>${r._n}</b><div class="mut peq">${esc(contSit(r))}</div>` : '—' },
    { k: 'links', l: 'Links', ord: false, h: links },
  ];
  return tabela('cons', cols, L, { padrao: { c: '_n', d: -1 }, abre: (r) => 'cons:' + r.id, vazio: 'Nenhuma construtora atende à busca.', cartao: (r) => `
    <div class="cm-l1"><span class="cm-nome">${esc(r.nome)}</span>${hitBA(r)}<span class="cm-v mut peq">${r._n} empreend.</span></div>
    ${r.razao_social ? `<div class="cm-lin">${esc(r.razao_social)}</div>` : ''}
    ${r.cnpj ? `<div class="cm-fat"><span>CNPJ ${esc(r.cnpj)}</span></div>` : ''}
    ${r.sede ? `<div class="peq mut">Sede: ${esc(r.sede)}</div>` : ''}
    <div class="peq">${esc(contSit(r) || 'sem empreendimento ligado')}</div>
    <div class="cm-acoes">${links(r)}</div>` });
}
function vEmpRev(C) {
  const f = S.fe;
  let L = C.emps.flatMap((e) => e._rev.map((r) => ({ ...r, _emp: e.nome, _empId: e.id, _sit: e.sit })));
  const total = L.length;
  if (f.revEmp) L = L.filter((r) => r._empId === f.revEmp);
  const fL = BA.filtra(L, qDe(), (r) => { const x = baImv(r); return { ...x, txt: [r._emp, SIT[r._sit], x.txt].join(' · ') }; }); L = fL.lista; qInfo(fL, 'imóveis de revenda');
  const empsCom = C.emps.filter((e) => e._n).sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
  const cols = [
    { k: '_emp', l: 'Empreendimento', h: (r) => `<button class="copiar" type="button" data-abre="emp:${esc(r._empId)}" style="padding:0;text-align:left"><b>${esc(r._emp)}</b></button>${hitBA(r)}<div>${pillEmp(r._sit)}</div>` },
    { k: 'ref', l: 'Ref.', h: (r) => `<span class="ref">${esc(r.ref)}</span><div class="mut peq">${esc(r.tipo || '')}</div>` },
    { k: 'valor', l: 'Valor', n: true, h: (r) => `<b>${brl(r.valor)}</b>${r.cond ? `<div class="mut peq">cond. ${brl(r.cond)}</div>` : ''}` },
    { k: '_m2', l: 'R$/m²', n: true, v: (r) => m2De(r), h: (r) => m2De(r) != null ? `<span style="white-space:nowrap">${m2Fmt(m2De(r))}</span>${m2Fin(r) === 'A' ? '<div class="mut peq">aluguel</div>' : ''}` : '—' },
    { k: 'dorm', l: 'Dorm.', n: true, h: (r) => r.dorm ? `${r.dorm}${r.suites ? ` <span class="mut peq">(${r.suites} suíte${r.suites > 1 ? 's' : ''})</span>` : ''}` : '—' },
    { k: 'vagas', l: 'Vagas', n: true, h: (r) => num(r.vagas) },
    { k: 'area', l: 'Área', n: true, h: (r) => r.area ? num(r.area, 1) + ' m²' : '—' },
    { k: 'cor', l: 'Agenciador', h: (r) => esc(r.cor || '—') },
    { k: 'link', l: 'Links', ord: false, h: (r) => [r.link ? `<a href="${escUrl(r.link)}" target="_blank" rel="noopener">site</a>` : '', r.lat != null ? `<button class="copiar" type="button" data-vermapa="${esc(r.id)}">🗺 mapa</button>` : ''].filter(Boolean).join(' · ') || '—' },
  ];
  return `<p class="mut peq" style="margin:0">Unidades de revenda de terceiros anunciadas pela Vivere dentro de cada empreendimento (${total} anúncios ativos). Busque pelo nome do empreendimento para ver só as dele.</p>
    <div class="painel form"><label class="c">Empreendimento<select id="feRevEmp"><option value="">Todos</option>${empsCom.map((e) => `<option value="${esc(e.id)}" ${f.revEmp === e.id ? 'selected' : ''}>${esc(e.nome)} (${e._n})</option>`).join('')}</select></label></div>
    ${tabela('rev', cols, L, { padrao: { c: '_emp', d: 1 }, abre: (r) => 'vit:' + r.id, vazio: 'Nenhum imóvel de revenda com esses filtros.', cartao: (r) => `
      <div class="cm-l1"><span class="ref">${esc(r.ref)}</span>${hitBA(r)}<span class="cm-lin">${esc(r.tipo || '')}</span><b class="cm-v">${curtoBRL(r.valor) || '—'}</b></div>
      <div class="cm-l1"><span class="cm-lin"><b>${esc(r._emp)}</b> · ${esc(r.bairro || '—')}</span><span class="cm-v">${pillEmp(r._sit)}</span></div>
      <div class="cm-fat">${fatosCurtos(r)}${r.cond ? `<span>cond. ${curtoBRL(r.cond)}</span>` : ''}</div>
      <div class="cm-acoes"><span class="mut">${esc(r.cor || 'sem agenciador')}</span>${r.link ? `<a href="${escUrl(r.link)}" target="_blank" rel="noopener">site</a>` : ''}${r.lat != null ? `<button class="copiar" type="button" data-vermapa="${esc(r.id)}">🗺 mapa</button>` : ''}</div>` })}`;
}
function htmlMaterial(e) {
  const mat = e.material || [];
  if (!mat.length) return `<div class="painel vazio">Nenhum material deste empreendimento no painel ainda.${e.sit === 'lancamento' || e.sit === 'obras' ? ' Peça a tabela de vendas e as plantas à diretoria.' : ''}</div>`;
  return MAT_TIPOS.filter(([t]) => mat.some((m) => m.tipo === t)).map(([t, l, i]) => {
    const its = mat.filter((m) => m.tipo === t), grupos = [...new Set(its.map((m) => m.grupo || ''))];
    return `<div class="mat-bloco"><h4>${i} ${esc(l)} <span class="mut peq">(${its.length})</span></h4>${grupos.map((g) => {
      const gi = its.filter((m) => (m.grupo || '') === g), imgs = gi.filter((m) => /^image\//.test(m.ct || '')), vids = gi.filter((m) => /^video\//.test(m.ct || '')), docs = gi.filter((m) => !imgs.includes(m) && !vids.includes(m));
      return `${g ? `<p class="mut peq" style="margin:6px 0 4px">${esc(g)}</p>` : ''}
        ${docs.length ? `<div class="linha">${docs.map((m) => `<a class="b" href="${escUrl(urlMat(m))}" target="_blank" rel="noopener">📄 ${esc(m.titulo)}</a>`).join('')}</div>` : ''}
        ${imgs.length ? `<div class="fotos mat-fotos">${imgs.map((m, k) => `<a href="${escUrl(urlMat(m))}" target="_blank" rel="noopener" title="${esc(m.titulo)}"><figure><img src="${esc(urlMin(m))}" alt="${esc(l + ' ' + (k + 1) + ' de ' + e.nome)}" loading="lazy"></figure></a>`).join('')}</div>` : ''}
        ${vids.map((m) => `<video class="mat-video" controls preload="none" src="${esc(urlMat(m))}" title="${esc(m.titulo)}"></video>`).join('')}`;
    }).join('')}</div>`;
  }).join('') + '<p class="status">Toque para abrir em tela cheia. Para enviar ao cliente, baixe pelo próprio arquivo aberto.</p>';
}
function gavetaEmp(id) {
  const C = empCtx(), e = C.porId.get(id); if (!e) return '';
  const aba = S.empFicha || 'geral';
  const subs = [['geral', 'Visão geral'], ['mat', `Material (${e._mat})`], ['rev', `Revenda de terceiros (${e._n})`]];
  let corpo = '';
  if (aba === 'mat') corpo = htmlMaterial(e);
  else if (aba === 'rev') corpo = e._n ? `<div class="op-ofs">${[...e._rev].sort((a, b) => (a.valor || 0) - (b.valor || 0)).map((r) => `<div class="op-of"><div class="l1"><span class="ref">${esc(r.ref)}</span><span class="peq mut">${esc(r.tipo || '')}</span><span class="v">${curtoBRL(r.valor) || '—'}</span></div>
      <div class="peq">${fatosCurtos(r)}</div><div class="peq mut">Agenciado por ${esc(r.cor || '—')} · atualizado ${dt(r.atu)}</div>
      <div class="linha acoes"><button class="b" type="button" data-abre="vit:${esc(r.id)}">Detalhes</button>${r.link ? `<a class="b" href="${escUrl(r.link)}" target="_blank" rel="noopener">Site</a>` : ''}${r.lat != null ? `<button class="b" type="button" data-vermapa="${esc(r.id)}">🗺 Mapa</button>` : ''}</div></div>`).join('')}</div>
      <p class="status">Unidades de revenda de terceiros anunciadas pela Vivere neste empreendimento. Proprietário e contato aparecem só nos imóveis que você agenciou.</p>` : '<div class="painel vazio">Nenhuma unidade de revenda anunciada pela Vivere neste empreendimento agora.</div>';
  else corpo = `${e.tipologias ? `<p><span class="mut">Tipologias:</span> ${esc(e.tipologias)}</p>` : ''}
      ${e.descricao ? `<p class="peq" style="white-space:pre-line">${esc(e.descricao)}</p>` : ''}
      ${e.outros && e.outros.length ? `<p class="peq"><span class="mut">Também chamado de:</span> ${esc(e.outros.join(' · '))}</p>` : ''}
      ${e.links && e.links.length ? `<div class="linha">${e.links.map((u) => `<a class="b" href="${escUrl(u)}" target="_blank" rel="noopener">Site oficial ↗</a>`).join('')}</div>` : ''}
      ${semTabela(e) ? '<div class="aviso" style="grid-template-columns:auto 1fr"><span class="pill media">Atenção</span><div>Sem tabela de vendas no painel. Confirme valores e disponibilidade com a diretoria antes de ofertar.</div></div>' : ''}`;
  return `<div class="gaveta larga" role="dialog" aria-modal="true" aria-label="Empreendimento">
    <div class="cab"><div><p class="mut peq" style="margin:0">${pillEmp(e.sit)} ${e.construtora ? `· ${e.construtora_id && C.porC.get(e.construtora_id) ? `<button class="copiar" type="button" data-abre="cons:${esc(e.construtora_id)}">${esc(e.construtora)}</button>` : esc(e.construtora)}` : '· construtora não identificada'}</p><h3>${esc(e.nome)}</h3></div><button class="b" type="button" data-fechar>Fechar</button></div>
    <div class="fatos-emp">
      <div><span class="mut peq">Entrega</span><b>${esc(e.entrega || '—')}</b></div>
      <div><span class="mut peq">Estágio</span><b>${esc(e.estagio || SIT[e.sit])}</b></div>
      <div><span class="mut peq">Disponíveis na Vivere</span><b>${e._n || 0}</b>${e._n ? `<span class="peq">${faixa(e._vmin, e._vmax)}</span>` : ''}${e._m2s ? `<span class="peq">R$/m² venda: <b>${m2Fmt(e._m2s.media)}</b> (média de ${e._m2s.n}, ativos e inativos${e._m2s.n > 1 ? '; ' + m2Fx(e._m2s.min, e._m2s.max) : ''})</span>` : ''}</div>
    </div>
    <div><span data-sens>${esc(e.endereco || '')}</span><div class="mut peq">${esc([e.bairro, e.cidade].filter(Boolean).join(' · '))}${e.prec ? ' · ponto ' + esc(PREC[e.prec] || 'aproximado') : ''}</div></div>
    <div class="linha">${btnsMapa('E:' + e.id, e)}</div>
    <div class="chips" role="group" aria-label="Seções da ficha">${subs.map(([k, t]) => `<button type="button" data-empficha="${k}" aria-pressed="${aba === k}">${esc(t)}</button>`).join('')}</div>
    <div class="sec" style="gap:12px">${corpo}</div></div>`;
}
function gavetaCons(id) {
  const C = empCtx(), c = C.porC.get(id); if (!c) return '';
  const lista = [...c._emps].sort((a, b) => SIT_ORD.indexOf(a.sit) - SIT_ORD.indexOf(b.sit) || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
  return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Construtora">
    <div class="cab"><div><p class="mut peq" style="margin:0">Construtora / incorporadora</p><h3>${esc(c.nome)}</h3></div><button class="b" type="button" data-fechar>Fechar</button></div>
    <div class="prop">${c.razao_social ? `<div><span class="mut">Razão social:</span> ${esc(c.razao_social)}</div>` : ''}${c.cnpj ? `<div><span class="mut">CNPJ:</span> ${esc(c.cnpj)}</div>` : ''}${c.sede ? `<div><span class="mut">Sede:</span> ${esc(c.sede)}</div>` : ''}</div>
    ${c.resumo ? `<p class="peq">${esc(c.resumo)}</p>` : ''}
    <div class="linha">${c.site ? `<a class="b" href="${escUrl(c.site)}" target="_blank" rel="noopener">Site ↗</a>` : ''}${c.portal ? `<a class="b p" href="${escUrl(c.portal)}" target="_blank" rel="noopener">Portal do corretor ↗</a>` : ''}${c.instagram ? `<a class="b" href="${escUrl(c.instagram)}" target="_blank" rel="noopener">Instagram ↗</a>` : ''}</div>
    <h2>Empreendimentos (${lista.length})</h2>
    <div class="hist">${lista.length ? lista.map((e) => `<div class="i"><div class="q">${pillEmp(e.sit)} ${esc(e.entrega ? 'entrega ' + e.entrega : '')}</div><button class="copiar" type="button" data-abre="emp:${esc(e.id)}" style="padding:0"><b>${esc(e.nome)}</b></button> <span class="mut peq">${esc(e.bairro || '')}${e._n ? ` · ${e._n} disponíve${e._n > 1 ? 'is' : 'l'}` : ''}${e._mat ? ' · com material' : ''}</span></div>`).join('') : '<p class="mut">Nenhum empreendimento ligado.</p>'}</div>
    <p class="status">Só dados da empresa. Contato de dono ou responsável não fica no painel; se precisar, fale com a diretoria.</p></div>`;
}
// Mapa: camada de empreendimentos (losango na cor da situação)
function empsMapa() {
  if (S.pmEmp === false || !S.prontos.has('empDocs')) return [];
  const its0 = empCtx().emps.filter((e) => e.lat != null);
  MP_CONT_E = {}; its0.forEach((e) => { MP_CONT_E[e.sit] = (MP_CONT_E[e.sit] || 0) + 1; });
  const its = its0.filter((e) => !(S.pmSitOff || {})[e.sit]);
  return BA.filtra(its, qDe('mapa'), baEmp).lista;
}
function popupEmp(e) {
  return `<div class="pm-pop"><b>${esc(e.nome)}</b><br>${pillEmp(e.sit)}${e.entrega ? ` · entrega ${esc(e.entrega)}` : ''}<br><span class="mut">${esc(e.construtora || 'construtora não identificada')} · ${esc(e.bairro || '')}</span><br>${e._n ? `<b>${e._n}</b> disponíve${e._n > 1 ? 'is' : 'l'} na Vivere · ${faixa(e._vmin, e._vmax)}` : '<span class="mut">sem imóvel disponível na Vivere</span>'}<br><span class="mut peq">Ponto ${esc(PREC[e.prec] || 'aproximado')}</span>
    <div class="linha" style="margin-top:8px;gap:6px"><button class="b" type="button" data-abre="emp:${esc(e.id)}">Abrir ficha</button>${e.gmaps ? `<a class="b" href="${escUrl(e.gmaps)}" target="_blank" rel="noopener">📍 Google Maps</a>` : ''}</div></div>`;
}


// ---------- Confirmações (21/11/2026, revisão do Lucas) — trocas-usabilidade-f2 ----------
// #14: ação que apaga ou cancela pede um 2º toque no mesmo botão (vale por 5 s; depois o botão volta ao normal).
function tocarDeNovo(bt, rotulo, aviso) {
  if (!bt) return true;
  if (bt.dataset.confirma === '1') { delete bt.dataset.confirma; return true; }
  const orig = bt.textContent; bt.dataset.confirma = '1'; bt.textContent = rotulo; if (aviso) toast(aviso);
  setTimeout(() => { if (bt.dataset.confirma === '1') { delete bt.dataset.confirma; bt.textContent = orig; } }, 5000);
  return false;
}
// #12: mudança de valor vinda do "Confira e salve" mostra o antes → depois e só grava no 2º toque (com a mesma lista).
function confirmaValores(lista) {
  const bt = document.getElementById('ppSalvar'); if (!bt || !lista.length) return true;
  const chave = lista.join('|');
  if (bt.dataset.confirmaVal === chave) { delete bt.dataset.confirmaVal; bt.textContent = 'Salvar'; const st0 = document.getElementById('ppConfVal'); if (st0) st0.textContent = ''; return true; }
  bt.dataset.confirmaVal = chave; bt.textContent = 'Confirmar e salvar';
  const msg = 'Confira os valores: ' + lista.join('; ') + '. Toque em Confirmar e salvar para gravar.';
  const st = document.getElementById('ppConfVal'); if (st) st.textContent = msg; else toast(msg);
  return false;
}

// ---------- Gravação e usabilidade (21/11/2026, revisão do Lucas) — trocas-usabilidade-f1 ----------
// #3: guarda o lead como estava ao abrir a gaveta; se outra pessoa mudou algum campo do formulário, Salvar avisa e pede um 2º toque.
// #7: guarda os valores da gaveta ao abrir; tocar fora ou Esc com algo digitado pede um 2º toque (o botão Fechar continua fechando).
// #6: o campo de valor aceita "1,5 mi" e "300 mil" (formata ao sair do campo). #15: aviso de demora em vez de "Nenhum lead".
const LEAD_CHAVES = { interesse: 'interesse', etapa: 'etapa', motivo: 'motivo', prox_acao: 'próxima ação', data_prox: 'data da próxima ação', imovel_interesse: 'imóvel de interesse', data_fechamento: 'data de fechamento', perfil: 'perfil', campos: 'campos do funil', redes: 'redes', consentimento: 'consentimento' };
const jsonEst = (v) => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, c) => { o[c] = x[c]; return o; }, {}) : x);
function leadFoto(l) {
  const o = {};
  Object.keys(LEAD_CHAVES).forEach((k) => { let v = (l || {})[k]; if (k === 'perfil' && v && typeof v === 'object') { v = { ...v }; delete v.em; delete v.por; } o[k] = jsonEst(v == null || v === '' ? null : v); });
  return o;
}
function leadMudouDesde(id) {
  const ini = S.leadIni && S.leadIni.id === id ? S.leadIni.foto : null; if (!ini || !S.leads[id]) return [];
  const ag = leadFoto(S.leads[id]);
  return Object.keys(LEAD_CHAVES).filter((k) => ini[k] !== ag[k]).map((k) => LEAD_CHAVES[k]);
}
function gavValores() {
  const g = document.querySelector('#sobre .gaveta'); if (!g) return '';
  return JSON.stringify([...g.querySelectorAll('input,select,textarea')].filter((e) => !['file', 'search', 'button', 'submit', 'hidden'].includes(e.type)).map((e) => (e.type === 'checkbox' || e.type === 'radio' ? e.checked : e.value)));
}
function gavSnap(tipo, id) {
  S.leadIni = tipo === 'lead' && id && S.leads[id] ? { id, foto: leadFoto(S.leads[id]) } : null;
  S.descartarAte = 0; S.gavIni = null;
  setTimeout(() => { if (S.aberto && S.aberto.tipo === tipo && S.aberto.id === id) S.gavIni = gavValores(); }, 0);   // depois dos ajustes automáticos do formulário
}
function fecharPedindo() {
  if (!S.aberto) return;
  if (S.novo && /^(novoimv|fotosimv)$/.test(S.aberto.tipo) && !(S.descartarAte > Date.now())) {   // trocas-bloco3-form (184)
    if (S.aberto.tipo === 'fotosimv') { const o = document.getElementById('fotosObs'); if (o && o.value.trim() !== String(S.novo.obs || '').trim()) { S.novo.obs = o.value; S.novo.sujo = true; } }
    if (novoTemConteudo(S.novo)) {
      S.descartarAte = Date.now() + 5000;
      if (S.gestor && !gestorPodeGravar(S.novo, true)) { toast(S.novo.agenciador ? 'Este cadastro não foi feito por você: nada é salvo daqui. Toque fora (ou Esc) de novo para fechar.' : 'Painel do gestor: sem o agenciador, este cadastro não fica salvo. Toque fora (ou Esc) de novo para fechar e descartar.'); return; }
      if (S.novo.sujo) gravarNovo('rascunho', true).then((ok) => { if (ok && S.novo) S.novo.sujo = false; });
      toast('O rascunho fica salvo em Solicitações. Toque fora (ou Esc) de novo para fechar.'); return;
    }
  }
  const sujo = !S.novo && S.gavIni != null && gavValores() !== S.gavIni;
  if (sujo && !(S.descartarAte > Date.now())) { S.descartarAte = Date.now() + 5000; toast('Você tem algo digitado e não salvo. Toque fora (ou Esc) de novo para descartar.'); return; }
  fechar();
}
const avisoDemora = () => S.demora ? '<div class="msg" style="margin:0 0 10px">Está demorando para carregar os seus leads. Nada foi apagado: confira a internet e recarregue a página se continuar.</div>' : '';
document.addEventListener('change', (ev) => {
  const el = ev.target; if (!el || !el.dataset || el.dataset.vlr == null || !/[a-z]/i.test(el.value)) return;
  const n = numVlr(el.value); if (n != null) { el.value = fmtVlr(n); el.dispatchEvent(new Event('input', { bubbles: true })); }
});

// ---------- Gavetas ----------
function abrir(tipo, id, semFoco) {
  S.aberto = { tipo, id };
  const html = tipo === 'tarefa' ? TF.gaveta(id) : tipo === 'atrib' ? TF.gavetaAtrib() : tipo === 'meu' ? gavetaMeu(id) : tipo === 'base' ? gavetaBase(id) : tipo === 'lead' ? gavetaLead(id) : tipo === 'novo' ? gavetaLead(null) : tipo === 'alt' ? gavetaAlterar(id) : tipo === 'novoimv' ? gavetaNovoImovel() : tipo === 'fotosimv' ? gavetaFotosImv() : tipo === 'sol' ? gavetaSol(id) : tipo === 'agenc' ? gavetaAgenc(id) : tipo === 'conversa' ? gavetaConversa(id) : tipo === 'voz' ? gavetaVoz() : tipo === 'pfconf' ? gavetaPfConf() : tipo === 'prazos' ? gavetaPrazosRD() : tipo === 'emp' ? gavetaEmp(id) : tipo === 'cons' ? gavetaCons(id) : tipo === 'tela' ? gavetaTela(id) : tipo === 'rel' ? gavetaRel() : tipo === 'metasvid' ? gavetaMetasVid(id) : gavetaVitrine(id);
  const so = document.getElementById('sobre');
  so.innerHTML = `<div class="sobre" data-fundo>${html}</div>`;
  if (!semFoco) { const pri = so.querySelector('input,select,textarea,button'); if (pri) pri.focus(); }
  gavSnap(tipo, id);   // trocas-usabilidade-f1
}
function fechar() { if (S.novo && S.novo.sujo) gravarNovo('rascunho', true); if (ctrlIA) { ctrlIA.abort(); ctrlIA = null; } S.aberto = null; S.novo = null; S.proposta = null; document.getElementById('sobre').innerHTML = ''; }
function redesenharGaveta() { const g = document.querySelector('.gaveta'), y = g ? g.scrollTop : 0; abrir(S.aberto.tipo, S.aberto.id, true); const g2 = document.querySelector('.gaveta'); if (g2) g2.scrollTop = y; }

// ---------- Escritas ----------
async function gravar(fn, okMsg) {
  if (S.gestor) { toast(SO_LEITURA); return false; }
  try { await fn(); if (okMsg) toast(okMsg); return true; }
  catch (e) {
    const c = e && e.code;
    if (c === 'invalid_argument' && !S.semPermissao) { S.semPermissao = true; toast('Você não tem permissão para gravar aqui. Fale com a diretoria.'); }
    else if (c === 'unavailable') toast('Sem conexão agora. Tente de novo em instantes.');
    else toast('Não foi possível salvar: ' + (e && e.message || 'erro desconhecido'));
    return false;
  }
}
// Interesse manda na Finalidade (08/11/2026): Comprador/Vendedor → Venda; anual → Locação; temporada → Temporada.
// A Finalidade some do formulário; em "A definir" a finalidade já gravada é mantida (trocas-usabilidade-f1, Lucas #13) e o bloco do perfil diz se é o que o cliente procura ou o imóvel que ele tem.
const FIN_DO_INT = { comprador: 'Venda', vendedor: 'Venda', locatario_anual: 'Locação', locador_anual: 'Locação', locatario_temporada: 'Temporada', locador_temporada: 'Temporada' };
function ajustaFinInt() {
  const si = document.getElementById('lInt'); if (!si) return;
  const k = si.value, fin = FIN_DO_INT[k], x = INT_POR[k], lado = x ? x.lado : 'def';
  const box = document.getElementById('pFinBox'), sf = document.getElementById('pFin'), au = document.getElementById('pFinAuto'), tit = document.getElementById('pTit');
  if (sf && fin) sf.value = fin;
  if (box) box.hidden = true; // Finalidade abolida (08/11/2026, 10h17): só o Interesse; a finalidade gravada vem dele
  if (au) { au.hidden = true; au.textContent = ''; }
  if (tit) tit.textContent = lado === 'tem' ? 'Imóvel que o cliente tem' : lado === 'procura' ? 'O que o cliente procura' : 'Perfil do cliente';
  const rot = (id, txt) => { const i = document.getElementById(id), l = i && i.closest('label'); if (l && l.firstChild && l.firstChild.nodeType === 3) l.firstChild.nodeValue = txt; };
  const tem = lado === 'tem';
  rot('pMin', tem ? 'Valor pedido, de (R$)' : 'Valor mínimo (R$)'); rot('pMax', tem ? 'Valor pedido, até (R$)' : 'Valor máximo (R$)');
  rot('pDorm', tem ? 'Dormitórios' : 'Dormitórios (mín.)'); rot('pVagas', tem ? 'Vagas' : 'Vagas (mín.)');
  si.dataset.finOk = k;
}
document.addEventListener('change', (e) => { if (e.target && e.target.id === 'lInt') ajustaFinInt(); });
new MutationObserver(() => { const si = document.getElementById('lInt'); if (si && si.dataset.finOk !== si.value) ajustaFinInt(); }).observe(document.documentElement, { childList: true, subtree: true });
// varredura-r2 (C09): origem em lista fechada (campo origem_lead); campanha ou detalhe fica em campanha, como sempre
const ORIGENS_LEAD = ['Site da Vivere', 'Portal', 'Instagram / Facebook', 'Google', 'Indicação', 'Placa', 'Plantão', 'WhatsApp', 'Captação ativa', 'Outro'];
const val = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
async function salvarLead(form) {
  const id = form.dataset.id, novo = !id, fSel = FC.funilDoInteresse(val('lInt')), etapa = FC.etapaNoFunil(val('lEtapa'), fSel);
  const err = document.getElementById('eLead'); err.textContent = '';
  if (!novo && !S.leads[id]) { err.textContent = S.leadsArq[id] ? 'Este lead foi arquivado e está em Arquivados (só leitura). Feche e reabra.' : 'Lead não encontrado. Feche e reabra.'; return; }   // trocas-leads-arquivados
  if (etapa === 'Perdido' && !val('lMotivo')) { err.textContent = 'Informe o motivo da perda.'; return; }
  const perfil = { finalidade: FIN_DO_INT[val('lInt')] || (!novo && S.leads[id] && S.leads[id].perfil && S.leads[id].perfil.finalidade) || '', tipo: val('pTipo'), bairros: val('pBairros'), vmin: numVlr(val('pMin')), vmax: numVlr(val('pMax')), dorm: val('pDorm') ? Number(val('pDorm')) : null, vagas: val('pVagas') ? Number(val('pVagas')) : null, obs: val('pObs'), em: agora().slice(0, 16), por: 'corretor' };
  if ([perfil.vmin, perfil.vmax].some((v) => v != null && v > 0 && v < 100)) { err.textContent = 'Valor do perfil muito baixo. Escreva o valor cheio (1.500.000) ou "1,5 mi".'; return; }   // trocas-usabilidade-f1 (Lucas #6)
  const intSel = val('lInt');
  // perfil do lead (vivere-ia-perfil-amplo-leads F2, 17/11/2026): redes só as que o cliente informou; consentimento registrado com data
  const l0 = (!novo && S.leads[id]) || {}, consMarc = !!(document.getElementById('pCons') || {}).checked, redesV = val('pRedes').trim().slice(0, 300);
  const extraPerfil = {};
  if (redesV || l0.redes) extraPerfil.redes = redesV;
  if (consMarc) extraPerfil.consentimento = l0.consentimento && l0.consentimento.ok ? l0.consentimento : { ok: true, em: agora().slice(0, 16), por: 'corretor', canal: 'corretor' };
  else if (l0.consentimento && l0.consentimento.ok) extraPerfil.consentimento = { ok: false, em: agora().slice(0, 16), por: 'corretor', canal: 'corretor' };
  const dados = { ...(INT_POR[intSel] ? { interesse: intSel } : {}), etapa, motivo: etapa === 'Perdido' ? val('lMotivo') : '', prox_acao: val('lProx'), data_prox: val('lData'), imovel_interesse: val('lImovel').toUpperCase(), data_fechamento: FC.ganho(etapa, fSel) ? (val('lFech') || hojeISO()) : '', perfil, ...extraPerfil, ...(FC.def(fSel).campos.length ? { campos: { ...((!novo && S.leads[id] && S.leads[id].campos) || {}), ...lerCamposFunil(fSel) } } : {}), ...lerCamposValor(fSel, novo ? null : S.leads[id], etapa), atualizado_em: agora(), origem: 'painel' };
  if (novo) {
    if (!val('lNome') || digitos(val('lTel')).length < 10) { err.textContent = 'Informe o nome e um telefone com DDD.'; return; }
    if (!val('lOrig')) { err.textContent = 'Escolha a origem do lead.'; return; }
    // varredura-r2 (C05): telefone que já existe avisa antes; o segundo toque cadastra assim mesmo
    const tk = telChave(val('lTel')), igual = [...Object.entries(S.leads), ...Object.entries(S.leadsArq || {})].filter(([, x]) => telChave(x.telefone) === tk);
    if (igual.length && form.dataset.repetido !== tk) {
      form.dataset.repetido = tk; const [iid, il] = igual[0];
      err.innerHTML = `Este telefone já é de <b>${esc(il.nome || 'um lead')}</b> (${arqL(il) ? 'arquivado' : esc(etapaDe(il))}${il.entrada ? ', entrou em ' + dt(il.entrada) : ''})${igual.length > 1 ? ` e de mais ${igual.length - 1}` : ''}. <button class="copiar" type="button" data-lead="${esc(iid)}">Abrir</button> Para cadastrar assim mesmo, toque em Cadastrar de novo.`; return; }
    const hist = val('lObsNovo') ? [{ em: agora().slice(0, 16), tipo: 'Observação', texto: val('lObsNovo') }] : [];
    const novoId = 'n-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const ok = await gravar(() => db.collection('leads').doc(novoId).set({ ...dados, nome: val('lNome'), telefone: digitos(val('lTel')), ...(val('lMail') ? { email: val('lMail') } : {}), origem_lead: val('lOrig'), campanha: val('lOrigDet') || val('lOrig'), entrada: hojeISO(), historico: hist, criado_no_painel: true }), 'Lead cadastrado.');
    if (ok) { fechar(); S.aba = 'leads'; render(); }
  } else {
    const mud = leadMudouDesde(id);   // trocas-usabilidade-f1 (Lucas #3)
    // pedido nº 151 (Hugo, aprovado pelo Cleiton em 23/11/2026): o corretor corrige nome, telefone e e-mail do próprio lead;
    // o dado recebido fica guardado em 'original' e cada troca entra em 'alteracoes_contato' e no histórico
    const l1 = S.leads[id] || {}, nNome = val('lNomeEd').trim(), nTel = digitos(val('lTelEd')), nMail = val('lMailEd').trim();
    if (!nNome) { err.textContent = 'O nome do lead não pode ficar vazio.'; return; }
    if (nTel && nTel.length < 10) { err.textContent = 'Telefone com DDD, por favor (10 ou 11 dígitos).'; return; }
    const trocas = [['nome', l1.nome || '', nNome], ['telefone', digitos(l1.telefone || ''), nTel], ['email', l1.email || '', nMail]].filter(([, a, b]) => a !== b);
    if (trocas.length) {
      const quando = agora().slice(0, 16), quem = S.info.slug || 'corretor';
      if (!l1.original) dados.original = { nome: l1.nome || '', telefone: l1.telefone || '', email: l1.email || '', campanha: l1.campanha || '', guardado_em: quando };
      dados.alteracoes_contato = [...(Array.isArray(l1.alteracoes_contato) ? l1.alteracoes_contato : []), ...trocas.map(([campo, antes, depois]) => ({ em: quando, por: quem, campo, antes, depois }))];
      for (const [campo, , depois] of trocas) dados[campo] = depois;
      dados.historico = [...(dados.historico || histDe(l1)), { em: quando, tipo: 'Observação', texto: 'Contato corrigido pelo corretor: ' + trocas.map(([c, a, b]) => `${c} ${a || '(vazio)'} → ${b || '(vazio)'}`).join('; ') }];
    }
    if (mud.length && form.dataset.porCima !== '1') { form.dataset.porCima = '1'; err.textContent = `Este lead mudou desde que você abriu (${mud.join(', ')}). Feche e reabra para ver a versão nova, ou toque em Salvar de novo para gravar o que está na tela por cima.`; return; }
    if (etapa !== ((S.leads[id] || {}).etapa || 'Novo')) { dados.etapa_em = agora(); dados.etapa_por = 'corretor'; const de = etapaDe(S.leads[id] || {}); if (de !== etapa) dados.historico = [...(dados.historico || histDe(S.leads[id] || {})), { em: agora().slice(0, 16), tipo: 'Observação', texto: `Etapa: ${de} → ${etapa}${etapa === 'Perdido' && val('lMotivo') ? ' (' + val('lMotivo') + ')' : ''}.` }]; }
    const ok = await gravar(() => db.collection('leads').doc(id).update(dados), 'Alterações salvas.');
    delete form.dataset.porCima;   // trocas-usabilidade-f1
    if (ok) fechar();
  }
}
// Tratativa intuitiva (08/12/2026, caso Arthur): o corretor escrevia "me lembre dia 15/12" só no texto e o lead seguia em Novo e sem próxima ação.
// Agora o quadro tem Próximo passo e Quando; a data escrita no texto ("dia 15/12", "amanhã", "daqui a 3 dias", "semana que vem") preenche o Quando sozinha;
// e o 1º contato (Ligação, WhatsApp, E-mail, Visita) tira o lead de Novo/A captar para Contato feito.
function dataDoTexto(t) {
  const x = String(t || '').toLowerCase(), d0 = new Date(); d0.setHours(12, 0, 0, 0);
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const soma = (n) => { const d = new Date(d0); d.setDate(d.getDate() + n); return iso(d); };
  // varredura-r2 (C06, 23/12/2026): "falei dia 18/12" conta o passado e não vira lembrete no ano que vem. Lê todas as datas do texto:
  // com ano, só vale se não passou; sem ano, a que passou há até 60 dias é relato; nada além de 6 meses à frente.
  const lim = soma(183), hoje = iso(d0), re = /(dia|em|at[ée]|para|pra|no|na)?\s*(?:^|[^\d,.\/])(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?![\d\/])(?!\s*(quarto|dorm|su[ií]te|banh|vaga))/g;
  let m;
  while ((m = re.exec(x))) {
    if (!m[1] && m[3].length < 2) continue;   // "3/4 quartos" não é data; "dia 3/4" e "15/12" são
    const dd = +m[2], mm = +m[3]; let aa = m[4] ? +m[4] : d0.getFullYear(); if (aa < 100) aa += 2000;
    if (dd < 1 || dd > 31 || mm < 1 || mm > 12) continue;
    let d = new Date(aa, mm - 1, dd, 12); if (d.getMonth() !== mm - 1) continue;
    if (d < d0) { if (m[4] || (d0 - d) / 864e5 <= 60) continue; d = new Date(aa + 1, mm - 1, dd, 12); }
    const v = iso(d); if (v >= hoje && v <= lim) return v;
  }
  if (/depois de amanh[ãa]/.test(x)) return soma(2);
  if (/amanh[ãa]/.test(x)) return soma(1);
  m = x.match(/daqui a (\d{1,2}) dias?/); if (m) return soma(+m[1]);
  if (/semana que vem|pr[óo]xima semana/.test(x)) return soma(7);
  return '';
}
function hDataDoTexto() {
  const t = document.getElementById('hTexto'), d = document.getElementById('hData'), dica = document.getElementById('hDataDica'); if (!t || !d) return;
  const v = dataDoTexto(t.value);
  if (v && (!d.value || d.dataset.auto === '1')) { d.value = v; d.dataset.auto = '1'; if (dica) { dica.hidden = false; dica.textContent = 'Data lida do texto: ' + dt(v) + '. Confira.'; } }
}
document.addEventListener('input', (e) => { if (e.target && e.target.id === 'hTexto') hDataDoTexto(); if (e.target && e.target.id === 'hData') { e.target.dataset.auto = ''; const dc = document.getElementById('hDataDica'); if (dc) dc.hidden = true; } });
async function registrarHist(form) {
  const id = document.getElementById('fLead').dataset.id, l = S.leads[id]; if (!l) return;
  const texto = val('hTexto'); if (!texto) return;
  const tipo = val('hTipo'), h = [...histDe(l), { em: agora().slice(0, 16), tipo, texto }];
  // varredura-r2 (C03): os campos abrem vazios. Passo novo grava; sem passo novo, o que já venceu (ou é de hoje) sai, porque acabou de ser
  // cumprido, e o que está no futuro continua. Observação solta não mexe no próximo passo.
  let prox = val('hProx'), data = val('hData') || dataDoTexto(texto);
  if (data && !prox) prox = 'Retornar contato' + (l.nome ? ' com ' + String(l.nome).split(' ')[0] : '');
  const patch = { historico: h, atualizado_em: agora(), origem: 'painel' };
  const temAnt = !!(l.prox_acao || l.data_prox), antFut = !!l.data_prox && l.data_prox > hojeISO(), cumpriu = temAnt && !antFut && tipo !== 'Observação' && (!!l.data_prox);
  if (prox || data) { patch.prox_acao = prox; patch.data_prox = data; }
  else if (cumpriu) { patch.prox_acao = ''; patch.data_prox = ''; }
  const et = etapaDe(l), contato = /Liga|WhatsApp|E-mail|Visita/.test(tipo);
  if (contato && (et === 'Novo' || et === 'A captar') && FC.def(funilDe(l)).etapas.includes('Contato feito')) { patch.etapa = 'Contato feito'; patch.etapa_em = agora(); patch.etapa_por = 'corretor'; }
  // C15: o que o cliente procura, perguntado na hora da tratativa quando o lead ainda não tem perfil
  const pf = { tipo: val('hPfTipo'), bairros: val('hPfBairros'), vmax: numVlr(val('hPfMax')) }, temPf = !!(pf.tipo || pf.bairros || pf.vmax);
  if (temPf) patch.perfil = { ...(l.perfil || {}), ...Object.fromEntries(Object.entries(pf).filter(([, v]) => v != null && v !== '')), finalidade: (l.perfil || {}).finalidade || FIN_DO_INT[l.interesse] || '', em: agora().slice(0, 16), por: 'corretor' };
  const fProx = 'prox_acao' in patch ? patch.prox_acao : (l.prox_acao || ''), fData = 'data_prox' in patch ? patch.data_prox : (l.data_prox || '');
  const msg = 'Tratativa registrada' + (patch.etapa ? '. Lead em Contato feito' : '') + (patch.data_prox ? '. Lembrete em ' + dt(patch.data_prox) + '.' : !fProx && !fData && patch.etapa && autoTarefasLigadas() ? '. O próximo passo foi marcado sozinho: confira no lead.' : !fProx && !fData ? '. Falta o próximo passo e a data: sem isso o lead fica em "Sem próxima ação".' : antFut && !prox && !data ? '. O próximo passo continua: ' + (l.prox_acao || 'ação marcada') + ' em ' + dt(l.data_prox) + '.' : '.');
  const ok = await gravar(() => db.collection('leads').doc(id).update(patch), msg);
  if (ok) {
    S.leads[id] = { ...S.leads[id], ...patch };
    ['hTexto', 'hProx', 'hData', 'hPfTipo', 'hPfBairros', 'hPfMax'].forEach((k) => { const e = document.getElementById(k); if (e) e.value = ''; });
    const hd = document.getElementById('hDataDica'); if (hd) hd.hidden = true;
    const ha = document.getElementById('hAtual'); if (ha) ha.innerHTML = proxAtualHTML(S.leads[id]);
    if (temPf) { const b = document.getElementById('hPerfil'); if (b) b.remove(); const put = (k, v) => { const e = document.getElementById(k); if (e && v != null && v !== '') e.value = v; }; put('pTipo', pf.tipo); put('pBairros', pf.bairros); put('pMax', pf.vmax ? fmtVlr(pf.vmax) : ''); }
    const hl = document.getElementById('histLista'); if (hl) hl.innerHTML = htmlHist({ historico: h });
    const a = document.getElementById('lProx'), d = document.getElementById('lData'), e = document.getElementById('lEtapa');
    if (a && 'prox_acao' in patch) a.value = patch.prox_acao; if (d && 'data_prox' in patch) d.value = patch.data_prox; if (e && patch.etapa) e.value = patch.etapa;
  }
}
async function enviarAlteracao(form) {
  const id = form.dataset.id, m = S.meus[id], err = document.getElementById('eAlt'); err.textContent = '';
  const alt = lerAlteracoes(m);
  const obs = val('a_obs');
  if (!Object.keys(alt).length && !obs) { err.textContent = 'Nada mudou. Altere algum campo ou escreva uma observação.'; return; }
  const motRet = motivoRetirada(alt, err); if (motRet === null) return;
  const ped = await pedirAlteracao({ imovel_id: id, ref: m.ref, alteracoes: alt, obs: [motRet, obs].filter(Boolean).join(' '), motivo_retirada: motRet || null, status: 'pendente', criado_em: agora(), corretor: S.info.slug || '' });
  if (ped) { toast(ped.msg); fechar(); S.aba = 'solicitacoes'; try { sessionStorage.setItem('painel.aba', S.aba); } catch (e) {} render(); }
}

// ---------- Eventos ----------
document.addEventListener('click', async (ev) => {
  const t = ev.target.closest('button,a,[data-abre],[data-fundo]'); if (!t) return;
  if (t.matches('[data-fundo]') && ev.target === t) return fecharPedindo();   // trocas-usabilidade-f1 (Lucas #7)
  const d = t.dataset;
  if (d.aba) { S.aba = d.aba === 'oportunidades' && t.matches('#abas button, #ml .ml-g') ? 'pesquisa' : d.aba; try { sessionStorage.setItem('painel.aba', S.aba); } catch (e) {} render(); window.scrollTo(0, 0); return; } // imoveis-ofertas: Imóveis (menu) abre em Pesquisar; Ofertas só pelo submenu
  if (d.fechar !== undefined) return fechar();
  if (d.ord) { const [k, c] = d.ord.split('|'); const st = S.sort[k]; S.sort[k] = { c, d: st && st.c === c ? -st.d : (['valor', 'atu', 'cad', 'entrada', '_ult', 'criado_em', 'area', 'dorm', 'vagas', 'data_prox', '_n', '_mat', '_vmin', '_m2', 'n', 'media', 'min'].includes(c) ? -1 : 1) }; if (k === 'vit') S.pagVit = 0; return render(); }
  if (d.ordm) { const st = S.sort.meus; S.sort.meus = { c: d.ordm, d: st.c === d.ordm ? -st.d : (['_end', 'bairro', 'ref'].includes(d.ordm) ? 1 : -1) }; return render(); }
  if (d.fm !== undefined) { const [k, v] = d.fm.split('|'); S.fm[k] = S.fm[k] === v ? '' : v; return render(); }
  if (d.pagtam) { try { localStorage.setItem('painel.pagTam', d.pagtam); } catch (e) {} S.pagVit = 0; S.pagM2 = {}; S.pagGen = {}; S.opPg = 0; return render(); }
  if (d.pag) { const [k, s] = d.pag.split('|'); if (/^m2[VA]/.test(k)) { S.pagM2 = S.pagM2 || {}; S.pagM2[k] = Math.max(0, (S.pagM2[k] || 0) + Number(s)); return render(); } if (k === 'vit') { S.pagVit = Math.max(0, S.pagVit + Number(s)); render(); document.querySelector('.tabela')?.scrollIntoView({ block: 'start' }); } else { S.pagGen = S.pagGen || {}; S.pagGen[k] = Math.max(0, (S.pagGen[k] || 0) + Number(s)); render(); if (k === 'meus_imv') document.querySelector('.pag-meus')?.scrollIntoView({ block: 'start' }); } return; }
  if (d.int !== undefined) { S.filtroInt = S.filtroInt === d.int ? '' : d.int; return render(); }
  if (d.funil) { S.funil = d.funil; S.filtroInt = ''; S.filtroEtapa = 'abertos'; try { localStorage.setItem('painel.funil', d.funil); } catch (e) {} return render(); }
  if (d.negnovo) return abrirNegocioLigado(d.negnovo);
  if (d.etapa) { S.filtroEtapa = d.etapa; return render(); }
  if (d.pmfiltro != null) { S.pmFiltro = !S.pmFiltro; return render(); }
  if (d.pvfiltro != null) { S.pvFiltro = !S.pvFiltro; return render(); }   // filtros da Pesquisa recolhidos no celular (02/11/2026)
  if (d.opfiltro) { S.opFiltro = d.opfiltro; S.opPg = 0; return render(); }
  if (d.opab) { S.opAb = S.opAb === d.opab ? '' : d.opab; return render(); }
  if (d.opord) { S.opOrd = proxOrdP(S.opOrd, d.opord); S.opPg = 0; return render(); }
  if (d.oplfil) { focaFilOpP(d.oplfil); return; }
  if (d.oplimpa) { S.opFl = FL_VAZIO(); S.opPg = 0; return render(); }
  if (d.oppg) { S.opPg = Math.max(0, (S.opPg || 0) + Number(d.oppg)); render(); document.querySelector('.opl-wrap')?.scrollIntoView({ block: 'start' }); return; }
  if (d.opmais) { S.opMais[d.opmais] = !S.opMais[d.opmais]; return render(); }
  if (d.opia) return opPedirIA(d.opia);
  if (d.opconf) return opConfirmar(d.opconf);
  if (d.opver) { fechar(); S.aba = 'oportunidades'; S.q.oportunidades = (S.leads[d.opver] || {}).nome || ''; try { sessionStorage.setItem('painel.aba', S.aba); } catch (e) {} render(); window.scrollTo(0, 0); return; }
  if (d.opof) { const [lid, iid] = d.opof.split('|'); opMarca(lid, iid, 'ofertado', 'WhatsApp'); return; }
  if (d.opcopia) { const [lid, iid] = d.opcopia.split('|'); const l = S.leads[lid] || {}, it = ctxOp().porId.get(iid) || {}; const msg = OP.mensagem(l, it, (String(S.info.saudacao || '').trim() || S.info.corretor || '').split(' ')[0]);
    try { await navigator.clipboard.writeText(msg); } catch (e) { toast('Copie manualmente: ' + msg); }
    if (!digitos(l.telefone) || t.dataset.confirma) return opMarca(lid, iid, 'ofertado', 'mensagem copiada');
    t.dataset.confirma = '1'; t.textContent = 'Copiada · marcar ofertado'; toast('Mensagem copiada. Toque de novo para marcar como ofertado.'); return; }
  if (d.opdesc) { const [lid, iid] = d.opdesc.split('|'); return opMarca(lid, iid, 'descartado'); }
  if (d.opreabre) { const [lid, iid] = d.opreabre.split('|'); return opMarca(lid, iid, null); }
  if (d.oplado) { S.opLado = d.oplado === 'tem' ? 'tem' : 'procura'; return render(); }
  if (d.optem) { S.opTem = d.optem === 'todos' ? 'todos' : 'com'; S.opTemMais = false; return render(); }
  if (d.optemord) { const o = S.opTemOrd; S.opTemOrd = { k: d.optemord, d: o.k === d.optemord ? -o.d : -1 }; return render(); }
  if (d.optemmais) { S.opTemMais = !S.opTemMais; return render(); }
  if (d.coranun) { const lid = d.coranun, l = S.leads[lid] || {}, c = capDe(l) || {};
    if (pedidoCorAnun(lid)) { toast('Você já avisou a diretoria sobre este lead.'); return; }
    if (!t.dataset.confirma) { t.dataset.confirma = '1'; t.textContent = 'Confirmar: é corretor ou imobiliária'; toast('Toque de novo para confirmar.'); return; }
    const ok = await gravar(() => db.collection('solicitacoes').doc('s-' + Date.now().toString(36)).set({ tipo: 'corretor_anunciante', lead_painel: lid, capt_lead: c.lead_hub || '',
      ref: 'Corretor anunciante', obs: '', status: 'pendente', criado_em: agora(), enviado_em: agora(), corretor: S.info.slug || '' }), 'Aviso enviado. A diretoria registra o telefone na próxima entrega.');
    if (!ok) { delete t.dataset.confirma; t.textContent = '🏷️ É corretor ou imobiliária'; }
    return; }
  if (d.captpede) { const [lead, cli] = d.captpede.split('|');
    if (pedidoCapt(lead)) { toast('Você já pediu a captação deste imóvel.'); return; }
    if (captAprovada(lead)) { toast('A captação deste imóvel já foi aprovada: o proprietário chega em Meus leads na entrega das 7h43.'); return; }
    if (!t.dataset.confirma) { t.dataset.confirma = '1'; t.textContent = 'Confirmar: pedir à diretoria'; toast('Toque de novo para pedir à diretoria a captação deste imóvel.'); return; }
    const c = (S.capt || {})[lead] || {}, l = S.leads[cli] || {};
    const ok = await gravar(() => db.collection('solicitacoes').doc('s-' + Date.now().toString(36)).set({ tipo: 'captacao', capt_id: lead, ref: 'Captado · ' + (c.bairro || ''),
      imovel: [c.fin, c.tipo, c.bairro, c.dorm ? c.dorm + ' dorm.' : '', valCapt(c.fin, c.valor)].filter(Boolean).join(' · '), cliente_id: cli || '', cliente_nome: l.nome || '',
      obs: '', status: 'pendente', criado_em: agora(), enviado_em: agora(), corretor: S.info.slug || '' }), 'Pedido enviado à diretoria. O telefone do proprietário chega quando o lead for distribuído a você.');
    if (!ok) { delete t.dataset.confirma; t.textContent = '⚡ Captar este imóvel primeiro'; }
    return; }
  if (d.lead) { S.aba = 'leads'; render(); return abrir('lead', d.lead); }
  if (d.abre) { const [tp, id] = d.abre.split(/:(.*)/s); if (tp === 'tarefa') return abrir('tarefa', id); if (tp === 'sol') { const so = S.sol[id]; if (so && !S.ehDono && statusDe(id, so) === 'rascunho' && so.tipo !== 'alteracao') return continuar(id); return abrir('sol', id); } if (tp === 'emp') { S.empFicha = 'geral'; return abrir('emp', id); } if (tp === 'cons') return abrir('cons', id); if (tp === 'meu') return abrir('meu', id); if (tp === 'base' && S.gestor) return abrir('base', id); return abrir(tp === 'lead' ? 'lead' : 'vit', id); }
  if (d.continuar) return continuar(d.continuar);
  if (d.fotosimv) { S.novo = novoRegistro('fotos', { imovel_id: d.fotosimv }); return abrir('fotosimv'); }
  if (d.ia) return gerarIA(d.ia);
  if (d.remlazer) { if (!tocarDeNovo(t, '✓', 'Toque no ✓ para remover a foto.')) return; S.novo.fotos_lazer.splice(Number(d.remlazer), 1); S.novo.sujo = true; return atualizarArquivos(); }
  if (d.remplaca) { if (!tocarDeNovo(t, '✓', 'Toque no ✓ para remover a foto.')) return; S.novo.foto_placa.splice(Number(d.remplaca), 1); S.novo.sujo = true; return atualizarArquivos(); }
  if (d.remfoto) { if (!tocarDeNovo(t, '✓', 'Toque no ✓ para remover a foto.')) return; S.novo.fotos.splice(Number(d.remfoto), 1); S.novo.sujo = true; return atualizarArquivos(); }
  if (d.capa) { const [f] = S.novo.fotos.splice(Number(d.capa), 1); S.novo.fotos.unshift(f); S.novo.sujo = true; return atualizarArquivos(); }
  if (d.remdoc) { if (!tocarDeNovo(t, 'Toque de novo para remover')) return; S.novo.docs.splice(Number(d.remdoc), 1); S.novo.sujo = true; return atualizarArquivos(); }
  if (d.decidir) { const [sid, stt] = d.decidir.split('|'); return decidir(sid, stt); }
  if (d.agenc) { abrir('meu', d.agenc, true); const t2 = document.getElementById('agTexto'); if (t2) { t2.scrollIntoView({ block: 'center' }); t2.focus({ preventScroll: true }); } return; }
  if (d.vermapa) { if (S.aberto) fechar(); S.pmFoco = d.vermapa; if (/^E:/.test(d.vermapa)) { S.pmEmp = true; MP_SIG = ''; } if (!S.meus[d.vermapa] && S.pmCam === 'meus') S.pmCam = 'todos'; S.aba = 'mapa'; try { sessionStorage.setItem('painel.aba', S.aba); } catch (e) {} render(); window.scrollTo(0, 0); return; }
  if (d.pmrot !== undefined || d.pmrotTira !== undefined || d.pmrotAcao !== undefined) return pmRotClique(t, d);
  if (d.pmtour || d.pmperto) return pm3dAcao(d.pmtour ? 'tour' : 'perto', d.pmtour || d.pmperto);
  if (d.pmvista) return pm3dVista(d.pmvista);
  if (d.pmcam) { S.pmCam = d.pmcam; return pontosMapa(); }
  if (d.pmemp) { S.pmEmp = S.pmEmp === false; MP_SIG = ''; return pontosMapa(); }
  if (d.pmfin) { const o = Object.assign({}, S.pmFinOff); if (o[d.pmfin]) delete o[d.pmfin]; else o[d.pmfin] = 1; S.pmFinOff = o; MP_SIG = ''; return pontosMapa(); }
  if (d.pmsit) { const o = Object.assign({}, S.pmSitOff); if (o[d.pmsit]) delete o[d.pmsit]; else o[d.pmsit] = 1; S.pmSitOff = o; MP_SIG = ''; return pontosMapa(); }
  if (d.empsub) { S.empSub = d.empsub; return render(); }
  if (d.fesit !== undefined) { S.fe.sit = d.fesit; return render(); }
  if (d.empficha) { S.empFicha = d.empficha; return redesenharGaveta(); }
  if (d.pmver) { const id = d.pmver; if (S.meus[id]) { S.fm = S.fm || { fin: '', sit: '' }; S.q.imoveis = S.meus[id].ref; S.aba = 'imoveis'; render(); window.scrollTo(0, 0); return; } return abrir('vit', id); }
  if (d.conversa !== undefined) { S.cvArq = null; if (cvRec) { try { cvRec.stop(); } catch (e) {} } return abrir('conversa', d.conversa); }
  if (t.id === 'cvMic') return ditarConversa();
  if (d.voz !== undefined) return abrir('voz');
  if (t.id === 'cvAnalisar') return analisarConversa();
  if (d.rvgerar) return gerarResumoIA(d.rvgerar);
  if (d.rvprob) return aplicarRV(d.rvprob, 'prob');
  if (d.rvprox) return aplicarRV(d.rvprox, 'prox');
  if (t.id === 'ppSalvar') return salvarProposta();
  if (t.id === 'salvarPrazos') return salvarPrazos();
  if (t.id === 'autoTarefasTg') return alternarAutoTarefas();   // trocas-bloco4-crm
  if (d.inserirfalta) { const ta = document.getElementById('respDec'); const f = faltantes(S.sol[d.inserirfalta]); ta.value = (ta.value ? ta.value.trim() + '\n' : '') + 'Complete, por favor: ' + f.join('; ') + '.'; ta.focus(); return; }
  if (t.id === 'novoImovel') { S.novo = novoRegistro('novo_imovel', { dados: { cidade: 'Florianópolis' }, ...(S.gestor && S.verComo && S.verComo !== 'todos' ? { agenciador: S.verComo } : {}) }); return abrir('novoimv'); }
  if (t.id === 'salvarRasc') { const ok = await gravarNovo('rascunho'); if (ok) S.novo.sujo = false; return; }
  if (t.id === 'enviarNovo' || t.id === 'enviarFotos') {
    const e = document.getElementById('eNovo'); e.textContent = '';
    if (t.id === 'enviarFotos') { if (!(S.novo.fotos || []).length) { e.textContent = 'Escolha ao menos uma foto.'; return; } S.novo.obs = val('fotosObs'); }
    else { S.novo.faltantes = faltantes(S.novo); }
    const ok = await gravarNovo('pendente'); if (ok) { if ((S.novo.faltantes || []).length) toast(`Enviado para aprovação${S.gestor ? ' em nome de ' + gExib(S.novo.agenciador) : ''} com ${S.novo.faltantes.length} itens faltando. A diretoria pode pedir o complemento.`); S.novo.sujo = false; fechar(); S.aba = 'solicitacoes'; try { sessionStorage.setItem('painel.aba', S.aba); } catch (er) {} render(); } return;
  }
  if (d.alterar) { if (!S.meus[d.alterar]) return abrir('alt', d.alterar); abrir('meu', d.alterar, true); const da = document.getElementById('detAlt'); if (da) { da.open = true; da.scrollIntoView({ block: 'start' }); const p1 = da.querySelector('input,select,textarea'); if (p1) p1.focus({ preventScroll: true }); } return; }
  if (d.copiar !== undefined) { try { await navigator.clipboard.writeText(d.copiar); toast('Copiado.'); } catch (e) { toast('Copie manualmente: ' + d.copiar); } return; }
  if (d.cancelar) { if (t.dataset.confirma) { await gravar(() => db.collection('solicitacoes').doc(d.cancelar).update({ status: 'cancelada', cancelada_em: agora() }), 'Solicitação cancelada.'); } else { t.dataset.confirma = '1'; t.textContent = 'Confirmar cancelamento'; } return; }
  if (t.id === 'novoLead') return abrir('novo');
  if (t.id === 'fvLimpar') { S.fv = { fin: '', tipo: '', bairro: '', dorm: '', vagas: '', vmin: '', vmax: '', m2min: '', m2max: '' }; S.q.pesquisa = ''; S.pagVit = 0; return render(); }
});
document.addEventListener('submit', (ev) => {
  ev.preventDefault();
  if (ev.target.id === 'fLead') salvarLead(ev.target);
  else if (ev.target.id === 'fHist') registrarHist(ev.target);
  else if (ev.target.id === 'fAlt') enviarAlteracao(ev.target);
  else if (ev.target.id === 'fAgenc') registrarAgenc(ev.target);
  else if (ev.target.id === 'fMeu') salvarCardImovel(ev.target);
  // fNovo não envia por Enter: os botões controlam
});
document.addEventListener('ms-change', (ev) => {   // vários bairros (26/10/2026)
  const d = ev.detail || {};
  if (d.id === 'fvBairro') { S.fv.bairro = d.valores.slice(); S.pagVit = 0; return render(); }
  if (d.id === 'feBairro') { S.fe.bairro = d.valores.slice(); return render(); }
});
document.addEventListener('change', (ev) => {
  const id = ev.target.id;
  if (id === 'lEtapa') { const fz = FC.funilDoInteresse(val('lInt')); document.getElementById('wMotivo').hidden = ev.target.value !== 'Perdido'; document.getElementById('wFech').hidden = !FC.ganho(ev.target.value, fz); }
  if (id === 'lInt') { // 16/11/2026: trocar o interesse leva o lead ao funil novo (etapa equivalente, motivos e campos do funil)
    const fz = FC.funilDoInteresse(ev.target.value), se = document.getElementById('lEtapa'), sm = document.getElementById('lMotivo'), cf = document.getElementById('campFunil');
    const fid = (document.getElementById('fLead') || {}).dataset || {}, l0 = S.leads[fid.id] || {};
    const dd = document.getElementById('dicaDefinir'); if (dd) dd.hidden = fz !== 'definir';   // 07/12/2026: caso Fernanda/Gabriel, a Proposta só aparece depois do Interesse
    if (se) { const e = FC.etapaNoFunil(se.value, fz); se.innerHTML = optEtapas(fz, e); document.getElementById('wMotivo').hidden = e !== 'Perdido'; document.getElementById('wFech').hidden = !FC.ganho(e, fz); }
    if (sm) sm.innerHTML = '<option value="">Escolha</option>' + optMotivos(fz, sm.value);
    if (cf) cf.innerHTML = camposFunilHTML(fz, l0.campos);
    const cv = document.getElementById('campValor'); if (cv) cv.innerHTML = camposValorHTML(fz, { ...l0, etapa: se ? se.value : l0.etapa });
  }
  if (id === 'lEtapa' || id === 'lProb' || id === 'lValor' || id === 'lRecPct' || (ev.target.dataset && ev.target.dataset.cf === 'valor_pretendido')) atualizaResumoValor();
  const el = ev.target;
  if (S.novo && el.dataset && el.dataset.campo) { S.novo.dados[el.dataset.campo] = el.dataset.vlr != null ? (numVlr(el.value) ?? '') : el.type === 'number' ? (el.value === '' ? '' : Number(el.value)) : el.value.trim(); S.novo.sujo = true; agendarRascunho(); if (el.tagName === 'SELECT') return redesenharGaveta(); return atualizarArquivos(); }
  if (S.novo && el.dataset && el.dataset.multi) { const k = el.dataset.multi; S.novo.dados[k] = [...document.querySelectorAll(`[data-multi="${k}"]:checked`)].map((x) => x.value); S.novo.sujo = true; agendarRascunho(); return atualizarArquivos(); }
  if (el.id === 'ppAlvo') return ajustarProposta();
  if (/^(up|cam)Lazer$/.test(el.id) && el.files.length) { const fs = [...el.files]; el.value = ''; return enviarArquivos(fs, 'lazer'); }
  if (/^(up|cam)Placa$/.test(el.id) && el.files.length) { const fs = [...el.files].slice(0, 1); el.value = ''; return enviarArquivos(fs, 'placa'); }
  if (el.id === 'upFotos' && el.files.length) { const fs = [...el.files]; el.value = ''; return enviarArquivos(fs, 'fotos'); }
  if (el.id === 'camFotos' && el.files.length) { const fs = [...el.files]; el.value = ''; return enviarArquivos(fs, 'fotos'); }
  if (el.id === 'upDocs' && el.files.length) { const fs = [...el.files]; el.value = ''; return enviarArquivos(fs, 'docs', val('tipoDoc')); }
  const fe = { feCons: 'cons', feBairro: 'bairro', feRevEmp: 'revEmp' };
  if (fe[id]) { S.fe[fe[id]] = ev.target.value; return render(); }
  if (id === 'feDisp' || id === 'feMat') { S.fe[id === 'feDisp' ? 'disp' : 'mat'] = ev.target.checked; return render(); }
  const mapa = { fvFin: 'fin', fvTipo: 'tipo', fvBairro: 'bairro', fvDorm: 'dorm', fvVagas: 'vagas', fvMin: 'vmin', fvMax: 'vmax', fvM2Min: 'm2min', fvM2Max: 'm2max' };
  if (mapa[id]) { S.fv[mapa[id]] = ev.target.dataset.vlr != null ? (numVlr(ev.target.value) ?? '') : ev.target.value; S.pagVit = 0; render(); }
});
document.addEventListener('input', (ev) => {   // valor pontuado (Nicolas, 26/10/2026)
  const el = ev.target; if (!el || !el.dataset || el.dataset.vlr == null) return;
  if (/[a-z]/i.test(el.value)) return;   // 1,5 mi / 300 mil: formata ao sair do campo (trocas-usabilidade-f1, Lucas #6)
  const v = el.value, pos = el.selectionStart ?? v.length, antes = v.slice(0, pos).replace(/[^\d,]/g, '').length;
  let [i, d] = v.replace(/[^\d,]/g, '').split(/,(.*)/s); i = (i || '').replace(/^0+(?=\d)/, ''); d = d == null ? null : d.replace(/,/g, '').slice(0, 2);
  const novo = (i ? Number(i).toLocaleString('pt-BR') : (d != null ? '0' : '')) + (d != null ? ',' + d : '');
  if (novo === v) return; el.value = novo;
  let n = 0, k = 0; while (k < novo.length && n < antes) { if (/[\d,]/.test(novo[k])) n++; k++; }
  try { el.setSelectionRange(k, k); } catch (e) {}
});
let tBusca;
document.addEventListener('input', (ev) => {
  if (ev.target.id !== 'qAba') return;
  clearTimeout(tBusca);
  tBusca = setTimeout(() => { S.q[S.aba] = ev.target.value; if (S.aba === 'pesquisa') S.pagVit = 0; if (S.aba === 'mapa') { MP_SIG = ''; pontosMapa(); pintaBarra(); return; } render(); }, 220);
});
document.addEventListener('keydown', (ev) => { if (ev.target.id === 'qAba' && ev.key === 'Escape') { ev.target.value = ''; S.q[S.aba] = ''; render(); if (S.aba === 'mapa') { MP_SIG = ''; pontosMapa(); } } });
document.addEventListener('input', (ev) => {   // trocas-bloco3-form (185): máscara de CPF e CNPJ, cursor no lugar
  const el = ev.target; if (!el || !el.dataset || !el.dataset.doc || /[a-z]/i.test(el.value)) return;
  const v = el.value, pos = el.selectionStart ?? v.length, antes = v.slice(0, pos).replace(/\D/g, '').length, novo = fmtDoc(v, el.dataset.doc);
  if (novo === v) return; el.value = novo;
  let n = 0, k = 0; while (k < novo.length && n < antes) { if (/\d/.test(novo[k])) n++; k++; }
  try { el.setSelectionRange(k, k); } catch (e) {}
});
document.addEventListener('input', (ev) => {   // trocas-bloco3-form (184): o rascunho acompanha a digitação, sem esperar sair do campo
  const el = ev.target; if (!S.novo || !el || !el.dataset || !el.dataset.campo || el.tagName === 'SELECT' || !el.closest || !el.closest('#fNovo')) return;
  S.novo.dados[el.dataset.campo] = el.dataset.vlr != null ? (numVlr(el.value) ?? '') : el.type === 'number' ? (el.value === '' ? '' : Number(el.value)) : el.value.trim();
  S.novo.sujo = true; agendarRascunho();
});
document.addEventListener('toggle', (ev) => { const el = ev.target; if (S.novo && el && el.classList && el.classList.contains('rec-campos')) S.novo.recAberto = el.open; }, true);   // trocas-bloco3-form (187): o grupo aberto continua aberto quando a gaveta se redesenha
let tRasc;
function agendarRascunho() { clearTimeout(tRasc); tRasc = setTimeout(() => { if (S.novo && S.novo.sujo && S.novo.tipo === 'novo_imovel' && S.novo.status_atual !== 'complemento') gravarNovo('rascunho', true).then((ok) => { if (ok && S.novo) S.novo.sujo = false; }); }, 4000); }
function continuar(id) { const so = S.sol[id]; if (!so) return; S.novo = { ...JSON.parse(JSON.stringify(so)), id, status_atual: statusDe(id, so) }; if (S.gestor) { S.novo.id = so._id || id; S.novo.agenciador = so._dono || so.corretor || ''; S.novo.agFixo = true; delete S.novo._dono; delete S.novo._id; } return abrir(so.tipo === 'fotos' ? 'fotosimv' : 'novoimv'); }
document.addEventListener('input', (ev) => { if (S.novo && ev.target.id === 'c_descricao') { S.novo.descricao = ev.target.value; S.novo.descricao_origem = S.novo.descricao_origem === 'ia' ? 'ia_editada' : S.novo.descricao_origem || 'corretor'; S.novo.sujo = true; agendarRascunho(); } });
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && S.aberto) fecharPedindo(); });   // trocas-usabilidade-f1 (Lucas #7)

// ---------- Tela configurável, valor e previsão (16/11/2026, fatia 2 da ampliação do CRM) ----------
// Decisões do Cleiton nos cartões de 16/11/2026: o corretor liga/desliga e ordena os cartões e as seções do Início e os blocos de
// Meus leads, escolhe as colunas da Lista, os campos do cartão (Kanban e lista do celular) e o funil e a visão de abertura. Fica em
// data/users/<id>/preferencias, campo tela_crm (como visoes_crm), com cópia no aparelho. Valor do negócio, probabilidade por etapa,
// receita estimada da Vivere e previsão do mês: regras em funis-crm.js (FC.probDe, FC.receitaDe, FC.previsao). No HUB, numa fatia 2b.
const TELA_LS = 'painel.tela_crm';
const TELA_BLOCOS = {
  inicio_cartoes: [['abertos', 'Leads em aberto'], ['atrasados', 'Atrasados'], ['hoje', 'Para hoje'], ['previsao', 'Previsão do mês'], ['imoveis', 'Meus imóveis'], ['ofertas', 'Ofertas'], ['acaptar', 'A CAPTAR'], ['solic', 'Solicitações']],
  inicio_secoes: [['fazer', 'Agora (o que fazer)'], ['tarefas', 'Tarefas de hoje, dentro de Agora'], ['metas', 'Minhas metas']], /* trocas-redesenho-f1 */
  leads_blocos: [['previsao', 'Previsão do mês'], ['interesse', 'Filtro por interesse'], ['etapas', 'Filtro por etapa (na Lista)']],
  colunas: [['telefone', 'Telefone'], ['_f', 'Funil (em Todos e na busca)'], ['interesse', 'Interesse'], ['etapa', 'Etapa'], ['valor', 'Valor'], ['prob', 'Probabilidade'], ['receita', 'Receita estimada'], ['fechamento_prev', 'Fechamento previsto'], ['data_prox', 'Próxima ação'], ['_ult', 'Último registro'], ['entrada', 'Entrada'], ['campanha', 'Origem']],
  cartao: [['interesse', 'Interesse'], ['alertas', 'Alertas (atrasado, parado, sem próxima ação)'], ['origem', 'Origem e imóvel de interesse'], ['valor', 'Valor e probabilidade'], ['fechamento', 'Fechamento previsto'], ['proxima', 'Próxima ação'], ['autor', 'Quem cadastrou ou moveu']],
};
const TELA_GRUPOS = { inicio: [['inicio_cartoes', 'Cartões do Início'], ['inicio_secoes', 'Seções do Início']], leads: [['leads_blocos', 'Blocos de Meus leads'], ['colunas', 'Colunas da Lista (computador)'], ['cartao', 'Campos do cartão (Kanban e lista do celular)']] };
const TELA_OCULTOS_PADRAO = { colunas: ['prob', 'receita'] };
S.prevMes = 'este'; S.telaAberta = false; S.telaDb = false;
function telaLocal() { try { return JSON.parse(localStorage.getItem(TELA_LS) || 'null') || {}; } catch (e) { return {}; } }
const tela = () => (S.prefs && S.prefs.tela_crm) || telaLocal();
function telaLista(g) {   // [[k, rótulo, visível]] na ordem do corretor; item novo do sistema entra no fim, visível
  const T = tela()[g] || {}, base = TELA_BLOCOS[g], ks = base.map((x) => x[0]);
  const ord = Array.isArray(T.ordem) ? T.ordem.filter((k) => ks.includes(k)) : [];
  const oc = Array.isArray(T.ocultos) ? T.ocultos : (TELA_OCULTOS_PADRAO[g] || []);
  return ord.concat(ks.filter((k) => !ord.includes(k))).map((k) => [k, base.find((x) => x[0] === k)[1], !oc.includes(k)]);
}
const telaVis = (g, k) => { const x = telaLista(g).find((y) => y[0] === k); return !x || x[2]; };
const telaOrdem = (g) => telaLista(g).filter((x) => x[2]).map((x) => x[0]);
function guardarTela(mud, msg) {
  const t = { ...tela(), ...mud, em: agora() };
  try { localStorage.setItem(TELA_LS, JSON.stringify(t)); } catch (e) {}
  S.prefs = { ...S.prefs, tela_crm: t }; render(); if (S.aberto && S.aberto.tipo === 'tela') redesenharGaveta();
  if (db && S.uid) db.doc(`data/users/${S.uid}/preferencias`).set({ ...S.prefs, atualizado_em: agora() }).then(() => { if (msg) toast(msg); }).catch(() => toast('Não consegui guardar na sua conta: por enquanto vale só neste aparelho.'));
  else if (msg) toast(msg + ' Por enquanto, só neste aparelho.');
}
function aplicarAbertura() {   // funil e visão de abertura: valem ao abrir o painel; depois o corretor navega à vontade
  if (S.telaAberta) return; S.telaAberta = true;
  const A = tela().abrir || {};
  if (A.funil === 'todos' || FC.FUNIS[A.funil]) S.funil = A.funil;
  if (A.visao && VisoesCRM.VISOES.some((v) => v[0] === A.visao)) S.prefs = { ...S.prefs, visoes_crm: { ...((S.prefs || {}).visoes_crm || {}), leads: [A.visao] } };
}
aplicarAbertura();

// ---------- valor, probabilidade e receita no lead ----------
const tabProb = () => PZ().prob_etapa;
const lerVlrNeg = (s) => numVlr(s);   // o campo [data-vlr] já pontua enquanto digita (3.500, 1.200.000)
const moeda = (v) => v == null ? '—' : v >= 1e5 ? curtoBRL(Math.round(v)) : brl(Math.round(v));
const sensV = (v) => `<span class="sens">${moeda(v)}</span>`;
function valorCartao(r) {
  const f = funilDe(r), v = FC.valorDe(r, f); if (v == null || !abertaL(r) && !ganhoL(r)) return '';
  const p = FC.probDe(r, f, tabProb());
  return `${sensV(v)}${abertaL(r) ? ` · ${p}%${FC.ajustada(r, f) ? ' (ajustada)' : ''}` : ''}`;
}
function somaColuna(X, f) {
  const L = X.map((x) => S.leads[x.id]).filter(Boolean); const vs = L.map((l) => FC.valorDe(l, f)).filter((v) => v != null);
  if (!vs.length) return '';
  const pond = L.reduce((a, l) => a + (FC.valorDe(l, f) || 0) * FC.probDe(l, f, tabProb()) / 100, 0);
  return `<b class="sens">${moeda(vs.reduce((a, b) => a + b, 0))}</b> · ponderado <span class="sens">${moeda(pond)}</span>`;
}
function colsValor() {
  return [
    { k: 'valor', l: 'Valor', n: 1, v: (r) => FC.valorDe(r, r._f), h: (r) => { const v = FC.valorDe(r, r._f); return v == null ? '<span class="mut">—</span>' : sensV(v); } },
    { k: 'prob', l: 'Prob.', n: 1, v: (r) => r._f === 'definir' ? null : FC.probDe(r, r._f, tabProb()), h: (r) => r._f === 'definir' ? '<span class="mut">—</span>' : `${FC.probDe(r, r._f, tabProb())}%${FC.ajustada(r, r._f) ? ' <span class="mut peq" title="Ajustada no negócio">aj.</span>' : ''}` },
    { k: 'receita', l: 'Receita est.', n: 1, v: (r) => FC.receitaDe(r, r._f), h: (r) => { const v = FC.receitaDe(r, r._f); return v == null ? '<span class="mut">—</span>' : sensV(v); } },
    { k: 'fechamento_prev', l: 'Fech. previsto', h: (r) => r.fechamento_prev ? `${dt(r.fechamento_prev)}${r._ab && r.fechamento_prev < hojeISO() ? ' <span class="pill alta">vencido</span>' : ''}` : '<span class="mut">—</span>' },
  ];
}
function colunasDaTela(cols) {
  const por = new Map(cols.map((c) => [c.k, c])), out = [por.get('nome')].filter(Boolean);
  telaOrdem('colunas').forEach((k) => { if (por.has(k)) out.push(por.get(k)); });
  cols.forEach((c) => { if (c.k !== 'nome' && !TELA_BLOCOS.colunas.some((x) => x[0] === c.k)) out.push(c); });
  return out;
}
function cartaoLeadMovel(r, FU) {
  const c = (k) => telaVis('cartao', k), vl = c('valor') ? valorCartao(r) : '';
  const fe = c('fechamento') && r.fechamento_prev && r._ab ? `fecha em ${dt(r.fechamento_prev)}` : '';
  return `
      <div class="cm-l1"><span class="cm-nome">${esc(r.nome)}</span>${dupDe(r.id)}${pillLado(r)}${c('interesse') ? pillInt(r) : ''}${c('alertas') && r._av.some((a) => a.p === 'alta') ? '<span class="pill alta">atrasado</span>' : ''}${hitBA(r)}<span class="cm-v">${FU ? '' : pillFunil(r)}${pillEtapa(r)}</span></div>
      ${S.gestor && S.verComo === 'todos' && r._dono ? `<div class="cm-lin">👤 ${esc(gExib(r._dono))}</div>` : ''}<div class="cm-lin"><b>${esc(fone(r.telefone))}</b>${c('origem') ? ' · ' + esc(r.campanha || 'sem origem') : ''}</div>
      ${vl || fe ? `<div class="cm-lin">${[vl, fe].filter(Boolean).join(' · ')}</div>` : ''}
      <div class="cm-lin">${c('proxima') ? (r.prox_acao || r.data_prox ? `Próxima: <b>${esc(r.prox_acao || 'ação')}</b> ${dt(r.data_prox)}` : '<span class="falta">Sem próxima ação</span>') + ' · ' : ''}último ${r._ult ? dt(r._ult).slice(0, 10) : '—'} · entrada ${r.entrada ? dt(r.entrada).slice(0, 10) : '—'}</div>${c('autor') ? autorLin(r, 'cm-lin mut peq') : ''}
      <div class="cm-lin">${btnConversaLead(r)}</div>`;
}
function camposValorHTML(f, l) {
  const F = FC.def(f); if (!F.valor) return '';
  l = l || {}; const pe = FC.probEtapa(l.etapa, f, tabProb()), R = F.receita;
  return `<div class="inteiro"><h2 style="margin:6px 0 0">📈 Valor e previsão</h2></div>
    ${F.valor.campo ? '' : `<label class="c">${esc(F.valor.rot)}<input id="lValor" ${VLR} placeholder="Ex.: 3.500 ou 1.200.000" value="${esc(fmtVlr(l.valor))}"></label>`}
    <label class="c">Fechamento previsto<input id="lFechPrev" type="date" value="${esc(l.fechamento_prev || '')}"></label>
    <label class="c">Probabilidade (%)<input id="lProb" type="number" min="0" max="100" inputmode="numeric" value="${esc(l.prob ?? '')}" placeholder="padrão da etapa: ${pe}%" data-prob-orig="${esc(l.prob ?? '')}"></label>
    ${R && R.tipo === 'pct' ? `<label class="c">Comissão da Vivere (%)<input id="lRecPct" type="number" min="0" max="100" step="0.5" inputmode="decimal" value="${esc(l.receita_pct ?? '')}" placeholder="padrão: ${R.pct}%"></label>` : ''}
    <p class="inteiro peq mut" id="resValor" style="margin:0">${resumoValorTxt(f, l)}</p>`;
}
function resumoValorTxt(f, l) {
  const F = FC.def(f), v = FC.valorDe(l, f), p = FC.probDe(l, f, tabProb()), r = FC.receitaDe(l, f);
  const base = F.valor.campo ? `Valor: o “${F.valor.rot.replace(' (R$)', '')}” dos dados de ${F.rot.toLowerCase()}. ` : '';
  if (v == null) return base + 'Sem valor, o negócio não entra na previsão do mês.';
  return `${base}${F.valor.curto} ${sensV(v)} × ${p}% = <b>${sensV(v * p / 100)}</b> ponderado${r != null ? ` · receita da Vivere ${sensV(r)} (${esc(F.receita.tipo === 'pct' ? FC.receitaPct(l, f) + '% do valor' : F.receita.rot)}), ponderada ${sensV(r * p / 100)}` : ''}. A % ajustada volta ao padrão quando o negócio muda de etapa.`;
}
function atualizaResumoValor() {
  const el = document.getElementById('resValor'), fl = document.getElementById('fLead'); if (!el || !fl) return;
  const f = FC.funilDoInteresse(val('lInt')), l0 = S.leads[fl.dataset.id] || {}, F = FC.def(f);
  const l = { ...l0, etapa: val('lEtapa'), prob: val('lProb') === '' ? null : Number(val('lProb')), receita_pct: val('lRecPct') === '' ? null : Number(val('lRecPct')), valor: lerVlrNeg(val('lValor')),
    campos: { ...(l0.campos || {}), ...(F.valor && F.valor.campo && document.getElementById('cf_' + F.valor.campo) ? { [F.valor.campo]: numVlr(val('cf_' + F.valor.campo)) } : {}) } };
  const pr = document.getElementById('lProb'); if (pr) pr.placeholder = `padrão da etapa: ${FC.probEtapa(l.etapa, f, tabProb())}%`;
  el.innerHTML = resumoValorTxt(f, l);
}
function lerCamposValor(f, l0, etapa) {
  const F = FC.def(f); if (!F.valor) return {};
  const o = { fechamento_prev: val('lFechPrev') };
  if (!F.valor.campo) o.valor = lerVlrNeg(val('lValor'));
  const pr = val('lProb'), orig = (document.getElementById('lProb') || { dataset: {} }).dataset.probOrig || '';
  o.prob = pr === '' ? null : Math.max(0, Math.min(100, Number(pr)));
  if (l0 && etapa !== FC.etapaNoFunil(l0.etapa, f) && pr === orig) o.prob = null;   // mudou de etapa sem mexer na %: volta ao padrão
  if (F.receita && F.receita.tipo === 'pct') { const rp = val('lRecPct'); o.receita_pct = rp === '' ? null : Math.max(0, Math.min(100, Number(rp))); }
  return o;
}

// ---------- previsão do mês ----------
const mesDe = (d) => String(d || hojeISO()).slice(0, 7);
const mesSeg = (m) => { const [a, b] = m.split('-').map(Number); return b === 12 ? `${a + 1}-01` : `${a}-${String(b + 1).padStart(2, '0')}`; };
const rotMes = (m) => { const [a, b] = m.split('-').map(Number); return new Date(a, b - 1, 15).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); };
function blocoPrevisao(Ls, fu) {
  const mes = S.prevMes === 'prox' ? mesSeg(mesDe()) : mesDe();
  const P = FC.previsao(Ls.map((l) => ({ lead: l, f: l._f || funilDe(l) })), mes, tabProb(), hojeISO());
  const F = fu ? FC.def(fu) : null, comRec = !F || !!F.receita, a = P.abertos, g = P.ganhos;
  const chip = (k, t) => `<button type="button" data-prevmes="${k}" aria-pressed="${S.prevMes === k}">${t}</button>`;
  const falta = [P.semValor ? `${P.semValor} sem valor` : '', P.semData ? `${P.semData} sem fechamento previsto` : '', P.vencidos ? `<b style="color:var(--bad)">${P.vencidos} com fechamento previsto vencido</b>` : ''].filter(Boolean).join(' · ');
  const cart = [];
  if (F) cart.push(`<div class="cartao"><div class="r">${esc(F.valor ? F.valor.curto : 'Valor')} previsto (ponderado)</div><div class="v">${sensV(a.pond)}</div><div class="s">de ${sensV(a.valor)} em ${a.n} negócio${a.n === 1 ? '' : 's'}</div></div>`);
  if (comRec) cart.push(`<div class="cartao"><div class="r">Receita da Vivere prevista</div><div class="v">${sensV(a.recPond)}</div><div class="s">ponderada · sem ponderar ${sensV(a.rec)}${F ? '' : ` · ${a.n} negócio${a.n === 1 ? '' : 's'}`}</div></div>`);
  cart.push(`<div class="cartao"><div class="r">${F && F.ganho ? esc(F.ganho) + ' no mês' : 'Ganhos no mês'}</div><div class="v">${g.n}</div><div class="s">${F ? sensV(g.valor) : ''}${comRec ? `${F ? ' · ' : ''}receita ${sensV(g.rec)}` : ''}</div></div>`);
  return `<details class="painel prev-mes" ${(S.prevAberta == null ? !!(a.valor || a.rec || g.n) : S.prevAberta) ? 'open' : ''} data-prevdet><summary><b>📈 Previsão de ${esc(rotMes(mes))}</b> <span class="mut peq">${F ? esc(F.rot) : 'todos os funis'} · valor × probabilidade dos negócios com fechamento previsto no mês</span></summary>
    <div class="chips" role="group" aria-label="Mês da previsão" style="margin-top:8px">${chip('este', 'Este mês')}${chip('prox', 'Próximo mês')}</div>
    <div class="cartoes" style="margin-top:8px">${cart.join('')}</div>
    ${falta ? `<p class="peq mut" style="margin:6px 0 0">Em aberto: ${falta}. Preencha no lead para a previsão ficar certa.</p>` : ''}</details>`;
}
function cartaoPrevisaoInicio() {
  const mes = mesDe(), L = Object.entries(S.leads).map(([id, l]) => ({ id, ...l, _f: funilDe(l) }));
  const P = FC.previsao(L.map((l) => ({ lead: l, f: l._f })), mes, tabProb(), hojeISO());
  if (!P.abertos.n && !P.ganhos.n) return `<div class="cartao"><div class="r">📈 Previsão de ${esc(rotMes(mes).split(' ')[0])}</div><div class="s" style="margin-top:4px">Ainda sem previsão. Nos leads em negociação, preencha o valor e a data prevista de fechamento. <button class="copiar" type="button" data-aba="leads">Abrir leads</button></div></div>`;   // varredura-r2 (C17)
  return `<div class="cartao${P.vencidos ? ' alerta' : ''}"><div class="r">📈 Previsão de ${esc(rotMes(mes).split(' ')[0])}</div><div class="v">${sensV(P.abertos.recPond)}</div><div class="s">receita ponderada · ${P.abertos.n} negócio${P.abertos.n === 1 ? '' : 's'} · ganhos ${sensV(P.ganhos.rec)} · <button class="copiar" type="button" data-aba="leads">ver</button></div></div>`;
}

// ---------- gaveta "Personalizar" ----------
// ---------- Relatórios e exportação (16/11/2026, fatia 3 da ampliação do CRM; decisões do Cleiton) ----------
// Conversão por etapa, tempo por etapa, motivos de perda e origem, do período escolhido (pela entrada do lead), em relatorios-crm.js
// (o mesmo módulo do HUB). Baixar em Excel, CSV e PDF; a lista de leads sai SEM telefone e e-mail (LGPD).
const REL = { funil: '', per: 'tudo', de: '', ate: '' };
try { Object.assign(REL, JSON.parse(localStorage.getItem('painel.rel') || '{}')); } catch (e) {}
const relGuarda = () => { try { localStorage.setItem('painel.rel', JSON.stringify(REL)); } catch (e) {} };
function relItens() {
  return Object.entries(S.leads || {}).map(([id, l]) => { const k = interesseDe(l); return { lead: { ...l, _id: id }, f: funilDe(l), cor: l._dono || '', intRot: (INT_POR[k] || {}).rot || '' }; }); }
function relOpts() { return { periodo: RelatoriosCRM.periodo(REL.per, hojeISO(), REL.de, REL.ate), funil: REL.funil, hoje: hojeISO(), prazos: PZ().parado_etapa, probTabela: PZ().prob_etapa }; }
function relSub(o) { const P = o.periodo, F = o.funil ? FC.def(o.funil).rot : 'todos os funis', dB = (x) => (x ? x.split('-').reverse().join('/') : '…');
  return `${(S.info && (S.info.saudacao || S.info.corretor)) || 'Corretor'} · ${F} · ${P.k === 'tudo' ? 'todo o período' : P.k === 'intervalo' ? `entrada de ${dB(P.de)} a ${dB(P.ate)}` : `${P.rot.toLowerCase()} (entrada de ${dB(P.de)} a ${dB(P.ate)})`}`; }
function gavetaRel() {
  if (!window.RelatoriosCRM) return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Relatórios"><div class="cab"><h3>Relatórios</h3><button class="b" type="button" data-fechar>Fechar</button></div><p class="mut">O módulo de relatórios não carregou. Recarregue a página.</p></div>`;
  const o = relOpts(), R = RelatoriosCRM.calcular(relItens(), o), Sx = RelatoriosCRM.secoes(R);
  const cont = {}; relItens().forEach((x) => { cont[x.f] = (cont[x.f] || 0) + 1; });
  const chip = (k, t, on, attr) => `<button type="button" ${attr}="${esc(k)}" aria-pressed="${on}">${esc(t)}</button>`;
  return `<div class="gaveta larga" role="dialog" aria-modal="true" aria-label="Relatórios e exportação">
    <div class="cab"><div><p class="mut peq" style="margin:0">Relatórios dos seus leads · ${esc(relSub(o))}</p><h3>📊 Relatórios</h3></div><button class="b" type="button" data-fechar>Fechar</button></div>
    <div class="chips" role="group" aria-label="Funil">${chip('', `Todos (${Object.values(cont).reduce((a, b) => a + b, 0)})`, !REL.funil, 'data-relfunil')}${FC.ORDEM.filter((f) => cont[f]).map((f) => chip(f, `${FC.FUNIS[f].icone} ${FC.FUNIS[f].rot} (${cont[f]})`, REL.funil === f, 'data-relfunil')).join('')}</div>
    <div class="chips" role="group" aria-label="Período (pela entrada do lead)">${RelatoriosCRM.PERIODOS.map(([k, t]) => chip(k, t, REL.per === k, 'data-relper')).join('')}</div>
    ${REL.per === 'intervalo' ? `<div class="linha"><label class="peq">De <input type="date" data-relde value="${esc(REL.de)}"></label><label class="peq">Até <input type="date" data-relate value="${esc(REL.ate)}"></label></div>` : ''}
    <div class="painel"><h2 style="margin:0 0 6px">Baixar</h2><div class="linha"><span class="peq mut">Relatórios:</span><button class="b" type="button" data-relbx="rel|xlsx">Excel</button><button class="b" type="button" data-relbx="rel|csv">CSV</button><button class="b" type="button" data-relbx="rel|pdf">PDF</button></div>
      <div class="linha" style="margin-top:6px"><span class="peq mut">Lista de leads (sem telefone e e-mail):</span><button class="b" type="button" data-relbx="lista|xlsx">Excel</button><button class="b" type="button" data-relbx="lista|csv">CSV</button><button class="b" type="button" data-relbx="lista|pdf">PDF</button></div>
      <p class="mut peq" style="margin:6px 0 0">Tudo sai com o funil e o período escolhidos acima. O período conta pela data de entrada do lead.</p></div>
    <div class="painel" style="min-width:0">${RelatoriosCRM.html(Sx)}</div></div>`;
}
let JSPDF_APP = null;
function carregaPDF() { if (window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API.autoTable) return Promise.resolve(window.jspdf); if (JSPDF_APP) return JSPDF_APP;
  const scr = (src) => new Promise((ok, er) => { const x = document.createElement('script'); x.src = src; x.onload = ok; x.onerror = () => er(new Error(src)); document.head.appendChild(x); });
  JSPDF_APP = scr('vendor/jspdf-2.5.1.umd.min.js').then(() => scr('vendor/jspdf-autotable-3.8.2.min.js')).then(() => window.jspdf); JSPDF_APP.catch(() => { JSPDF_APP = null; }); return JSPDF_APP; }
async function relBaixar(qual, fmt) {
  const RC = RelatoriosCRM, o = relOpts(), itens = relItens(), hoje = hojeISO();
  const Sx = qual === 'lista' ? [RC.secaoLista(itens, o)] : RC.secoes(RC.calcular(itens, o));
  if (!Sx.length || (qual === 'lista' && !Sx[0].linhas.length)) return toast('Nada para baixar neste funil e período.');
  const titulo = qual === 'lista' ? 'Lista de leads' : 'Relatórios do CRM', sub = relSub(o), quem = (S.info && (S.info.saudacao || S.info.corretor)) || 'corretor';
  const nome = (ext) => RC.nomeArq(['VIS', titulo, quem, o.funil ? FC.def(o.funil).rot : '', hoje], ext);
  try {
    if (fmt === 'csv') RC.baixar(RC.csv(Sx, `${titulo} · ${sub}`), nome('csv'));
    else if (fmt === 'xlsx') RC.baixar(RC.xlsx(RC.abasDe(Sx), `${titulo} · ${sub}`), nome('xlsx'));
    else { toast('Gerando o PDF…'); const jp = await carregaPDF(); RC.baixar(RC.pdf(jp, Sx, { titulo, sub, rodape: `Vivere · ${titulo} · ${hoje.split('-').reverse().join('/')}` }), nome('pdf')); }
  } catch (e) { toast('Não consegui gerar o arquivo. Tente de novo.'); }
}
document.addEventListener('click', (ev) => {
  const t = ev.target.closest && ev.target.closest('[data-relabre],[data-relfunil],[data-relper],[data-relbx]'); if (!t) return;
  const d = t.dataset;
  if (d.relabre != null) return abrir('rel');
  if (d.relfunil != null) { REL.funil = d.relfunil; relGuarda(); return redesenharGaveta(); }
  if (d.relper != null) { REL.per = d.relper; relGuarda(); return redesenharGaveta(); }
  if (d.relbx) { const [q, f] = d.relbx.split('|'); return relBaixar(q, f); }
});
document.addEventListener('change', (ev) => { const t = ev.target; if (!t || !t.dataset || (t.dataset.relde == null && t.dataset.relate == null)) return;
  if (t.dataset.relde != null) REL.de = t.value; else REL.ate = t.value; relGuarda(); redesenharGaveta(); });

// ---------- Metas por corretor (17/11/2026, fatia 7 do CRM; módulo metas-crm.js) ----------
function gavetaMetasVid(modo) {
  if (!window.MetasCRM) return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Metas"><div class="cab"><h3>Metas</h3><button class="b" type="button" data-fechar>Fechar</button></div><p class="mut">O módulo de metas não carregou. Recarregue a página.</p></div>`;
  return MetasCRM.gaveta({ doc: (S.metas || {}).atual, videos: S.metasVid || {}, modo, hoje: hojeISO() });
}
document.addEventListener('click', async (ev) => {
  const t = ev.target.closest && ev.target.closest('[data-metavid]'); if (!t || !window.MetasCRM) return;
  const a = t.dataset.metavid, doc = (S.metas || {}).atual || {}, per = doc.periodo || {};
  if (a === 'novo' || a === 'lista' || a === 'saldo') return abrir('metasvid', a);
  if (!db) return toast('Sem conexão com os dados agora.');
  if (a === 'gravar') {
    const r = MetasCRM.lerForm(hojeISO(), per); if (r.erro) return toast(r.erro);
    const id = 'v-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    if (await gravar(() => db.collection('metas_videos').doc(id).set(r), r.qtd > 1 ? `${r.qtd} registrados. ✓` : 'Registrado. ✓')) abrir('metasvid', 'lista', true);
    return;
  }
  if (a === 'gravarsaldo') {
    const n = parseInt((document.getElementById('mvSaldo') || {}).value, 10);
    if (!(n >= 0 && n <= 500)) return toast('Informe um número de 0 a 500.');
    if (await gravar(() => db.collection('metas_videos').doc('_saldo').set({ n, em: hojeISO(), origem: 'app' }), 'Informado. A diretoria vai conferir.')) abrir('metasvid', 'saldo', true);
    return;
  }
  if (a === 'remover' && t.dataset.id) {
    if (await gravar(() => db.collection('metas_videos').doc(t.dataset.id).update({ removido: true, removido_em: new Date().toISOString().slice(0, 19) }), 'Registro tirado.')) abrir('metasvid', 'lista', true);
  }
});

function gavetaTela(qual) {
  const T = tela(), A = T.abrir || {}, grupos = TELA_GRUPOS[qual] || TELA_GRUPOS.leads;
  const lista = (g, rot) => { const L = telaLista(g);
    return `<div class="painel tela-g"><h2>${esc(rot)}</h2><ol class="tela-l">${L.map(([k, r, v], i) => `<li><label><input type="checkbox" data-telav="${g}|${k}" ${v ? 'checked' : ''}> ${esc(r)}</label><span class="tela-bt"><button class="b" type="button" data-telam="${g}|${k}|-1" ${i ? '' : 'disabled'} aria-label="Subir ${esc(r)}">↑</button><button class="b" type="button" data-telam="${g}|${k}|1" ${i < L.length - 1 ? '' : 'disabled'} aria-label="Descer ${esc(r)}">↓</button></span></li>`).join('')}</ol></div>`; };
  const abertura = qual === 'leads' ? `<div class="painel tela-g"><h2>Ao abrir Meus leads</h2><div class="form" style="margin-top:8px">
      <label class="c">Funil<select data-telaab="funil"><option value="">O último que usei</option>${FC.ORDEM.map((f) => `<option value="${f}" ${A.funil === f ? 'selected' : ''}>${esc(FC.FUNIS[f].rot)}</option>`).join('')}<option value="todos" ${A.funil === 'todos' ? 'selected' : ''}>Todos</option></select></label>
      <label class="c">Visão<select data-telaab="visao"><option value="">A última que usei</option>${VisoesCRM.VISOES.map(([k, t]) => `<option value="${k}" ${A.visao === k ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label></div></div>` : '';
  return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Personalizar a tela">
    <div class="cab"><div><p class="mut peq" style="margin:0">Personalizar · vale no celular e no computador</p><h3>${qual === 'inicio' ? 'Início' : 'Meus leads'}</h3></div><button class="b" type="button" data-fechar>Fechar</button></div>
    ${abertura}${grupos.map(([g, r]) => lista(g, r)).join('')}
    <div class="linha"><button class="b" type="button" data-telapadrao="${esc(qual)}">Voltar ao padrão</button><span class="mut peq">Cada mudança já fica salva na sua conta.</span></div></div>`;
}
document.addEventListener('click', (ev) => {
  const t = ev.target.closest && ev.target.closest('[data-tela],[data-telam],[data-telapadrao],[data-prevmes]'); if (!t) return;
  const d = t.dataset;
  if (d.tela) return abrir('tela', d.tela);
  if (d.prevmes) { S.prevMes = d.prevmes === 'prox' ? 'prox' : 'este'; S.prevAberta = true; return render(); }
  if (d.telam) { const [g, k, s] = d.telam.split('|'), L = telaLista(g).map((x) => x[0]), i = L.indexOf(k), j = i + Number(s); if (i < 0 || j < 0 || j >= L.length) return;
    [L[i], L[j]] = [L[j], L[i]]; return guardarTela({ [g]: { ...(tela()[g] || {}), ordem: L } }); }
  if (d.telapadrao) { const mud = {}; (TELA_GRUPOS[d.telapadrao] || []).forEach(([g]) => { mud[g] = {}; }); if (d.telapadrao === 'leads') mud.abrir = {}; return guardarTela(mud, 'Tela de volta ao padrão.'); }
});
document.addEventListener('change', (ev) => {
  const t = ev.target; if (!t || !t.dataset) return;
  if (t.dataset.telav) { const [g, k] = t.dataset.telav.split('|'), L = telaLista(g), oc = L.filter((x) => (x[0] === k ? !t.checked : !x[2])).map((x) => x[0]);
    return guardarTela({ [g]: { ...(tela()[g] || {}), ordem: L.map((x) => x[0]), ocultos: oc } }); }
  if (t.dataset.telaab) { const ab = { ...(tela().abrir || {}), [t.dataset.telaab]: t.value }; return guardarTela({ abrir: ab }, 'Abertura salva: vale da próxima vez que abrir o painel.'); }
});
document.addEventListener('toggle', (ev) => { const t = ev.target; if (t && t.matches && t.matches('[data-prevdet]')) S.prevAberta = t.open; }, true);
(function () { const st = document.createElement('style'); st.id = 'css-tela-crm'; st.textContent = '.tela-l{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:6px}.tela-l li{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border:1px solid var(--line);border-radius:8px;background:var(--panel)}.tela-l label{display:flex;gap:8px;align-items:center;min-width:0;flex:1}.tela-bt{display:flex;gap:4px;flex:none}.tela-bt .b{padding:4px 10px}.prev-mes summary{cursor:pointer;list-style:revert}.prev-mes .cartoes{margin-bottom:0;grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}.prev-mes .chips{max-width:420px}@media (max-width:640px){.prev-mes .cartoes{grid-template-columns:1fr 1fr}.prev-mes .cartao .v{font-size:22px}.prev-mes .cartao:last-child:nth-child(odd){grid-column:1/-1}}'; document.head.appendChild(st); })();

// ---------- Banco ----------
render();
(async () => {
  try { db = await PONTE_CL()?.use?.('db'); } catch (e) { db = null; }
  S.dbEstado = db ? 'ok' : 'sem';
  if (!db) { render(); return; }
  const erro = () => { toast('A conexão com os dados caiu. Recarregue a página.'); };
  const col = (nome, alvo) => db.collection(nome).onSnapshot((snap) => {
    S.lidoEm = Date.now(); const o = {}; snap.docs.forEach((d) => { if (d.exists) o[d.id] = d.data(); });
    if (S.gestor && G_ALVOS.has(alvo)) { if (alvo === 'leads') S.demora = false; if (S.gProntos.has(alvo)) S.prontos.add(alvo); return renderLogo(); }   // carregamento F2 (22/11/2026): no gestor, a coleção conta como pronta só quando a de TODOS chega — antes os números apareciam zerados por ~3 s
    S[alvo] = o; if (alvo === 'leads') { separarArq(); S.demora = false; } S.prontos.add(alvo); renderLogo();
    if (alvo === 'perfilIA' && S.aberto && S.aberto.tipo === 'lead') atualizaPF(S.aberto.id);
    if (alvo === 'leadResp' && S.aberto && S.aberto.tipo === 'lead') atualizaLR(S.aberto.id);
    if (alvo === 'leads' && S.aberto && S.aberto.tipo === 'lead' && S.leads[S.aberto.id]) { const hl = document.getElementById('histLista'); if (hl) hl.innerHTML = htmlHist(S.leads[S.aberto.id]); const ha = document.getElementById('hAtual'); if (ha) ha.innerHTML = proxAtualHTML(S.leads[S.aberto.id]); }
  }, erro);
  col('metas', 'metas'); col('metas_equipes', 'metasEq'); col('metas_videos', 'metasVid');   // fatia 7 do CRM: metas por corretor
  col('perfil_ia', 'perfilIA');
  col('lead_resposta', 'leadResp');   // 1ª resposta pronta (lead-resposta, F2 18/11/2026): só o servidor grava   // perfil do lead pela IA (lead-perfil, F2 17/11/2026): só o servidor grava
  col('leads', 'leads'); col('meus_imoveis', 'meus'); col('catalogo', 'catalogo'); col('solicitacoes', 'sol'); col('decisoes', 'decisoes'); col('cadastro_drive', 'cadDrive'); col('eventos_agenciamento', 'eventos'); col('empreendimentos', 'empDocs'); col('fotos', 'fotosDocs'); col('demandas', 'dem'); col('demandas_pedidos', 'demPed'); col('equipe_cartoes', 'eqc'); col('captados', 'capt'); col('tarefas', 'tarefas'); col('atribuicoes', 'atrib');
  db.doc('controle/prazos').onSnapshot((d) => { S.prazos = d.exists ? d.data() : {}; renderLogo(); }, erro);
  db.doc('chaves/leads_parados').onSnapshot((d) => { const antes = lpLigado(); S.chLeads = d.exists ? d.data() : null; if (antes || lpLigado()) renderLogo(); }, () => {});   // chave das listas de leads parados: sem o documento, desligado
  db.doc('ajustes/crm').onSnapshot((d) => { S.ajCrm = d.exists ? d.data() : {}; renderLogo(); }, () => {});   // trocas-bloco4-crm (166)
  db.doc('acaptar/estado').onSnapshot((d) => { S.acapProprio = d.exists ? d.data() : null; S.acap = S.acapProprio || acapDaFoto(); renderLogo(); }, () => {});
  (async () => { let u = null; try { u = await PONTE_CL().use('user'); S.ehDono = u ? await u.isOwner() : false; S.uid = u ? await u.id() : null; } catch (e) { S.ehDono = !!S.ehDono; } render();
    if (!S.uid) return;
    db.doc(`data/users/${S.uid}/preferencias`).onSnapshot((d) => {
      S.prefs = d.exists ? { ...d.data() } : {};
      if (!S.telaDb) { S.telaDb = true; if (S.prefs.tela_crm) { try { localStorage.setItem(TELA_LS, JSON.stringify(S.prefs.tela_crm)); } catch (e) {} S.telaAberta = false; } aplicarAbertura(); render(); }   // fatia 2 do CRM
      const v = Array.isArray(S.prefs.abas) && S.prefs.abas.length ? [...S.prefs.abas] : null;
      if (!d.exists && S.ordemAbas) return; // ainda não foi guardada na conta: fica a do aparelho
      if (v === S.ordemAbas || ReordAbas.igual(v, S.ordemAbas)) return;
      S.ordemAbas = v; ordLocal(v); render();
    }, () => {});
  })();
  (async () => { try { S.assets = await PONTE_CL().use('assets'); } catch (e) { S.assets = null; } })();
  (async () => { try { S.ia = await PONTE_CL().use('sample'); const lim = S.ia ? await S.ia.limits().catch(() => null) : null; S.iaImagens = lim && lim.images ? lim.images : null; } catch (e) { S.ia = null; }
    // 17/11/2026 (CRM fatia 5): no app, a IA do Registrar conversa e do Resumo da Vivian vem da função painel-ia (ponte); o sample segue desligado
    if (!S.ia && window.VIVERE_PONTE && window.VIVERE_PONTE.ia) { S.iaApp = window.VIVERE_PONTE.ia; if (!S.iaImagens) S.iaImagens = { maxCount: 4, mediaTypes: ['image/png', 'image/jpeg', 'image/webp'] }; if (S.aberto && S.aberto.tipo === 'lead') { const b = document.getElementById('rvBox'); if (b) b.outerHTML = blocoResumoIA(S.aberto.id); } } })();
  db.collection('galeria').onSnapshot((snap) => { /* FICHA-IMOVEL-GALERIA */ const m = {}; let cdn = ''; snap.docs.forEach((d) => { if (!d.exists) return; const x = d.data() || {}; if (x.cdn) cdn = x.cdn; Object.assign(m, x.i || {}); }); S.galeria = m; S.galCdn = cdn; render(); }, () => {});
  db.collection('vitrine').onSnapshot((snap) => {
    S.vitrine = snap.docs.filter((d) => d.exists).flatMap((d) => d.data().itens || []); S.prontos.add('vitrine'); render();
  }, erro);
  db.doc('controle/info').onSnapshot((d) => { S.info = d.exists ? d.data() : {}; render(); }, erro);
  db.doc('config/painel').onSnapshot((d) => { if (d.exists && (d.data() || {}).papel === 'gestor' && !S.gestor) ligarGestor(); }, () => {});
  setTimeout(() => { if (!S.prontos.has('leads')) { S.demora = true; S.prontos.add('leads'); render(); } }, 10000);   // trocas-usabilidade-f1 (Lucas #15)
})();
window.VZ_CFG={ ids:['qAba'], idAbas:'qAba',
  abas:ABAS.map(([k,n])=>[k,n+' ('+(ROT_ABA_Q[k]||'')+')']),
  contexto:()=>({ onde:'aba "'+((ABAS.find(a=>a[0]===S.aba)||[])[1]||S.aba)+'" do painel do corretor, que lista '+(ROT_ABA_Q[S.aba]||''), aba:S.aba }),
  aplica:(id,q,ab)=>{ if(ab&&ab!==S.aba){ S.aba=ab; try{ sessionStorage.setItem('painel.aba',S.aba); }catch(e){} S.q[ab]=q; if(ab==='pesquisa') S.pagVit=0; render(); if(ab==='mapa'){ MP_SIG=''; pontosMapa(); } const iq=document.getElementById(id); if(iq) iq.value=q; window.scrollTo(0,0); return; }
    const i=document.getElementById(id); if(!i) return; i.value=q; i.dispatchEvent(new Event('input',{bubbles:true})); } };
/* ---------- busca por voz e com IA (30/10/2026, pedido do Cleiton) ----------
   Em cada barra de busca listada em VZ_CFG.ids entram dois botões: 🎤 (falar) e ✨ IA (entender a frase).
   O microfone usa o reconhecimento de voz do navegador; onde a página não tem o microfone liberado,
   cai no ditado do teclado (🎤 do teclado no celular, Win + H no Windows) e o ✨ IA converte o texto ditado.
   A IA só traduz a frase para a sintaxe de busca que a página já entende (termos separados por vírgula). */
(() => {
  const CFG = window.VZ_CFG || { ids: [] };
  let IA, ouvindo = null, tAviso = null, pend = 0;
  const movel = (() => { try { return matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } })();
  const hoje = () => { const d = new Date(); return d.toLocaleDateString('pt-BR'); };
  const amanha = () => { const d = new Date(Date.now() + 864e5); return d.toLocaleDateString('pt-BR'); };
  function aviso(txt, ms) {
    let a = document.getElementById('vz-aviso');
    if (!a) { a = document.createElement('div'); a.id = 'vz-aviso'; a.setAttribute('role', 'status'); a.setAttribute('aria-live', 'polite'); document.body.appendChild(a); }
    a.textContent = txt; a.classList.add('visivel'); clearTimeout(tAviso);
    if (ms !== 0) tAviso = setTimeout(() => a.classList.remove('visivel'), ms || 5000);
  }
  function grupo(id) {
    const g = document.createElement('span'); g.className = 'vz'; g.dataset.vzPara = id;
    g.innerHTML = '<button type="button" class="vz-b" data-vz-mic aria-label="Buscar falando" title="Buscar falando">🎤</button>'
      + '<button type="button" class="vz-b vz-ia" data-vz-ia aria-label="Buscar com IA: entender a frase e montar a busca" title="Entender a frase e montar a busca">✨ IA</button>';
    return g;
  }
  function anexa() {
    (CFG.ids || []).forEach((id) => {
      const i = document.getElementById(id); if (!i) return;
      const n = i.nextElementSibling; if (n && n.classList && n.classList.contains('vz')) return;
      i.after(grupo(id));
    });
  }
  function marca(id, on) { document.querySelectorAll('.vz[data-vz-para="' + id + '"] [data-vz-mic]').forEach((b) => { b.classList.toggle('ouvindo', !!on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  function dica(id) {
    const i = document.getElementById(id);
    MODO[id] = true;
    if (i) { try { i.focus(); i.select(); } catch (e) {} }
    aviso(movel ? 'Toque no 🎤 do teclado, fale o que procura e depois em Buscar (ou ✨ IA).'
      : 'Dite com Win + H (Windows) ou digite a frase e tecle Enter (ou ✨ IA).', 12000);
  }
  // celular: a página não tem o microfone liberado, então o 🎤 abre o teclado para o ditado dele;
  // depois de falar, o "Buscar"/Enter do teclado (ou o ✨ IA) manda a frase para a IA.
  const MODO = {};
  function ouvir(id) {
    if (ouvindo) { try { ouvindo.stop(); } catch (e) {} return; }
    if (movel) return dica(id);
    const C = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!C) return dica(id);
    let r; try { r = new C(); } catch (e) { return dica(id); }
    r.lang = 'pt-BR'; r.interimResults = true; r.maxAlternatives = 1; r.continuous = false;
    let fala = '', erro = '';
    r.onresult = (e) => { let t = ''; for (const x of e.results) t += x[0].transcript; fala = t; const el = document.getElementById(id); if (el) el.value = t; aviso('🎤 ' + t, 0); };
    r.onerror = (e) => { erro = (e && e.error) || 'erro'; };
    r.onend = () => { ouvindo = null; marca(id, false);
      if (fala.trim()) return entender(id, fala);
      if (erro && erro !== 'no-speech' && erro !== 'aborted') return dica(id);
      aviso('Não ouvi nada. Toque no 🎤 e fale de novo.'); };
    try { r.start(); ouvindo = r; marca(id, true); aviso('Ouvindo… fale o que procura.', 0); } catch (e) { ouvindo = null; dica(id); }
  }
  const SINTAXE = 'Sintaxe da busca: termos separados por vírgula; aparece o que atende a pelo menos um termo, primeiro o que atende mais. '
    + 'Cada termo é procurado no texto da lista e nos dados das pessoas: nome, telefone, CPF, e-mail, código ou referência (A8, AP346), bairro, rua, empreendimento, '
    + 'construtora, tipo (casa, apartamento, terreno, sala), item (piscina, churrasqueira, mobiliado, vista mar), situação, etapa ou origem, data no formato dd/mm/aaaa. '
    + 'Valores: "1,5 mi", "800 mil", "R$ 950.000" (pega 20% para mais e para menos). Dormitórios: "3 dorm"; suítes: "1 suíte"; garagem: "2 vagas".';
  function prompt(id, texto) {
    const c = (CFG.contexto && CFG.contexto(id)) || {};
    const abas = (CFG.abas && id === CFG.idAbas) ? CFG.abas : null;
    return 'Você converte o pedido de busca de um corretor de imóveis (dito em voz alta ou digitado) nos termos de busca de um painel da Vivere Imóveis, em Florianópolis.\n'
      + 'Hoje é ' + hoje() + ' (amanhã: ' + amanha() + ').\n'
      + 'Onde a busca vai rodar: ' + (c.onde || 'lista da página') + '.\n'
      + (c.sintaxe || SINTAXE) + '\n'
      + 'Regras: tire verbos e palavras de ligação ("quero", "procuro", "me mostra", "com", "no", "de"); quartos ou dormitórios viram "N dorm"; '
      + '"até", "por volta de" ou "na faixa de" um valor viram o próprio valor; "hoje" e "amanhã" viram a data; corrija erros comuns do reconhecimento de voz em nomes de bairros de Florianópolis '
      + '(Campeche, Rio Tavares, Itacorubi, Córrego Grande, Trindade, Jurerê, Ingleses, Santo Antônio de Lisboa, Coqueiros, Estreito, Lagoa da Conceição, Saco Grande, João Paulo); '
      + 'no máximo 6 termos; nunca invente nome, telefone ou código que não foi dito.\n'
      + (abas ? 'Abas do painel (id: o que mostra): ' + abas.map((a) => a[0] + ': ' + a[1]).join('; ') + '. Aba atual: ' + (c.aba || '') + '. Se o pedido for claramente de outra aba (ex.: "leads para ligar hoje" → leads; "apartamento de 2 quartos no Campeche" → pesquisa), devolva o id dela em "aba"; senão, "".\n' : '')
      + 'Responda só com JSON: {"aba": "id ou vazio", "q": "termos separados por vírgula", "resumo": "frase curta dizendo o que vai ser buscado"}.\n'
      + 'Pedido: "' + String(texto).replace(/"/g, "'").slice(0, 400) + '"';
  }
  function aplicaPadrao(id, q) {
    const i = document.getElementById(id); if (!i) return;
    i.value = q; i.dispatchEvent(new Event('input', { bubbles: true }));
  }
  async function entender(id, texto) {
    const i = document.getElementById(id);
    texto = String(texto || (i && i.value) || '').trim();
    if (!texto) { if (i) { try { i.focus(); } catch (e) {} } return aviso('Escreva ou dite a frase e toque em ✨ IA.'); }
    if (IA === undefined) { try { IA = PONTE_CL() && PONTE_CL().use ? await PONTE_CL().use('sample') : null; } catch (e) { IA = null; } }
    const aplica = CFG.aplica || ((x, q) => aplicaPadrao(x, q));
    if (!IA) { aplica(id, texto, ''); return aviso('A IA não está liberada nesta visualização; busquei o texto como foi dito.', 7000); }
    aviso('✨ Entendendo a busca…', 0);
    document.querySelectorAll('.vz[data-vz-para="' + id + '"] [data-vz-ia]').forEach((b) => { b.disabled = true; });
    try {
      const r = await IA.json(prompt(id, texto), { modelTier: 'quick' });
      const q = String((r && r.q) || '').trim() || texto;
      const ab = (CFG.abas && r && r.aba && CFG.abas.some((a) => a[0] === r.aba)) ? r.aba : '';
      aplica(id, q, ab);
      aviso('✨ ' + ((r && r.resumo) ? r.resumo + ' — ' : '') + 'busca: ' + q, 8000);
    } catch (e) {
      aplica(id, texto, '');
      aviso(e && e.code === 'rate_limited' ? 'A IA está ocupada agora; busquei o texto como foi dito.'
        : e && e.code === 'not_granted' ? 'A IA não foi liberada nesta página; busquei o texto como foi dito.'
        : 'Não consegui usar a IA; busquei o texto como foi dito.', 7000);
    } finally {
      document.querySelectorAll('.vz [data-vz-ia]').forEach((b) => { b.disabled = false; });
    }
  }
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest && ev.target.closest('.vz [data-vz-mic], .vz [data-vz-ia]'); if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    const id = b.closest('.vz').dataset.vzPara;
    if (b.hasAttribute('data-vz-mic')) ouvir(id); else { MODO[id] = false; entender(id); }
  }, true);
  // no modo voz, o Enter/"Buscar" do teclado manda a frase para a IA (antes dos atalhos da própria página)
  document.addEventListener('keydown', (ev) => {
    const id = ev.target && ev.target.id; if (!id || !MODO[id] || ev.key !== 'Enter') return;
    ev.preventDefault(); ev.stopPropagation(); MODO[id] = false;
    try { ev.target.blur(); } catch (e) {}
    entender(id);
  }, true);
  document.addEventListener('focusout', (ev) => { const id = ev.target && ev.target.id; if (id && MODO[id]) setTimeout(() => { if (document.activeElement !== ev.target) MODO[id] = false; }, 400); }, true);
  const obs = new MutationObserver(() => { if (pend) return; pend = 1; requestAnimationFrame(() => { pend = 0; anexa(); }); });
  const liga = () => { anexa(); obs.observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', liga); else liga();
  window.VZ = { entender, ouvir };
})();

/* ---------- grades de cards em linhas cheias (30/10/2026, pedido do Cleiton) ----------
   Mesma regra dos menus (MenusCheios): nenhum grupo de cards deixa espaço vazio no fim da linha.
   Para toda grade de colunas iguais dentro de #conteudo: mede quantas colunas cabem na largura atual,
   reparte os cards em linhas com quantidades que diferem no máximo em 1 (as linhas maiores primeiro)
   e faz cada card da linha ocupar a fração certa (grade fina com o MMC das duas quantidades). */
(() => {
  if (window.GradesCheias) return;
  const RAIZ = '#conteudo';
  const CARDS = '.kpis, .grade, .resumo-cob, .crm-cors, .op-ofs, .org-ramos, .rel-ctl, .va, .cartoes, .fatos, .fatos-emp, .pp-grade';
  const IGNORA = '.form, .fotos, .tabela, table, .mapa, .vk, [data-sem-cheio]';
  const mdc = (a, b) => (b ? mdc(b, a % b) : a);
  const mmc = (a, b) => (a * b) / mdc(a, b);
  const visiveis = (g) => [...g.children].filter((k) => !k.hidden && getComputedStyle(k).display !== 'none' && getComputedStyle(k).position !== 'absolute');
  function limpa(g) {
    if (!g._gcOn) return;
    g.style.removeProperty('grid-template-columns');
    [...g.children].forEach((k) => { if (k._gcSpan) { k.style.removeProperty('grid-column'); k._gcSpan = 0; } });
    g._gcOn = false;
  }
  function trilhas(g) {
    const t = getComputedStyle(g).gridTemplateColumns;
    if (!t || t === 'none') return null;
    const L = t.split(' ').map(parseFloat).filter((x) => x > 0);
    if (L.length < 2) return null;
    const min = Math.min(...L), max = Math.max(...L);
    return max - min <= 1.5 ? L.length : null; // só colunas iguais (cards), nunca linhas de tabela/listas com colunas fixas
  }
  function equilibra(g) {
    limpa(g);
    if (g.closest(IGNORA) || g.matches(IGNORA)) return;
    const ks = visiveis(g);
    if (ks.length < 2) return;
    if (ks.some((k) => { const c = k.style.gridColumn || getComputedStyle(k).gridColumnEnd; return c && c !== 'auto'; })) return;
    const cols = trilhas(g); if (!cols) return;
    const n = ks.length;
    if (n % cols === 0) return;               // já fecha em linhas cheias
    const linhas = Math.ceil(n / cols);
    const base = Math.floor(n / linhas), extra = n % linhas; // `extra` linhas com base+1, o resto com base
    const L = extra ? mmc(base, base + 1) : base;
    if (L > 60) return;
    g.style.setProperty('grid-template-columns', `repeat(${L}, minmax(0, 1fr))`);
    let i = 0;
    for (let l = 0; l < linhas; l++) {
      const m = base + (l < extra ? 1 : 0), sp = L / m;
      for (let j = 0; j < m; j++, i++) { ks[i].style.setProperty('grid-column', `span ${sp}`); ks[i]._gcSpan = sp; }
    }
    g._gcOn = true;
  }
  let pedido = 0, obs;
  function roda() {
    pedido = 0;
    const raiz = document.querySelector(RAIZ); if (!raiz) return;
    // só os blocos de cards conhecidos (varrer todos os elementos com getComputedStyle travava páginas grandes)
    const gs = [...raiz.querySelectorAll(CARDS)].filter((el) => el.children.length >= 2 && el.children.length <= 40 && getComputedStyle(el).display === 'grid');
    gs.forEach((g) => { try { equilibra(g); } catch (e) {} });
    if (obs) obs.takeRecords();
  }
  function agenda() { if (!pedido) pedido = requestAnimationFrame(roda); }
  obs = new MutationObserver(agenda);
  const liga = () => { obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); agenda(); };
  addEventListener('resize', agenda);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(agenda);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', liga); else liga();
  window.GradesCheias = { atualiza: agenda };
})();

/* ---------- tabela vira cartões quando não cabe (31/10/2026, pedido do Cleiton) ----------
   Antes: acima de 700px a lista era sempre tabela e, numa janela média, as colunas da direita ficavam escondidas
   na rolagem lateral e a foto encolhia. Agora cada tabela que tem versão em cartões (.tem-cm) mede a largura de que
   precisa; se a área não comporta a tabela inteira, mostra os cartões (foto grande, todos os dados e "Ordenar por"). */
(() => {
  if (window.TabelaCartao) return;
  /* 02/11/2026, padrão do HUB v176 (pedido do Cleiton): cartão só com a janela menor que metade da tela (ou até 760 px);
     acima disso, lista; lista que não cabe quebra entre palavras (ta-ajusta); se nem assim couber, cartão. */
  let pedido = 0, obs;
  /* 08/11/2026 (pedido do Cleiton): lista sempre que a janela tiver 45% da largura da tela ou mais; cartão médio só abaixo
     disso; cartão pequeno só no celular (até 700 px, pelo CSS). A lista que não cabe se ajusta (quebra entre palavras e,
     se preciso, fica compacta) e, no limite, rola de lado — não vira cartão por falta de espaço. */
  const estreito = () => !!(screen && screen.width > 0) && (innerWidth < screen.width * 0.45 || (screen.width < 1280 && innerWidth < 1024));
  function roda() {
    pedido = 0;
    document.querySelectorAll('.tabela.tem-cm').forEach((t) => {
      const pai = t.parentElement; if (!pai || !pai.querySelector(':scope > .lista-m')) return;
      if (matchMedia('(max-width:700px)').matches) { pai.classList.remove('modo-cartao'); t.classList.remove('ta-ajusta', 'ta-compacta'); return; }
      const tab = t.querySelector('table'); if (!tab) return;
      if (estreito()) { t.classList.remove('ta-ajusta', 'ta-compacta'); pai.classList.add('modo-cartao'); return; }
      pai.classList.remove('modo-cartao'); t.classList.remove('ta-ajusta', 'ta-compacta');
      if (tab.scrollWidth <= t.clientWidth + 2) return;
      t.classList.add('ta-ajusta');
      if (tab.scrollWidth > t.clientWidth + 2) t.classList.add('ta-compacta');
      if (tab.scrollWidth > t.clientWidth + 2) { t.classList.remove('ta-ajusta', 'ta-compacta'); pai.classList.add('modo-cartao'); }
    });
    if (obs) obs.takeRecords();
  }
  function agenda() { if (!pedido) pedido = requestAnimationFrame(roda); }
  obs = new MutationObserver(agenda);
  const liga = () => { obs.observe(document.body, { childList: true, subtree: true }); agenda(); };
  addEventListener('resize', agenda);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(agenda);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', liga); else liga();
  window.TabelaCartao = { atualiza: agenda };
})();

/* trocas-redesenho-f1 (22/11/2026, sessão "VIS - Design - Painel Corretores e HUB"): Início novo do painel, aprovado no
   PROTÓTIPO · PAINEL DO CORRETOR. A fila "Agora" (grupos que abrem no toque; sem cartão de destaque em outra cor, a pedido do
   Cleiton em 22/11/2026: o primeiro grupo com itens já vem aberto) junta o antigo
   "O que fazer agora" e as tarefas de hoje; os números ficam compactos ao lado das metas. Prazos da Vivere e as regras por
   etapa saem do Início e abrem numa gaveta (link no fim do Início e no Mais do celular). Só desenho: nenhum dado muda. */
S.rdAbertos = S.rdAbertos || null;   // null = ninguém mexeu ainda: abre o primeiro grupo com itens (decisão de 22/11/2026: sem cartão de destaque)
const RD_GRUPOS = [
  ['atrasados', 'Atrasados', 'Ação vencida, tarefa atrasada ou negociação parada'],
  ['contato', 'Primeiro contato', 'Leads que ainda esperam o seu primeiro contato'],
  ['hoje', 'Para hoje', 'Ações marcadas nos leads e as suas tarefas'],
  ['semacao', 'Leads sem próxima ação', 'Defina o próximo passo para não perder o lead'],
  ['retomar', 'Para retomar', 'Leads sem registro há algum tempo'],
  ['agenc', 'Agenciamentos a atualizar', 'O prazo conta desde o último registro do imóvel'],
  ['reativar', 'Reativação', 'Contatos antigos do grupo de WhatsApp, sem pressa'],
];
const rdGrupoDe = (a) => {
  if (a.imv) return 'agenc';
  if (a.t === 'Reativação') return 'reativar';
  if (a.t === 'Primeiro contato atrasado') return 'contato';
  if (a.t === 'Próxima ação vencida' || (/^Parado em /.test(a.t) && a.p === 'alta')) return 'atrasados';
  if (a.t === 'Ação para hoje') return 'hoje';
  if (a.t === 'Sem próxima ação') return 'semacao';
  return 'retomar';
};
const rdIc = (n) => (window.VIVERE_ICONES && VIVERE_ICONES.html ? VIVERE_ICONES.html(n) : '');
// varredura-r4 (P20): em Todos, cada linha diz de qual corretor é
const rdDono = (d) => (S.gestor && S.verComo === 'todos' && d && d._dono ? `<span class="rd-dono">${esc(gExib(d._dono))}</span>` : '');
// varredura-r4 (P05): a conta única de atrasados e do dia, usada no Início, no Gestor e no selo do menu. Cada lead conta uma vez,
// no grupo mais importante, e a tarefa ligada a um lead que já está na fila não conta de novo.
const rdChave = (d, id) => ((d && d._dono) || '') + '|' + ((d && d._id) || id || '');
function contaAtrasos(av, comTf) {
  const G = {}, ORDG = RD_GRUPOS.map((x) => x[0]), melhor = new Map();
  (av || todosAvisos()).forEach((a) => { const k = rdGrupoDe(a); if (a.imv) { (G[k] = G[k] || []).push(a); return; } const m = melhor.get(a.id); if (!m || ORDG.indexOf(k) < ORDG.indexOf(m.k)) melhor.set(a.id, { k, a }); });
  melhor.forEach(({ k, a }) => { (G[k] = G[k] || []).push(a); });
  const naFila = new Set([...(G.atrasados || []), ...(G.contato || []), ...(G.hoje || [])].map((a) => rdChave(S.leads[a.id], a.id)));
  const tfs = (comTf == null ? telaOrdem('inicio_secoes').includes('tarefas') : comTf) ? TF.lista().filter((t) => (TF.atrasada(t) || TF.deHoje(t)) && !naFila.has(((t._dono) || '') + '|' + (t.lead_doc || t.lead_id || '')))
    .sort((a, b) => String(a.data + (a.hora || '99')).localeCompare(String(b.data + (b.hora || '99')))) : [];
  const tfAtr = tfs.filter((t) => t.data < hojeISO()), tfHoje = tfs.filter((t) => !(t.data < hojeISO())), leads = (G.atrasados || []).length + (G.contato || []).length;
  return { G, tfAtr, tfHoje, leads, nAtr: leads + tfAtr.length, nDia: (G.hoje || []).length + tfHoje.length };
}
function rdItemAviso(a) {
  return `<div class="rd-it"><div class="rd-it-t"><b class="sens">${esc(a.nome || '')}</b>${hitBA(a)}${rdDono(a.imv ? S.meus[a.imv] : S.leads[a.id])}<span>${a.imv ? esc(a.t) + ': ' : a.t === 'Próxima ação vencida' || a.t === 'Ação para hoje' || a.t === 'Primeiro contato atrasado' || a.t === 'Sem próxima ação' ? '' : esc(a.t) + ' · '}${esc(a.o)}</span></div>${a.imv ? `<button class="b" type="button" data-agenc="${esc(a.imv)}">Atualizar</button>` : `<button class="b" type="button" data-lead="${esc(a.id)}">Abrir</button>`}</div>`;
}
function rdItemTarefa(t) {
  return `<div class="rd-it rd-it-tf"><button type="button" class="tf-ok" data-tf-ok="${esc(t.id)}" aria-pressed="false" aria-label="Marcar como feita: ${esc(t.titulo)}" title="Marcar como feita">✓</button><div class="rd-it-t"><b>${esc(t.titulo)}</b>${rdDono(t)}<span>${TF.atrasada(t) ? 'Atrasada · ' : ''}${esc(t.hora ? 'às ' + t.hora : 'sem hora')}${t.origem && t.origem !== 'corretor' ? ' · ' + esc(t.origem === 'diretoria' ? 'da diretoria' : 'da Vivian') : ''}</span></div><button class="b" type="button" data-abre="tarefa:${esc(t.id)}">Abrir</button></div>`;
}
// trocas-inicio-espaco (23/11/2026): pizza dos agenciamentos e agenda da semana no Início
function rdPizzaNivel() {   // trocas-agenc-nivel: 2ª pizza no Início (tocar abre Imóveis filtrado pelo nível)
  const todos = Object.entries(S.meus || {}).map(([id, m]) => ({ id, ...m }));
  const h = pizzaNivel(todos, null, 'data-rd-nv="'); return h ? `<section class="rd-agenc" aria-label="Nível dos agenciamentos">${h}</section>` : '';
}
document.addEventListener('click', (ev) => { const t = ev.target.closest && ev.target.closest('[data-rd-nv]'); if (!t) return; ev.preventDefault();
  S.fm = S.fm || { fin: '', sit: '' }; S.fm.nv = t.dataset.rdNv; window.PAINEL_IR('imoveis'); });
function rdPizzaAgenc() {
  const todos = Object.entries(S.meus || {}).map(([id, m]) => ({ id, ...m, _dag: ultimoAgenc(id).dias }));
  const h = pizzaAgenc(todos, null); if (!h) return '';
  return `<section class="rd-agenc" aria-label="Atualização dos agenciamentos">${h.replace(/data-fm="fx\|/g, 'data-rd-fx="').replace('Toque numa cor para ver só esses imóveis.', 'Toque numa cor para abrir esses imóveis.')}</section>`;
}
function rdAgendaSemana() {
  const h = hojeISO(), fim = somaDias(h, 6), amanha = somaDias(h, 1), it = [], leadDia = new Set();
  Object.entries(S.leads || {}).forEach(([id, l]) => { if (!l || l.arquivado === true || String(l.arquivado) === 'true' || ['Fechado', 'Perdido'].includes(l.etapa)) return;
    const d = String(l.data_prox || '').slice(0, 10); if (!d || d < h || d > fim) return;
    leadDia.add(id + '|' + d);
    it.push({ d, hr: '', t: l.prox_acao || 'Próxima ação', nome: l.nome || 'Lead', visita: /visita/i.test((l.etapa || '') + ' ' + (l.prox_acao || '')), bt: `<button class="b" type="button" data-lead="${esc(id)}">Abrir</button>` }); });
  TF.lista().forEach((t) => { if (t.situacao === 'feita' || !t.data || t.data < h || t.data > fim || leadDia.has((t.lead_doc || t.lead_id || '') + '|' + t.data)) return;
    it.push({ d: t.data, hr: t.hora || '', t: t.titulo, nome: '', tarefa: true, bt: `<button class="b" type="button" data-abre="tarefa:${esc(t.id)}">Abrir</button>` }); });
  it.sort((a, b) => (a.d + (a.hr || '99')).localeCompare(b.d + (b.hr || '99')));
  const rotDia = (d) => d === h ? 'Hoje' : d === amanha ? 'Amanhã' : (() => { const x = new Date(d + 'T12:00'); const w = x.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', ''); return w.charAt(0).toUpperCase() + w.slice(1) + ', ' + d.slice(8, 10) + '/' + d.slice(5, 7); })();
  const lim = 5, mostra = it.slice(0, lim); let ult = '', corpo = '';
  mostra.forEach((x) => { if (x.d !== ult) { ult = x.d; corpo += `<div class="rd-ag-dia">${rotDia(x.d)}</div>`; }
    corpo += `<div class="rd-it rd-ag-it"><span class="rd-ag-ic" aria-hidden="true">${x.tarefa ? '✓' : x.visita ? '⌂' : '●'}</span><div class="rd-it-t"><b${x.nome ? ' class="sens"' : ''}>${esc(x.nome || x.t)}</b><span>${x.hr ? 'às ' + esc(x.hr) + ' · ' : ''}${x.nome ? esc(x.t) : 'Tarefa'}</span></div>${x.bt}</div>`; });
  const resto = it.length - mostra.length;
  return `<section class="rd-agenda" aria-labelledby="rdAgT"><div class="painel"><h2 id="rdAgT">Agenda da semana <small>${it.length ? it.length + (it.length === 1 ? ' compromisso' : ' compromissos') + ' em 7 dias' : 'nada marcado'}</small></h2>
    ${it.length ? corpo : '<p class="mut peq" style="margin:6px 0 0">Nada marcado para os próximos 7 dias. Defina a próxima ação dos seus leads para ela aparecer aqui.</p>'}
    ${resto > 0 ? `<p class="rd-nota">E mais ${resto} nos próximos 7 dias. <button class="copiar" type="button" data-aba="tarefas">Ver em Tarefas</button> · <button class="copiar" type="button" data-aba="leads">Ver em Leads</button></p>` : ''}</div></section>`;
}
document.addEventListener('click', (ev) => { const t = ev.target.closest && ev.target.closest('[data-rd-fx]'); if (!t) return; ev.preventDefault();
  S.fm = S.fm || { fin: '', sit: '' }; S.fm.fx = t.dataset.rdFx; window.PAINEL_IR('imoveis'); });
// trocas-inicio-pendencias (25/11/2026, pedido do Cleiton): imóveis com dados pendentes em destaque no topo do Início
const RD_PEND_G = { endereco: 'endereço', caracteristicas: 'características', valores: 'valores', proprietario: 'proprietário', divulgacao: 'placa e lazer', anuncio: 'anúncio' };
function rdPendencias() {
  const P = window.PENDENCIAS && PENDENCIAS.dados ? PENDENCIAS.dados() : null, outro = S.gestor && S.verComo !== rdMeuSlug();   // varredura-r4 (P06)
  const im = ((P && P.imoveis) || []).slice(); if (!im.length) return '';
  const temEnd = (x) => ((x.faltam || []).some((f) => f.grupo === 'endereco') ? 1 : 0);
  im.sort((a, b) => temEnd(b) - temEnd(a) || (b.n || 0) - (a.n || 0) || String(a.ref || '').localeCompare(String(b.ref || '')));
  const nEnd = im.filter(temEnd).length, lim = 5, nLd = ((P && P.leads) || []).length;
  const its = im.slice(0, lim).map((x) => {
    const gs = [...new Set((x.faltam || []).map((f) => f.grupo))].map((g) => RD_PEND_G[g] || g);
    const ident = [x.tipo, x.bairro, x.edificio].filter(Boolean).join(' · ');
    return `<div class="rd-pend-it"><div class="rd-it-t"><b>${esc(x.ref || x.id)}</b><span>${ident ? esc(ident) + ' · ' : ''}falta ${esc(gs.join(', '))}</span></div><button class="b" type="button" data-rd-pend="${esc(x.id)}">Informar</button></div>`;
  }).join('');
  const resto = im.length - Math.min(im.length, lim);
  return `<section class="rd-pend" aria-labelledby="rdPendT"><h2 id="rdPendT"><span aria-hidden="true">⚠</span> Dados pendentes ${outro ? 'dos imóveis de ' + esc(gCurto(S.verComo)) : 'dos seus imóveis'} <small>${im.length} ${im.length === 1 ? 'imóvel' : 'imóveis'} com informação faltando${nEnd ? ` · ${nEnd} sem endereço completo` : ''}</small></h2>
    <p class="rd-pend-sub">Sem esses dados a Vivere não consegue anunciar, levar cliente nem fechar contrato. Informe aqui ou mande para a Vivian: vale na hora no CRM, no HUB e no site.</p>
    <div class="rd-pend-lista">${its}</div>
    <p class="rd-nota">${resto > 0 ? `E mais ${resto}. ` : ''}<button class="copiar" type="button" data-rd-pend="">Ver todas as pendências</button>${nLd ? ` · ${nLd} ${nLd === 1 ? 'lead' : 'leads'} sem atualização` : ''}</p></section>`;
}
document.addEventListener('click', (ev) => { const t = ev.target.closest && ev.target.closest('[data-rd-pend]'); if (!t || !window.PENDENCIAS) return; ev.preventDefault();
  const id = t.dataset.rdPend; if (id && PENDENCIAS.abrirImovel) PENDENCIAS.abrirImovel(id); else PENDENCIAS.abrir(); });
document.addEventListener('pendencias:carregadas', () => { if (S.aba === 'inicio') render(); });
/* trocas-bloco5 (180, 26/11/2026, Nícollas): no painel do gestor os números somam todos os painéis. Título "Números gerais"
   e, quando quem olha tem painel próprio, a troca para ver só os seus (é o Ver como no próprio painel). */
const rdMeuSlug = () => { let m = S.info.slug || ''; if (!m) { try { m = ((window.VIVERE_PONTE && VIVERE_PONTE.estado && VIVERE_PONTE.estado()) || {}).painel || ''; } catch (e) { m = ''; } } return (S.G.paineis || {})[m] ? m : ''; };
const rdNumTitulo = () => !S.gestor ? 'Seus números' : S.verComo === 'todos' ? 'Números gerais' : S.verComo === rdMeuSlug() ? 'Seus números' : 'Números de ' + esc(gCurto(S.verComo));
const rdNumAlterna = () => { if (!S.gestor) return ''; const eu = rdMeuSlug(); if (!eu) return ''; const bt = (k, t) => `<button type="button" data-ver="${esc(k)}" aria-pressed="${S.verComo === k}">${t}</button>`;
  return `<div class="chips rd-num-alt" role="group" aria-label="Quais números" style="margin:0 0 10px">${bt('todos', 'Gerais')}${bt(eu, 'Só os meus')}</div>`; };
function vInicioRD() {
  const L = Object.values(S.leads), av0 = todosAvisos();
  const fAv = BA.filtra(av0, qDe(), (a) => { const l = S.leads[a.id] || {}, m = a.imv ? S.meus[a.imv] || {} : null; if (m) { const x = baImv({ ...m, descricao: '' }); return { ...x, txt: [a.t, a.o, x.txt].join(' · ') }; } return { ...baLead(l), txt: [a.t, a.o, baLead(l).txt].join(' · ') }; });
  const av = fAv.lista; qInfo(fAv, 'avisos');
  const secs = telaOrdem('inicio_secoes'), comTf = secs.includes('tarefas'), comFila = secs.includes('fazer');
  // varredura-r2 (C08): cada lead aparece uma vez, no grupo mais importante; a tarefa do mesmo lead não repete a linha dele
  const { G, tfAtr, tfHoje, nAtr, nDia } = contaAtrasos(av, comTf && !qDe());
  if (G.atrasados) G.atrasados.sort((a, b) => String((S.leads[a.id] || {}).data_prox || '').localeCompare(String((S.leads[b.id] || {}).data_prox || '')));
  // avisos fixos: pedido recusado e pedido para complementar (como antes)
  const sts = Object.entries(S.sol).map(([id, s]) => statusDe(id, s));
  const pend = sts.filter((x) => x === 'pendente').length, compl = sts.filter((x) => x === 'complemento').length;
  let fixos = '';
  if (!S.ehDono && !S.gestor) Object.entries(S.sol).forEach(([sid, s]) => { const dc = S.decisoes[sid]; if (!dc || statusDe(sid, s) !== 'recusada' || !dc.em || dias(dc.em, hojeISO()) > 7) return;
    fixos += `<div class="rd-fixo"><div><b>Pedido recusado</b> · ${esc(s.ref || 'imóvel')}<span>${esc({ novo_imovel: 'Cadastro', fotos: 'Fotos novas', captacao: 'Captação', corretor_anunciante: 'Aviso de corretor anunciante' }[s.tipo] || 'Alteração')} recusada em ${dt(dc.em)}${dc.resposta ? ': ' + esc(dc.resposta) : ''}</span></div><button class="b" type="button" data-abre="sol:${esc(sid)}">Abrir</button></div>`; });
  // varredura-r4 (P10): a diretoria vê o que espera a decisão dela, não o aviso feito para o corretor
  if (S.gestor && pend) fixos += `<div class="rd-fixo"><div><b>${pend === 1 ? '1 pedido aguarda' : pend + ' pedidos aguardam'} a decisão da diretoria</b><span>${compl ? `Outro${compl > 1 ? 's ' + compl : ''} já ${compl > 1 ? 'voltaram' : 'voltou'} ao corretor para complementar.` : 'Abra para aprovar ou recusar.'}</span></div><button class="b" type="button" data-aba="solicitacoes">Abrir</button></div>`;
  if (compl && !S.ehDono && !S.gestor) fixos += `<div class="rd-fixo"><div><b>Pedido para complementar</b><span>A diretoria devolveu ${compl} pedido${compl > 1 ? 's' : ''} pedindo dados, fotos ou documentos.</span></div><button class="b" type="button" data-aba="solicitacoes">Abrir</button></div>`;
  const grupo = (k, rot, sub) => {
    const A = G[k] || [], T = k === 'hoje' ? tfHoje : k === 'atrasados' ? tfAtr : [], n = A.length + T.length; if (!n) return '';
    const lim = 8, nT = Math.min(T.length, Math.max(lim - A.length, k === 'hoje' ? lim : 3)), its = T.slice(0, nT).map(rdItemTarefa).concat(A.slice(0, Math.max(0, lim - nT)).map(rdItemAviso)).join('');
    const resto = n - Math.min(n, lim);
    const mais = k === 'agenc' ? `<p class="rd-nota">A partir de ${PZ().agenc_limite_dias} dias sem atualização, o anúncio é considerado desatualizado.</p>` : '';
    const fim = resto > 0 ? `<p class="rd-nota">E mais ${resto}. <button class="copiar" type="button" data-aba="${k === 'agenc' ? 'oportunidades' : 'leads'}">Ver todos em ${k === 'agenc' ? 'Imóveis' : 'Leads'}</button>${T.length > nT ? ' · <button class="copiar" type="button" data-aba="tarefas">Ver em Tarefas</button>' : ''}</p>` : '';
    return `<details class="rd-g rd-g-${k}" data-rd-g="${k}"${(S.rdAbertos ? S.rdAbertos.has(k) : k === prim1) || qDe() ? ' open' : ''}><summary><span class="rd-g-n num">${n}</span><span class="rd-g-t"><b>${rot}</b><span>${sub}</span></span><span class="rd-g-seta" aria-hidden="true"></span></summary><div class="rd-g-c">${mais}${its}${fim}</div></details>`;
  };
  const prim1 = (RD_GRUPOS.find(([k]) => (G[k] || []).length || (k === 'hoje' && tfHoje.length) || (k === 'atrasados' && tfAtr.length)) || [''])[0];
  const grupos = RD_GRUPOS.map(([k, r, s]) => grupo(k, r, s)).join('');
  const fila = comFila ? `<section class="rd-agora" aria-labelledby="rdAgoraT"><h2 id="rdAgoraT">Agora <small>${nDia || nAtr ? [nDia ? nDia + ' para hoje' : '', nAtr ? nAtr + (nAtr === 1 ? ' atrasado' : ' atrasados') : ''].filter(Boolean).join(' · ') : 'nada vencido'}</small></h2>
      ${fixos}${grupos ? `<div class="rd-grupos">${grupos}</div>` : fAv.ativo ? '<div class="vazio">Nenhum aviso atende à busca.</div>' : ''}</section>` : (fixos ? `<section class="rd-agora">${fixos}</section>` : '');
  // números: os mesmos cartões de "Personalizar", em formato compacto
  const abertos = L.filter(abertaL).length, venc = nAtr;
  const M = Object.values(S.meus), ativos = M.filter((m) => m.ativo).length, nOp = leadsComOfertas().length;
  const cel = (aba, v, r, cls) => `<button type="button" class="rd-n${cls ? ' ' + cls : ''}" data-aba="${aba}"><span class="rd-n-v num">${v}</span><span class="rd-n-r">${r}</span></button>`;
  const NUM = {
    abertos: () => cel('leads', abertos, `leads em aberto, de ${L.length}`),
    atrasados: () => cel('leads', venc, venc === 1 ? 'atrasado' : 'atrasados', venc ? 'rd-ruim' : ''),
    hoje: () => cel('tarefas', nDia, 'para hoje'),
    imoveis: () => cel('imoveis', ativos, `imóveis ativos, de ${M.length}`),
    ofertas: () => cel('oportunidades', S.opsAquecendo ? '…' : nOp, nOp === 1 ? 'lead com ofertas' : 'leads com ofertas'),
    acaptar: () => (S.acap ? `<a class="rd-n" href="${escUrl(acapUrl())}" data-acapvai><span class="rd-n-v num">${acapMinhas().length}</span><span class="rd-n-r">em captação por você</span></a>` : ''),
    solic: () => cel('solicitacoes', pend, pend === 1 ? 'solicitação aguardando' : 'solicitações aguardando', compl ? 'rd-ruim' : ''),
  };
  const cart = telaOrdem('inicio_cartoes');
  const nums = cart.map((k) => (NUM[k] ? NUM[k]() : '')).filter(Boolean);
  const prev = cart.includes('previsao') ? `<div class="rd-prev">${cartaoPrevisaoInicio()}</div>` : '';
  const numeros = nums.length || prev ? `<section aria-labelledby="rdNumT"><h2 id="rdNumT">${rdNumTitulo()}</h2>${rdNumAlterna()}${nums.length ? `<div class="rd-numeros${nums.length % 2 ? ' rd-impar' : ''}">${nums.join('')}</div>` : ''}${prev}</section>` : '';
  const metas = secs.includes('metas') && window.MetasCRM ? (MetasCRM.blocoDuplo || MetasCRM.bloco)({ doc: (S.metas || {}).atual, eq: (S.metasEq || {}).placar, hoje: hojeISO() }) : '';
  const prim = String(S.info.saudacao || '').trim() || (S.info.corretor || '').split(' ')[0];
  const data = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return `<section class="rd-inicio">
    <div class="rd-ola"><div><h1>Olá${prim ? ', ' + esc(prim) : ''}.</h1><p>${esc(data.charAt(0).toUpperCase() + data.slice(1))}</p></div>
      <div class="rd-acoes"><button class="b p" type="button" data-conversa="">${rdIc('balao')}Registrar conversa</button><button class="b" type="button" data-voz="" aria-label="Registrar por voz: como funciona">${rdIc('microfone')}Por voz</button><button class="b rd-ico" type="button" data-tela="inicio" aria-label="Personalizar o Início" title="Personalizar o Início">${rdIc('blocos')}</button></div></div>
    <div class="rd-grade">
      <div class="rd-col1">${rdPendencias()}${fila}${metas ? `<section class="rd-metas rd-metas2">${metas}</section>` : ''}</div>
      <div class="rd-col2">${numeros}${rdPizzaAgenc()}${rdPizzaNivel()}${rdAgendaSemana()}</div>
    </div>
    <details class="rd-prazos rd-prazos-det" style="margin-top:16px"${S.rdPrazos ? ' open' : ''}><summary><b>Prazos da Vivere</b> <span class="mut peq">as regras que geram os avisos</span></summary>${painelPrazos()}</details>
    <p class="status">${S.lidoEm ? 'Dados lidos agora do sistema, às ' + new Date(S.lidoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.' : 'Carregando os dados…'}</p></section>`;   // tarefas-prazos: Prazos da Vivere no fim do Início
}
function gavetaPrazosRD() {
  return `<div class="gaveta" role="dialog" aria-modal="true" aria-label="Prazos da Vivere">
    <div class="cab"><div><p class="mut peq" style="margin:0">Regras que valem para todos os corretores</p><h3>Prazos da Vivere</h3></div><button class="b" type="button" data-fechar>Fechar</button></div>
    ${painelPrazos()}</div>`;
}
vInicio = vInicioRD;
document.addEventListener('toggle', (ev) => { const t = ev.target; if (t && t.matches && t.matches('details.rd-prazos-det')) S.rdPrazos = t.open; }, true);   // varredura-r2 (T05)
document.addEventListener('toggle', (ev) => { const t = ev.target; if (!t || !t.matches || !t.matches('details[data-rd-g]')) return; const k = t.dataset.rdG; if (!S.rdAbertos) S.rdAbertos = new Set([...document.querySelectorAll('details[data-rd-g][open]')].map((d) => d.dataset.rdG)); if (t.open) S.rdAbertos.add(k); else S.rdAbertos.delete(k); }, true);
document.addEventListener('click', (ev) => { const t = ev.target.closest && ev.target.closest('[data-rd-prazos]'); if (!t) return; ev.preventDefault(); window.VIVERE_RD.prazos(); });
window.PAINEL_VER = () => (S.gestor ? { ver: S.verComo, nome: S.verComo === 'todos' ? '' : gNome(S.verComo), lista: gPaineis().map((p) => [p.slug, gCurto(p.slug)]) } : null);   // varredura-r4 (P06): o Ver como vale também em Pendências
window.PAINEL_NOME = (p) => { const n = (S.G.paineis || {})[p]; return n ? n.nome || '' : ''; };   // varredura-r4 (P15)
window.PAINEL_ABA = () => S.aba; window.PAINEL_IR = (k) => { S.aba = k; try { sessionStorage.setItem('painel.aba', k); } catch (e) {} render(); window.scrollTo(0, 0); };   // tarefas-prazos
window.PAINEL_PM = { S, zapNum, zapIntl, toast, brl, leadsComOfertas: () => leadsComOfertas(), opsCache: (i, l) => opsCache(i, l), htmlOferta: (i, x) => htmlOferta(i, x), capaSrc: (i) => capaSrc(i) };   // trocas-premium-f1 (27/11/2026): o que o premium.js usa
window.addEventListener('vivere-regioes', () => { try { if (!document.querySelector('[aria-modal=true], dialog[open]')) render(); } catch (e) { } });   // 171: lista de regiões chegou do banco
window.VIVERE_RD = { prazos: () => (window.ABA_APP ? window.ABA_APP.abre('prazos') : abrir('prazos')), htmlPrazos: () => painelPrazos() }; /* trocas-abas-app */
// "Prazos da Vivere" também no Mais do celular (nav-celular.js espelha #btnPrazosApp) e na lateral do computador
(function () {
  const poe = () => { const tema = document.getElementById('btnTema'); if (!tema || document.getElementById('btnPrazosApp')) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'btnPrazosApp'; b.className = 'btn-tema btn-prazos-rd'; b.innerHTML = rdIc('livro') + 'Prazos da Vivere';
    b.addEventListener('click', () => window.VIVERE_RD.prazos()); tema.parentNode.insertBefore(b, tema); };
  void poe;   // tarefas-prazos (22/11/2026): Prazos da Vivere fica no fim do Início; sem botão no cabeçalho nem no Mais
  document.addEventListener('DOMContentLoaded', () => {   // depois do painel-app.js e do pendencias.js, que montam a lista
    const E0 = window.MENU_LATERAL_EXTRAS;
    window.MENU_LATERAL_EXTRAS = { itens: () => ((E0 && E0.itens ? E0.itens() || [] : [])).concat([]),   // tarefas-prazos: sem o item Prazos da Vivere na lateral
      abre: (h) => (h === '#prazos' ? window.VIVERE_RD.prazos() : E0 && E0.abre ? E0.abre(h) : (location.href = h)) };
    if (window.MenuLateral) MenuLateral.atualiza();
  });
})();

if (/[?&]medir=1\b/.test(location.search)) {   // trocas-medir: medição do desenho, só com ?medir=1
  const MD = {}; let MDn = 0;
  const md = (nome, f) => function () { const a = performance.now(); try { return f.apply(this, arguments); } finally { const d = performance.now() - a; const x = MD[nome] || (MD[nome] = [0, 0]); x[0] += d; x[1]++; } };
  avisosDe = md('avisosDe', avisosDe); avisosAgenc = md('avisosAgenc', avisosAgenc); leadsComOfertas = md('leadsComOfertas', leadsComOfertas);
  opsCache = md('opsCache', opsCache); opsDoLead = md('opsDoLead', opsDoLead); ctxOp = md('ctxOp', ctxOp);
  cartaoPrevisaoInicio = md('cartaoPrevisaoInicio', cartaoPrevisaoInicio); painelPrazos = md('painelPrazos', painelPrazos);
  desenharAbas = md('desenharAbas', desenharAbas); subOp = md('subOp', subOp); pintaBarra = md('pintaBarra', pintaBarra); montaMapa = md('montaMapa', montaMapa);
  aplicarVer = md('aplicarVer', aplicarVer); barraGestor = md('barraGestor', barraGestor); separarArq = md('separarArq', separarArq); vInicio = md('vInicio', vInicio);
  TF.blocoHoje = md('TF.blocoHoje', TF.blocoHoje); if (window.MetasCRM) MetasCRM.bloco = md('MetasCRM.bloco', MetasCRM.bloco);
  const r0 = render;
  render = function () { for (const k in MD) delete MD[k]; const a = performance.now(); try { return r0.apply(this, arguments); } finally {
    MDn++; const o = { n: MDn, aba: S.aba, total: Math.round(performance.now() - a), em: Math.round(a), dom: document.getElementsByTagName('*').length };
    Object.keys(MD).forEach((k) => { o[k] = Math.round(MD[k][0]) + (MD[k][1] > 1 ? '/' + MD[k][1] : ''); }); console.log('[medir] ' + JSON.stringify(o)); } };
}
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* ===== painel:fim ===== */

/* ===== menus-cheios:inicio ===== */
try {

/* menus em linhas cheias (26/10/2026, padrão de todo o HUB e dos painéis): todo grupo de botões de menu (abas, subabas, filtros em botões, chips, "ordenar por")
   ocupa a linha inteira, sem espaço livre no fim; se não cabe numa linha, reparte em linhas com o mesmo número de botões (diferença de no máximo 1) */
(function(){
  if (window.MenusCheios) return; window.MenusCheios = { atualiza: function () {} }; return; /* 22/11/2026 (pedido do Cleiton): menus em linhas cheias desligados — cada botão no tamanho natural, mais próximos (CSS no fim da folha) */
  const SEL = 'nav.abas, nav.sub, .abas, .filtros, .chips, .ordenar-movel, [role="group"]';
  const eBotao = (el) => el.tagName === 'BUTTON' || (el.tagName === 'A' && el.classList.contains('btn'));
  const filhos = (c) => [...c.children].filter((k) => !k.classList.contains('quebra-menu'));
  function elegivel(c) {
    if (c.hidden || c.closest('.ord-fantasma')) return false;
    const ks = filhos(c), bs = ks.filter(eBotao);
    if (bs.length < 2 || c.querySelector('input,select,textarea')) return false;
    if (ks.some((k) => !eBotao(k) && !/^(SPAN|B|LABEL|SMALL|STRONG|EM)$/.test(k.tagName))) return false;
    const cs = getComputedStyle(c);
    return /flex/.test(cs.display) && cs.flexWrap !== 'nowrap';
  }
  function equilibra(c) {
    if (!c.classList.contains('menu-cheio')) {
      const rg = parseFloat(getComputedStyle(c).rowGap) || 0;
      c.style.setProperty('--rg', rg + 'px'); c.classList.add('menu-cheio');
    }
    const W = c.clientWidth - (parseFloat(getComputedStyle(c).paddingLeft) || 0) - (parseFloat(getComputedStyle(c).paddingRight) || 0);
    if (W <= 0) return;
    const ks = filhos(c);
    const sig = W + '|' + (document.fonts ? document.fonts.status : '') + '|' + ks.map((k) => k.tagName + k.textContent).join('¦');
    if (c._sigMenu === sig && c.querySelector(':scope>.quebra-menu') !== null === !!c._temQuebra) return;
    c.querySelectorAll(':scope>.quebra-menu').forEach((q) => q.remove());
    const gap = parseFloat(getComputedStyle(c).columnGap) || 0;
    c.classList.add('medindo');
    const w = ks.map((b) => { const r = b.getBoundingClientRect(), m = getComputedStyle(b); return r.width + (parseFloat(m.marginLeft) || 0) + (parseFloat(m.marginRight) || 0); });
    c.classList.remove('medindo');
    const n = ks.length; let ini = [];
    for (let r = 1; r <= n; r++) {
      const base = Math.floor(n / r), sobra = n % r, cortes = []; let i = 0, cabe = true;
      for (let l = 0; l < r && cabe; l++) { const f = i + base + (l < sobra ? 1 : 0); let s = gap * (f - i - 1); for (let j = i; j < f; j++) s += w[j]; if (s > W + 0.5) cabe = false; if (l) cortes.push(i); i = f; }
      if (cabe || r === n) { ini = cortes; break; }
    }
    ini.forEach((i) => { const q = document.createElement('span'); q.className = 'quebra-menu'; q.setAttribute('aria-hidden', 'true'); c.insertBefore(q, ks[i]); });
    c._temQuebra = ini.length > 0; c._sigMenu = sig;
  }
  let pedido = 0, obs;
  function roda() {
    pedido = 0;
    if (window.ReordAbas && ReordAbas.ativo()) { agenda(); return; }
    document.querySelectorAll(SEL).forEach((c) => { try { if (elegivel(c)) equilibra(c); } catch (_) {} });
    if (obs) obs.takeRecords(); // descarta as mudanças feitas aqui mesmo (as quebras)
  }
  function agenda() { if (!pedido) pedido = requestAnimationFrame(roda); }
  obs = new MutationObserver(agenda);
  obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
  addEventListener('resize', agenda);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(agenda);
  window.MenusCheios = { atualiza: agenda };
  agenda();
})();

} catch (e) { setTimeout(function () { throw e; }); }
/* ===== menus-cheios:fim ===== */

// cabeçalho compacto no celular (02/11/2026, diagnóstico de bugs): até 700 px o topo deixa de ser fixo (ocupava 41% da tela a 390 px);
// ao rolar para baixo aparece uma barra mínima fixa com a aba atual e o botão que volta ao menu
(function () {
  const topo = document.querySelector('header.topo'); if (!topo || !('IntersectionObserver' in window) || document.querySelector('.topo-mini')) return;
  const mini = document.createElement('div'); mini.className = 'topo-mini'; mini.setAttribute('aria-hidden', 'true');
  mini.innerHTML = '<span class="tm-aba"></span><button type="button" class="tm-bt" aria-label="Voltar ao menu de abas">Abas ↑</button>';
  document.body.appendChild(mini);
  try { pintaBtnAcap(); } catch (e) {}
  const abaAtual = () => { const b = document.querySelector('#abas button[aria-selected="true"]'); if (!b) return ''; const t = [...b.childNodes].filter((x) => x.nodeType === 3).map((x) => x.nodeValue).join(' ').trim(); return t || (b.textContent || '').trim(); };
  new IntersectionObserver(([e]) => { const mostra = !e.isIntersecting; mini.classList.toggle('vis', mostra); mini.setAttribute('aria-hidden', String(!mostra)); if (mostra) mini.querySelector('.tm-aba').textContent = abaAtual(); }, { threshold: 0 }).observe(topo);
  mini.querySelector('.tm-bt').addEventListener('click', () => { const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; window.scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' }); const a = document.querySelector('#abas button[aria-selected="true"]'); if (a) a.focus({ preventScroll: true }); });
})();
try { (function () { if (document.getElementById('css-ofertas-claras')) return; const s = document.createElement('style'); s.id = 'css-ofertas-claras'; s.textContent = '.selo-cap,.selo-nao{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.03em;line-height:1.5;padding:1px 8px;border-radius:999px;white-space:nowrap}.selo-cap{color:var(--ok);background:color-mix(in srgb,var(--ok) 14%,transparent);border:1px solid color-mix(in srgb,var(--ok) 45%,transparent)}.selo-nao{color:var(--warn);background:color-mix(in srgb,var(--warn) 14%,transparent);border:1px solid color-mix(in srgb,var(--warn) 45%,transparent)}.op-of.cap{border-left:4px solid var(--ok)}.op-of .selo-cap{justify-self:start}.op-bt{font-size:12px;font-weight:700;letter-spacing:.03em;margin:4px 0 -2px}.op-bt.cap{color:var(--ok)}.op-bt.nao{color:var(--warn)}.op-leg{display:grid;gap:6px;font-size:13px;line-height:1.5;border:1px solid var(--line);border-radius:8px;padding:9px 12px;margin:6px 0 10px}.op-leg .selo-cap,.op-leg .selo-nao{margin-right:4px}.op-como{font-size:12px;margin:0 0 8px}.op-como summary{cursor:pointer}@media(max-width:760px){.op-l2{display:none}}'; document.head.appendChild(s); })(); } catch (e) { setTimeout(() => { throw e; }); }
/* trocas-pag5050 */
