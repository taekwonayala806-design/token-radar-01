// Token Radar dashboard: renders window.RADAR (written by main.ts) with no
// network. Board, detail view, filter, sort, live-token view and a model
// sandbox that re-ranks this page only.
(function () {
  'use strict';
  var D = window.RADAR;
  var boardEl = document.getElementById('board');
  var detailEl = document.getElementById('detail');
  var liveEl = document.getElementById('live');
  if (!D || !D.rows) {
    boardEl.innerHTML = '<p>Data file (data.js) did not load. Open this page from the output directory, next to data.js.</p>';
    return;
  }

  function $(id) { return document.getElementById(id); }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function pct(n) { return n === null || n === undefined ? '—' : (n > 0 ? '+' : '') + n.toFixed(1) + '%'; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function clampGrowth(g) { return Math.max(-60, Math.min(120, g === null || g === undefined ? 0 : g)); }

  // Fill the filter dropdowns from the data.
  var cats = [], chains = [];
  D.rows.forEach(function (r) {
    if (r.category && cats.indexOf(r.category) < 0) cats.push(r.category);
    r.chains.forEach(function (c) { if (chains.indexOf(c) < 0) chains.push(c); });
  });
  cats.sort(); chains.sort();
  cats.forEach(function (c) { var o = document.createElement('option'); o.value = c; o.textContent = c; $('cat').appendChild(o); });
  chains.forEach(function (c) { var o = document.createElement('option'); o.value = c; o.textContent = c; $('chain').appendChild(o); });

  $('meta').textContent = 'Snapshot ' + D.as_of + ' · ' + D.rows.length + ' ranked protocols · watchlist ' +
    D.watchlist_size + ' · model ' + D.model_version + ' · overall comps multiple ' + D.overall_multiple;

  // Comps table: one multiple per category, from the board rows.
  var compMap = {};
  D.rows.forEach(function (r) {
    var k = r.category || '(none)';
    if (!compMap[k]) compMap[k] = { multiple: r.category_multiple, n: r.category_live_n, rows: 0 };
    compMap[k].rows++;
  });
  var compHtml = '<h3>Category comps (median market-cap / TVL of live protocols, shrunk, clamped 0.08–0.35)</h3><table><thead><tr><th>Category</th><th class="num">Multiple</th><th class="num">Live comps</th><th class="num">Board rows</th></tr></thead><tbody>';
  Object.keys(compMap).sort(function (a, b) { return compMap[b].multiple - compMap[a].multiple; }).forEach(function (k) {
    var c = compMap[k];
    compHtml += '<tr><td>' + esc(k) + '</td><td class="num">' + c.multiple.toFixed(3) + '</td><td class="num">' + c.n + '</td><td class="num">' + c.rows + '</td></tr>';
  });
  $('comps').innerHTML = compHtml + '</tbody></table>';

  function sandboxValue(r) {
    var gw = parseFloat($('gw').value);
    var mf = parseFloat($('mf').value);
    var g = 1 + (clampGrowth(r.change_7d) / 100) * gw;
    var age = r.age_days === null ? 365 : r.age_days;
    var m = mf + (Math.min(Math.max(age, 0), 1095) / 1095) * (1 - mf);
    return Math.max(1, Math.round(r.tvl_usd * r.category_multiple * g * m * r.chain_multiplier));
  }
  function sandboxActive() { return $('gw').value !== '0.5' || $('mf').value !== '0.6'; }

  function filteredRows() {
    var q = $('q').value.trim().toLowerCase();
    var cat = $('cat').value, chain = $('chain').value;
    var minTvl = +$('minTvl').value, watch = $('watch').checked;
    var rows = D.rows.filter(function (r) {
      if (q && r.name.toLowerCase().indexOf(q) < 0 && r.slug.indexOf(q) < 0) return false;
      if (cat && r.category !== cat) return false;
      if (chain && r.chains.indexOf(chain) < 0) return false;
      if (r.tvl_usd < minTvl) return false;
      if (watch && !r.on_watchlist) return false;
      return true;
    });
    var sort = $('sort').value;
    var val = function (r) { return sandboxActive() ? sandboxValue(r) : r.implied_value_usd; };
    rows.sort(function (a, b) {
      if (sort === 'tvl') return b.tvl_usd - a.tvl_usd;
      if (sort === 'growth') return (b.change_7d || 0) - (a.change_7d || 0);
      if (sort === 'age') return (b.age_days || 0) - (a.age_days || 0);
      if (sort === 'name') return a.name < b.name ? -1 : 1;
      return val(b) - val(a);
    });
    return rows;
  }

  function renderBoard() {
    var rows = filteredRows();
    var val = function (r) { return sandboxActive() ? sandboxValue(r) : r.implied_value_usd; };
    var html = '<p class="count">' + rows.length + ' of ' + D.rows.length + ' protocols' +
      (sandboxActive() ? ' · sandbox values in effect' : '') + '. Click a row for its detail view and farm plan.</p>';
    html += '<table><thead><tr><th>#</th><th>Protocol</th><th>Category</th><th>Chains</th><th class="num">TVL</th><th class="num">7d</th><th class="num">Implied value</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      html += '<tr data-slug="' + esc(r.slug) + '"><td>' + r.rank + '</td><td>' + esc(r.name) +
        (r.on_watchlist ? '<span class="badge">watchlist</span>' : '') + '</td><td>' + esc(r.category || '—') + '</td><td>' +
        esc(r.chains.slice(0, 3).join(', ')) + (r.chains.length > 3 ? ' +' + (r.chains.length - 3) : '') + '</td><td class="num">' +
        money(r.tvl_usd) + '</td><td class="num">' + pct(r.change_7d) + '</td><td class="num"><b>' + money(val(r)) + '</b></td></tr>';
    });
    boardEl.innerHTML = html + '</tbody></table>';
    boardEl.querySelectorAll('tr[data-slug]').forEach(function (tr) {
      tr.addEventListener('click', function () { showDetail(tr.getAttribute('data-slug')); });
    });
  }

  function renderLive() {
    var html = '<h2>Live tokens — already trading, shown at market value, never ranked on the board</h2><table><thead><tr><th>Protocol</th><th>Category</th><th class="num">TVL</th><th class="num">Market cap</th><th class="num">Mcap / TVL</th></tr></thead><tbody>';
    D.live.forEach(function (p) {
      html += '<tr><td>' + esc(p.name) + '</td><td>' + esc(p.category || '—') + '</td><td class="num">' + money(p.tvl_usd) +
        '</td><td class="num">' + (p.mcap_usd === null ? '—' : money(p.mcap_usd)) + '</td><td class="num">' +
        (p.mcap_usd === null ? '—' : (p.mcap_usd / p.tvl_usd).toFixed(3)) + '</td></tr>';
    });
    liveEl.innerHTML = html + '</tbody></table>';
  }

  function showDetail(slug) {
    var r = null;
    D.rows.forEach(function (x) { if (x.slug === slug) r = x; });
    if (!r) return;
    var age = r.age_days === null ? 'unknown' : r.age_days + ' days';
    var html = '<h2>#' + r.rank + ' ' + esc(r.name) + (r.on_watchlist ? '<span class="badge">watchlist</span>' : '') + '</h2>' +
      '<p>' + esc(r.category || 'Uncategorised') + ' · ' + esc(r.chains.join(', ')) + ' · listed ' + esc(r.listed_at || 'unknown') + ' · age ' + age + '</p>' +
      '<div class="grid"><div>TVL<b>' + money(r.tvl_usd) + '</b></div><div>7-day change<b>' + pct(r.change_7d) + '</b></div>' +
      '<div>Implied value<b>' + money(r.implied_value_usd) + '</b></div><div>Category multiple<b>' + r.category_multiple.toFixed(3) + '</b></div>' +
      '<div>Growth ×<b>' + r.growth_multiplier.toFixed(3) + '</b></div><div>Maturity ×<b>' + r.maturity_multiplier.toFixed(3) + '</b></div>' +
      '<div>Chain ×<b>' + r.chain_multiplier.toFixed(3) + '</b></div></div>' +
      '<p>Implied value = ' + money(r.tvl_usd) + ' × ' + r.category_multiple.toFixed(3) + ' × ' + r.growth_multiplier.toFixed(3) +
      ' × ' + r.maturity_multiplier.toFixed(3) + ' × ' + r.chain_multiplier.toFixed(3) + '.</p>' +
      '<h3>Farm plan</h3><ol>' + r.farm_steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      '<h3>Risks</h3><ul class="risk">' + r.risk_notes.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
      '<p><button type="button" class="ghost" id="backBtn">Back to the board</button></p>';
    detailEl.innerHTML = html;
    detailEl.hidden = false;
    $('backBtn').addEventListener('click', function () { detailEl.hidden = true; location.hash = ''; detailEl.scrollIntoView(); });
    detailEl.scrollIntoView();
    if (location.hash.indexOf('detail=') !== 0) { try { history.replaceState(null, '', '#detail=' + r.slug); } catch (e) { /* ignore */ } }
  }

  function renderAll() { renderBoard(); renderLive(); }

  ['q', 'cat', 'chain', 'minTvl', 'watch', 'sort'].forEach(function (id) {
    $(id).addEventListener('input', renderBoard);
    $(id).addEventListener('change', renderBoard);
  });
  $('liveBtn').addEventListener('click', function () {
    liveEl.hidden = !liveEl.hidden;
    $('liveBtn').textContent = liveEl.hidden ? 'Live tokens' : 'Hide live tokens';
  });
  $('gw').addEventListener('input', function () { $('gwOut').textContent = (+$('gw').value).toFixed(2); renderBoard(); });
  $('mf').addEventListener('input', function () { $('mfOut').textContent = (+$('mf').value).toFixed(2); renderBoard(); });
  $('resetSandbox').addEventListener('click', function () {
    $('gw').value = '0.5'; $('mf').value = '0.6'; $('gwOut').textContent = '0.50'; $('mfOut').textContent = '0.60'; renderBoard();
  });

  // Deep links for screenshots and sharing: #detail=<slug>, #cat=<category>, #watchlist=1
  (function () {
    var h = location.hash.replace(/^#/, '');
    var params = {};
    h.split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) params[p[0]] = decodeURIComponent(p[1] || ''); });
    if (params.cat) { $('cat').value = params.cat; }
    if (params.watchlist === '1') { $('watch').checked = true; }
    if (params.q) { $('q').value = params.q; }
    renderAll();
    if (params.detail) showDetail(params.detail);
  })();
})();
