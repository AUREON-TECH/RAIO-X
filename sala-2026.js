/* RAIO X — Controle de Sala 2026: renderização do painel.
   Dados em window.SALA2026 (sala-2026-dados.js). Sem nomes de clientes. */
(function () {
  'use strict';
  var D = window.SALA2026;
  if (!D) { document.body.insertAdjacentHTML('beforeend', '<p style="padding:20px">Não foi possível carregar os dados do painel (sala-2026-dados.js).</p>'); return; }
  var K = D.kpi;

  function brl(v, dec) {
    return (v == null || isNaN(v)) ? '—' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: dec == null ? 0 : dec, maximumFractionDigits: dec == null ? 0 : dec });
  }
  function num(v) { return (v == null || isNaN(v)) ? '—' : Number(v).toLocaleString('pt-BR'); }
  function pct(v) { return (v == null || isNaN(v)) ? '—' : String(v).replace('.', ',') + '%'; }
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- KPIs ---------- */
  el('kpiAtend').textContent = num(K.atendimentos);
  el('kpiVgv').textContent = brl(K.vgv_geral);
  el('kpiVendas').textContent = num(K.linhas_com_venda);
  el('kpiContratos').textContent = num(K.contratos);
  el('kpiAtivos').textContent = num(K.ativos);
  el('kpiTicket').textContent = brl(K.ticket_medio);
  el('kpiQualif').textContent = pct(K.taxa_qualificacao);
  el('kpiNotour').textContent = num(K.notour);
  el('kpiBrindes').textContent = num(K.brindes_itens);
  el('kpiBrindesValor').textContent = brl(K.brindes_valor) + ' · ' + brl(K.brindes_custo_casal, 2) + ' por casal';
  el('kpiVgvAtivo').textContent = brl(K.vgv_ativo_linhas);
  el('kpiVgvCancelado').textContent = brl(K.vgv_cancelado_linhas);

  /* ---------- Funil ---------- */
  var funnel = el('funnel');
  var maxF = Math.max.apply(null, D.funil.map(function (f) { return f.valor; }));
  funnel.innerHTML = D.funil.map(function (f) {
    return '<div class="step"><small>' + esc(f.etapa) + '</small>' +
      '<div class="bar"><i style="width:' + (100 * f.valor / maxF).toFixed(1) + '%"></i></div>' +
      '<b>' + num(f.valor) + '</b></div>';
  }).join('') +
  '<p class="notes">Do total de atendimentos, ' + pct(K.taxa_qualificacao) + ' foram qualificados (Q) e ' + pct(K.taxa_conversao) +
  ' viraram venda. Cada linha com venda pode ter mais de um contrato: ' + num(K.contratos) + ' cotas no total, ' +
  num(K.ativos) + ' ativas e ' + num(K.cancelados) + ' canceladas.</p>';

  /* ---------- Evolução mensal ---------- */
  var mc = el('monthChart');
  var maxV = Math.max.apply(null, D.mensal.map(function (m) { return m.vgv; }));
  var meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  mc.innerHTML = D.mensal.map(function (m) {
    var mm = meses[parseInt(m.mes.slice(5, 7), 10) - 1];
    return '<div class="mrow"><span>' + mm + '/26</span>' +
      '<div class="track"><i style="width:' + (100 * m.vgv / maxV).toFixed(1) + '%"></i></div>' +
      '<b>' + brl(m.vgv) + '</b></div>' +
      '<div class="mdetail">' + num(m.atend) + ' atend. · ' + num(m.linhas) + ' vendas · ' + num(m.contratos) + ' cotas (' + num(m.ativos) + ' ativas)</div>';
  }).join('');

  var mt = el('monthTable').querySelector('tbody');
  mt.innerHTML = D.mensal.map(function (m) {
    return '<tr><td>' + esc(m.mes) + '</td><td class="num">' + num(m.atend) + '</td><td class="num">' + num(m.q) + '</td>' +
      '<td class="num">' + num(m.linhas) + '</td><td class="num">' + num(m.contratos) + '</td>' +
      '<td class="num">' + num(m.ativos) + '</td><td class="num">' + num(m.cancelados) + '</td>' +
      '<td class="num">' + brl(m.vgv) + '</td></tr>';
  }).join('');

  /* ---------- Rankings ---------- */
  function rankRows(list, top, keyVgv) {
    return list.slice(0, top).map(function (p, i) {
      return '<tr><td class="pos">' + (i + 1) + 'º</td><td>' + esc(p.nome) + '</td>' +
        '<td class="num">' + num(p.atend) + '</td><td class="num">' + num(p.q) + '</td>' +
        '<td class="num">' + num(p.linhas) + '</td><td class="num">' + num(p.contratos) + '</td>' +
        '<td class="num">' + num(p.ativos) + '</td><td class="num">' + num(p.cancelados) + '</td>' +
        '<td class="num">' + brl(p.vgv) + '</td><td class="num">' + brl(p.ticket) + '</td>' +
        '<td class="num">' + pct(p.conv) + '</td></tr>';
    }).join('');
  }
  function cityRows(list, top) {
    return list.slice(0, top).map(function (c, i) {
      return '<tr><td class="pos">' + (i + 1) + 'º</td><td>' + esc(c.nome) + '</td>' +
        '<td class="num">' + num(c.atend) + '</td><td class="num">' + num(c.q) + '</td>' +
        '<td class="num">' + num(c.linhas) + '</td><td class="num">' + brl(c.vgv) + '</td></tr>';
    }).join('');
  }
  var rankHead = '<tr><th>#</th><th>Nome</th><th class="num">Atend.</th><th class="num">Q</th><th class="num">Vendas</th><th class="num">Cotas</th><th class="num">Ativas</th><th class="num">Cancel.</th><th class="num">VGV</th><th class="num">Ticket médio</th><th class="num">Conversão</th></tr>';
  var cityHead = '<tr><th>#</th><th>Cidade / Captação</th><th class="num">Atend.</th><th class="num">Q</th><th class="num">Vendas</th><th class="num">VGV</th></tr>';
  var rankViews = {
    promotor: { title: 'Promotor de marketing — por VGV', head: rankHead, body: rankRows(D.promotor, 15) },
    liner: { title: 'Liner / Consultor — por VGV', head: rankHead, body: rankRows(D.liner, 15) },
    closer: { title: 'Closer / Fechador — por VGV', head: rankHead, body: rankRows(D.closer, 15) },
    cidades: { title: 'Por cidade — por VGV', head: cityHead, body: cityRows(D.cidades, 15) },
    captacao: { title: 'Por local de captação — por atendimentos', head: cityHead, body: cityRows(D.captacao, 15) }
  };
  var rankTable = el('rankTable');
  function showRank(key) {
    var v = rankViews[key];
    el('rankTitle').textContent = v.title;
    rankTable.querySelector('thead').innerHTML = v.head;
    rankTable.querySelector('tbody').innerHTML = v.body;
    document.querySelectorAll('#rankTabs button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.rank === key));
    });
    el('rankNote').textContent =
      key === 'promotor' ? 'Top 15 de ' + D.promotor.length + ' promotores. ' + D.sem_atribuicao.liner.atend + ' atendimentos sem liner e ' + D.sem_atribuicao.closer.atend + ' sem closer atribuído não entram nos rankings de liner/closer.' :
      key === 'liner' ? 'Top 15 de ' + D.liner.length + ' liners. ' + D.sem_atribuicao.liner.atend + ' atendimentos sem liner atribuído.' :
      key === 'closer' ? 'Top 15 de ' + D.closer.length + ' closers. ' + D.sem_atribuicao.closer.atend + ' atendimentos sem closer atribuído.' :
      key === 'cidades' ? 'Top 15 de ' + (D.cidades.length) + ' cidades. ' + D.sem_atribuicao.cidade.atend + ' atendimentos sem cidade informada (' + brl(D.sem_atribuicao.cidade.vgv) + ').' :
      'Top 15 de ' + D.captacao.length + ' locais. ' + D.sem_atribuicao.captacao.atend + ' atendimentos sem local de captação (' + brl(D.sem_atribuicao.captacao.vgv) + ').';
  }
  document.querySelectorAll('#rankTabs button').forEach(function (b) {
    b.addEventListener('click', function () { showRank(b.dataset.rank); });
  });
  showRank('promotor');

  /* ---------- Brindes ---------- */
  var bt = el('giftTable').querySelector('tbody');
  bt.innerHTML = D.brindes_itens.map(function (g) {
    return '<tr><td>' + esc(g.item) + '</td><td class="num">' + num(g.qtd) + '</td><td class="num">' + brl(g.valor) + '</td></tr>';
  }).join('');

  /* ---------- Tabela detalhada anônima ---------- */
  var DICT = D.dicts, STATUS = D.status_atendimento;
  function personName(dict, idx) { return idx >= 0 ? DICT[dict][idx] : '—'; }
  function contratoTag(s) {
    if (!s) return '<span class="tag">sem contrato</span>';
    var toks = s.split('#').map(function (t) { return t.trim().toUpperCase(); });
    var a = toks.filter(function (t) { return t === 'ATIVO'; }).length;
    var c = toks.filter(function (t) { return t === 'CANCELADO'; }).length;
    var o = toks.length - a - c;
    var out = '';
    if (a) out += '<span class="tag ativo">' + a + ' ativo' + (a > 1 ? 's' : '') + '</span> ';
    if (c) out += '<span class="tag cancelado">' + c + ' cancelado' + (c > 1 ? 's' : '') + '</span> ';
    if (o) out += '<span class="tag">' + o + ' outro</span>';
    return out || esc(s);
  }
  function fillSelect(id, items, label) {
    var s = el(id);
    s.innerHTML = '<option value="">' + label + '</option>' + items.map(function (n, i) {
      return '<option value="' + i + '">' + esc(n) + '</option>';
    }).join('');
  }
  fillSelect('fPromotor', DICT.promotor, 'Todos os promotores');
  fillSelect('fLiner', DICT.liner, 'Todos os liners');
  fillSelect('fCloser', DICT.closer, 'Todos os closers');
  fillSelect('fCidade', DICT.cidade, 'Todas as cidades');
  fillSelect('fCaptacao', DICT.captacao, 'Todos os locais');
  var mesesSel = el('fMes');
  mesesSel.innerHTML = '<option value="">Todos os meses</option>' + D.mensal.map(function (m) {
    return '<option value="' + m.mes + '">' + m.mes + '</option>';
  }).join('');

  var page = 0, PAGE = 50, filtered = D.linhas.slice();
  function currentFilter() {
    var mes = mesesSel.value, fp = el('fPromotor').value, fl = el('fLiner').value,
      fc = el('fCloser').value, fci = el('fCidade').value, fca = el('fCaptacao').value,
      fq = el('fQualif').value, fs = el('fStatus').value, fv = el('fVenda').value;
    return D.linhas.filter(function (r) {
      if (mes && r[0].slice(0, 7) !== mes) return false;
      if (fp !== '' && r[2] !== +fp) return false;
      if (fl !== '' && r[3] !== +fl) return false;
      if (fc !== '' && r[4] !== +fc) return false;
      if (fci !== '' && r[5] !== +fci) return false;
      if (fca !== '' && r[6] !== +fca) return false;
      if (fq && r[10] !== fq) return false;
      if (fs !== '' && r[8] !== +fs) return false;
      if (fv === 'sim' && !(r[7] > 0)) return false;
      if (fv === 'nao' && r[7] > 0) return false;
      return true;
    });
  }
  function renderTable() {
    var tb = el('detailTable').querySelector('tbody');
    var start = page * PAGE, slice = filtered.slice(start, start + PAGE);
    tb.innerHTML = slice.map(function (r) {
      var d = r[0].split('-').reverse().join('/');
      return '<tr><td>' + d + ' ' + esc(r[1]) + '</td><td>' + esc(personName('promotor', r[2])) + '</td>' +
        '<td>' + esc(personName('liner', r[3])) + '</td><td>' + esc(personName('closer', r[4])) + '</td>' +
        '<td>' + esc(personName('cidade', r[5])) + '</td><td>' + esc(personName('captacao', r[6])) + '</td>' +
        '<td class="num">' + (r[7] > 0 ? brl(r[7]) : '—') + '</td>' +
        '<td>' + esc(STATUS[r[8]] || '') + (r[8] === 1 && r[11] ? ' · ' + esc(r[11]) : '') + '</td>' +
        '<td>' + contratoTag(r[9]) + '</td>' +
        '<td>' + (r[10] === 'Q' ? '<span class="tag q">Q</span>' : r[10] === 'NQ' ? '<span class="tag nq">NQ</span>' : '—') + '</td></tr>';
    }).join('') || '<tr><td colspan="10" style="text-align:center;color:var(--muted)">Nenhum atendimento com esses filtros.</td></tr>';
    var pages = Math.max(1, Math.ceil(filtered.length / PAGE));
    el('pageInfo').textContent = 'Mostrando ' + (filtered.length ? start + 1 : 0) + '–' + Math.min(filtered.length, start + PAGE) + ' de ' + num(filtered.length) + ' atendimentos · página ' + (page + 1) + ' de ' + num(pages);
    el('prevPage').disabled = page === 0;
    el('nextPage').disabled = page >= pages - 1;
    var soma = filtered.reduce(function (s, r) { return s + r[7]; }, 0);
    el('filterSummary').textContent = 'Filtro atual: ' + num(filtered.length) + ' atendimentos · VGV ' + brl(soma) + ' · ' + num(filtered.filter(function (r) { return r[7] > 0; }).length) + ' com venda.';
  }
  function applyFilters() { page = 0; filtered = currentFilter(); renderTable(); }
  ['fMes', 'fPromotor', 'fLiner', 'fCloser', 'fCidade', 'fCaptacao', 'fQualif', 'fStatus', 'fVenda'].forEach(function (id) {
    el(id).addEventListener('change', applyFilters);
  });
  el('prevPage').addEventListener('click', function () { if (page > 0) { page--; renderTable(); } });
  el('nextPage').addEventListener('click', function () { page++; renderTable(); });
  el('clearFilters').addEventListener('click', function () {
    ['fMes', 'fPromotor', 'fLiner', 'fCloser', 'fCidade', 'fCaptacao', 'fQualif', 'fStatus', 'fVenda'].forEach(function (id) { el(id).value = ''; });
    applyFilters();
  });
  el('exportCsv').addEventListener('click', function () {
    var head = ['Data', 'Hora', 'Promotor', 'Liner', 'Closer', 'Cidade', 'Local captacao', 'Valor vendido', 'Status atendimento', 'Motivo NoTour', 'Status contrato', 'Qualificacao'];
    var lines = [head.join(';')];
    filtered.forEach(function (r) {
      lines.push([r[0], r[1], personName('promotor', r[2]), personName('liner', r[3]), personName('closer', r[4]),
        personName('cidade', r[5]), personName('captacao', r[6]),
        r[7] ? String(r[7]).replace('.', ',') : '0', STATUS[r[8]] || '', r[11], '"' + r[9].replace(/"/g, '""') + '"', r[10]].join(';'));
    });
    var blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'raio-x-controle-sala-2026-filtrado.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  });
  renderTable();
})();
