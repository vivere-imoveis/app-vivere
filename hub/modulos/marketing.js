// modulos/marketing.js — aba "Marketing" (CRM) no HUB Vivere (construção "marketing", 21/11/2026)
// Pedido do Cleiton (21/11/2026): módulo de marketing e tráfego pago no HUB, a partir do histórico completo das campanhas
// do Instagram/Meta, para situar onde a Vivere está e estruturar a estratégia. Quatro visões aprovadas por ele:
// Visão geral · Campanhas · Funil · Estratégia.
// • Lê: marketing_campanhas (um doc por campanha da Meta, com os meses), marketing_contas, marketing_funil,
//   marketing_estrategia/atual e marketing_controle/info. Quem grava: a sessão que importa a exportação do Gerenciador
//   de Anúncios (sem rotina diária por enquanto). Só números e nomes de campanha: nenhum dado de lead.
// • Carga inicial: modulos/marketing-dados.js (window.HUB_MKT_IMPORT). Enquanto o banco estiver vazio, a aba mostra a carga
//   e o botão "Gravar no banco"; o clique grava cada documento pelo DB do núcleo (gravação dupla artefato + Supabase).
// • Dossiês (pedido do Cleiton, 21/11/2026, 23h41): dentro de cada campanha, o dossiê de construção levantado pela conexão
//   oficial da Meta — quem criou (Gustavo × Nicollas), objetivo, orçamento, cada conjunto (idade, sexo, locais, interesses,
//   públicos, Advantage+, posicionamentos, destino), cada anúncio (formato, textos, título, botão, resultado), idade e sexo de
//   quem respondeu, persona provável e leitura. Arquivo modulos/marketing-dossies.js (window.HUB_MKT_DOSSIES), carregado só
//   quando um dossiê ou a Estratégia é aberto; o botão "Gravar os dossiês no banco" grava em marketing_dossies (+ _sintese)
//   para a Vivian e a diretoria lerem.
// • Medição do site (30/11/2026, sessão VIS - Integração - Analytics e Search Console): visão nova com as 6 fontes de
//   medição (Cloudflare, GA4, Search Console, Leads do site, Pixel da Meta, conversões do Google Ads), o que cada uma mede e
//   onde ver, o resumo das visitas (marketing_medicao/site_visitas) e o resumo ao vivo dos leads do site (site_leads/_resumo).
//   A Estratégia passa a mostrar a situação das 5 frentes e o plano de 60 dias com os checks dos 3 diretores.
// • Registros (04/12/2026, ponte do Nicollas): visão "Registros" lê marketing_registros — o que a diretoria registrou pelo
//   Claude dela (conector Vivere Diretoria, ferramenta marketing_registrar): Reels, campanhas, resultados, checks e observações.
//   Só leitura nesta tela; gravação só pela porta da diretoria (só inclusão).
(function () {
  const H = window.HUB; if (!H) return;
  const esc = H.esc, brl = H.brl, brl0 = H.brl0;
  const ID = 'marketing';
  const C = { med: 'marketing_medicao', sl: 'site_leads', camp: 'marketing_campanhas', contas: 'marketing_contas', funil: 'marketing_funil', est: 'marketing_estrategia', ctl: 'marketing_controle', dos: 'marketing_dossies', reg: 'marketing_registros' };
  const SUBS = [['visao', 'Visão geral'], ['metas', 'Metas'], ['medicao', 'Medição do site'], ['campanhas', 'Campanhas'], ['funil', 'Funil'], ['estrategia', 'Estratégia'], ['registros', 'Registros']];
  const OBJ = { conversa: 'Conversa no WhatsApp', formulario: 'Cadastro (formulário)', alcance: 'Reconhecimento (alcance)', clique: 'Cliques', visita_perfil: 'Visitas ao perfil', engajamento: 'Engajamento', '?': 'Sem resultado medido' };
  const RES = { conversa: 'conversas', formulario: 'cadastros', alcance: 'pessoas alcançadas', clique: 'cliques', visita_perfil: 'visitas ao perfil', engajamento: 'engajamentos', '?': '—' };
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const V = { regTipo: '', sub: ls('hubv.mkt.sub') || 'visao', q: '', obj: '', ano: '', sit: '', ord: { k: 'gasto', dir: 'desc' }, pg: 0, pp: +(ls('hubv.mkt.pp') || 50) === 100 ? 100 : 50, aberto: {} };
  const n0 = (v) => (v == null || isNaN(v) ? '—' : Number(v).toLocaleString('pt-BR'));
  const mesBR = (m) => { const x = String(m || '').match(/^(\d{4})-(\d{2})/); return x ? x[2] + '/' + x[1] : '—'; };
  const IMP = () => window.HUB_MKT_IMPORT || null;
  let pediuDados = false, gravando = '';
  const temBanco = () => H.lista(C.camp).length > 0;
  const L_ = (col) => { const l = H.lista(col); if (l.length) return l; const i = IMP(); return i && i[col] ? Object.entries(i[col]).map(([id, d]) => Object.assign({ _id: id }, d)) : []; };
  const O_ = (col) => { const s = H.S[col] || {}; if (Object.keys(s).length) return s; const i = IMP(); return (i && i[col]) || {}; };
  function pedeDados() { if (pediuDados || IMP()) return; pediuDados = true; const sc = document.createElement('script'); sc.src = 'modulos/marketing-dados.js?v=2026-11-21.1'; sc.onload = () => H.pede(); sc.onerror = () => { gravando = 'Não achei o arquivo da carga inicial.'; H.pede(); }; document.head.appendChild(sc); }
  async function gravaBanco() {
    const db = H.db && H.db(), i = IMP(); if (!db || !i) { gravando = 'O banco não está disponível nesta visualização.'; H.pede(); return; }
    const ops = []; Object.entries(i).forEach(([col, docs]) => Object.entries(docs).forEach(([id, d]) => ops.push([col, id, d])));
    let ok = 0;
    for (const [col, id, d] of ops) {
      try { await db.doc(col + '/' + id).set(d); ok++; } catch (e) { gravando = `Parou em ${ok} de ${ops.length}: ${(e && e.message) || e}`; H.pede(); return; }
      if (ok % 20 === 0) { gravando = `Gravando… ${ok} de ${ops.length}`; const el = document.getElementById('mkt-grava'); if (el) el.textContent = gravando; }
    }
    gravando = `Gravados ${ok} documentos no banco.`; H.pede();
  }
  const camps = () => L_(C.camp).filter((c) => c._id.charAt(0) !== '_');
  // ---------- Dossiês de construção (arquivo carregado sob demanda) ----------
  // 22/11/2026: lê primeiro do banco (marketing_dossies + _sintese), que respeita o nível de acesso; o arquivo fica só de reserva
  // (o HUB na web não leva o arquivo, porque o repositório do app é público).
  function dosBanco() { const s = H.S[C.dos] || {}; const ks = Object.keys(s); if (ks.length < 2) return null; const docs = {}; ks.forEach((k) => { if (k !== '_sintese') docs[k] = s[k]; }); return { docs, sintese: s._sintese || {} }; }
  const DOS = () => dosBanco() || window.HUB_MKT_DOSSIES || null;
  let pediuDos = false, gravandoDos = '';
  function pedeDos() { if (pediuDos || DOS() || !H.carregado[C.dos]) return; pediuDos = true; const sc = document.createElement('script'); sc.src = 'modulos/marketing-dossies.js?v=2026-11-22.2'; sc.onload = () => redesenha(); sc.onerror = () => { pediuDos = false; gravandoDos = 'Os dossiês ainda não estão disponíveis neste acesso.'; redesenha(); }; document.head.appendChild(sc); }
  async function gravaDossies() {
    const db = H.db && H.db(), X = DOS(); if (!db || !X) { gravandoDos = 'O banco não está disponível nesta visualização.'; H.pede(); return; }
    const ops = Object.entries(X.docs).concat([['_sintese', X.sintese]]); let ok = 0;
    for (const [id, d] of ops) {
      try { await db.doc(C.dos + '/' + id).set(d); ok++; } catch (e) { gravandoDos = `Parou em ${ok} de ${ops.length}: ${(e && e.message) || e}`; H.pede(); return; }
      if (ok % 20 === 0) { gravandoDos = `Gravando… ${ok} de ${ops.length}`; const el = document.getElementById('mkt-grava-dos'); if (el) el.textContent = gravandoDos; }
    }
    try { await db.doc(C.ctl + '/dossies').set({ gravado_em: new Date().toISOString(), documentos: ok, versao: '2026-11-22.1', fonte: 'Conexão oficial da Meta (Ads MCP)' }); } catch (e) {}
    gravandoDos = `Gravados ${ok} dossiês no banco.`; H.pede();
  }
  const R$ = (v) => (v == null ? '—' : `<span data-sens>${brl(v)}</span>`);
  const pct = (v) => (v == null ? '—' : String(v).replace('.', ',') + '%');
  const grade = (pares) => `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:6px 14px;margin:6px 0">${pares.filter(([, v]) => v != null && v !== '' && !(Array.isArray(v) && !v.length)).map(([k, v]) => `<div><div class="s">${esc(k)}</div><div>${Array.isArray(v) ? v.map((x) => esc(x)).join('<br>') : v}</div></div>`).join('')}</div>`;
  const segTxt = (fs) => (fs || []).map((b, i) => Object.entries(b).map(([k, ns]) => `<b>${esc(k)}${(fs.length > 1 ? ' (grupo ' + (i + 1) + ')' : '')}:</b> ${esc(ns.join(', '))}`).join('<br>')).join('<br>');
  function tabDist(lst, rot) {
    if (!lst || !lst.length) return '';
    return `<div class="tabela"><table><thead><tr><th>${esc(rot)}</th><th class="n">Resultados</th><th class="n">% dos resultados</th><th class="n">% do gasto</th><th class="n">Custo por resultado</th><th class="n">Taxa de cliques</th></tr></thead><tbody>${lst.map((x) => `<tr><td>${esc(x.faixa)}</td><td class="n">${n0(x.resultados)}</td><td class="n">${pct(x.pct_resultados)}</td><td class="n">${pct(x.pct_gasto)}</td><td class="n">${R$(x.custo)}</td><td class="n">${pct(x.ctr)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function dossieHTML(id) {
    const X = DOS(); if (!X) { pedeDos(); return `<p class="nota">${esc(gravandoDos || 'Carregando o dossiê…')}</p>`; }
    const d = X.docs[id]; if (!d) return '<p class="nota">Sem dossiê para esta campanha.</p>';
    const cab = `<div class="card" style="margin:8px 0"><b>Dossiê de construção</b> <span class="pill">${esc(d.autor)}</span>
      ${grade([['Quem criou', esc(d.autor)], ['Como se sabe', esc(d.autor_fonte)], ['Objetivo', esc(d.objetivo)], ['Resultado medido', esc(d.tipo_resultado)], ['Investido', R$(d.gasto)], ['Resultados', n0(d.resultados)], ['Custo por resultado', R$(d.custo)], ['Preços no texto', (d.precos || []).map((p) => 'R$ ' + Number(p).toLocaleString('pt-BR'))]])}
      <div style="margin-top:6px"><b>Persona provável</b> <span class="s" style="display:inline">leitura do Claude a partir da segmentação, dos textos e de quem respondeu</span><div style="margin-top:2px">${esc(d.persona)}</div></div>
      ${(d.leitura || []).length ? `<div style="margin-top:8px"><b>Leitura</b> <span class="pill warn">análise do Claude</span><ul style="margin:4px 0 0 18px;padding:0">${d.leitura.map((x) => `<li style="margin:3px 0">${esc(x)}</li>`).join('')}</ul></div>` : ''}</div>`;
    const camp = (d.campanhas_meta || []).map((c) => `<div class="card" style="margin:6px 0">${grade([['Campanha na Meta', esc(c.id)], ['Criada em', esc(c.criada)], ['Criada por', esc(c.autor)], ['Situação', esc(c.status)], ['Objetivo', esc(c.objetivo)], ['Orçamento', esc(c.orcamento)], ['Lance', esc(c.lance)], ['Compra', esc(c.compra)], ['Categoria especial', esc(c.categoria_especial)], ['Investido', R$(c.gasto)], ['Resultados', n0(c.resultados)], ['Alcance', n0(c.alcance)], ['Frequência', String(c.frequencia).replace('.', ',')], ['Taxa de cliques', esc(c.ctr || '—')], ['Custo por mil impressões', R$(c.cpm)]])}</div>`).join('');
    const conj = (d.conjuntos || []).map((k) => `<div class="card" style="margin:6px 0"><b>${esc(k.nome)}</b>
      ${grade([['Meta de desempenho', esc(k.meta)], ['Destino', esc(k.destino)], ['Orçamento', esc(k.orcamento)], ['Início', esc(k.inicio || '—')], ['Fim', esc(k.fim || 'sem data')], ['Idade', esc(k.idade)], ['Sexo', esc(k.genero)], ['Quem no local', esc(k.quem_no_local)], ['Locais', k.locais], ['Locais excluídos', k.locais_excluidos], ['Públicos (listas)', k.publicos], ['Públicos excluídos', k.publicos_excluidos], ['Semelhantes', k.semelhantes], ['Público Advantage+', esc(k.advantage)], ['Posicionamento', esc(k.posicionamento)], ['Onde aparece', k.posicionamentos], ['Dispositivos', esc(k.dispositivos)], ['Investido', R$(k.gasto)], ['Resultados', n0(k.resultados)], ['Custo por resultado', R$(k.custo)], ['Alcance', n0(k.alcance)], ['Frequência', String(k.frequencia).replace('.', ',')], ['Taxa de cliques', esc(k.ctr || '—')]])}
      ${(k.segmentacao || []).length ? `<div class="s" style="margin-top:4px">Segmentação detalhada</div><div>${segTxt(k.segmentacao)}</div>` : ''}
      ${Object.keys(k.exclusoes || {}).length ? `<div class="s" style="margin-top:4px">Excluídos</div><div>${segTxt([k.exclusoes])}</div>` : ''}</div>`).join('');
    const ads = (d.anuncios || []).map((a) => `<div class="card" style="margin:6px 0"><b>${esc(a.nome)}</b> <span class="s">${esc(a.conjunto)}</span>
      ${grade([['Formato', esc(a.formato)], ['Botão', esc(a.chamada)], ['Destino do link', esc(a.link || '—')], ['Criado em', esc(a.criado || '—')], ['Situação', esc(a.status || '—')], ['Investido', R$(a.gasto)], ['Resultados', n0(a.resultados)], ['Custo por resultado', R$(a.custo)], ['Alcance', n0(a.alcance)], ['Taxa de cliques', esc(a.ctr || '—')], ['Vídeo assistido 25%', a.video_25 ? n0(a.video_25) : null], ['ThruPlays', a.thruplay ? n0(a.thruplay) : null]])}
      ${(a.textos || []).length ? `<div class="s">Texto principal${a.textos.length > 1 ? ' (variações)' : ''}</div>${a.textos.map((t) => `<div style="white-space:pre-wrap;margin:2px 0 6px;padding:6px 8px;border-left:3px solid var(--accent);background:var(--soft)">${esc(t)}</div>`).join('')}` : ''}
      ${(a.titulos || []).length ? `<div class="s">Título</div><div>${a.titulos.map(esc).join(' · ')}</div>` : ''}${(a.descricoes || []).length ? `<div class="s">Descrição</div><div>${a.descricoes.map(esc).join(' · ')}</div>` : ''}</div>`).join('');
    const q = d.quem_respondeu || {};
    const quem = q.idade || q.sexo ? `${tabDist(q.idade, 'Idade')}${tabDist(q.sexo, 'Sexo')}<p class="nota">${esc(q.obs || '')}</p>` : '<p class="nota">Sem detalhamento por idade e sexo (campanha com menos de R$ 30 investidos).</p>';
    const sec = (t, n, h, aberto) => `<details${aberto ? ' open' : ''} style="margin:6px 0"><summary style="cursor:pointer;font-weight:600">${esc(t)}${n != null ? ' (' + n + ')' : ''}</summary>${h}</details>`;
    return cab + sec('Estrutura da campanha', (d.campanhas_meta || []).length, camp) + sec('Conjuntos e público', (d.conjuntos || []).length, conj, true) + sec('Anúncios e textos', (d.anuncios || []).length, ads) + sec('Quem respondeu (idade e sexo)', null, quem, true) + `<p class="nota">${esc(d.fonte || '')}</p>`;
  }
  function sinteseHTML() {
    const X = DOS(); if (!X) { pedeDos(); return `<div class="card" style="margin-bottom:12px"><b>Como as campanhas foram construídas</b><p class="nota">${esc(gravandoDos || 'Carregando os dossiês…')}</p></div>`; }
    const S = X.sintese || {}; const li = (a) => `<ul style="margin:4px 0 0 18px;padding:0">${(a || []).map((x) => `<li style="margin:3px 0">${esc(x)}</li>`).join('')}</ul>`;
    const comp = `<div class="tabela"><table><thead><tr><th>Quem montou</th><th>Período</th><th class="n">Campanhas</th><th class="n">Investido</th><th class="n">Conversas</th><th class="n">R$ por conversa</th><th class="n">Cadastros</th><th class="n">R$ por cadastro</th></tr></thead><tbody>${(S.comparativo || []).map((r) => `<tr><td><b>${esc(r.quem)}</b><span class="s">${esc(r.obs || '')}</span></td><td>${esc(r.periodo)}</td><td class="n">${n0(r.campanhas)}</td>${gastoCel(r.gasto)}<td class="n">${n0(r.conversas)}</td><td class="n">${R$(r.custo_conversa)}</td><td class="n">${n0(r.cadastros)}</td><td class="n">${R$(r.custo_cadastro)}</td></tr>`).join('')}</tbody></table></div>`;
    const pad = Object.entries(S.padroes || {}).map(([q, a]) => `<div class="card" style="margin:6px 0"><b>Como ${esc(q)} montava</b>${li(a)}</div>`).join('');
    const qr = Object.entries(S.quem_responde || {}).filter(([k]) => k !== 'obs').map(([q, o]) => `<div class="card" style="margin:6px 0"><b>Quem respondeu — ${esc(q)}</b><div class="tabela"><table><thead><tr><th>Faixa</th><th class="n">% das conversas</th><th class="n">R$ por conversa</th></tr></thead><tbody>${(o.idade || []).concat(o.sexo || []).map(([f, p, c]) => `<tr><td>${esc(f)}</td><td class="n">${pct(p)}</td><td class="n">${R$(c)}</td></tr>`).join('')}</tbody></table></div></div>`).join('');
    const per = (S.personas || []).map((p) => `<div class="card" style="margin:6px 0"><b>${esc(p.nome)}</b>${grade([['Quem é', esc(p.quem)], ['O que busca', esc(p.o_que_busca)], ['Evidência', esc(p.evidencia)], ['Como falar', esc(p.como_falar)]])}</div>`).join('');
    const banco = O_(C.ctl).dossies;
    const bot = banco ? `<p class="nota">Dossiês no banco desde ${esc(H.dt(banco.gravado_em) || banco.gravado_em)} (${n0(banco.documentos)} documentos) — a Vivian e a diretoria já leem.</p>` : `<div class="card" style="margin:8px 0;border-color:var(--warn-selo)"><b>Dossiês ainda não gravados no banco</b><div class="s" style="margin:4px 0 8px">Esta tela lê o arquivo dos dossiês. Grave no banco para a Vivian e a diretoria poderem consultar.</div><button class="btn" data-mkt-grava-dos style="border-color:var(--accent);font-weight:600">Gravar os dossiês no banco</button> <span class="s" id="mkt-grava-dos">${esc(gravandoDos)}</span></div>`;
    return `<div class="card" style="margin-bottom:12px"><b>${esc(S.titulo || 'Como as campanhas foram construídas')}</b> <span class="pill warn">dossiês</span>
      ${comp}<h3>O que cada um fazia</h3>${pad}<h3>Aprendizados</h3><div class="card" style="margin:6px 0">${li(S.aprendizados)}</div><h3>Quem respondeu</h3>${qr}<p class="nota">${esc((S.quem_responde || {}).obs || '')}</p>
      <h3>Personas</h3>${per}<p class="nota">${esc(S.obs || '')}</p><p class="nota">${esc(S.fonte || '')}</p>${bot}</div>`;
  }
  const gastoCel = (v) => `<td class="n ${v ? 'vmenos' : ''}" data-sens>${v ? H.menos(v) : '—'}</td>`;

  function nav() {
    return `<div class="filtros" role="tablist">${SUBS.map(([k, t]) => `<button class="btn" role="tab" aria-selected="${V.sub === k}" data-mkt-sub="${k}"${V.sub === k ? ' style="border-color:var(--accent);font-weight:600;background:var(--soft)"' : ''}>${t}</button>`).join('')}</div>`;
  }

  // ---------- Visão geral ----------
  function visao(L) {
    const conv = L.filter((c) => c.objetivo === 'conversa');
    const tot = L.reduce((s, c) => s + (+c.gasto || 0), 0), gc = conv.reduce((s, c) => s + (+c.gasto || 0), 0), nc = conv.reduce((s, c) => s + (+c.resultados || 0), 0);
    const ativas = L.filter((c) => c.situacao === 'ativa');
    const A = {}, M = {}, O = {};
    L.forEach((c) => {
      (c.meses || []).forEach(([m, g, r]) => {
        const a = m.slice(0, 4);
        A[a] = A[a] || { g: 0, c: new Set(), gc: 0, nc: 0 }; A[a].g += g; A[a].c.add(c._id);
        M[m] = M[m] || { g: 0, c: new Set(), gc: 0, nc: 0 }; M[m].g += g; M[m].c.add(c._id);
        if (c.objetivo === 'conversa') { A[a].gc += g; A[a].nc += r; M[m].gc += g; M[m].nc += r; }
      });
      const o = c.objetivo || '?'; O[o] = O[o] || { g: 0, r: 0, n: 0 }; O[o].g += +c.gasto || 0; O[o].r += +c.resultados || 0; O[o].n++;
    });
    const cpc = (g, r) => (r ? brl(g / r) : '—');
    const cards = `<div class="resumo-cob">
      <div class="card"><div class="s">Investido (Meta e Google)</div><div class="num vmenos" data-sens style="white-space:nowrap">${H.menos(tot, brl0)}</div><div class="s">${L.length} campanhas com gasto</div></div>
      <div class="card"><div class="s">Conversas no WhatsApp</div><div class="num">${n0(nc)}</div><div class="s">campanhas de mensagem</div></div>
      <div class="card"><div class="s">Custo médio por conversa</div><div class="num">${cpc(gc, nc)}</div><div class="s">todo o período</div></div>
      <div class="card"><div class="s">Ativas ${(() => { const m = String(((H.S.marketing_controle || {}).info || {}).periodo || '').match(/(\d{2}\/\d{2}\/\d{4})/); return m ? 'em ' + m[1] : 'na última leitura'; })()}</div><div class="num" style="color:var(--${ativas.length ? 'ok' : 'muted'})">${ativas.length}</div><div class="s">${ativas.length ? esc(ativas.map((c) => c.nome).join(' · ')) : 'nenhuma'}</div></div>
    </div>`;
    const anos = Object.keys(A).sort().map((a) => `<tr><td><b>${a}</b></td>${gastoCel(A[a].g)}<td class="n">${A[a].c.size}</td><td class="n">${n0(A[a].nc)}</td><td class="n">${cpc(A[a].gc, A[a].nc)}</td></tr>`).join('');
    const objs = Object.entries(O).sort((x, y) => y[1].g - x[1].g).map(([o, x]) => `<tr><td>${esc(OBJ[o] || o)}</td>${gastoCel(x.g)}<td class="n">${x.n}</td><td class="n">${o === '?' ? '—' : n0(x.r) + ' ' + esc(RES[o] || '')}</td><td class="n">${o === '?' || o === 'alcance' ? '—' : cpc(x.g, x.r)}</td></tr>`).join('');
    const meses = Object.keys(M).sort().reverse().map((m) => `<tr><td>${mesBR(m)}</td>${gastoCel(M[m].g)}<td class="n">${M[m].c.size}</td><td class="n">${n0(M[m].nc)}</td><td class="n">${cpc(M[m].gc, M[m].nc)}</td></tr>`).join('');
    const contas = L_(C.contas).sort((a, b) => (+b.gasto || 0) - (+a.gasto || 0)).map((c) => `<tr><td><b>${esc(c.nome)}</b><span class="s">${c.plataforma === 'google' ? 'Google Ads' : 'Meta'} · conta ${esc(c.act || c.id || '')}</span></td><td class="n">${n0(c.campanhas)}</td>${gastoCel(c.gasto)}<td>${esc(c.obs || '')}</td></tr>`).join('');
    return `${cards}
      <h3>Por ano</h3><div class="tabela"><table><thead><tr><th>Ano</th><th class="n">Investido</th><th class="n">Campanhas</th><th class="n">Conversas</th><th class="n">R$ por conversa</th></tr></thead><tbody>${anos}</tbody></table></div>
      <h3>Por objetivo</h3><div class="tabela"><table><thead><tr><th>Objetivo</th><th class="n">Investido</th><th class="n">Campanhas</th><th class="n">Resultados</th><th class="n">Custo por resultado</th></tr></thead><tbody>${objs}</tbody></table></div>
      <h3>Por mês</h3><div class="tabela"><table><thead><tr><th>Mês</th><th class="n">Investido</th><th class="n">Campanhas</th><th class="n">Conversas</th><th class="n">R$ por conversa</th></tr></thead><tbody>${meses}</tbody></table></div>
      ${contas ? `<h3>Contas de anúncio</h3><div class="tabela"><table><thead><tr><th>Conta</th><th class="n">Campanhas</th><th class="n">Investido</th><th>Observação</th></tr></thead><tbody>${contas}</tbody></table></div>` : ''}`;
  }

  // ---------- Metas (04/12/2026, tarefa vis-mkt-07-metas-painel) ----------
  // marketing_estrategia/atual.metas_marketing: linha de base de 04/12 e marcos de 30, 60 e 90 dias. A coluna Atual sai sozinha
  // da medição já carregada nesta aba (Instagram, Cloudflare, Search Console, leads do site); sem leitura nova no banco.
  const AUTO = {
    ig_seg: (M) => { const x = M.instagram_insights; return x && x.linha_base ? [x.linha_base.seguidores, x.atualizado_em || x.periodo] : null; },
    ig_novos: (M) => { const x = M.instagram_insights; return x && x.linha_base ? [x.linha_base.novos_seguidores_28d, x.periodo] : null; },
    ig_views: (M) => { const x = M.instagram_insights; return x && x.linha_base ? [x.linha_base.visualizacoes_28d, x.periodo] : null; },
    ig_alc: (M) => { const x = M.instagram_insights; return x && x.linha_base ? [x.linha_base.contas_alcancadas_28d, x.periodo] : null; },
    ig_conv: (M) => { const x = M.instagram_insights; return x && x.linha_base ? [x.linha_base.conversas_iniciadas_28d, x.periodo] : null; },
    ig_idade: (M) => { const i = (M.instagram_insights || {}).publico_idade; if (!i) return null; const v = (+i['35-44'] || 0) + (+i['45-54'] || 0) + (+i['55-64'] || 0); return v ? [Math.round(v * 10) / 10, M.instagram_insights.periodo] : null; },
    site_dia: (M) => { const v = M.site_visitas || {}, h = String(v.atualizado_em || '').slice(0, 10) || new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10) /* 12/12/2026 issue #22 */, ini = new Date(new Date(h + 'T12:00:00Z') - 7 * 864e5).toISOString().slice(0, 10); const d = (v.dias || []).filter((x) => x[0] < h && x[0] >= ini); return d.length ? [Math.round(d.reduce((s, x) => s + (+x[2] || 0), 0) / d.length), M.site_visitas.atualizado_em] : null; },
    site_ig: (M) => { const v = M.site_visitas; if (!v || !v.origem_br || !v.total) return null; const o = v.origem_br.find((x) => /instagram/i.test(x[0])); return v.total.visitas_br ? [Math.round(((o ? +o[1] : 0) / v.total.visitas_br) * 1000) / 10, v.atualizado_em] : null; },
    site_google: (M) => { const v = M.site_visitas; if (!v || !v.origem_br || !v.total) return null; const o = v.origem_br.find((x) => /^google$/i.test(x[0])); return v.total.visitas_br ? [Math.round(((o ? +o[1] : 0) / v.total.visitas_br) * 1000) / 10, v.atualizado_em] : null; },
    sc_alvo: (M) => { const k = Object.keys(M).filter((x) => /^search_console_/.test(x)).sort().pop(); const s = k && M[k]; return s && s.buscas_alvo ? [s.buscas_alvo.filter((x) => +x[3] > 0 && +x[3] <= 10).length, s.periodo] : null; },
    sc_marca: (M) => { const k = Object.keys(M).filter((x) => /^search_console_/.test(x)).sort().pop(); const s = k && M[k]; const m = s && (s.marca || []).find((x) => /^vivere im[oó]veis$/i.test(x[0])); return m ? [+m[3], s.periodo] : null; },
    site_cont: (M, R) => (R ? [(+((R.formularios || {}).d30) || 0) + (+((R.cliques || {}).d30) || 0), R.atualizado_em] : null),
  };
  function metas() {
    const E = O_(C.est).atual, MM = E && E.metas_marketing;
    if (!MM) return H.vazio(H.carregado[C.est] ? 'As metas ainda não foram gravadas.' : 'Carregando…');
    const M = O_(C.med), R = (O_(C.sl) || {})._resumo;
    const fmt = (v, it) => (v == null || v === '' ? '—' : it.unid === 'R$' ? brl(v) : n0(v) + (it.unid === '%' ? '%' : ''));
    const marcoAtual = () => { const ds = (MM.marcos || []).map((m) => { const x = String(m).match(/(\d{2})\/(\d{2})\/(\d{4})/); return x ? new Date(+x[3], +x[2] - 1, +x[1], 23, 59) : null; }); if (ds.length && ds.every(Boolean)) { const k = ds.findIndex((d) => Date.now() <= d); return k < 0 ? ds.length - 1 : k; } const x = String(MM.linha_base_em || '').match(/(\d{2})\/(\d{2})\/(\d{4})/), lb = x ? new Date(+x[3], +x[2] - 1, +x[1]) : new Date(2026, 11, 4), dias = Math.floor((Date.now() - lb) / 864e5); return dias <= 30 ? 0 : dias <= 60 ? 1 : 2; };
    const mi = marcoAtual();
    const grupos = {};
    (MM.itens || []).forEach((it) => { (grupos[it.grupo] = grupos[it.grupo] || []).push(it); });
    let bateu = 0, total = 0;
    const linhas = Object.entries(grupos).map(([g, its]) => `<tr><td colspan="7" style="background:var(--soft)"><b>${esc(g)}</b></td></tr>` + its.map((it) => {
      const a = it.auto && AUTO[it.auto] ? AUTO[it.auto](M, R) : null;
      const atual = a ? a[0] : it.atual, em = a ? a[1] : it.atual_em;
      const alvo = it.metas ? it.metas[mi] : null;
      let pill = '<span class="s">—</span>';
      if (atual != null && alvo != null) {
        total++; const ok = it.menor ? atual <= alvo : atual >= alvo; if (ok) bateu++;
        const fim = it.metas[2], b = it.base; let pct = 0;
        if (b != null && fim !== b) pct = Math.max(0, Math.min(100, Math.round(((atual - b) / (fim - b)) * 100)));
        pill = `<span class="pill ${ok ? 'ok' : 'warn'}">${ok ? 'na meta' : 'a caminho'}</span><div style="height:4px;background:var(--soft);border-radius:2px;margin-top:4px"><div style="height:4px;width:${pct}%;background:var(--${ok ? 'ok' : 'accent'});border-radius:2px"></div></div>`;
      }
      const mt = (i) => (it.metas_txt ? esc(it.metas_txt[i] || '') : fmt((it.metas || [])[i], it));
      return `<tr><td>${esc(it.indicador)}<span class="s">${esc(it.fonte || '')}</span></td><td class="n">${it.base == null || it.base_txt ? esc(it.base_txt || '—') : fmt(it.base, it)}</td><td class="n"><b>${fmt(atual, it)}</b>${em ? `<span class="s">${esc(H.dt(em) || em)}${a ? ' · automático' : ''}</span>` : ''}</td>${[0, 1, 2].map((i) => `<td class="n"${i === mi ? ' style="font-weight:600"' : ''}>${mt(i)}</td>`).join('')}<td>${pill}</td></tr>`;
    }).join('')).join('');
    const cards = `<div class="resumo-cob">
      <div class="card"><div class="s">Linha de base</div><div class="num">${esc(MM.linha_base_em || '')}</div><div class="s">${esc(MM.situacao || '')}</div></div>
      <div class="card"><div class="s">Marco da vez</div><div class="num">${esc((MM.marcos || [])[mi] || '')}</div><div class="s">os marcos seguintes ficam ao lado</div></div>
      <div class="card"><div class="s">Na meta do marco</div><div class="num" style="color:var(--${bateu === total && total ? 'ok' : 'muted'})">${bateu} de ${total}</div><div class="s">indicadores com número atual</div></div>
    </div>`;
    return `${cards}<div class="tabela"><table><thead><tr><th>Indicador</th><th class="n">Base</th><th class="n">Atual</th>${(MM.marcos || ['30 dias', '60 dias', '90 dias']).map((m) => `<th class="n">${esc(m)}</th>`).join('')}<th>Situação</th></tr></thead><tbody>${linhas}</tbody></table></div>
      <p class="nota">${esc(MM.nota || '')} · gravado em ${esc(H.dt(MM.gravado_em) || MM.gravado_em || '')}</p>`;
  }

  // ---------- Medição do site (30/11/2026) ----------
  function medicao() {
    const M = O_(C.med), F = M.fontes, Vv = M.site_visitas, R = (O_(C.sl) || {})._resumo;
    if (!F && !Vv) return H.vazio(H.carregado[C.med] ? 'A medição ainda não foi gravada.' : 'Carregando…');
    const dtd = (d) => { const x = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return x ? x[3] + '/' + x[2] : esc(d); };
    const lnk = (u) => /^https?:/.test(u || '') ? `<a href="${esc(u)}" target="_blank" rel="noopener">abrir</a>` : esc(u || '');
    const tab = (cab, linhas) => `<div class="tabela"><table><thead><tr>${cab.map((c, i) => `<th${i ? ' class="n"' : ''}>${c}</th>`).join('')}</tr></thead><tbody>${linhas}</tbody></table></div>`;
    let h = '';
    if (F && F.regra) h += `<div class="card" style="margin-bottom:12px"><b>Qual número vale</b><p style="margin:6px 0 0">${esc(F.regra)}</p></div>`;
    if (Vv) {
      const T = Vv.total || {}, d = Vv.dias || [];
      const cliq = R && R.cliques ? R.cliques : {}, form = R && R.formularios ? R.formularios : {};
      h += `<div class="resumo-cob">
        <div class="card"><div class="s">Visitas do Brasil</div><div class="num">${n0(T.visitas_br)}</div><div class="s">${esc(Vv.periodo || '')}</div></div>
        <div class="card"><div class="s">Visitas (todas)</div><div class="num">${n0(T.visitas)}</div><div class="s">${T.provaveis_robos ? n0(T.provaveis_robos) + ' prováveis robôs' : 'inclui robôs de fora do país'}</div></div>
        <div class="card"><div class="s">Formulários do site (30 dias)</div><div class="num">${n0(form.d30)}</div><div class="s">${n0(form.d7)} nos últimos 7 dias · ao vivo</div></div>
        <div class="card"><div class="s">Cliques no WhatsApp (30 dias)</div><div class="num">${n0((cliq.por_acao_d30 || {}).whatsapp)}</div><div class="s">${n0(cliq.d7)} cliques em 7 dias · ao vivo</div></div>
      </div>`;
      h += `<h3>Visitas por dia</h3>` + tab(['Dia', 'Visitas (todas)', 'Visitas do Brasil', 'Páginas vistas'], d.map((x) => `<tr><td>${dtd(x[0])}</td><td class="n">${n0(x[1])}</td><td class="n"><b>${n0(x[2])}</b></td><td class="n">${n0(x[3])}</td></tr>`).join(''));
      const par = (a, t1, t2) => tab([t1, t2], (a || []).map((x) => `<tr><td>${esc(x[0])}</td><td class="n">${n0(x[1])}</td></tr>`).join(''));
      h += `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">
        <div><h3>De onde vieram (Brasil)</h3>${par(Vv.origem_br, 'Origem', 'Visitas')}</div>
        <div><h3>Aparelho (Brasil)</h3>${par(Vv.aparelho_br, 'Aparelho', 'Visitas')}</div>
        <div><h3>País</h3>${par(Vv.paises, 'País', 'Visitas')}</div></div>`;
      h += `<h3>Páginas mais vistas (Brasil)</h3>` + tab(['Página', 'Visitas'], (Vv.paginas_br || []).map((x) => `<tr><td><a href="https://www.viverenapraia.com.br${esc(x[0])}" target="_blank" rel="noopener">${esc(x[0])}</a></td><td class="n">${n0(x[1])}</td></tr>`).join(''));
      if (R && R.por_origem) h += `<h3>Contatos do site por origem (30 dias)</h3>` + tab(['Origem', 'Cliques'], R.por_origem.map((x) => `<tr><td>${esc(x.origem)}</td><td class="n">${n0(x.d30)}</td></tr>`).join(''));
      if (Vv.leitura && Vv.leitura.length) h += `<div class="card" style="margin:12px 0"><b>Leitura</b> <span class="pill warn">análise do Claude</span><ol style="margin:6px 0 0 18px;padding:0">${Vv.leitura.map((x) => `<li style="margin:4px 0">${esc(x)}</li>`).join('')}</ol></div>`;
      h += `<p class="nota">${esc(Vv.fonte || '')}</p>`;
    }
    const Rb = M.robos;
    if (Rb && Rb.quem) h += `<div class="card" style="margin:12px 0"><b>Robôs que visitam o site</b>${tab(['Quem é', 'O que faz'], Rb.quem.map((x) => `<tr><td>${esc(x[0])}</td><td>${esc(x[1])}</td></tr>`).join(''))}<p style="margin:6px 0 0">${esc(Rb.efeito || '')}</p><p style="margin:6px 0 0"><b>Medidas:</b> ${esc(Rb.medidas || '')}</p><p class="nota">${esc(Rb.como_conta || '')}</p></div>`;
    const G = M.ga4;
    if (G && G.total) {
      const t = G.total, temDado = (+t.sessoes || 0) > 0;
      h += `<h3>Google Analytics 4 · ${esc(G.periodo || '')}</h3><p class="nota">Só quem aceitou os cookies. Atualizado em ${esc(G.atualizado_em || '')} (todo dia às 6h).</p>`;
      if (!temDado) h += `<div class="card" style="margin-bottom:12px"><span class="s">O GA4 foi ligado em 30/11/2026: os relatórios do Google levam até 48 horas para mostrar as primeiras visitas.</span></div>`;
      else {
        h += `<div class="resumo-cob">
          <div class="card"><div class="s">Usuários</div><div class="num">${n0(t.usuarios)}</div><div class="s">${n0(t.novos)} novos</div></div>
          <div class="card"><div class="s">Sessões</div><div class="num">${n0(t.sessoes)}</div><div class="s">${Math.round((+t.engajamento || 0) * 100)}% engajadas · ${n0(t.duracao_media_s)} s em média</div></div>
          <div class="card"><div class="s">Formulários (GA4)</div><div class="num">${n0(t.formularios)}</div><div class="s">evento generate_lead</div></div>
          <div class="card"><div class="s">Contatos no WhatsApp (GA4)</div><div class="num">${n0(t.contatos)}</div><div class="s">evento contact</div></div>
        </div>`;
        const t3 = (a, c1) => tab([c1, 'Sessões', 'Usuários'], (a || []).map((x) => `<tr><td>${esc(x[0])}</td><td class="n">${n0(x[1])}</td><td class="n">${n0(x[2])}</td></tr>`).join(''));
        h += `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">
          <div><h3>Canais</h3>${t3(G.canais, 'Canal')}</div><div><h3>Cidades</h3>${t3(G.cidades, 'Cidade')}</div><div><h3>Aparelho</h3>${t3(G.aparelhos, 'Aparelho')}</div></div>
          <h3>Origem e mídia</h3>${t3(G.origem_midia, 'Origem / mídia')}
          ${(() => {
            const EQ = G.equipe || []; if (!EQ.length) return '';
            const nomes = {}; ((M.equipe_links || {}).pessoas || []).forEach((p) => { nomes[p.id] = p.nome; });
            const rot = (t) => (t === 'cliente' ? 'Clientes' : t === 'claude' ? 'Claude' : 'Equipe Vivere');
            return `<h3>Clientes × equipe × Claude</h3>${tab(['Quem', 'Pessoa', 'Sessões', 'Usuários'], EQ.map((x) => `<tr><td>${rot(x[0])}</td><td>${esc(x[0] === 'claude' ? 'navegador do app do Claude' : nomes[x[1]] || x[1] || '')}</td><td class="n">${n0(x[2])}</td><td class="n">${n0(x[3])}</td></tr>`).join(''))}`;
          })()}
          <h3>Páginas mais vistas (GA4)</h3>${tab(['Página', 'Visualizações', 'Usuários'], (G.paginas || []).map((x) => `<tr><td><a href="https://www.viverenapraia.com.br${esc(x[0])}" target="_blank" rel="noopener">${esc(x[0])}</a></td><td class="n">${n0(x[1])}</td><td class="n">${n0(x[2])}</td></tr>`).join(''))}`;
      }
    }
    if (F && F.fontes) {
      const L = F.fontes.slice().sort((a, b) => (a.ordem || 9) - (b.ordem || 9));
      h += `<h3>Onde cada número é medido</h3><div class="tabela"><table><thead><tr><th>Ferramenta</th><th>O que mede</th><th>Conta</th><th>Cookie?</th><th>Situação</th><th>No HUB</th><th>Onde ver</th></tr></thead><tbody>${L.map((f) => `<tr><td><b>${esc(f.nome)}</b>${f.obs ? `<span class="s">${esc(f.obs)}</span>` : ''}</td><td>${esc(f.mede)}</td><td>${esc(f.conta)}</td><td>${f.cookie ? 'só com aceite' : 'não usa'}</td><td><span class="pill ${f.situacao === 'ligado' ? 'ok' : 'warn'}">${esc(f.situacao)}</span><span class="s">desde ${esc(H.dt(f.ligado_em) || f.ligado_em || '')}</span></td><td>${esc(f.no_hub || '')}</td><td>${lnk(f.onde_ver)}</td></tr>`).join('')}</tbody></table></div>`;
    }
    const EL = M.equipe_links;
    if (EL && EL.pessoas) h += `<details class="card" style="margin:12px 0"><summary><b>Marcar os aparelhos da equipe</b> <span class="s">(${EL.pessoas.length} pessoas · abrir o link uma vez em cada aparelho)</span></summary><p style="margin:6px 0">${esc(EL.como || '')}</p>${tab(['Pessoa', 'Papel', 'Link'], EL.pessoas.map((p) => `<tr><td>${esc(p.nome)}</td><td>${esc(p.papel)}</td><td><a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.link.replace('https://www.', ''))}</a></td></tr>`).join(''))}</details>`;
    const K = O_(C.ctl).medicao; if (K && K.como_atualiza) h += `<p class="nota">Como se atualiza: ${esc(K.como_atualiza)}</p>`;
    return h;
  }

  // ---------- Campanhas ----------
  const ORD = {
    nome: ['Campanha', (c) => String(c.nome || '').toLowerCase()], obj: ['Objetivo', (c) => OBJ[c.objetivo] || ''], sit: ['Situação', (c) => c.situacao],
    inicio: ['Início', (c) => c.inicio], fim: ['Fim', (c) => c.fim], gasto: ['Investido', (c) => +c.gasto || 0],
    res: ['Resultados', (c) => +c.resultados || 0], custo: ['Custo por resultado', (c) => (c.custo == null || c.objetivo === 'alcance' ? null : +c.custo)],
    imp: ['Impressões', (c) => +c.impressoes || 0], cli: ['Cliques no link', (c) => +c.cliques || 0],
  };
  const NUM = { gasto: 1, res: 1, custo: 1, imp: 1, cli: 1 };
  const cmp = (a, b, dir) => { const va = a == null || a === '', vb = b == null || b === ''; if (va || vb) return va && vb ? 0 : va ? 1 : -1; const r = a < b ? -1 : a > b ? 1 : 0; return dir === 'asc' ? r : -r; };
  function filtradas(L) {
    const q = V.q.trim().toLowerCase();
    let R = L.filter((c) => (!V.obj || c.objetivo === V.obj) && (!V.sit || c.situacao === V.sit) && (!V.ano || (c.meses || []).some((m) => m[0].slice(0, 4) === V.ano)) && (!q || String(c.nome).toLowerCase().includes(q)));
    if (V.ord && ORD[V.ord.k]) { const f = ORD[V.ord.k][1]; R = R.slice().sort((a, b) => cmp(f(a), f(b), V.ord.dir)); }
    return R;
  }
  function campanhas(L) {
    const R = filtradas(L), anos = [...new Set(L.flatMap((c) => (c.meses || []).map((m) => m[0].slice(0, 4))))].sort().reverse();
    const nPg = Math.max(1, Math.ceil(R.length / V.pp)); if (V.pg >= nPg) V.pg = nPg - 1;
    const P = R.slice(V.pg * V.pp, V.pg * V.pp + V.pp);
    const g = R.reduce((s, c) => s + (+c.gasto || 0), 0);
    const filtros = `<div class="filtros">
      <input type="search" id="mkt-q" placeholder="Buscar campanha" value="${esc(V.q)}" aria-label="Buscar campanha">
      <select id="mkt-obj" aria-label="Objetivo"><option value="">Todos os objetivos</option>${Object.entries(OBJ).map(([k, t]) => `<option value="${k}"${V.obj === k ? ' selected' : ''}>${t}</option>`).join('')}</select>
      <select id="mkt-ano" aria-label="Ano"><option value="">Todos os anos</option>${anos.map((a) => `<option${V.ano === a ? ' selected' : ''}>${a}</option>`).join('')}</select>
      <select id="mkt-sit" aria-label="Situação"><option value="">Ativas e pausadas</option><option value="ativa"${V.sit === 'ativa' ? ' selected' : ''}>Só ativas</option><option value="pausada"${V.sit === 'pausada' ? ' selected' : ''}>Só pausadas</option></select>
    </div>`;
    const pag = nPg > 1 || R.length > 50 ? `<div class="filtros" style="align-items:center"><button class="btn" data-mkt-pg="-1"${V.pg ? '' : ' disabled'}>‹ Anterior</button><span class="s">Página ${V.pg + 1} de ${nPg}</span><button class="btn" data-mkt-pg="1"${V.pg < nPg - 1 ? '' : ' disabled'}>Próxima ›</button><label class="s">Por página <select id="mkt-pp"><option${V.pp === 50 ? ' selected' : ''}>50</option><option${V.pp === 100 ? ' selected' : ''}>100</option></select></label></div>` : '';
    const th = Object.entries(ORD).map(([k, [rot]]) => { const d = V.ord && V.ord.k === k ? V.ord.dir : ''; return `<th class="ord${NUM[k] ? ' n' : ''}" data-mkt-ord="${k}" tabindex="0" role="button"${d ? ` data-dir="${d}" aria-sort="${d === 'asc' ? 'ascending' : 'descending'}"` : ''} title="Ordenar: 1º clique maior → menor, 2º menor → maior, 3º volta">${rot}</th>`; }).join('');
    const linhas = P.map((c) => {
      const ab = V.aberto[c._id], cus = c.custo == null || c.objetivo === 'alcance' ? '—' : brl(c.custo);
      const det = ab ? `<tr><td colspan="10"><div class="s" style="margin-bottom:4px">Mês a mês</div><div class="filtros" style="margin:0">${(c.meses || []).map(([m, g, r]) => `<span class="pill">${mesBR(m)} · ${brl0(g)} · ${n0(r)} ${esc(RES[c.objetivo] || '')}</span>`).join('')}</div>${dossieHTML(c._id)}</td></tr>` : '';
      return `<tr id="mkt-${esc(c._id)}"><td><button class="btn" style="all:unset;cursor:pointer;font-weight:600" data-mkt-abre="${esc(c._id)}" aria-expanded="${!!ab}">${ab ? '▾' : '▸'} ${esc(c.nome)}</button></td>
        <td>${esc(OBJ[c.objetivo] || c.objetivo)}</td><td>${c.situacao === 'ativa' ? '<span class="pill ok">Ativa</span>' : '<span class="pill">Pausada</span>'}</td>
        <td>${mesBR(c.inicio)}</td><td>${mesBR(c.fim)}</td>${gastoCel(c.gasto)}<td class="n">${c.objetivo === '?' ? '—' : n0(c.resultados)}</td><td class="n">${cus}</td><td class="n">${n0(c.impressoes)}</td><td class="n">${n0(c.cliques)}</td></tr>${det}`;
    }).join('');
    return `${filtros}<p class="nota">${R.length} campanha${R.length === 1 ? '' : 's'} · investido <span data-sens>${brl(g)}</span>. Clique no nome para ver mês a mês e o dossiê de construção (público, anúncios, textos e persona).</p>${pag}
      <div class="tabela"><table data-ord-dados="1"><thead><tr>${th}</tr></thead><tbody>${linhas || '<tr><td colspan="10">Nenhuma campanha com esses filtros.</td></tr>'}</tbody></table></div>${nPg > 1 ? pag : ''}`;
  }

  // ---------- Funil (ao vivo: leads do HUB × investimento da Meta no mesmo período) ----------
  // Fonte dos leads: leads_contatos (planilhas "Leads tráfego 2026", Canal Pro, Repasses VISTA), status do lead e etapa do CRM
  // (crm_etapas / crm_leads, mesmo id). Campanha da planilha → campanhas da Meta pela chave (MAPA; marketing_mapa/<aba> sobrepõe) e
  // pelos meses em que a aba recebeu leads.
  const semAc = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
  const MAPA = { 'MICHELLE': 'MICHELLE', 'VILA DOS ACORES': 'VILA DOS ACORES', 'QUAY 202 T3': 'QUAY', 'JARDIM CAMPECHE LU': 'JARDIM', 'FRANCES': 'FRANCES', 'CORREGO': 'CORREGO', 'WYNN': 'WYNN', 'LOTEAMENTOS SUL': 'LOTEAMENTO', 'SHIRAZ': 'SHIRAZ', 'THAI': 'THAI', 'PATIO GAICO': 'PATIO' };
  const VISITA_ET = new Set(['Visita feita', 'Proposta', 'Negociação', 'Fechado']);
  const abaDe = (c) => String(c || '').replace(/^(Meta-Ads|Google-Ads)\s*/i, '').trim();
  function chaveMeta(camp) {
    const m = (H.S.marketing_mapa || {})[camp]; if (m && m.chave) return semAc(m.chave);
    if (/^Google-Ads/i.test(camp)) return '';
    if (/^Repasses VISTA/i.test(camp)) return ''; // leads repassados pela construtora (plantão), não vêm de campanha da Vivere
    const k = semAc(abaDe(camp)); return MAPA[k] || k;
  }
  function funilVivo() {
    const S = H.S, crm = S.crm_leads || {}, et = S.crm_etapas || {};
    const G = {};
    H.lista('leads_contatos').forEach((l) => {
      const c = l.campanha; if (!c || !/^(Meta-Ads|Google-Ads|Repasses VISTA)/i.test(c)) return;
      const k = c.replace(/\s+—.*$/, ''); const g = G[k] = G[k] || { campanha: k, n: 0, pessoas: new Set(), and: 0, vis: 0, ven: 0, desc: 0, m0: '9999', m1: '0000' };
      g.n++; g.pessoas.add(l.h || l._id);
      const m = l.mes || String(l.data || '').slice(0, 7); if (m) { if (m < g.m0) g.m0 = m; if (m > g.m1) g.m1 = m; }
      const etapa = (et[l._id] && et[l._id].etapa) || (crm[l._id] && crm[l._id].etapa) || '';
      const st = l.status || '';
      if ((st && st !== 'sem_registro' && st !== 'sem_status') || (etapa && etapa !== 'Novo')) g.and++;
      if (st === 'visita' || st === 'vendido' || VISITA_ET.has(etapa)) g.vis++;
      if (st === 'vendido' || etapa === 'Fechado') g.ven++;
      if (st === 'descartado' || etapa === 'Perdido') g.desc++;
    });
    // leads trabalhados no app dos corretores (paineis_leads, espelho do app): etapa real do funil de cada corretor
    H.lista('paineis_leads').forEach((l) => {
      const c = l.campanha; if (!c || !/^(Meta-Ads|Google-Ads|Repasses VISTA)/i.test(c)) return;
      const k = c.replace(/\s+—.*$/, ''); const g = G[k] = G[k] || { campanha: k, n: 0, pessoas: new Set(), and: 0, vis: 0, ven: 0, desc: 0, m0: '9999', m1: '0000' };
      g.app = g.app || { n: 0, and: 0, vis: 0, ven: 0 }; g.app.n++;
      const e = l.etapa || 'Novo'; if (e !== 'Novo') g.app.and++; if (VISITA_ET.has(e)) g.app.vis++; if (e === 'Fechado') g.app.ven++;
      const m = String(l.entrada || '').slice(0, 7); if (m && !g.n) { if (m < g.m0) g.m0 = m; if (m > g.m1) g.m1 = m; }
    });
    Object.values(G).forEach((g) => { const a = g.app; g.nt = Math.max(g.n, a ? a.n : 0); if (!a) return; g.vis = Math.max(g.vis, a.vis); g.ven = Math.max(g.ven, a.ven); if (a.n && a.and / a.n > (g.n ? g.and / g.n : 0)) { g.andApp = a.and / a.n; } });
    const C0 = camps();
    return Object.values(G).map((g) => {
      const ch = chaveMeta(g.campanha); let gasto = 0, conv = 0, med = false; const nomes = new Set();
      if (ch) C0.forEach((c) => { if (!semAc(c.nome).includes(ch)) return; (c.meses || []).forEach(([m, gs, r]) => { if (m < g.m0 || m > g.m1) return; gasto += gs; nomes.add(c.nome); if (c.objetivo === 'conversa') { conv += r; med = true; } else if (c.objetivo === 'formulario' && ch === 'VISTA') { conv += r; med = true; } }); });
      return Object.assign(g, { chave: ch, gasto, conv: med ? conv : null, metaNomes: [...nomes], google: /^Google-Ads/i.test(g.campanha) });
    }).sort((a, b) => b.gasto - a.gasto || b.nt - a.nt);
  }
  function funil() {
    if (!H.carregado.leads_contatos) return H.vazio('Carregando os leads…');
    const F = funilVivo();
    if (!F.length) return H.vazio('Nenhum lead de campanha na base do HUB.');
    const pct = (a, b) => (a ? Math.round((b / a) * 100) + '%' : '—');
    const FX = L_(C.funil);
    const obsDe = (ch) => { if (!ch) return ''; const x = FX.find((d) => semAc(d.campanha).includes(ch) || ch.includes(semAc(d.campanha).split(' ')[0])); return (x && x.obs) || ''; };
    const TA = F.reduce((s, f) => ({ n: s.n + ((f.app || {}).n || 0) }), { n: 0 });
    const T = F.reduce((s, f) => ({ g: s.g + f.gasto, n: s.n + f.nt, v: s.v + f.vis, ve: s.ve + f.ven, a: s.a + f.and }), { g: 0, n: 0, v: 0, ve: 0, a: 0 });
    const cards = `<div class="resumo-cob">
      <div class="card"><div class="s">Leads de campanha no HUB</div><div class="num">${n0(T.n)}</div><div class="s">${F.length} campanhas (planilha ou app, o maior)</div></div>
      <div class="card"><div class="s">Com andamento registrado</div><div class="num">${pct(F.reduce((s, f) => s + f.n, 0), T.a)}</div><div class="s">${n0(T.a)} de ${n0(F.reduce((s, f) => s + f.n, 0))} na planilha · ${n0(TA.n)} no app dos corretores</div></div>
      <div class="card"><div class="s">Visitas</div><div class="num">${n0(T.v)}</div><div class="s">status visita ou etapa de visita em diante</div></div>
      <div class="card"><div class="s">Vendas</div><div class="num" style="color:var(--${T.ve ? 'ok' : 'muted'})">${n0(T.ve)}</div><div class="s">status vendido ou etapa Fechado</div></div>
    </div>`;
    const linhas = F.map((f) => {
      const per = f.m0 === '9999' ? '—' : f.m0 === f.m1 ? mesBR(f.m0) : mesBR(f.m0) + ' a ' + mesBR(f.m1);
      const o = obsDe(f.chave);
      const conv = f.google ? '<span class="pill">Google</span>' : !f.chave ? '<span class="pill">repasse</span>' : f.conv == null ? (f.gasto ? '<span class="pill warn">não medido</span>' : '<span class="pill">sem campanha</span>') : n0(f.conv);
      return `<tr><td><b>${esc(f.google ? 'Google Ads' : abaDe(f.campanha) || f.campanha)}</b><span class="s">${esc(f.campanha)}${f.metaNomes.length ? ' · Meta: ' + esc(f.metaNomes.join(' · ')) : ''}</span></td><td>${per}</td>
        ${f.gasto ? gastoCel(f.gasto) : '<td class="n">—</td>'}<td class="n">${conv}</td><td class="n">${n0(f.nt)}${f.nt > f.n ? '<span class="s">no app</span>' : f.pessoas.size < f.n ? `<span class="s">${f.pessoas.size} pessoas</span>` : ''}</td>
        <td class="n">${f.conv && f.nt <= f.conv ? pct(f.conv, f.nt) : f.conv ? '<span class="pill warn">' + pct(f.conv, f.nt) + '</span>' : '—'}</td><td class="n">${f.n ? pct(f.n, f.and) : '—'}${f.app ? `<span class="s">app: ${n0(f.app.n)} · ${pct(f.app.n, f.app.and)}</span>` : ''}</td><td class="n">${n0(f.vis)}</td><td class="n">${n0(f.ven)}</td>
        <td class="n">${f.gasto && f.nt ? brl(f.gasto / f.nt) : '—'}</td><td>${esc(o)}</td></tr>`;
    }).join('');
    return `${cards}<p class="nota">Ao vivo: cada lead de campanha da base do HUB (planilhas de leads) com o status e a etapa do CRM, e o andamento no app dos corretores (etapa do funil), cruzado com o investimento e as conversas da Meta nos meses em que a campanha recebeu leads. Visitas e vendas = o maior entre a planilha e o app. "Registro" = leads registrados ÷ conversas da Meta.</p>
      <div class="tabela"><table><thead><tr><th>Campanha</th><th>Período</th><th class="n">Investido</th><th class="n">Conversas (Meta)</th><th class="n">Leads</th><th class="n">Registro</th><th class="n">Com andamento</th><th class="n">Visitas</th><th class="n">Vendas</th><th class="n">R$ por lead</th><th>Observação</th></tr></thead><tbody>${linhas}</tbody></table></div>`;
  }

  // ---------- Estratégia ----------
  // Plano por persona (E.planos) e padrão de construção (E.regras), gravados em marketing_estrategia/atual.
  function planosHTML(E) {
    const li = (a) => `<ol style="margin:6px 0 0 18px;padding:0">${(a || []).map((x) => `<li style="margin:4px 0">${esc(x)}</li>`).join('')}</ol>`;
    const P = (E.planos || []).map((p) => `<div class="card" style="margin:6px 0"><b>${esc(p.persona)}</b> <span class="pill">${esc(p.orcamento || '')}</span>
      <div style="display:flex;gap:14px;flex-wrap:wrap;margin:6px 0"><div><div class="s">Meta por conversa</div><b style="font-size:1.15em">${esc(p.meta)}</b></div><div><div class="s">Teto (acima disso, trocar ou pausar)</div><b>${esc(p.teto)}</b></div><div><div class="s">Meta de qualidade</div><b>${esc(p.qualidade || '')}</b></div></div>
      ${grade([['Histórico', esc(p.historico)], ['Imóveis', esc(p.imoveis)], ['Público', esc(p.publico)], ['Anúncio', esc(p.anuncio)], ['Destino e botão', esc(p.destino)], ['Primeiro teste', esc(p.teste)]])}</div>`).join('');
    const R = E.regras && E.regras.length ? `<h3>Padrão de construção (toda campanha nova)</h3><div class="card" style="margin:6px 0">${li(E.regras)}</div>` : '';
    if (!P && !R) return '';
    return `<div class="card" style="margin-bottom:12px"><b>Plano por persona — metas de custo</b> <span class="pill warn">sugestões do Claude</span>${E.planos_nota ? `<p class="nota">${esc(E.planos_nota)}</p>` : ''}${P}${R}</div>`;
  }
  function estrategia() {
    const E = O_(C.est).atual;
    if (!E) return H.vazio(H.carregado[C.est] ? 'A estratégia ainda não foi gravada.' : 'Carregando…');
    const li = (a) => `<ol style="margin:6px 0 0 18px;padding:0">${(a || []).map((x) => `<li style="margin:4px 0">${esc(x)}</li>`).join('')}</ol>`;
    const SF = E.situacao_frentes, P6 = E.plano_60_dias;
    const frentes = SF && SF.itens ? `<div class="card" style="margin-bottom:12px"><b>As 5 frentes aprovadas — situação</b> <span class="s">em ${esc(H.dt(SF.atualizado_em) || SF.atualizado_em || '')}</span><div class="tabela"><table><thead><tr><th>Frente</th><th>Situação</th><th>O que já está feito e o que falta</th></tr></thead><tbody>${SF.itens.map((x) => `<tr><td><b>${esc(x[0])}</b></td><td><span class="pill ${/pronto/.test(x[1]) ? 'ok' : 'warn'}">${esc(x[1])}</span></td><td>${esc(x[2])}</td></tr>`).join('')}</tbody></table></div></div>` : '';
    const ck = (v) => (v ? '✅' : '·');
    const plano = P6 && P6.aprovacao && P6.aprovacao.itens ? `<div class="card" style="margin-bottom:12px"><b>Plano de 60 dias — check dos 3 diretores</b> <span class="pill warn">${esc(P6.situacao || '')}</span><p class="nota">${esc(P6.periodo || '')} · revisões ${esc((P6.revisoes || []).join(', '))}</p><div class="tabela"><table><thead><tr><th>#</th><th>Item</th><th class="n">Cleiton</th><th class="n">Deivis</th><th class="n">Nicollas</th></tr></thead><tbody>${P6.aprovacao.itens.map((i) => `<tr><td>${i.n}</td><td>${esc(i.item)}</td><td class="n">${ck(i.checks.cleiton)}</td><td class="n">${ck(i.checks.deivis)}</td><td class="n">${ck(i.checks.nicollas)}</td></tr>`).join('')}</tbody></table></div><p class="nota">${esc(P6.aprovacao.regra || '')}</p></div>` : '';
    return `${frentes}${plano}${sinteseHTML()}<div class="card" style="margin-bottom:12px"><b>Diagnóstico</b>${li(E.diagnostico)}</div>
      <div class="card" style="margin-bottom:12px"><b>Propostas para decidir</b> <span class="pill warn">sugestões do Claude</span>${li(E.propostas)}</div>
      ${planosHTML(E)}
      <div class="card" style="margin-bottom:12px"><b>Pendências</b>${li(E.pendencias)}</div>
      <p class="nota">Atualizado em ${esc(H.dt(E.atualizado_em) || E.atualizado_em || '')} · ${esc(E.fonte || '')}</p>`;
  }

  // ---------- Registros da diretoria (04/12/2026) ----------
  const TIPO_REG = { reels: ['Reels', 'ok'], campanha: ['Campanha', ''], resultado: ['Resultado', 'warn'], check: ['Check', 'ok'], observacao: ['Observação', ''] };
  const DEC = { aprovo: 'aprovo', ajustar: 'ajustar', nao_aprovo: 'não aprovo' };
  const linkOk = (u) => /^https:\/\//i.test(String(u || ''));
  function registros() {
    if (!H.carregado[C.reg]) return H.vazio('Carregando…');
    const todos = H.lista(C.reg).slice().sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')) || String(b.criado_em || '').localeCompare(String(a.criado_em || '')));
    const sete = new Date(Date.now() - 3 * 3600e3 - 7 * 864e5).toISOString().slice(0, 10); // 12/12/2026 issue #22: dia de Brasília
    const cont = {}; todos.filter((r) => String(r.data || '') >= sete).forEach((r) => { cont[r.tipo] = (cont[r.tipo] || 0) + 1; });
    const L = V.regTipo ? todos.filter((r) => r.tipo === V.regTipo) : todos;
    const filtros = `<div class="filtros"><button class="btn" data-mkt-regtipo=""${!V.regTipo ? ' style="border-color:var(--accent);font-weight:600"' : ''}>Todos (${todos.length})</button>${Object.entries(TIPO_REG).map(([k, t]) => `<button class="btn" data-mkt-regtipo="${k}"${V.regTipo === k ? ' style="border-color:var(--accent);font-weight:600"' : ''}>${t[0]}</button>`).join('')}</div>`;
    const cards = `<div class="resumo-cob">${Object.entries(TIPO_REG).map(([k, t]) => `<div class="card"><div class="s">${t[0]} · 7 dias</div><div class="num">${cont[k] || 0}</div></div>`).join('')}</div>`;
    const met = (m) => (m && typeof m === 'object' ? Object.entries(m).slice(0, 8).map(([k, v]) => `<span class="pill">${esc(k.replace(/_/g, ' '))}: ${esc(typeof v === 'number' ? v.toLocaleString('pt-BR') : v)}</span>`).join(' ') : '');
    const linhas = L.slice(0, 200).map((r) => {
      const t = TIPO_REG[r.tipo] || [r.tipo || '—', ''];
      const lk = (Array.isArray(r.links) ? r.links : []).filter(linkOk).map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">link ${i + 1}</a>`).join(' · ');
      return `<tr><td class="n">${esc(H.dt(r.data) || r.data || '—')}</td><td><span class="pill ${t[1]}">${esc(t[0])}</span>${r.decisao ? `<span class="s">${esc(DEC[r.decisao] || r.decisao)}</span>` : ''}</td>
        <td><b>${esc(r.titulo || '')}</b>${r.texto ? `<div class="s" style="white-space:pre-wrap">${esc(r.texto)}</div>` : ''}${met(r.metricas) ? `<div style="margin-top:4px">${met(r.metricas)}</div>` : ''}${lk ? `<div class="s">${lk}</div>` : ''}</td>
        <td>${esc(r.ref || '')}${r.imovel ? `<span class="s">${esc(r.imovel)}</span>` : ''}</td><td>${esc(r.autor || '')}<span class="s">${esc(H.dt(r.criado_em) || '')}</span></td></tr>`;
    }).join('');
    const vazio = !todos.length ? H.vazio('Nenhum registro ainda. O Claude do Nicollas grava aqui pelo conector Vivere Diretoria (ferramenta marketing_registrar), sempre depois do sim dele no chat.') : '';
    return `${cards}${filtros}${vazio || `<div class="tabela"><table><thead><tr><th class="n">Data</th><th>Tipo</th><th>O que foi feito</th><th>Ref. / imóvel</th><th>Quem registrou</th></tr></thead><tbody>${linhas}</tbody></table></div>`}
      <p class="nota">Registros da diretoria pelo Claude dela (só inclusão; correção = registro novo apontando o anterior). Sem financeiro nem dados de cliente.${L.length > 200 ? ' Mostrando os 200 mais recentes.' : ''}</p>`;
  }

  function render() {
    const L = camps();
    if (!L.length) { if (H.carregado[C.camp]) pedeDados(); return '<h2>Marketing e tráfego pago</h2>' + H.vazio(H.carregado[C.camp] && pediuDados && gravando ? gravando : 'Carregando…'); }
    const aviso = !temBanco() ? `<div class="card" style="margin-bottom:12px;border-color:var(--warn-selo)"><b>Histórico ainda não gravado no banco</b><div class="s" style="margin:4px 0 8px">Esta tela mostra a carga importada em 21/11/2026. Grave no banco para a Vivian e os painéis poderem ler (gravação no artefato e no Supabase).</div><button class="btn" data-mkt-grava style="border-color:var(--accent);font-weight:600">Gravar no banco</button> <span class="s" id="mkt-grava">${esc(gravando)}</span></div>` : (gravando ? `<p class="nota">${esc(gravando)}</p>` : '');
    const I = O_(C.ctl).info || {};
    const corpo = V.sub === 'metas' ? metas() : V.sub === 'medicao' ? medicao() : V.sub === 'campanhas' ? campanhas(L) : V.sub === 'funil' ? funil() : V.sub === 'estrategia' ? estrategia() : V.sub === 'registros' ? registros() : visao(L);
    return `<h2>Marketing e tráfego pago</h2>
      <p class="nota">Meta Ads (Facebook e Instagram) · ${esc(I.periodo || '')}${I.importado_em ? ' · importado em ' + esc(H.dt(I.importado_em) || I.importado_em) : ''} · Google Ads (dez/2023 a nov/2026) · Medição do site: Cloudflare, Google Analytics 4, Search Console e leads do site.</p>
      ${aviso}${nav()}<div id="mkt-res">${corpo}</div>`;
  }
  function redesenha() { const el = document.getElementById('mkt-res'); if (el && V.sub === 'campanhas') el.innerHTML = campanhas(camps()); else H.pede(); }

  H.registrar({
    id: ID, aba: 'Marketing', grupo: 'crm', depois: 'portais', colecoes: [C.camp, C.med, C.sl, C.contas, C.funil, C.est, C.ctl, C.dos, C.reg, 'marketing_mapa', 'leads_contatos', 'crm_leads', 'crm_etapas', 'paineis_leads'], render,
    busca(q) {
      const t = String(q || '').toLowerCase(); if (!t) return [];
      return camps().filter((c) => String(c.nome).toLowerCase().includes(t)).slice(0, 8)
        .map((c) => ({ grp: 'Marketing', tit: c.nome, sub: `${OBJ[c.objetivo] || ''} · ${brl0(c.gasto)} · ${mesBR(c.inicio)} a ${mesBR(c.fim)}`, ir: { aba: ID, linha: 'mkt-' + c._id } }));
    },
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-mkt-grava-dos]')) { if (!gravandoDos || /^Parou|^O banco|^Não/.test(gravandoDos)) { gravandoDos = 'Gravando…'; H.pede(); gravaDossies(); } return; }
    if (e.target.closest('[data-mkt-grava]')) { if (!gravando || /^Parou|^O banco|^Não/.test(gravando)) { gravando = 'Gravando…'; H.pede(); gravaBanco(); } return; }
    const rt = e.target.closest('[data-mkt-regtipo]'); if (rt) { V.regTipo = rt.dataset.mktRegtipo; H.pede(); return; }
    const s = e.target.closest('[data-mkt-sub]'); if (s) { V.sub = s.dataset.mktSub; ls('hubv.mkt.sub', V.sub); H.pede(); return; }
    const o = e.target.closest('[data-mkt-ord]'); if (o) { const k = o.dataset.mktOrd; V.ord = !V.ord || V.ord.k !== k ? { k, dir: 'desc' } : V.ord.dir === 'desc' ? { k, dir: 'asc' } : null; V.pg = 0; redesenha(); return; }
    const p = e.target.closest('[data-mkt-pg]'); if (p) { V.pg = Math.max(0, V.pg + (+p.dataset.mktPg)); redesenha(); return; }
    const a = e.target.closest('[data-mkt-abre]'); if (a) { const id = a.dataset.mktAbre; V.aberto[id] = !V.aberto[id]; redesenha(); }
  });
  document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-mkt-ord]')) { e.preventDefault(); e.target.click(); } });
  document.addEventListener('input', (e) => { if (e.target.id === 'mkt-q') { V.q = e.target.value; V.pg = 0; const el = document.getElementById('mkt-res'); if (el) { el.innerHTML = campanhas(camps()); const i = document.getElementById('mkt-q'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } } });
  document.addEventListener('change', (e) => {
    const id = e.target.id; if (!/^mkt-(obj|ano|sit|pp)$/.test(id)) return;
    if (id === 'mkt-pp') { V.pp = +e.target.value === 100 ? 100 : 50; ls('hubv.mkt.pp', String(V.pp)); } else V[id.slice(4)] = e.target.value;
    V.pg = 0; redesenha();
  });
})();
