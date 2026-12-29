/* Shared payoff toolkit: counters, confetti, easter egg, services reveal */
(function () {
  var W = window, D = document, Kit = W.Kit = {};
  /* confetti burst on a throwaway canvas */
  Kit.confetti = function (x, y, colors, n) {
    if (W.Core && Core.RM) return; colors = colors || ['#fff']; n = n || 90;
    var c = D.createElement('canvas'); c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998'; c.width = innerWidth; c.height = innerHeight; D.body.appendChild(c);
    var g = c.getContext('2d'), P = [];
    for (var i = 0; i < n; i++) { var a = Math.random() * Math.PI * 2, s = 5 + Math.random() * 11; P.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6, r: 3 + Math.random() * 6, c: colors[i % colors.length], rot: Math.random() * 6, vr: (Math.random() - .5) * .4, sq: Math.random() > .5 }); }
    var f = 0; (function step() {
      g.clearRect(0, 0, c.width, c.height); f++;
      P.forEach(function (p) { p.vy += .35; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.rot += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c; g.globalAlpha = Math.max(0, 1 - f / 95); if (p.sq) g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); else { g.beginPath(); g.arc(0, 0, p.r / 1.6, 0, 7); g.fill(); } g.restore(); });
      if (f < 100) requestAnimationFrame(step); else c.remove();
    })();
    if (W.Snd) Snd.win();
  };
  /* count-up */
  Kit.counters = function () {
    D.querySelectorAll('[data-count]').forEach(function (el) {
      var to = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
      var set = function (v) { el.textContent = pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; };
      if (!W.gsap || (W.Core && Core.RM)) { set(to); return; }
      var o = { v: 0 }; set(0);
      ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: function () { gsap.to(o, { v: to, duration: 2, ease: 'expo.out', onUpdate: function () { set(o.v); }, onComplete: function () { el.classList.add('done'); if (W.Snd) Snd.tick(); } }); } });
    });
  };
  /* easter egg: click the mark N times */
  Kit.egg = function (el, n, fn) { var c = 0, t; if (!el) return; el.addEventListener('click', function () { c++; clearTimeout(t); t = setTimeout(function () { c = 0; }, 900); if (c >= n) { c = 0; fn(); } }); };
  /* services: stagger + hover index */
  Kit.services = function () {
    var ul = D.querySelector('#svc'); if (!ul || !W.gsap || Core.RM) return;
    gsap.from(ul.children, { opacity: 0, y: 40, duration: .9, ease: 'expo.out', stagger: { each: .045, from: 'start' }, scrollTrigger: { trigger: ul, start: 'top 85%', once: true } });
  };
  /* toast */
  Kit.toast = function (msg) {
    var t = D.querySelector('.toast') || D.body.appendChild(Object.assign(D.createElement('div'), { className: 'toast', role: 'status' }));
    t.textContent = msg; t.classList.add('on'); clearTimeout(Kit._tt); Kit._tt = setTimeout(function () { t.classList.remove('on'); }, 2200);
  };
  Kit.download = function (name, text, mime) { var a = D.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime || 'text/plain' })); a.download = name; D.body.appendChild(a); a.click(); a.remove(); };
})();
