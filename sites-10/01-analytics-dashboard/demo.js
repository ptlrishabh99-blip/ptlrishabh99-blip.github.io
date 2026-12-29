/* Plinth demo: seeded simulated data + simple rule-based "insights". Nothing here is real. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var CH = ['Direct', 'Search', 'Social', 'Email', 'Partners'], BASE = [5200, 4300, 2600, 2100, 1500], AOV = [78, 71, 58, 84, 92], CONV = [.046, .038, .021, .062, .033];
  var R = rng(20261027), DAYS = 365 * 2, today = new Date(); today.setHours(0, 0, 0, 0);
  var data = [], N = DAYS;
  var ANOM = { 3: [1.9, 'Search', 'A newsletter feature sent a wave of search traffic'], 11: [0.42, 'all', 'A checkout outage lasted most of the afternoon'], 26: [1.7, 'Social', 'A post took off on social'], 48: [0.55, 'Email', 'An email send was delayed by a day'], 71: [1.65, 'Partners', 'A partner bundle went live'], 130: [1.55, 'Direct', 'A one-day sale'], 220: [.5, 'all', 'Planned maintenance window'] };
  for (var i = 0; i < N; i++) {
    var d = new Date(today); d.setDate(today.getDate() - (N - 1 - i)); var dow = d.getDay(), wk = [.82, 1.05, 1.08, 1.04, 1.02, .98, .86][dow], trend = 1 + i / N * .35, seas = 1 + .12 * Math.sin(i / 365 * Math.PI * 2 + 1);
    var row = { date: d, ch: [] }; var ago = N - 1 - i;
    CH.forEach(function (c, k) {
      var a = ANOM[ago], f = 1; if (a && (a[1] === 'all' || a[1] === c)) f = a[0];
      var sess = BASE[k] * .24 * wk * trend * seas * (.9 + R() * .2) * f, conv = CONV[k] * (.92 + R() * .16) * (f < 1 ? .9 : 1), orders = Math.round(sess * conv), rev = Math.round(orders * AOV[k] * (.94 + R() * .12));
      row.ch.push({ sess: Math.round(sess), orders: orders, rev: rev });
    }); data.push(row);
  }
  var PRODUCTS = [['Atlas Notebook', 31], ['Meridian Desk Lamp', 64], ['Quill Pen Set', 22], ['Harbor Tote', 48], ['Cinder Candle', 19], ['Nimbus Throw', 86], ['Ledger Planner', 27], ['Fjord Mug', 17]];
  var st = { range: 30, chan: 'all', cmp: true, ano: true, metric: 'rev', sort: 'rev', dir: -1 };
  var M = { rev: { n: 'Revenue', f: function (v) { return '$' + Math.round(v).toLocaleString('en-US'); }, sum: true }, orders: { n: 'Orders', f: function (v) { return Math.round(v).toLocaleString('en-US'); }, sum: true }, conv: { n: 'Conversion', f: function (v) { return v.toFixed(2) + '%'; } }, aov: { n: 'Avg order value', f: function (v) { return '$' + v.toFixed(2); } } };
  function pick(row) { var c = st.chan === 'all' ? row.ch : [row.ch[CH.indexOf(st.chan)]]; var o = { rev: 0, orders: 0, sess: 0 }; c.forEach(function (x) { o.rev += x.rev; o.orders += x.orders; o.sess += x.sess; }); return o; }
  function val(o, m) { return m === 'rev' ? o.rev : m === 'orders' ? o.orders : m === 'conv' ? (o.sess ? o.orders / o.sess * 100 : 0) : (o.orders ? o.rev / o.orders : 0); }
  function series(from, len, bucket) { // returns [{label,date,o}] bucketed
    var out = []; for (var i = from; i < from + len; i += bucket) { var o = { rev: 0, orders: 0, sess: 0 }, j; for (j = i; j < Math.min(i + bucket, from + len); j++) { var p = pick(data[j]); o.rev += p.rev; o.orders += p.orders; o.sess += p.sess; } out.push({ date: data[i].date, o: o, idx: i, n: bucket }); } return out;
  }
  function stats() {
    var len = st.range, bucket = len > 100 ? 7 : 1, from = N - len, pf = from - len;
    var cur = series(from, len, bucket), prev = series(pf, len, bucket);
    var tot = function (arr) { var o = { rev: 0, orders: 0, sess: 0 }; arr.forEach(function (x) { o.rev += x.o.rev; o.orders += x.o.orders; o.sess += x.o.sess; }); return o; };
    return { cur: cur, prev: prev, tc: tot(cur), tp: tot(prev), from: from, len: len, bucket: bucket };
  }
  function anomalies(s) { // weekday-baseline z-scores on the whole history
    var res = [], m = st.metric; var vals = []; for (var i = 0; i < N; i++) vals.push(val(pick(data[i]), m));
    for (var k = 0; k < s.cur.length; k++) { if (s.bucket > 1) continue; var idx = s.cur[k].idx, dow = data[idx].date.getDay(), base = []; for (var j = idx - 56; j < idx; j += 1) if (j >= 0 && data[j].date.getDay() === dow) base.push(vals[j]); if (base.length < 4) continue; var mean = base.reduce(function (a, b) { return a + b; }, 0) / base.length, sd = Math.sqrt(base.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0) / base.length) || 1, z = (vals[idx] - mean) / sd; if (Math.abs(z) > 3.4) res.push({ k: k, z: z, idx: idx }); }
    return res;
  }
  var NS = 'http://www.w3.org/2000/svg', svg = $('#svg'), chart = $('#chart'), tip = $('#tip'), cur = null;
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  var fmtD = function (d, long) { return d.toLocaleDateString('en-US', long ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' }); };
  function draw(animate) {
    var s = cur = stats(); s.an = anomalies(s); var w = chart.clientWidth || 800, h = chart.clientHeight || 360, pad = { l: 56, r: 16, t: 14, b: 28 };
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.innerHTML = '';
    var m = st.metric, cv = s.cur.map(function (x) { return val(x.o, m); }), pv = s.prev.map(function (x) { return val(x.o, m); });
    var all = cv.concat(st.cmp ? pv : []), mx = Math.max.apply(null, all) * 1.08, mn = m === 'conv' || m === 'aov' ? Math.min.apply(null, all) * .9 : 0;
    var X = function (i) { return pad.l + (w - pad.l - pad.r) * (cv.length < 2 ? .5 : i / (cv.length - 1)); }, Y = function (v) { return pad.t + (h - pad.t - pad.b) * (1 - (v - mn) / (mx - mn || 1)); };
    for (var g = 0; g <= 4; g++) { var gv = mn + (mx - mn) * g / 4, gy = Y(gv); el('line', { x1: pad.l, x2: w - pad.r, y1: gy, y2: gy, class: 'grid' }, svg); var t = el('text', { x: pad.l - 10, y: gy + 4, class: 'ax', 'text-anchor': 'end' }, svg); t.textContent = m === 'rev' ? '$' + (gv >= 1000 ? Math.round(gv / 1000) + 'k' : Math.round(gv)) : m === 'orders' ? Math.round(gv) : m === 'conv' ? gv.toFixed(1) + '%' : '$' + Math.round(gv); }
    var ticks = Math.min(6, cv.length); for (var q = 0; q < ticks; q++) { var ii = Math.round(q * (cv.length - 1) / (ticks - 1 || 1)), tx = el('text', { x: X(ii), y: h - 8, class: 'ax', 'text-anchor': q === 0 ? 'start' : q === ticks - 1 ? 'end' : 'middle' }, svg); tx.textContent = fmtD(s.cur[ii].date); }
    var path = function (arr) { return arr.map(function (v, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(''); };
    var area = el('path', { d: path(cv) + 'L' + X(cv.length - 1) + ' ' + (h - pad.b) + 'L' + X(0) + ' ' + (h - pad.b) + 'Z', class: 'area' }, svg);
    if (st.cmp) el('path', { d: path(pv), class: 'prev' }, svg);
    var ln = el('path', { d: path(cv), class: 'line' }, svg);
    var dots = [];
    if (st.ano) s.an.forEach(function (a) { var c = el('circle', { cx: X(a.k), cy: Y(cv[a.k]), r: 6, class: 'anom' }, svg); c.setAttribute('data-k', a.k); dots.push(c); });
    var cross = el('line', { y1: pad.t, y2: h - pad.b, class: 'cross', style: 'opacity:0' }, svg), hd = el('circle', { r: 5, class: 'hov', style: 'opacity:0' }, svg);
    if (animate && window.gsap && !Core.RM) { try { gsap.fromTo(ln, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.1, ease: 'power3.out' }); gsap.from(area, { opacity: 0, duration: 1.2 }); gsap.from(dots, { scale: 0, transformOrigin: '50% 50%', duration: .5, stagger: .07, delay: .9, ease: 'back.out(3)' }); } catch (e) { } }
    var ov = el('rect', { x: pad.l, y: 0, width: w - pad.l - pad.r, height: h, fill: 'transparent' }, svg);
    function hover(ev) {
      var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) / r.width * w, i = Math.max(0, Math.min(cv.length - 1, Math.round((px - pad.l) / (w - pad.l - pad.r) * (cv.length - 1))));
      cross.setAttribute('x1', X(i)); cross.setAttribute('x2', X(i)); cross.style.opacity = 1; hd.setAttribute('cx', X(i)); hd.setAttribute('cy', Y(cv[i])); hd.style.opacity = 1;
      var a = s.an.filter(function (q) { return q.k === i; })[0], d = s.cur[i].date, lbl = s.bucket > 1 ? 'Week of ' + fmtD(d) : fmtD(d, 1);
      tip.hidden = false; tip.innerHTML = '<b>' + M[m].f(cv[i]) + '</b><span class="mono">' + lbl + '</span>' + (st.cmp && pv[i] != null ? '<em>Previous: ' + M[m].f(pv[i]) + ' (' + pct(cv[i], pv[i]) + ')</em>' : '') + (a && st.ano ? '<i>● ' + (a.z > 0 ? 'Unusually high' : 'Unusually low') + ' for a ' + d.toLocaleDateString('en-US', { weekday: 'long' }) + '</i>' : '');
      var tw = tip.offsetWidth, left = X(i) / w * r.width + 14; if (left + tw > r.width) left -= tw + 28; tip.style.left = left + 'px'; tip.style.top = Math.max(8, Y(cv[i]) / h * r.height - 20) + 'px';
    }
    ov.addEventListener('pointermove', hover); ov.addEventListener('pointerdown', hover); ov.addEventListener('pointerleave', function () { cross.style.opacity = 0; hd.style.opacity = 0; tip.hidden = true; });
    renderKpis(s); renderChans(s); renderProducts(s);
    $('#chTitle').textContent = M[m].n + ' · ' + (st.range === 365 ? 'last 12 months' : 'last ' + st.range + ' days') + (st.chan === 'all' ? '' : ' · ' + st.chan);
    $('#chSub').innerHTML = st.cmp ? '<span class="lg"><i></i>This period</span><span class="lg p"><i></i>Previous</span>' + (st.ano ? '<span class="lg a"><i></i>Odd day (' + s.an.length + ')</span>' : '') : (st.ano ? '<span class="lg a"><i></i>Odd day (' + s.an.length + ')</span>' : '');
    var big = M[m].sum ? s.tc[m] : val(s.tc, m); countTo($('#chBig'), big, M[m].f);
  }
  function pct(a, b) { if (!b) return '—'; var p = (a - b) / b * 100; return (p >= 0 ? '+' : '') + p.toFixed(1) + '%'; }
  var tw = {};
  function countTo(el, to, f) { var from = tw[el.id || el] || 0, o = { v: from }; tw[el.id || el] = to; if (!window.gsap || Core.RM) { el.textContent = f(to); return; } gsap.to(o, { v: to, duration: .8, ease: 'expo.out', overwrite: true, onUpdate: function () { el.textContent = f(o.v); } }); }
  function renderKpis(s) {
    var box = $('#kpis'); box.innerHTML = '';
    ['rev', 'orders', 'conv', 'aov'].forEach(function (k) {
      var c = M[k].sum ? s.tc[k] : val(s.tc, k), p = M[k].sum ? s.tp[k] : val(s.tp, k), up = c >= p; if (k === 'conv' && false) up = !up;
      var b = document.createElement('button'); b.className = 'kpi2' + (st.metric === k ? ' on' : ''); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', st.metric === k);
      var sp = s.cur.map(function (x) { return val(x.o, k); }), mn = Math.min.apply(null, sp), mx = Math.max.apply(null, sp), pts = sp.map(function (v, i) { return (i / (sp.length - 1 || 1) * 100).toFixed(1) + ',' + (28 - (v - mn) / (mx - mn || 1) * 26).toFixed(1); }).join(' ');
      b.innerHTML = '<span class="mono">' + M[k].n + '</span><b>' + M[k].f(c) + '</b><em class="' + (up ? 'up' : 'dn') + '">' + (up ? '▲ ' : '▼ ') + pct(c, p) + '</em><svg viewBox="0 0 100 30" preserveAspectRatio="none"><polyline points="' + pts + '"/></svg>';
      b.addEventListener('click', function () { st.metric = k; draw(true); }); box.appendChild(b);
    });
  }
  function renderChans(s) {
    var tot = CH.map(function (c, k) { var o = { rev: 0, orders: 0 }, p = 0; for (var i = s.from; i < N; i++) { o.rev += data[i].ch[k].rev; } for (var j = s.from - s.len; j < s.from; j++) p += data[j].ch[k].rev; return { c: c, rev: o.rev, p: p }; }), mx = Math.max.apply(null, tot.map(function (x) { return x.rev; }));
    var box = $('#chans'); box.innerHTML = '';
    tot.sort(function (a, b) { return b.rev - a.rev; }).forEach(function (t) { var r = document.createElement('div'); r.className = 'ch' + (st.chan === t.c ? ' on' : ''); r.innerHTML = '<span>' + t.c + '</span><div class="bar"><i style="width:0"></i></div><b>$' + Math.round(t.rev / 1000) + 'k <small class="' + (t.rev >= t.p ? 'up' : 'dn') + '">' + pct(t.rev, t.p) + '</small></b>'; r.addEventListener('click', function () { st.chan = st.chan === t.c ? 'all' : t.c; $('#chanSel').value = st.chan; draw(true); }); box.appendChild(r); requestAnimationFrame(function () { requestAnimationFrame(function () { $('i', r).style.width = (t.rev / mx * 100) + '%'; }); }); });
  }
  function renderProducts(s) {
    var rr = rng(st.range * 31 + CH.indexOf(st.chan) * 7 + 5), share = s.tc.rev / PRODUCTS.reduce(function (a, p) { return a + p[1] + 20; }, 0);
    var rows = PRODUCTS.map(function (p, i) { var w = (p[1] + 20) * (.8 + rr() * .5), rev = share * w, d = (rr() - .38) * 30; return { name: p[0], rev: Math.round(rev), units: Math.round(rev / (p[1] * .9)), d: d }; });
    rows.sort(function (a, b) { var k = st.sort; return (typeof a[k] === 'string' ? a[k].localeCompare(b[k]) : a[k] - b[k]) * st.dir; });
    $('#prod tbody').innerHTML = rows.map(function (r) { return '<tr><td>' + r.name + '</td><td class="r">$' + r.rev.toLocaleString('en-US') + '</td><td class="r">' + r.units.toLocaleString('en-US') + '</td><td class="r ' + (r.d >= 0 ? 'up' : 'dn') + '">' + (r.d >= 0 ? '+' : '') + r.d.toFixed(1) + '%</td></tr>'; }).join('');
  }
  $$('#prod th').forEach(function (th) { th.addEventListener('click', function () { var k = th.getAttribute('data-k'); st.dir = st.sort === k ? -st.dir : (k === 'name' ? 1 : -1); st.sort = k; renderProducts(cur); }); });
  $$('#rangeSeg button').forEach(function (b) { b.addEventListener('click', function () { $$('#rangeSeg button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); st.range = +b.getAttribute('data-r'); draw(true); }); });
  $('#chanSel').addEventListener('change', function (e) { st.chan = e.target.value; draw(true); });
  function tog(id, key) { var b = $(id); b.addEventListener('click', function () { st[key] = !st[key]; b.setAttribute('aria-pressed', st[key]); draw(true); }); }
  tog('#cmpBtn', 'cmp'); tog('#anoBtn', 'ano');
  addEventListener('keydown', function (e) { if ((e.key === 'c' || e.key === 'C') && !/input|select|textarea/i.test(e.target.tagName)) $('#cmpBtn').click(); });
  $('#csvBtn').addEventListener('click', function () {
    var s = cur, m = st.metric, rows = ['date,' + M[m].n.toLowerCase().replace(/ /g, '_') + ',previous_period'];
    s.cur.forEach(function (x, i) { var d = x.date; rows.push(d.toISOString().slice(0, 10) + ',' + val(x.o, m).toFixed(2) + ',' + (s.prev[i] ? val(s.prev[i].o, m).toFixed(2) : '')); });
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' })); a.download = 'plinth-demo-' + m + '-' + st.range + 'd.csv'; document.body.appendChild(a); a.click(); a.remove(); Core.toast('CSV exported', rows.length - 1 + ' rows of simulated data');
  });
  /* ---------- Ask Plinth (rules) ---------- */
  var ans = $('#answer'), typing = null;
  function say(html) { clearTimeout(typing); ans.innerHTML = '<p></p>'; var p = $('p', ans), tmp = document.createElement('div'); tmp.innerHTML = html; var txt = tmp.textContent; if (Core.RM) { p.innerHTML = html; return; } var i = 0; (function step() { i += 3; p.textContent = txt.slice(0, i); if (i < txt.length) typing = setTimeout(step, 14); else { p.innerHTML = html; Core.sfx.win(); } })(); }
  function insight(q) {
    var s = cur || stats(), m = st.metric, cv = s.cur.map(function (x) { return val(x.o, m); }), L = M[m].f, name = M[m].n.toLowerCase(), d = function (i) { return fmtD(s.cur[i].date, 1); }, per = st.range === 365 ? 'the last 12 months' : 'the last ' + st.range + ' days';
    var mxI = cv.indexOf(Math.max.apply(null, cv)), mnI = cv.indexOf(Math.min.apply(null, cv)), c = M[m].sum ? s.tc[m] : val(s.tc, m), p = M[m].sum ? s.tp[m] : val(s.tp, m);
    q = q.toLowerCase();
    if (/forecast|next|predict|projection/.test(q)) { var half = Math.floor(cv.length / 2), a = cv.slice(0, half).reduce(function (x, y) { return x + y; }, 0) / half, b = cv.slice(half).reduce(function (x, y) { return x + y; }, 0) / (cv.length - half), g = (b - a) / a; var nx = (M[m].sum ? c : b) * (1 + g * .5); return 'If the second half of ' + per + ' continues, ' + name + ' should land near <b>' + L(nx) + '</b> next period (' + (g >= 0 ? '+' : '') + (g * 50).toFixed(1) + '% on this one). That is a straight-line extrapolation in this demo, not a prediction you should plan a budget around.'; }
    if (/channel|source|best|where/.test(q)) { var tt = CH.map(function (cc, k) { var r = 0, pr = 0; for (var i = s.from; i < N; i++) r += data[i].ch[k].rev; for (var j = s.from - s.len; j < s.from; j++) pr += data[j].ch[k].rev; return { c: cc, r: r, pr: pr, g: (r - pr) / pr }; }).sort(function (x, y) { return y.r - x.r; }), fast = tt.slice().sort(function (x, y) { return y.g - x.g; })[0]; return '<b>' + tt[0].c + '</b> brings the most revenue over ' + per + ' (' + L(tt[0].r).replace(/^\$/, '$') + '). The fastest grower is <b>' + fast.c + '</b> at ' + (fast.g >= 0 ? '+' : '') + (fast.g * 100).toFixed(1) + '% against the previous period.'; }
    if (/odd|anomal|weird|strange|spike|unusual/.test(q)) { if (!s.an.length) return 'Nothing unusual for ' + name + ' over ' + per + '. Every day sits inside its normal weekday range. Try 90D or 12M, a few planted surprises are hiding there.'; var top = s.an.slice().sort(function (x, y) { return Math.abs(y.z) - Math.abs(x.z); }).slice(0, 3); return 'I found <b>' + s.an.length + ' odd day' + (s.an.length > 1 ? 's' : '') + '</b> in ' + per + '. Most extreme: ' + top.map(function (a) { return d(a.k) + ' (' + (a.z > 0 ? 'high' : 'low') + ', ' + Math.abs(a.z).toFixed(1) + 'σ' + (ANOM[N - 1 - a.idx] ? '; ' + ANOM[N - 1 - a.idx][2].toLowerCase() : '') + ')'; }).join('; ') + '.'; }
    if (/why|dip|drop|fell|change|down|up|grow/.test(q)) { var chg = pct(c, p), dir = c >= p ? 'up' : 'down'; var wk = s.an.filter(function (a) { return a.z < 0; })[0]; var reason = wk && ANOM[N - 1 - wk.idx] ? ' The largest low day was ' + d(wk.k) + ': ' + ANOM[N - 1 - wk.idx][2].toLowerCase() + '.' : ''; var hi = s.an.filter(function (a) { return a.z > 0; })[0]; var hr = hi && ANOM[N - 1 - hi.idx] ? ' A boost came on ' + d(hi.k) + ': ' + ANOM[N - 1 - hi.idx][2].toLowerCase() + '.' : ''; return L(c).length ? name.charAt(0).toUpperCase() + name.slice(1) + ' is <b>' + dir + ' ' + chg.replace('+', '') + '</b> versus the previous period (' + L(c) + ' against ' + L(p) + '). Peak was ' + d(mxI) + ' at ' + L(cv[mxI]) + ', low was ' + d(mnI) + ' at ' + L(cv[mnI]) + '.' + reason + hr : ''; }
    return 'Here is the short version for ' + per + ': ' + name + ' is <b>' + L(c) + '</b>, ' + pct(c, p) + ' versus the previous period, peaking on ' + d(mxI) + '. Ask me about channels, odd days, why it changed, or a forecast.';
  }
  var chips = ['Why did it change?', 'Best channel?', 'Anything odd?', 'Forecast next period'];
  chips.forEach(function (c) { var b = document.createElement('button'); b.className = 'chip'; b.type = 'button'; b.textContent = c; b.addEventListener('click', function () { $('#askIn').value = c; say(insight(c)); }); $('#askChips').appendChild(b); });
  $('#askForm').addEventListener('submit', function (e) { e.preventDefault(); var v = $('#askIn').value.trim(); if (v) say(insight(v)); });
  var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { draw(false); }, 150); });
  window.PlinthDemo = { draw: draw, st: st };
  draw(false);
  (function () { var t = { rev: 0, orders: 0, sess: 0 }; for (var i = N - 30; i < N; i++) { var p = pick(data[i]); t.rev += p.rev; t.orders += p.orders; t.sess += p.sess; } var k = $$('.hero__kpis b'); if (k[0]) { k[0].setAttribute('data-count', t.rev); k[1].setAttribute('data-count', t.orders); k[2].setAttribute('data-count', (t.orders / t.sess * 100).toFixed(2)); } })();
})();
