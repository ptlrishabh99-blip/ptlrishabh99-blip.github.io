/* The Dossier — simulated market brief generator. All brands and numbers are fictional. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  function el(t, a, kids) { var e = document.createElement(t); for (var k in a || {}) { if (k === 'text') e.textContent = a[k]; else if (k === 'html') e.innerHTML = a[k]; else e.setAttribute(k, a[k]); } (kids || []).forEach(function (c) { e.appendChild(c); }); return e; }
  var SVG = 'http://www.w3.org/2000/svg';
  var COL = ['#ff5a3c', '#e9e6df', '#9fb4c7', '#d7b98a', '#8fb89a', '#c3a1d6', '#e0e0e0'];
  var MK = {
    bikes: {
      name: 'Urban e-bikes', unit: 'bike',
      L: { price: ['Price ($)', 1], perf: ['Range (km)'], rating: ['Owner rating'], reach: ['Service points'], growth: ['Growth YoY (%)'] },
      F: { price: function (v) { return '$' + Math.round(v).toLocaleString('en-US') }, perf: function (v) { return Math.round(v) + ' km' }, rating: function (v) { return v.toFixed(1) + '/5' }, reach: function (v) { return Math.round(v) + '' }, growth: function (v) { return (v >= 0 ? '+' : '') + v.toFixed(0) + '%' } },
      B: [['Aster Cycles', 2490, 85, 4.3, 62, 9], ['Halden Cycles', 3190, 110, 4.5, 78, 6], ['Orla Mobility', 1890, 70, 3.9, 55, 14], ['Veyra', 4290, 120, 4.6, 84, 11], ['Tarn & Co', 2790, 90, 4.1, 70, 3], ['Sable Electric', 1590, 60, 3.6, 48, 21], ['Northline', 3590, 95, 4.4, 72, 7]],
      gap: 'a light, well-serviced bike between $2,600 and $3,000'
    },
    hotels: {
      name: 'Boutique hotels', unit: 'room night',
      L: { price: ['Nightly rate ($)', 1], perf: ['Occupancy (%)'], rating: ['Guest rating'], reach: ['Locations'], growth: ['Growth YoY (%)'] },
      F: { price: function (v) { return '$' + Math.round(v) }, perf: function (v) { return Math.round(v) + '%' }, rating: function (v) { return v.toFixed(1) + '/10' }, reach: function (v) { return Math.round(v) + '' }, growth: function (v) { return (v >= 0 ? '+' : '') + v.toFixed(0) + '%' } },
      B: [['Lumen House', 240, 71, 8.7, 4, 12], ['The Perch', 310, 78, 9.1, 7, 5], ['Marlow & Finch', 180, 66, 8.2, 12, 9], ['Oriel Hotels', 420, 74, 9.3, 5, 16], ['Saffron Row', 205, 69, 8.5, 9, 4], ['Quill Stays', 150, 63, 8.0, 18, 22], ['Hollow Oak', 365, 80, 9.0, 3, 8]],
      gap: 'a design-led stay at $260–$300 with a signature breakfast'
    },
    saas: {
      name: 'Team software', unit: 'seat',
      L: { price: ['Price / seat / mo ($)', 1], perf: ['Integrations'], rating: ['Review score'], reach: ['Customers (k)'], growth: ['Growth YoY (%)'] },
      F: { price: function (v) { return '$' + v.toFixed(0) }, perf: function (v) { return Math.round(v) + '' }, rating: function (v) { return v.toFixed(1) + '/5' }, reach: function (v) { return v.toFixed(1) + 'k' }, growth: function (v) { return (v >= 0 ? '+' : '') + v.toFixed(0) + '%' } },
      B: [['Plotline', 14, 90, 4.4, 8.0, 18], ['Kettle', 9, 60, 4.1, 14.5, 9], ['Brightwork', 22, 140, 4.6, 5.2, 12], ['Nimbus Desk', 12, 75, 3.9, 9.8, 4], ['Ferro', 18, 110, 4.5, 6.4, 26], ['Tallyho', 7, 40, 3.7, 20.1, 2], ['Orbit Ledger', 26, 160, 4.3, 3.1, 15]],
      gap: 'a $13–$16 plan with the integrations of a $20 plan'
    }
  };
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  var months = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
  var S = { m: 'bikes', yp: 0, ax: 'price', ay: 'perf', off: {}, hot: null, data: null };
  var KEYS = ['price', 'perf', 'rating', 'reach', 'growth'];

  function build() {
    var M = MK[S.m], r = rng(S.m.length * 31 + 7);
    S.data = M.B.map(function (b, i) {
      var o = { n: b[0], us: i === 0, color: COL[i % COL.length], price: b[1], perf: b[2], rating: b[3], reach: b[4], growth: b[5] };
      var v = 8 + r() * 10; o.sov = months.map(function (m, k) { v = Math.max(3, v + (r() - .5 - (i === 0 ? 0 : 0)) * 2.6 + (o.growth - 8) * .02); return +v.toFixed(1) }); return o;
    });
    S.base = S.data[0].price;
  }
  function you() { return S.data[0]; }
  function applyYou() { var d = you(); d.price = S.base * (1 + S.yp / 100); var o = $('#ypo'); o.textContent = (S.yp === 0 ? 'base ' : (S.yp > 0 ? '+' : '') + S.yp + '% ') + MK[S.m].F.price(d.price); }

  function norm(k, v) { var M = S.data.map(function (d) { return d[k] }), lo = Math.min.apply(0, M), hi = Math.max.apply(0, M); return (v - lo) / (hi - lo || 1); }
  function threat() { var u = you(), best = null, bs = -1; S.data.slice(1).forEach(function (d) { var dist = Math.hypot(norm('price', d.price) - norm('price', u.price), norm('perf', d.perf) - norm('perf', u.perf)); var sc = (1 - Math.min(1, dist)) * .6 + norm('growth', d.growth) * .4; if (sc > bs) { bs = sc; best = d } }); return best; }

  function seg() {
    var box = $('#mk'); box.innerHTML = '';
    Object.keys(MK).forEach(function (k) { var b = el('button', { role: 'tab', 'aria-selected': k === S.m, class: k === S.m ? 'on' : '', text: MK[k].name, 'data-pop': 1 }); b.onclick = function () { S.m = k; S.yp = 0; $('#yp').value = 0; reset(); }; box.appendChild(b); });
  }
  function axes() {
    var M = MK[S.m]; ['ax', 'ay'].forEach(function (id) { var s = $('#' + id); s.innerHTML = ''; KEYS.forEach(function (k) { s.appendChild(el('option', { value: k, text: M.L[k][0] })); }); s.value = S[id]; s.onchange = function () { S[id] = s.value; map(); Snd.tick(2); }; });
  }
  function lowBetter(k) { return !!MK[S.m].L[k][1]; }
  function map() {
    var box = $('#map'), M = MK[S.m], W = box.clientWidth, H = box.clientHeight, p = { l: 14, r: 110, t: 18, b: 24 };
    var ext = function (k) { var v = S.data.map(function (d) { return d[k] }), lo = Math.min.apply(0, v), hi = Math.max.apply(0, v), pad = (hi - lo) * .16 || 1; return [lo - pad, hi + pad] };
    var xr = ext(S.ax), yr = ext(S.ay);
    var X = function (v) { return p.l + (v - xr[0]) / (xr[1] - xr[0]) * (W - p.l - p.r) }, Y = function (v) { return H - p.b - (v - yr[0]) / (yr[1] - yr[0]) * (H - p.t - p.b) };
    var th = threat(), dots = {};
    Array.prototype.forEach.call(box.querySelectorAll('.dotl'), function (d) { dots[d.dataset.n] = d; });
    S.data.forEach(function (d) {
      var e = dots[d.n]; if (!e) { e = el('div', { class: 'dotl', 'data-n': d.n, 'data-tick': 1 }, [el('i', {}), el('span', { text: d.n })]); e.style.left = '50%'; e.style.top = '50%'; e.querySelector('i').style.borderColor = d.color; e.onmouseenter = function () { S.hot = d.n; hl(); }; e.onmouseleave = function () { S.hot = null; hl(); }; box.appendChild(e); }
      var x = X(d[S.ax]), y = Y(d[S.ay]);
      e.className = 'dotl' + (d.us ? ' us' : '') + (x > W - 150 ? ' flip' : '') + (th && th.n === d.n ? ' threat' : '') + (S.hot === d.n ? ' hot' : '');
      e.style.left = x + 'px'; e.style.top = y + 'px'; e.title = d.n + ' — ' + M.F[S.ax](d[S.ax]) + ' · ' + M.F[S.ay](d[S.ay]);
    });
    Object.keys(dots).forEach(function (n) { if (!S.data.some(function (d) { return d.n === n })) dots[n].remove(); });
    $('#mapnote').textContent = 'X: ' + M.L[S.ax][0] + (lowBetter(S.ax) ? ' (lower is better)' : '') + '  ·  Y: ' + M.L[S.ay][0] + (lowBetter(S.ay) ? ' (lower is better)' : '') + '.  Hover a point to trace its share of voice.';
  }
  function hl() { Array.prototype.forEach.call(document.querySelectorAll('.dotl'), function (d) { d.classList.toggle('hot', d.dataset.n === S.hot); }); sov(); }
  function sov() {
    var box = $('#sov'); box.innerHTML = ''; var W = 520, H = 280, p = { l: 28, r: 8, t: 10, b: 22 }, all = S.data.reduce(function (a, d) { return a.concat(d.sov) }, []), hi = Math.ceil(Math.max.apply(0, all) / 2) * 2;
    var svg = document.createElementNS(SVG, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('preserveAspectRatio', 'none');
    var X = function (i) { return p.l + i / 11 * (W - p.l - p.r) }, Y = function (v) { return H - p.b - v / hi * (H - p.t - p.b) };
    var g = ''; for (var i = 0; i <= 4; i++) { var y = Y(hi * i / 4); g += '<line x1="' + p.l + '" x2="' + (W - p.r) + '" y1="' + y + '" y2="' + y + '" stroke="rgba(233,230,223,.12)" /><text x="0" y="' + (y + 3) + '" fill="#8a8780" font-size="9" font-family="DM Mono">' + Math.round(hi * i / 4) + '%</text>'; }
    months.forEach(function (m, i) { if (i % 2 === 0) g += '<text x="' + X(i) + '" y="' + (H - 6) + '" fill="#8a8780" font-size="9" font-family="DM Mono" text-anchor="middle">' + m + '</text>'; });
    svg.innerHTML = g;
    S.data.slice().sort(function (a, b) { return (a.n === S.hot) - (b.n === S.hot); }).forEach(function (d) {
      var path = document.createElementNS(SVG, 'path'), dd = d.sov.map(function (v, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1) }).join('');
      path.setAttribute('d', dd); path.setAttribute('fill', 'none'); path.setAttribute('stroke', d.us ? '#ff5a3c' : d.color); path.setAttribute('stroke-width', d.us || S.hot === d.n ? 3 : 1.4);
      path.setAttribute('opacity', S.hot && S.hot !== d.n ? .15 : (d.us ? 1 : .7)); path.setAttribute('vector-effect', 'non-scaling-stroke'); svg.appendChild(path); path.dataset.len = 1;
    });
    box.appendChild(svg);
    if (window.gsap && !Core.RM && !S._sovAnim) { S._sovAnim = 1; var ps = svg.querySelectorAll('path'); ps.forEach(function (p) { var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; }); gsap.to(ps, { strokeDashoffset: 0, duration: 1.6, ease: 'power3.out', stagger: .08, onComplete: function () { ps.forEach(function (p) { p.style.strokeDasharray = ''; }); } }); }
    $('#leg').innerHTML = ''; S.data.forEach(function (d) { var s = el('span', { class: S.hot && S.hot !== d.n ? 'dim' : '' }, [el('i', { style: 'background:' + (d.us ? '#ff5a3c' : d.color) }), document.createTextNode(d.n + (d.us ? ' (you)' : ''))]); s.onmouseenter = function () { S.hot = d.n; hl(); }; s.onmouseleave = function () { S.hot = null; hl(); }; $('#leg').appendChild(s); });
  }
  function table() {
    var M = MK[S.m], u = you(), rows = '<table><thead><tr><th>Brand</th>' + KEYS.map(function (k) { return '<th>' + M.L[k][0] + '</th>' }).join('') + '</tr></thead><tbody>';
    var best = {}; KEYS.forEach(function (k) { var v = S.data.map(function (d) { return d[k] }); best[k] = lowBetter(k) ? Math.min.apply(0, v) : Math.max.apply(0, v); });
    S.data.forEach(function (d) { rows += '<tr class="' + (d.us ? 'us' : '') + '"><td>' + d.n + (d.us ? ' (you)' : '') + '</td>' + KEYS.map(function (k) { var n = norm(k, d[k]); if (lowBetter(k)) n = 1 - n; return '<td class="' + (d[k] === best[k] ? 'best' : '') + '">' + M.F[k](d[k]) + '<span class="bar"><i style="width:' + Math.round(n * 100) + '%"></i></span></td>'; }).join('') + '</tr>'; });
    $('#cmp').innerHTML = rows + '</tbody></table>';
    var rp = S.data.slice().sort(function (a, b) { return a.price - b.price }).findIndex(function (d) { return d.us }) + 1;
    $('#rank').textContent = 'You are #' + rp + ' of 7 on price';
  }
  function compose() {
    var M = MK[S.m], u = you(), th = threat(), n = S.data.length, avg = function (k) { return S.data.slice(1).reduce(function (s, d) { return s + d[k] }, 0) / (n - 1) };
    var pr = S.data.slice().sort(function (a, b) { return a.price - b.price }).findIndex(function (d) { return d.us }) + 1;
    var fast = S.data.slice(1).sort(function (a, b) { return b.growth - a.growth })[0], gain = S.data.slice().sort(function (a, b) { return (b.sov[11] - b.sov[0]) - (a.sov[11] - a.sov[0]) })[0];
    var pd = (u.price / avg('price') - 1) * 100, pf = (u.perf / avg('perf') - 1) * 100, rt = u.rating - avg('rating');
    var H = [];
    H.push(['Executive summary', '<p>At <b>' + M.F.price(u.price) + '</b> you sit <b>' + Math.abs(pd).toFixed(0) + '% ' + (pd > 0 ? 'above' : 'below') + '</b> the rival average on price and <b>' + Math.abs(pf).toFixed(0) + '% ' + (pf >= 0 ? 'ahead' : 'behind') + '</b> on ' + M.L.perf[0].replace(/ \(.*/, '').toLowerCase() + '. Your rating is <b>' + (rt >= 0 ? '+' : '') + rt.toFixed(1) + '</b> against the field. ' + (pd > 8 && pf < 5 ? 'You are priced like a premium player without the proof points to justify it yet.' : pd < -8 ? 'You are the value option; the risk is being read as the cheap one.' : 'You are in the thick of the market — the squeeze is on both sides.') + '</p>']);
    H.push(['Signals', '<ul><li><b>' + th.n + '</b> is your nearest rival in price and performance <i>and</i> growing at <b>' + M.F.growth(th.growth) + '</b>. Watch it first.</li><li><b>' + fast.n + '</b> is the fastest mover in the set (' + M.F.growth(fast.growth) + '); ' + (fast.price < u.price ? 'it is also cheaper than you.' : 'it is pricier than you, so its growth is not price-led.') + '</li><li><b>' + gain.n + '</b> gained the most share of voice over twelve months (' + (gain.sov[11] - gain.sov[0] >= 0 ? '+' : '') + (gain.sov[11] - gain.sov[0]).toFixed(1) + ' pts).</li></ul>']);
    H.push(['Whitespace', '<p>The least defended position on this map is ' + M.gap + '. ' + (Math.abs(pd) < 12 ? 'You are one small move away from it.' : 'Reaching it means moving ' + (pd > 0 ? 'down' : 'up') + ' on price by roughly ' + Math.min(18, Math.abs(Math.round(pd / 2))) + '%.') + '</p>']);
    H.push(['Recommended moves', '<ul><li>Hold a public line on <b>' + (u.rating < avg('rating') ? 'quality' : 'value') + '</b> — it is where you differ from ' + th.n + '.</li><li>Re-run this brief every Monday; track ' + th.n + ' and ' + fast.n + ' only.</li><li>' + (pd > 10 ? 'Test a ' + Math.round(Math.min(12, pd / 2)) + '% price step-down against a bundle, not a discount.' : 'Test a premium tier before touching base price.') + '</li></ul>']);
    return H;
  }
  var typing = null;
  function run() {
    var btn = $('#run'); if (btn.classList.contains('busy')) return; btn.classList.add('busy'); btn.firstElementChild.textContent = '… reading the market';
    var bb = $('#bb'); bb.innerHTML = ''; var parts = compose(), flat = [];
    var steps = ['Collecting 7 profiles', 'Scoring 5 metrics', 'Tracing 12 months of voice', 'Drafting'];
    var st = el('p', { class: 'mono idle', text: steps[0] }); bb.appendChild(st); var si = 0;
    var iv = setInterval(function () { si++; if (si < steps.length) { st.textContent = steps[si]; Snd.step(si); } }, 520);
    setTimeout(function () {
      clearInterval(iv); bb.innerHTML = ''; var i = 0; var caret = el('span', { class: 'caret' });
      (function next() {
        if (i >= parts.length) { caret.remove(); btn.classList.remove('busy'); btn.firstElementChild.textContent = '▶ Run again'; var r = btn.getBoundingClientRect(); Kit.confetti(r.left + r.width / 2, r.top, ['#ff5a3c', '#e9e6df', '#fff'], 70); return; }
        var h = el('h4', { text: parts[i][0] }), box = el('div', { html: parts[i][1] }); bb.appendChild(h); bb.appendChild(box); bb.appendChild(caret);
        var tmp = box.cloneNode(true), full = box.innerHTML; box.style.opacity = 0;
        if (window.gsap && !Core.RM) { gsap.fromTo(box, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .6, ease: 'expo.out' }); } else box.style.opacity = 1;
        Snd.step(i + 4); i++; setTimeout(next, Core.RM ? 0 : 900);
      })();
    }, Core.RM ? 0 : 2200);
    S.last = parts;
  }
  function exp() {
    var M = MK[S.m], parts = S.last || compose();
    var strip = function (h) { return h.replace(/<li>/g, '\n- ').replace(/<\/p>|<\/ul>/g, '\n').replace(/<[^>]+>/g, '') };
    var md = '# Competitor brief — ' + M.name + ' (concept sample, simulated data)\n\n' + parts.map(function (p) { return '## ' + p[0] + '\n' + strip(p[1]).trim() + '\n' }).join('\n') + '\n## Data\n| Brand | ' + KEYS.map(function (k) { return M.L[k][0] }).join(' | ') + ' |\n|---|' + KEYS.map(function () { return '---' }).join('|') + '|\n' + S.data.map(function (d) { return '| ' + d.n + ' | ' + KEYS.map(function (k) { return M.F[k](d[k]) }).join(' | ') + ' |' }).join('\n') + '\n';
    Kit.download('corvid-vale-brief-' + S.m + '.md', md, 'text/markdown'); Kit.toast('Brief exported · .md');
  }
  function reset() { build(); applyYou(); seg(); axes(); S.last = null; S.hot = null; $('#bb').innerHTML = '<p class="serif idle">Press <b>Run the brief</b>. The model reads the current map and writes what it sees.</p>'; $('#run').firstElementChild.textContent = '▶ Run the brief'; S._sovAnim = 0; render(); }
  function render() { map(); sov(); table(); }
  function init() {
    if (!$('#dz')) return; reset();
    $('#yp').oninput = function () { S.yp = +this.value; applyYou(); map(); table(); Snd.tick(S.yp / 10); };
    $('#run').onclick = run; $('#exp').onclick = exp;
    var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(map, 120); });
    window.DossierDemo = { S: S, run: run, set: function (m, yp) { S.m = m; S.yp = yp || 0; $('#yp').value = S.yp; reset(); }, MK: MK };
  }
  window.DossierData = { MK: MK, rng: rng };
  document.addEventListener('DOMContentLoaded', init);
})();
