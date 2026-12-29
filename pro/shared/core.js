/* Shared motion toolkit for the concept sites (GSAP + ScrollTrigger + SplitText + Lenis).
   Everything that moves is gated behind prefers-reduced-motion. */
(function () {
  var W = window, D = document, html = D.documentElement;
  html.classList.add('js');
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (RM) html.classList.add('rm');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  var Core = W.Core = { RM: RM, FINE: FINE, lenis: null, mouse: { x: .5, y: .5, px: 0, py: 0 }, mm: null };
  var gsap = W.gsap;
  if (gsap) {
    gsap.registerPlugin(W.ScrollTrigger, W.SplitText, W.ScrambleTextPlugin, W.DrawSVGPlugin, W.CustomEase, W.Flip, W.MotionPathPlugin);
    Core.mm = gsap.matchMedia();
  }

  /* ---------- pointer (normalised, shared by shaders) ---------- */
  addEventListener('pointermove', function (e) {
    Core.mouse.x = e.clientX / innerWidth; Core.mouse.y = 1 - e.clientY / innerHeight;
    Core.mouse.px = e.clientX; Core.mouse.py = e.clientY; Core.moved = true;
  }, { passive: true });

  /* ---------- badges ---------- */
  Core.badges = function (brand) {
    var a = D.createElement('div'); a.className = 'concept-flag';
    a.textContent = 'Concept sample · fictional brand · placeholder content';
    var b = D.createElement('a'); b.className = 'back-gallery'; b.href = '../../index.html'; b.textContent = '← All concepts';
    D.body.appendChild(a); D.body.appendChild(b);
  };

  /* ---------- fragments of reusable motion ---------- */
  Core.lines = function (el, vars) {                     // returns a tween for use inside a timeline
    vars = vars || {};
    var s = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
    gsap.set(el, { visibility: 'visible' });
    return gsap.from(s.lines, Object.assign({ yPercent: 130, duration: 1.2, ease: 'expo.out', stagger: .09 }, vars));
  };
  Core.chars = function (el, vars) {
    vars = vars || {};
    var s = SplitText.create(el, { type: 'lines,chars', mask: 'lines', linesClass: 'split-line' });
    gsap.set(el, { visibility: 'visible' });
    return gsap.from(s.chars, Object.assign({ yPercent: 130, rotate: 8, duration: 1.1, ease: 'expo.out', stagger: .018 }, vars));
  };

  Core.marquee = function (el, speed, reverse) {
    var inner = el.querySelector('.marquee__in'); if (!inner || RM) return null;
    inner.innerHTML += inner.innerHTML;
    var tw = gsap.fromTo(inner, { xPercent: reverse ? -50 : 0 }, { xPercent: reverse ? 0 : -50, duration: speed || 40, ease: 'none', repeat: -1 });
    var dir = 1;
    if (Core.lenis) Core.lenis.on('scroll', function (e) {
      dir = e.direction || dir;
      gsap.to(tw, { timeScale: dir * (1 + Math.min(Math.abs(e.velocity) * .35, 6)), duration: .3, overwrite: true });
      gsap.to(tw, { timeScale: dir, duration: 1.2, delay: .3, overwrite: 'auto' });
    });
    return tw;
  };

  /* ---------- cursor ---------- */
  function cursor() {
    if (!FINE || RM) return;
    var c = D.createElement('div'); c.className = 'cur'; D.body.appendChild(c); html.classList.add('has-cursor');
    var xt = gsap.quickTo(c, 'x', { duration: .35, ease: 'power3' }), yt = gsap.quickTo(c, 'y', { duration: .35, ease: 'power3' });
    addEventListener('pointermove', function (e) { xt(e.clientX); yt(e.clientY); c.classList.add('on'); }, { passive: true });
    D.addEventListener('mouseleave', function () { c.classList.remove('on'); });
    D.addEventListener('pointerover', function (e) {
      var t = e.target.closest && e.target.closest('[data-cursor],a,button');
      c.className = 'cur on'; c.textContent = '';
      if (!t) return;
      var k = t.getAttribute('data-cursor');
      if (k) { var p = k.split(':'); c.classList.add(p[0] === 'txt' ? 'xl' : p[0]); if (p[0] === 'txt') { c.classList.add('txt'); c.textContent = p[1] || ''; } }
      else c.classList.add('big');
    });
  }

  /* ---------- magnetic + spotlight micro-interactions ---------- */
  function magnetic() {
    if (!FINE) return;
    D.querySelectorAll('[data-magnetic]').forEach(function (el) {
      var s = parseFloat(el.getAttribute('data-magnetic')) || .35, inner = el.querySelector('[data-magnetic-in]');
      var xt = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1,.5)' }), yt = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1,.5)' });
      var ix, iy; if (inner) { ix = gsap.quickTo(inner, 'x', { duration: .6, ease: 'elastic.out(1,.5)' }); iy = gsap.quickTo(inner, 'y', { duration: .6, ease: 'elastic.out(1,.5)' }); }
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        xt(dx * s); yt(dy * s); if (inner) { ix(dx * s * .5); iy(dy * s * .5); }
      });
      el.addEventListener('pointerleave', function () { xt(0); yt(0); if (inner) { ix(0); iy(0); } });
    });
  }
  function spotlight() {
    D.querySelectorAll('[data-spot]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- auto reveals ---------- */
  function reveals() {
    D.querySelectorAll('[data-split]:not([data-manual])').forEach(function (el) {
      var mode = el.getAttribute('data-split'), delay = parseFloat(el.getAttribute('data-delay')) || 0;
      SplitText.create(el, {
        type: mode === 'chars' ? 'lines,chars' : mode === 'words' ? 'lines,words' : 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
        onSplit: function (s) {
          gsap.set(el, { visibility: 'visible' });
          var targets = mode === 'chars' ? s.chars : mode === 'words' ? s.words : s.lines;
          return gsap.from(targets, { yPercent: 130, duration: 1.2, ease: 'expo.out', delay: delay, stagger: mode === 'chars' ? .016 : mode === 'words' ? .04 : .09,
            scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
        }
      });
    });
    D.querySelectorAll('[data-fade]:not([data-manual])').forEach(function (el) {
      gsap.from(el, { opacity: 0, y: 36, duration: 1.1, ease: 'expo.out', delay: parseFloat(el.getAttribute('data-delay')) || 0, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });
    D.querySelectorAll('[data-stagger]:not([data-manual])').forEach(function (el) {
      gsap.from(el.children, { opacity: 0, y: 48, duration: 1.1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    D.querySelectorAll('[data-parallax]').forEach(function (el) {
      var v = parseFloat(el.getAttribute('data-parallax')) || .15;
      gsap.fromTo(el, { yPercent: -v * 100 }, { yPercent: v * 100, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    D.querySelectorAll('[data-clip]').forEach(function (el) {            // image/panel unveil
      gsap.fromTo(el, { clipPath: 'inset(12% 8% 12% 8% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 30%', scrub: true } });
    });
  }

  function failsafe() {
    html.classList.add('ready');
    D.querySelectorAll('[data-split]').forEach(function (e) { e.style.visibility = 'visible'; });
  }

  /* ---------- boot ---------- */
  Core.start = function (o) {
    o = o || {};
    Core.badges();
    var go = function () {
      if (Core._started) return; Core._started = true;
      var lenis = null;
      if (!RM && W.Lenis && o.lenis !== false) {
        lenis = Core.lenis = new Lenis({ duration: o.duration || 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, wheelMultiplier: 1, touchMultiplier: 1.4 });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
        gsap.ticker.lagSmoothing(0);
        lenis.stop();
      }
      D.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (e) {
          var id = a.getAttribute('href'); if (id.length < 2) return; var t = D.querySelector(id); if (!t) return; e.preventDefault();
          if (lenis) lenis.scrollTo(t, { offset: o.anchorOffset || -20, duration: 1.6 }); else t.scrollIntoView();
        });
      });
      D.documentElement.style.setProperty('--p', 0);
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { html.style.setProperty('--p', s.progress.toFixed(4)); } });
      spotlight();
      var intro = null;
      Core.mm.add('(prefers-reduced-motion: no-preference)', function () {
        if (o.cursor !== false) cursor();
        magnetic();
        reveals();
        if (o.main) intro = o.main(false);
      });
      if (RM) { failsafe(); if (o.main) o.main(true); }   // reduced motion: static render, site decides what to simplify
      ScrollTrigger.refresh();
      var finish = function () { html.classList.add('ready'); if (lenis) lenis.start(); };
      if (intro && intro.then) intro.then(finish); else if (intro && intro.eventCallback) { intro.eventCallback('onComplete', finish); } else finish();
      setTimeout(function () { failsafe(); if (lenis) lenis.start(); }, 7000);
    };
    var fonts = (D.fonts && D.fonts.ready) ? D.fonts.ready : Promise.resolve();
    var loaded = D.readyState === 'complete' ? Promise.resolve() : new Promise(function (r) { addEventListener('load', r, { once: true }); });
    Promise.all([fonts, loaded]).then(go);
    setTimeout(go, 5000);
  };
})();
