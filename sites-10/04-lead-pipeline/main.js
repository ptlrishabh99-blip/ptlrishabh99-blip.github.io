(function () {
  var $ = Core.$, $$ = Core.$$;
  /* ---- background: perspective grid + low sun ---- */
  (function () {
    var cv = $('#bg'), c = cv.getContext('2d'), w, h, dpr, t0 = performance.now(), mx = .5;
    function size() { dpr = Math.min(devicePixelRatio || 1, 1.5); w = cv.width = innerWidth * dpr; h = cv.height = innerHeight * dpr; }
    size(); addEventListener('resize', size); addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth; }, { passive: true });
    function frame() {
      var t = (performance.now() - t0) / 1000, hz = h * .46, p = parseFloat(document.documentElement.style.getPropertyValue('--p')) || 0;
      var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#07040f'); g.addColorStop(.5, '#1a0838'); g.addColorStop(.5, '#0b0420'); g.addColorStop(1, '#07040f'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      var sr = Math.min(w, h) * (.22 + .02 * Math.sin(t)), sx = w * .5 + (mx - .5) * w * .05, sy = hz - sr * .2 - p * h * .35, sg = c.createLinearGradient(0, sy - sr, 0, sy + sr); sg.addColorStop(0, '#ffe14d'); sg.addColorStop(.5, '#ff2bd6'); sg.addColorStop(1, '#7a3cff');
      c.save(); c.beginPath(); c.rect(0, 0, w, hz); c.clip(); c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, sr, 0, 6.3); c.fill(); c.globalCompositeOperation = 'destination-out'; for (var i = 0; i < 8; i++) { var yy = sy + sr * (.1 + i * .13), hh = sr * (.015 + i * .012); c.fillRect(sx - sr, yy, sr * 2, hh); } c.restore();
      c.save(); c.beginPath(); c.rect(0, hz, w, h - hz); c.clip(); c.strokeStyle = '#ff2bd6'; c.shadowColor = '#ff2bd6'; c.shadowBlur = 8 * dpr; c.lineWidth = 1.2 * dpr;
      var cx = w / 2 + (mx - .5) * w * .1; for (var k = -24; k <= 24; k++) { c.beginPath(); c.moveTo(cx + k * w * .012, hz); c.lineTo(cx + k * w * .22, h); c.stroke(); }
      var sp = (t * .35 + p * 4) % 1; for (var j = 0; j < 16; j++) { var z = (j + sp) / 16, y = hz + (h - hz) * Math.pow(z, 2.4); c.globalAlpha = .25 + z * .75; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.restore();
      c.fillStyle = '#00f0ff'; c.globalAlpha = .9; c.fillRect(0, hz - 1, w, 2 * dpr); c.globalAlpha = 1;
    }
    if (Core.RM) frame(); else gsap.ticker.add(frame);
    addEventListener('resize', function () { if (Core.RM) frame(); });
  })();
  /* loader text */
  (function () { var el = $('#ldTxt'), L = ['> VOLTLINE//BOOT', '> charging capacitors ...... ok', '> loading follow-up cadence . ok', '> scoring 14 fictional leads  ok', '> ARMED.'], i = 0; (function nx() { if (i < L.length && $('.loader')) { el.textContent += L[i++] + '\n'; setTimeout(nx, 200); } })(); })();
  /* flow line */
  var NODES = [60, 420, 780, 1140];
  function buildLine() {
    var NS = 'http://www.w3.org/2000/svg', g = $('#nodes'), path = $('#lp'), len = path.getTotalLength(), names = ['CAPTURE', 'SCORE', 'FOLLOW', 'HAND OFF'];
    var gr = document.createElementNS(NS, 'defs'); gr.innerHTML = '<linearGradient id="g"><stop offset="0" stop-color="#ff2bd6"/><stop offset="1" stop-color="#00f0ff"/></linearGradient>'; $('#lineSvg').prepend(gr); $('#lpOn').setAttribute('stroke', 'url(#g)');
    NODES.forEach(function (x, i) { var pt = path.getPointAtLength(len * (i / 3)); var n = document.createElementNS(NS, 'g'); n.setAttribute('class', 'nd' + (i === 0 ? ' on' : '')); n.innerHTML = '<circle cx="' + pt.x + '" cy="' + pt.y + '" r="22"/><text x="' + pt.x + '" y="' + (pt.y + 6) + '" text-anchor="middle">' + (i + 1) + '</text><text x="' + pt.x + '" y="' + (pt.y + (i % 2 ? -40 : 52)) + '" text-anchor="middle" style="font-size:13px">' + names[i] + '</text>'; g.appendChild(n); });
    $('#lpOn').style.strokeDasharray = len; $('#lpOn').style.strokeDashoffset = len; return len;
  }
  var LEN = buildLine();
  function pre() {
    var sts = $$('.st'), nodes = $$('.nd'), pk = $('#pkt'), path = $('#lp'), on = -1;
    function upd(p) { var pt = path.getPointAtLength(LEN * p); pk.setAttribute('cx', pt.x); pk.setAttribute('cy', pt.y); $('#lpOn').style.strokeDashoffset = LEN * (1 - p); var i = Math.min(3, Math.floor(p * 3.999)); if (i !== on) { on = i; sts.forEach(function (s, k) { s.classList.toggle('on', k === i); }); nodes.forEach(function (n, k) { n.classList.toggle('on', k <= i); }); if (i > 0) Core.sfx.pop(); } }
    upd(0);
    if (innerWidth > 1000) ScrollTrigger.create({ trigger: '.flow', start: 'top top', end: '+=' + innerHeight * 1.8, pin: '.flow__pin', scrub: .4, onUpdate: function (s) { upd(s.progress); } });
    else ScrollTrigger.create({ trigger: '.line', start: 'top 80%', end: 'bottom 30%', scrub: .4, onUpdate: function (s) { upd(s.progress); } });
  }
  function glitch() { $$('.gl').forEach(function (g, i) { setInterval(function () { if (Math.random() < .35) { g.classList.add('glitch'); setTimeout(function () { g.classList.remove('glitch'); }, 90 + Math.random() * 120); } }, 1500 + i * 400); }); }
  function main(rm) {
    if (rm) return null;
    var tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
    tl.from('.hero .hl > .gl', { yPercent: 115, duration: 1, stagger: .14 }, 0);
    tl.fromTo('[data-hero]:not(.hl)', { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .9, stagger: .1 }, .35);
    tl.from('.hud', { x: 60, opacity: 0, duration: 1.1 }, .5);
    tl.add(function () { Core.sfx.pop(); $$('.hero .gl').forEach(function (g) { g.classList.add('glitch'); setTimeout(function () { g.classList.remove('glitch'); }, 260); }); }, .9);
    glitch();
    gsap.to('.mega', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    Core.marquee($('.marquee'), 30);
    gsap.from('.pipe', { y: 80, opacity: 0, duration: 1.2, scrollTrigger: { trigger: '.pipe', start: 'top 92%', once: true } });
    gsap.from('.cta .hl > .gl', { yPercent: 115, duration: 1.1, stagger: .15, scrollTrigger: { trigger: '.cta', start: 'top 70%', once: true } });
    // feed ticks by itself in the hero so it feels alive in the first seconds
    var msgs = ['Inbound: Imogen from Pryce Physio (score 62)', 'Nudge queued for Marcus at Tallow & Thread', 'Reply from Iris at Foxglove Dental', 'Meeting booked: Theo at Brandt Fabrication', 'Intro drafted for Wren at Tavares Architecture', 'Closed politely: Oskar at Lind Cycle Works'], mi = 0, fe = $('#feed');
    setInterval(function () { if (!fe || document.hidden) return; var li = document.createElement('li'); li.className = 'new'; li.textContent = 'live: ' + msgs[mi++ % msgs.length]; fe.prepend(li); while (fe.children.length > 5) fe.lastChild.remove(); $$('li', fe).forEach(function (x, i) { if (i) x.classList.remove('new'); }); }, 2600);
    return tl;
  }
  Core.start({ pre: pre, main: main, sfx: { kind: 'blip', root: 57, scale: [0, 3, 5, 7, 10] }, burst: { colors: ['#ff2bd6', '#00f0ff', '#b6ff3b', '#fff'], shape: 'line', size: 5, spread: 170 }, volume: .55, eggTitle: 'POWER SURGE', eggMsg: 'Every secret found. Grid overcharged.', onEgg: function () { document.documentElement.animate([{ filter: 'hue-rotate(0)' }, { filter: 'hue-rotate(360deg)' }], { duration: 3000 }); } });
})();

;(function(){if(!window.gsap||!window.ScrollTrigger||(window.Core&&Core.RM))return;document.querySelectorAll('.svc__i').forEach(function(el,i){gsap.from(el,{opacity:0,y:46,rotate:i%2?1.2:-1.2,duration:1,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 95%',once:true}})});})();
