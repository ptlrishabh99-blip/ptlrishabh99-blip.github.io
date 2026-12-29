/* Shared motion + feel toolkit for the five concept sites (GSAP, ScrollTrigger, SplitText, Lenis).
   Includes: loader, reveals, counters, magnetic, cursor, click bursts, synthesized UI sounds,
   background music toggle, secrets/easter eggs, scroll rewards, film player. */
(function () {
  var W = window, D = document, html = D.documentElement;
  html.classList.add('js');
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (RM) html.classList.add('rm');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var Core = W.Core = { RM: RM, FINE: FINE, lenis: null, mouse: { x: .5, y: .5, px: 0, py: 0 }, opt: {}, soundOn: false };
  var gsap = W.gsap;
  gsap.registerPlugin(W.ScrollTrigger, W.SplitText, W.ScrambleTextPlugin, W.DrawSVGPlugin, W.CustomEase, W.Flip);
  var $ = Core.$ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = Core.$$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  addEventListener('pointermove', function (e) { Core.mouse.x = e.clientX / innerWidth; Core.mouse.y = 1 - e.clientY / innerHeight; Core.mouse.px = e.clientX; Core.mouse.py = e.clientY; Core.moved = true; }, { passive: true });

  /* ================= SOUND ================= */
  var AC = null, master = null, lastTick = 0, combo = 0, comboT = 0;
  function ensureAC() {
    if (AC) return AC;
    try { AC = new (W.AudioContext || W.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .5; master.connect(AC.destination); } catch (e) { AC = null; }
    return AC;
  }
  function tone(f, dur, type, gain, o) {
    if (!Core.soundOn || !ensureAC()) return; o = o || {};
    var t = AC.currentTime + (o.delay || 0), osc = AC.createOscillator(), g = AC.createGain();
    osc.type = type || 'sine'; osc.frequency.setValueAtTime(f, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f * o.slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + (o.att || .006)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    var node = osc; if (o.lp) { var bq = AC.createBiquadFilter(); bq.type = 'lowpass'; bq.frequency.value = o.lp; osc.connect(bq); node = bq; }
    node.connect(g); g.connect(master); osc.start(t); osc.stop(t + dur + .05);
  }
  function nz(dur, gain, hp, o) {
    if (!Core.soundOn || !ensureAC()) return; o = o || {};
    var n = Math.floor(AC.sampleRate * dur), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, o.curve || 3);
    var s = AC.createBufferSource(); s.buffer = b; var f = AC.createBiquadFilter(); f.type = o.type || 'highpass'; f.frequency.value = hp || 2000;
    var g = AC.createGain(); g.gain.value = gain; s.connect(f); f.connect(g); g.connect(master); s.start(AC.currentTime + (o.delay || 0));
  }
  function mf(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  var S = Core.sfx = {
    cfg: function () { return Object.assign({ kind: 'soft', root: 64, scale: [0, 2, 4, 7, 9, 12, 14, 16] }, Core.opt.sfx || {}); },
    note: function (i) { var c = S.cfg(); var sc = c.scale; var oct = Math.floor(i / sc.length); return mf(c.root + sc[((i % sc.length) + sc.length) % sc.length] + 12 * oct); },
    tick: function () {
      var now = performance.now(); if (now - lastTick < 70) return; lastTick = now; var c = S.cfg(), f = S.note(Math.floor(Math.random() * 5) + 3);
      if (c.kind === 'clack') nz(.025, .12, 4000, { curve: 4 }); else if (c.kind === 'blip') tone(f, .06, 'square', .018, { lp: 2400 }); else if (c.kind === 'glass') tone(f * 2, .22, 'sine', .018); else tone(f, .12, c.kind === 'warm' ? 'triangle' : 'sine', .022);
    },
    pop: function () {
      clearTimeout(comboT); combo = Math.min(combo + 1, 14); comboT = setTimeout(function () { combo = 0; }, 1800);
      var c = S.cfg(), f = S.note(combo + 2);
      if (c.kind === 'clack') { nz(.05, .35, 1200, { curve: 5 }); tone(110 + combo * 9, .12, 'square', .08, { slide: .5, lp: 900 }); }
      else if (c.kind === 'blip') { tone(f, .09, 'square', .05, { lp: 3000 }); tone(f * 1.5, .12, 'sawtooth', .025, { delay: .045, lp: 3000 }); }
      else if (c.kind === 'glass') { tone(f * 2, .6, 'sine', .06); tone(f * 3.01, .45, 'sine', .025); tone(f * 4.2, .3, 'sine', .012); }
      else if (c.kind === 'warm') { tone(f, .5, 'triangle', .1); tone(f * 2, .25, 'sine', .03); }
      else { tone(f, .35, 'sine', .09); tone(f * 2, .15, 'sine', .03); nz(.02, .05, 5000); }
    },
    win: function () { var c = S.cfg(); [0, 2, 4, 6, 8].forEach(function (k, i) { var f = S.note(k + 3); var type = c.kind === 'clack' ? 'square' : c.kind === 'blip' ? 'square' : c.kind === 'warm' ? 'triangle' : 'sine'; tone(f, .5, type, .06, { delay: i * .07, lp: 3500 }); if (c.kind === 'glass') tone(f * 2, .7, 'sine', .03, { delay: i * .07 }); }); },
    whoosh: function () { nz(.5, .18, 700, { type: 'bandpass', curve: 1.5 }); tone(220, .5, 'sine', .03, { slide: 3 }); },
    err: function () { tone(180, .22, 'square', .05, { slide: .6, lp: 800 }); },
    send: function () { var f = S.note(6); tone(f, .12, 'sine', .06, { slide: 1.6 }); },
    recv: function () { var f = S.note(8); tone(f, .18, 'sine', .05); tone(f * 1.5, .22, 'sine', .04, { delay: .08 }); }
  };

  /* ---------- background music + toggle ---------- */
  var audio = null, vol = 0, volTween = null;
  function music() {
    if (audio) return audio; audio = new Audio(); audio.loop = true; audio.preload = 'auto'; audio.volume = 0;
    var base = Core.opt.music || 'assets/music', ogg = false;
    audio.src = base + (ogg ? '.ogg' : '.mp3'); return audio;
  }
  Core.musicTarget = function (v, dur) {
    var a = music(); if (volTween) volTween.kill(); var o = { v: a.volume };
    volTween = gsap.to(o, { v: v, duration: dur || 1.4, ease: 'power2.out', onUpdate: function () { a.volume = Math.max(0, Math.min(1, o.v)); }, onComplete: function () { if (v === 0) a.pause(); } });
  };
  Core.setSound = function (on) {
    Core.soundOn = on; var b = $('.snd'); if (b) { b.setAttribute('aria-pressed', on); b.classList.toggle('on', on); $('span', b).textContent = on ? 'Sound on' : 'Sound off'; }
    if (on) { ensureAC(); if (AC && AC.state === 'suspended') AC.resume(); var a = music(); var p = a.play(); if (p && p.catch) p.catch(function () { }); if (!Core.filmPlaying) Core.musicTarget(Core.opt.volume || .5, 2.2); S.win(); }
    else { Core.musicTarget(0, .6); }
    try { sessionStorage.setItem('snd-' + location.pathname, on ? '1' : '0'); } catch (e) { }
  };
  function sndButton() {
    var b = D.createElement('button'); b.className = 'snd'; b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Toggle background music and sound effects'); b.setAttribute('data-nosfx', '');
    b.innerHTML = '<b class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></b><span>Sound off</span>'; D.body.appendChild(b);
    b.addEventListener('click', function () { Core.setSound(!Core.soundOn); });
    setTimeout(function () { if (!Core.soundOn) b.classList.add('nudge'); }, 4200);
  }

  /* ---------- bursts, toasts, secrets ---------- */
  Core.burst = function (x, y, n, o) {
    if (RM) return; o = Object.assign({ colors: ['#fff'], shape: 'dot', spread: 120, size: 8 }, Core.opt.burst || {}, o || {}); n = n || 14;
    var wrap = D.createElement('div'); wrap.className = 'burst'; wrap.style.cssText = 'position:fixed;left:' + x + 'px;top:' + y + 'px;z-index:9996;pointer-events:none';
    D.body.appendChild(wrap);
    for (var i = 0; i < n; i++) {
      var p = D.createElement('i'); p.className = 'pt pt--' + o.shape; var a = Math.random() * Math.PI * 2, r = o.spread * (.45 + Math.random() * .7), sz = o.size * (.5 + Math.random());
      p.style.cssText = 'position:absolute;left:' + (-sz / 2) + 'px;top:' + (-sz / 2) + 'px;width:' + sz + 'px;height:' + (o.shape === 'line' ? sz * 2.4 : sz) + 'px;background:' + o.colors[i % o.colors.length] + ';' + (o.shape === 'dot' ? 'border-radius:50%;' : '') + (o.shape === 'star' ? 'clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);' : '');
      wrap.appendChild(p);
      p.animate([{ transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * r + 'px,' + (Math.sin(a) * r + 40) + 'px) rotate(' + (Math.random() * 540 - 270) + 'deg) scale(.1)', opacity: 0 }], { duration: 600 + Math.random() * 500, easing: 'cubic-bezier(.12,.7,.2,1)', fill: 'forwards' });
    }
    setTimeout(function () { wrap.remove(); }, 1400);
  };
  var toastEl = null, toastT;
  Core.toast = function (msg, sub) {
    if (!toastEl) { toastEl = D.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); D.body.appendChild(toastEl); }
    toastEl.innerHTML = '<b>' + msg + '</b>' + (sub ? '<span>' + sub + '</span>' : ''); toastEl.classList.remove('show'); void toastEl.offsetWidth; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  };
  var found = {};
  function secrets() {
    var els = $$('[data-secret]'); if (!els.length) return;
    els.forEach(function (el, i) {
      el.addEventListener('click', function (e) {
        var k = el.getAttribute('data-secret'); if (found[k]) { Core.toast('Already found', 'Nice memory.'); return; } found[k] = 1; var n = Object.keys(found).length;
        Core.burst(e.clientX, e.clientY, 26, { spread: 170 }); S.win();
        Core.toast('Secret ' + n + ' of ' + els.length + ' found', el.getAttribute('data-secret-msg') || 'Hidden detail unlocked.');
        el.classList.add('found'); if (n === els.length) setTimeout(function () { Core.egg(); }, 700);
      });
    });
  }
  Core.egg = function () {
    S.win(); Core.toast(Core.opt.eggTitle || 'You found everything', Core.opt.eggMsg || 'Enjoy the confetti.');
    var w = innerWidth, h = innerHeight; for (var i = 0; i < 7; i++) setTimeout(function () { Core.burst(w * (.15 + Math.random() * .7), h * (.2 + Math.random() * .4), 30, { spread: 260 }); }, i * 120);
    if (Core.opt.onEgg) Core.opt.onEgg();
  };
  function konami() { var seq = 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a'.split(','), pos = 0; addEventListener('keydown', function (e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k === seq[pos]) { pos++; if (pos === seq.length) { pos = 0; Core.egg(); } } else pos = k === seq[0] ? 1 : 0; }); }

  /* ---------- counters, tilt, text scramble ---------- */
  function counters() {
    $$('[data-count]').forEach(function (el) {
      var to = parseFloat(el.getAttribute('data-count')), dec = +(el.getAttribute('data-dec') || 0), pre = el.getAttribute('data-prefix') || '', suf = el.getAttribute('data-suffix') || '';
      var fmt = function (v) { return pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; };
      if (RM) { el.textContent = fmt(to); return; } el.textContent = fmt(0); var o = { v: 0 };
      ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: function () { gsap.to(o, { v: to, duration: 1.8, ease: 'expo.out', onUpdate: function () { el.textContent = fmt(o.v); }, onComplete: function () { gsap.fromTo(el, { scale: 1.12 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.4)' }); S.pop(); } }); } });
    });
  }
  function tilt() {
    if (!FINE || RM) return;
    $$('[data-tilt]').forEach(function (el) {
      var m = parseFloat(el.getAttribute('data-tilt')) || 8; var rx = gsap.quickTo(el, 'rotationX', { duration: .5, ease: 'power3' }), ry = gsap.quickTo(el, 'rotationY', { duration: .5, ease: 'power3' });
      gsap.set(el, { transformPerspective: 900 });
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * m); rx(-((e.clientY - r.top) / r.height - .5) * m); });
      el.addEventListener('pointerleave', function () { rx(0); ry(0); });
    });
  }
  function scramble() {
    $$('[data-scramble]').forEach(function (el) {
      var orig = el.textContent; el.addEventListener('pointerenter', function () { if (RM) return; gsap.to(el, { duration: .6, scrambleText: { text: orig, chars: el.getAttribute('data-scramble') || 'upperCase', speed: .6 } }); });
    });
  }

  /* ---------- cursor / magnetic / spotlight ---------- */
  function cursor() {
    if (!FINE || RM || Core.opt.cursor === false) return;
    var c = D.createElement('div'); c.className = 'cur'; D.body.appendChild(c); html.classList.add('has-cursor');
    var xt = gsap.quickTo(c, 'x', { duration: .3, ease: 'power3' }), yt = gsap.quickTo(c, 'y', { duration: .3, ease: 'power3' });
    addEventListener('pointermove', function (e) { xt(e.clientX); yt(e.clientY); c.classList.add('on'); }, { passive: true });
    D.addEventListener('mouseleave', function () { c.classList.remove('on'); });
    D.addEventListener('pointerover', function (e) {
      var t = e.target.closest && e.target.closest('[data-cursor],a,button,input,select,[role=button]'); c.className = 'cur on'; c.textContent = '';
      if (!t) return; var k = t.getAttribute && t.getAttribute('data-cursor');
      if (k) { c.classList.add('big'); if (k !== 'big') { c.classList.add('txt'); c.textContent = k; } } else c.classList.add('big');
    });
    D.addEventListener('pointerdown', function () { c.classList.add('down'); }); D.addEventListener('pointerup', function () { c.classList.remove('down'); });
  }
  function magnetic() {
    if (!FINE || RM) return;
    $$('[data-magnetic]').forEach(function (el) {
      var s = parseFloat(el.getAttribute('data-magnetic')) || .35, inner = $('[data-magnetic-in]', el);
      var xt = gsap.quickTo(el, 'x', { duration: .7, ease: 'elastic.out(1,.45)' }), yt = gsap.quickTo(el, 'y', { duration: .7, ease: 'elastic.out(1,.45)' }), ix, iy;
      if (inner) { ix = gsap.quickTo(inner, 'x', { duration: .7, ease: 'elastic.out(1,.45)' }); iy = gsap.quickTo(inner, 'y', { duration: .7, ease: 'elastic.out(1,.45)' }); }
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); xt(dx * s); yt(dy * s); if (inner) { ix(dx * s * .5); iy(dy * s * .5); } });
      el.addEventListener('pointerleave', function () { xt(0); yt(0); if (inner) { ix(0); iy(0); } });
    });
    $$('[data-spot]').forEach(function (el) { el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }); });
  }

  /* ---------- universal press feedback + sfx wiring ---------- */
  function feel() {
    var sel = 'a,button,[role=button],.chip,.tag-click,[data-sfx]';
    D.addEventListener('pointerover', function (e) { var t = e.target.closest && e.target.closest(sel); if (t && !t.hasAttribute('data-nosfx') && (!e.relatedTarget || !t.contains(e.relatedTarget))) S.tick(); });
    D.addEventListener('pointerdown', function (e) {
      var t = e.target.closest && e.target.closest(sel); if (!t || t.hasAttribute('data-nosfx')) return;
      if (!RM) gsap.fromTo(t, { scale: .955 }, { scale: 1, duration: .55, ease: 'elastic.out(1,.4)', overwrite: false, clearProps: 'scale' });
    });
    D.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest(sel); if (!t || t.hasAttribute('data-nosfx')) return; S.pop();
      if (t.hasAttribute('data-burst') || t.classList.contains('btn')) Core.burst(e.clientX, e.clientY, 12);
    });
    var logo = $('[data-logo]'), n = 0, nt; if (logo) logo.addEventListener('click', function () { n++; clearTimeout(nt); nt = setTimeout(function () { n = 0; }, 900); if (n >= 5) { n = 0; Core.egg(); } });
  }

  /* ---------- reveals ---------- */
  function reveals() {
    $$('[data-split]:not([data-manual])').forEach(function (el) {
      var mode = el.getAttribute('data-split'), delay = parseFloat(el.getAttribute('data-delay')) || 0;
      SplitText.create(el, { type: mode === 'chars' ? 'lines,chars' : mode === 'words' ? 'lines,words' : 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
        onSplit: function (s) { gsap.set(el, { visibility: 'visible' }); var t = mode === 'chars' ? s.chars : mode === 'words' ? s.words : s.lines;
          return gsap.from(t, { yPercent: 130, rotate: mode === 'chars' ? 6 : 0, duration: 1.15, ease: 'expo.out', delay: delay, stagger: mode === 'chars' ? .02 : mode === 'words' ? .045 : .09, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }); } });
    });
    $$('[data-fade]:not([data-manual])').forEach(function (el) { gsap.from(el, { opacity: 0, y: 40, duration: 1.1, ease: 'expo.out', delay: parseFloat(el.getAttribute('data-delay')) || 0, scrollTrigger: { trigger: el, start: 'top 92%', once: true } }); });
    $$('[data-stagger]:not([data-manual])').forEach(function (el) { gsap.from(el.children, { opacity: 0, y: 56, scale: .97, duration: 1.1, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }); });
    $$('[data-parallax]').forEach(function (el) { var v = parseFloat(el.getAttribute('data-parallax')) || .15; gsap.fromTo(el, { yPercent: -v * 100 }, { yPercent: v * 100, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    $$('[data-clip]').forEach(function (el) { gsap.fromTo(el, { clipPath: 'inset(10% 6% 10% 6% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 35%', scrub: true } }); });
    $$('[data-reward]').forEach(function (el) {
      ScrollTrigger.create({ trigger: el, start: 'top 60%', once: true, onEnter: function () { var r = el.getBoundingClientRect(); Core.burst(innerWidth / 2, Math.max(120, r.top + 60), 22, { spread: 220 }); S.win(); Core.toast(el.getAttribute('data-reward'), el.getAttribute('data-reward-sub') || ''); } });
    });
  }
  Core.marquee = function (el, speed, reverse) {
    var inner = $('.marquee__in', el); if (!inner || RM) return null; inner.innerHTML += inner.innerHTML;
    var tw = gsap.fromTo(inner, { xPercent: reverse ? -50 : 0 }, { xPercent: reverse ? 0 : -50, duration: speed || 40, ease: 'none', repeat: -1 });
    var dir = 1; if (Core.lenis) Core.lenis.on('scroll', function (e) { dir = e.direction || dir; gsap.to(tw, { timeScale: dir * (1 + Math.min(Math.abs(e.velocity) * .35, 6)), duration: .3, overwrite: true }); gsap.to(tw, { timeScale: dir, duration: 1.2, delay: .3, overwrite: 'auto' }); });
    return tw;
  };

  /* ---------- film player ---------- */
  function films() {
    $$('.film').forEach(function (box) {
      var v = $('video', box), btn = $('.film__play', box); if (!v) return;
      function start() { box.classList.add('playing'); v.controls = true; v.muted = false; v.volume = 1; var p = v.play(); if (p && p.catch) p.catch(function () { v.muted = true; v.play(); }); }
      if (btn) btn.addEventListener('click', start); v.addEventListener('click', function () { if (!box.classList.contains('playing')) start(); });
      v.addEventListener('play', function () { Core.filmPlaying = true; if (Core.soundOn) Core.musicTarget(0, .5); });
      var back = function () { Core.filmPlaying = false; if (Core.soundOn) { var a = music(); a.play().catch(function () { }); Core.musicTarget(Core.opt.volume || .5, 1.2); } };
      v.addEventListener('pause', back); v.addEventListener('ended', function () { box.classList.remove('playing'); v.controls = false; back(); });
    });
  }

  /* ---------- fit-text: size a headline so its longest line fills its box ---------- */
  Core.fit = function () {
    $$('[data-fit]').forEach(function (h) {
      var max = parseFloat(h.getAttribute('data-fit')) || 260, min = parseFloat(h.getAttribute('data-fit-min')) || 30, avail = h.clientWidth, w = 0;
      h.style.fontSize = '100px'; $$('.fl', h).forEach(function (l) { l.style.whiteSpace = 'nowrap'; var r = D.createRange(); r.selectNodeContents(l); w = Math.max(w, r.getBoundingClientRect().width); });
      if (w) h.style.fontSize = Math.max(min, Math.min(max, 100 * avail / w * .985)) + 'px';
    });
  };
  addEventListener('resize', function () { Core.fit(); }); if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { Core.fit(); });
  D.addEventListener('DOMContentLoaded', function () { Core.fit(); });

  /* ---------- boot ---------- */
  Core.start = function (o) {
    o = Core.opt = o || {};
    var flag = D.createElement('div'); flag.className = 'concept-flag'; flag.textContent = 'Concept sample · fictional brand · simulated demo'; D.body.appendChild(flag);
    sndButton();
    var go = function () {
      if (Core._started) return; Core._started = true; var lenis = null;
      if (!RM && W.Lenis && o.lenis !== false) {
        lenis = Core.lenis = new Lenis({ duration: o.duration || 1.1, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, touchMultiplier: 1.4 });
        lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); lenis.stop();
      }
      $$('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function (e) { var id = a.getAttribute('href'); if (id.length < 2) return; var t = $(id); if (!t) return; e.preventDefault(); if (lenis) lenis.scrollTo(t, { offset: o.anchorOffset || -10, duration: 1.5 }); else t.scrollIntoView(); }); });
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { html.style.setProperty('--p', s.progress.toFixed(4)); } });
      secrets(); konami(); feel(); counters(); scramble(); films();
      var intro = null;
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', function () { cursor(); magnetic(); tilt(); if (o.pre) o.pre(); reveals(); if (o.main) intro = o.main(false); });
      if (RM) { fail(); if (o.main) o.main(true); }
      ScrollTrigger.refresh();
      var finish = function () { html.classList.add('ready'); if (lenis) lenis.start(); };
      var loader = $('.loader');
      var run = function () {
        if (!loader || RM) { finish(); if (intro && intro.play) intro.play(); return; }
        var n = $('#ldNum'), c = { v: 0 }; var tl = gsap.timeline();
        tl.to(c, { v: 100, duration: o.loadTime || 1.15, ease: 'power2.inOut', onUpdate: function () { if (n) n.textContent = String(Math.round(c.v)).padStart(3, '0'); } });
        tl.add(function () { loader.classList.add('out'); html.classList.add('ready'); if (intro && intro.play) intro.play(); if (lenis) lenis.start(); }, '>-0.05');
        tl.to(loader, { opacity: 0, duration: .01, delay: 1.1 }).add(function () { loader.remove(); });
      };
      run();
      setTimeout(function () { fail(); if (lenis) lenis.start(); if ($('.loader')) $('.loader').remove(); html.classList.add('ready'); }, 6500);
    };
    function fail() { $$('[data-split]').forEach(function (e) { e.style.visibility = 'visible'; }); }
    var fonts = (D.fonts && D.fonts.ready) ? D.fonts.ready : Promise.resolve();
    var loaded = D.readyState === 'complete' ? Promise.resolve() : new Promise(function (r) { addEventListener('load', r, { once: true }); });
    Promise.all([fonts, loaded]).then(go); setTimeout(go, 4000);
  };
})();
