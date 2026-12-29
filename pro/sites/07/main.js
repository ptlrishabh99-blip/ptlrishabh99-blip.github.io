(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var LIME = '#d4ff3a', UV = '#6d3cf0';

  /* ---------- hero dot grid with ripples ---------- */
  var cv = $('#dots'), cx = cv.getContext('2d'), W = 0, H = 0, DPR = Math.min(devicePixelRatio || 1, 1.5), rip = [], gap = 30, visible = true, t0 = performance.now();
  function size() { var r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); gap = W < 600 ? 24 : 30; }
  size(); addEventListener('resize', function () { size(); if (Core.RM) draw(0); });
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { rootMargin: '60px' }).observe(cv);
  var lastRip = 0;
  function addRip(x, y, s, big) { rip.push({ x: x, y: y, t: performance.now(), s: s, big: big }); if (rip.length > 14) rip.shift(); }
  function draw(now) {
    cx.clearRect(0, 0, W, H);
    var cols = Math.ceil(W / gap) + 1, rows = Math.ceil(H / gap) + 1, ox = (W - (cols - 1) * gap) / 2, oy = (H - (rows - 1) * gap) / 2;
    var mx = Core.mouse.px, my = Core.mouse.py - cv.getBoundingClientRect().top, mm = Core.moved && Core.FINE;
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var x = ox + i * gap, y = oy + j * gap, amp = 0, dx = 0, dy = 0;
      for (var k = 0; k < rip.length; k++) { var r = rip[k], age = (now - r.t) / 1000, rad = age * (r.big ? 520 : 240), d = Math.hypot(x - r.x, y - r.y), w = r.big ? 90 : 55, e = Math.exp(-Math.pow((d - rad) / w, 2)) * Math.max(0, 1 - age / (r.big ? 2.4 : 1.4)) * r.s; if (e > .01) { amp += e; dx += (x - r.x) / (d + 1) * e * 8; dy += (y - r.y) / (d + 1) * e * 8; } }
      if (mm) { var dm = Math.hypot(x - mx, y - my); if (dm < 130) { var f = 1 - dm / 130; amp += f * .5; dx -= (mx - x) / (dm + 1) * f * 7; dy -= (my - y) / (dm + 1) * f * 7; } }
      amp = Math.min(amp, 1.4);
      var rr = 1 + amp * 2.6;
      cx.fillStyle = amp > .12 ? (amp > .6 ? LIME : 'rgba(212,255,58,' + (.25 + amp) + ')') : 'rgba(255,255,255,.14)';
      cx.fillRect(x + dx - rr / 2, y + dy - rr / 2, rr, rr);
    }
  }
  function loop(now) { if (visible && !document.hidden) { if (now - lastRip > 3600) { lastRip = now; addRip(W * (.3 + Math.random() * .5), H * (.3 + Math.random() * .4), .9, false); } draw(now); } requestAnimationFrame(loop); }
  if (!Core.RM) requestAnimationFrame(loop); else { draw(0); }
  addEventListener('pointerdown', function (e) { var r = cv.getBoundingClientRect(); if (e.clientY > r.bottom || e.clientY < r.top) return; addRip(e.clientX, e.clientY - r.top, 1, true); });

  /* ---------- terminal build log (loops) ---------- */
  var term = $('#term'), stepEls = $$('.sp'), tt = $('#tt');
  var SCRIPT = [
    [0, '<span class="dm">$</span> kiln deploy'], [0, '<span class="uv">›</span> detected <b>Next-style app</b> (placeholder)'], [0, '<span class="uv">›</span> installing dependencies…'], [0, '<span class="ok">✓</span> cache restored'],
    [1, '<span class="uv">›</span> building 3 targets in parallel'], [1, '<span class="ok">✓</span> client  <span class="dm">compiled</span>'], [1, '<span class="ok">✓</span> server  <span class="dm">compiled</span>'],
    [2, '<span class="uv">›</span> running checks'], [2, '<span class="ok">✓</span> lint  <span class="ok">✓</span> types  <span class="ok">✓</span> tests'],
    [3, '<span class="uv">›</span> uploading to edge'], [3, '<span class="ok">✓</span> preview  <span class="dm">https://pr-42.preview.kiln.example</span>'], [3, '<span class="ok">✓ ready</span> <span class="dm">promoted to production</span>']
  ];
  function runTerm() {
    term.innerHTML = ''; stepEls.forEach(function (s) { s.className = 'sp'; }); var i = 0, start = performance.now();
    var tick = setInterval(function () { tt.textContent = ((performance.now() - start) / 1000).toFixed(1) + 's'; }, 100);
    (function next() {
      if (i >= SCRIPT.length) { clearInterval(tick); setTimeout(runTerm, 3500); return; }
      var s = SCRIPT[i++]; stepEls.forEach(function (e, k) { e.className = 'sp' + (k < s[0] ? ' done' : k === s[0] ? ' on' : ''); });
      var d = document.createElement('div'); d.innerHTML = s[1]; term.appendChild(d); if (i === SCRIPT.length) stepEls.forEach(function (e) { e.className = 'sp done'; });
      setTimeout(next, 520);
    })();
  }
  if (Core.RM) { term.innerHTML = SCRIPT.map(function (s) { return '<div>' + s[1] + '</div>'; }).join(''); stepEls.forEach(function (e) { e.className = 'sp done'; }); tt.textContent = '4.2s'; }

  /* ---------- command palette ---------- */
  var CMDS = [['Go to Pipeline', '#pipeline', 'nav'], ['Go to Platform', '#features', 'nav'], ['Go to Config', '#config', 'nav'], ['Deploy something', '#start', 'action'], ['Copy install command', 'copy', 'action'], ['Pulse the dot grid', 'pulse', 'easter egg'], ['Back to top', '#top', 'nav']];
  var pal = $('#pal'), pq = $('#pq'), pl = $('#pl'), sel = 0, shown = CMDS;
  function render() { var q = pq.value.toLowerCase(); shown = CMDS.filter(function (c) { return c[0].toLowerCase().indexOf(q) > -1; }); sel = Math.min(sel, Math.max(0, shown.length - 1)); pl.innerHTML = shown.map(function (c, i) { return '<li role="option" data-i="' + i + '" class="' + (i === sel ? 'sel' : '') + '"><span>' + c[0] + '</span><small>' + c[2] + '</small></li>'; }).join('') || '<li><span>No results</span></li>'; }
  function openP() { pal.hidden = false; pq.value = ''; sel = 0; render(); pq.focus(); if (Core.lenis) Core.lenis.stop(); }
  function closeP() { pal.hidden = true; if (Core.lenis) Core.lenis.start(); }
  function run(c) { closeP(); if (!c) return; if (c[1] === 'copy') return copyCmd(); if (c[1] === 'pulse') { scrollTo(0, 0); return setTimeout(function () { addRip(W / 2, H / 2, 1, true); }, 200); } var t = $(c[1]); if (Core.lenis) Core.lenis.scrollTo(t, { duration: 1.4 }); else t.scrollIntoView(); }
  $('#openK').addEventListener('click', openP); $('#openK2').addEventListener('click', openP);
  addEventListener('keydown', function (e) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openP() : closeP(); } if (pal.hidden) return; if (e.key === 'Escape') closeP(); if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % shown.length; render(); } if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % shown.length; render(); } if (e.key === 'Enter') run(shown[sel]); });
  pq.addEventListener('input', function () { sel = 0; render(); });
  pl.addEventListener('click', function (e) { var li = e.target.closest('li'); if (li && li.dataset.i) run(shown[+li.dataset.i]); });
  pal.addEventListener('mousedown', function (e) { if (e.target === pal) closeP(); });
  function copyCmd() { var b = $('#copy span'); function ok() { b.textContent = 'copied ✓'; setTimeout(function () { b.textContent = 'copy'; }, 1600); } try { navigator.clipboard.writeText('npm i -g kiln-cli').then(ok, ok); } catch (e) { ok(); } }
  $('#copy').addEventListener('click', copyCmd);

  /* ---------- bento content ---------- */
  var urls = [['main', 'app.kiln.example'], ['pr-42', 'pr-42.preview.kiln.example'], ['fix-nav', 'fix-nav.preview.kiln.example'], ['docs', 'docs-7f2.preview.kiln.example']];
  $('#urls').innerHTML = urls.map(function (u) { return '<li><b>' + u[0] + '</b><span>' + u[1] + '</span></li>'; }).join('');
  var tl = $('#tl'), rng = $('#rng'), note = $('#tlnote'), hs = [40, 60, 52, 70, 64, 88];
  hs.forEach(function (h) { var i = document.createElement('i'); i.style.height = h + '%'; tl.appendChild(i); });
  function setRel() { var v = +rng.value; $$('#tl i').forEach(function (e, i) { e.className = i < v ? 'on' : i === v ? 'cur' : ''; }); note.textContent = v === 5 ? 'release #6 · live' : 'rolled back to release #' + (v + 1) + ' · 0.4s'; }
  rng.addEventListener('input', setRel); setRel();
  var logs = $('#logs'), L = ['<b>200</b> GET /api/feed <em>12ms</em>', '<b>200</b> GET /_next/data <em>8ms</em>', '<b>304</b> GET /assets/app.css <em>2ms</em>', '<b>201</b> POST /api/items <em>31ms</em>', '<b>200</b> GET /health <em>1ms</em>', '<b>200</b> GET /api/me <em>9ms</em>'], li = 0;
  function addLog() { var d = document.createElement('div'); d.innerHTML = '<span style="opacity:.5">' + new Date().toISOString().slice(11, 19) + '</span> ' + L[li++ % L.length]; logs.appendChild(d); if (logs.children.length > 9) logs.removeChild(logs.firstChild); }
  for (var q = 0; q < 6; q++) addLog(); if (!Core.RM) setInterval(function () { if (!document.hidden) addLog(); }, 1100);

  /* edge map */
  (function () {
    var c = $('#edge'), g = c.getContext('2d'), HUB = [[150, 120], [310, 90], [500, 140], [520, 230]], on = [1, 1, 0, 0], vis = true;
    $$('.regs input').forEach(function (i) { i.addEventListener('change', function () { on[+i.dataset.r] = i.checked ? 1 : 0; if (Core.RM) draw(0); }); });
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(c);
    function draw(t) {
      g.clearRect(0, 0, 640, 300);
      for (var y = 14; y < 300; y += 16) for (var x = 14; x < 640; x += 16) { var near = 1e9; for (var k = 0; k < 4; k++) if (on[k]) near = Math.min(near, Math.hypot(x - HUB[k][0], y - HUB[k][1])); var p = near < 1e9 ? Math.max(0, 1 - near / 190) : 0; var wave = near < 1e9 ? Math.max(0, Math.sin(near * .06 - t * 2)) * .6 : 0; var a = .12 + p * .5 + wave * p; g.fillStyle = p > .02 ? 'rgba(212,255,58,' + Math.min(a, 1) + ')' : 'rgba(255,255,255,.12)'; g.fillRect(x - 1.5, y - 1.5, 3, 3); }
      for (k = 0; k < 4; k++) { var ph = on[k] ? (t * .8 + k) % 1 : 0; g.strokeStyle = on[k] ? 'rgba(109,60,240,' + (1 - ph) + ')' : 'rgba(255,255,255,.2)'; g.lineWidth = 2; g.beginPath(); g.arc(HUB[k][0], HUB[k][1], on[k] ? 6 + ph * 26 : 6, 0, 7); g.stroke(); g.fillStyle = on[k] ? '#d4ff3a' : '#555'; g.fillRect(HUB[k][0] - 4, HUB[k][1] - 4, 8, 8); }
    }
    (function loop() { if (vis && !document.hidden) draw(performance.now() / 1000); if (!Core.RM) requestAnimationFrame(loop); })();
    if (Core.RM) draw(0);
  })();

  /* ---------- boot sequence + page ---------- */
  var cells = $('#cells'); for (var n = 0; n < 16 * 10; n++) cells.appendChild(document.createElement('i'));
  var BOOT = ['kiln v0.0.0 (concept)', '> resolving fonts…            ok', '> compiling shaders…          ok', '> warming edge nodes…         ok', '> mounting interface…         ok', '', '$ ready.'];
  Core.start({
    cursor: true,
    main: function (rm) {
      document.body.classList.remove('is-loading');
      if (rm) { return; }
      runTerm();
      var heroEls = $$('[data-hero]'); gsap.set(heroEls, { opacity: 0, y: 20 });
      Core.marquee($('.marquee'), 28);
      /* pinned pipeline */
      gsap.matchMedia().add('(min-width: 900px)', function () {
        var st = $$('.stage'); gsap.set('#fl', { drawSVG: '0%' });
        gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.pipe', start: 'top top', end: '+=250%', pin: '.pipe__pin', scrub: .6,
          onUpdate: function (s) { var i = Math.min(4, Math.floor(s.progress * 5.0)); st.forEach(function (e, j) { e.classList.toggle('on', j <= i); e.classList.toggle('now', j === i); }); } } })
          .to('#fl', { drawSVG: '100%' });
        st.forEach(function (e, j) { e.classList.toggle('on', j === 0); e.classList.toggle('now', j === 0); });
        return function () { st.forEach(function (e) { e.classList.remove('on', 'now'); }); };
      });
      /* hello flicker on cells */
      var cs = $$('#cells i');
      var o = { n: 0 }, text = '', tl2 = gsap.timeline({ defaults: { ease: 'expo.out' } });
      document.body.classList.add('is-loading');
      BOOT.forEach(function (ln, i) { tl2.add(function () { $('#bootlog').textContent += ln + '\n'; }, .15 + i * .22); });
      tl2.set(cs, { opacity: 1 }, 1.75)
        .to(cs, { opacity: 0, duration: .05, stagger: { each: .007, from: 'random' }, ease: 'none' }, 1.9)
        .to('#bootlog', { opacity: 0, duration: .3 }, 1.9)
        .add(function () { document.body.classList.remove('is-loading'); }, 3.1)
        .add(Core.lines('.hl', { yPercent: 130, duration: 1.2, stagger: .09 }), 2.05)
        .to(heroEls, { opacity: 1, y: 0, duration: 1, stagger: .09 }, 2.4)
        .add(function () { addRip(W * .35, H * .5, 1, true); }, 2.5)
        .from('.nav', { yPercent: -100, duration: 1 }, 2.5);
      return tl2;
    }
  });
  if (Core.RM) { document.body.classList.remove('is-loading'); }
})();
