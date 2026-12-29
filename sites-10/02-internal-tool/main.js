(function () {
  var $ = Core.$, $$ = Core.$$;
  function boot() {
    var el = $('#boot'), lines = ['> BINWORKS v2.6', '> counting bins ........ ok', '> waking forklift ...... ok', '> calibrating shout .... LOUD', '> ready.'], i = 0;
    (function nx() { if (i < lines.length && $('.loader')) { el.textContent += lines[i++] + '\n'; setTimeout(nx, 190); } })();
  }
  boot();
  function fit() {
    $$('.mega,.mega2').forEach(function (h) {
      var cs = getComputedStyle(h.parentElement), avail = h.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), max = 0;
      h.style.fontSize = '100px';
      $$('.ln', h).forEach(function (l) { var r = document.createRange(); r.selectNodeContents(l); max = Math.max(max, r.getBoundingClientRect().width); });
      h.style.fontSize = Math.min(innerWidth < 700 ? 130 : 280, 100 * avail / max * .985) + 'px';
    });
  }
  fit(); addEventListener('resize', fit); if (document.fonts) document.fonts.ready.then(fit);
  function pre() {
    var tr = $('.track'); if (!tr) return;
    if (innerWidth > 900) {
      var dist = function () { return tr.scrollWidth - innerWidth + 80; };
      gsap.to(tr, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top top', end: function () { return '+=' + (dist() + 300); }, pin: true, scrub: .5, invalidateOnRefresh: true } });
    }
  }
  function main(rm) {
    if (rm) return null;
    var tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
    tl.from('.hero .ln', { yPercent: 110, duration: 1, stagger: .12, rotate: 2 }, 0);
    tl.from('.hero .stripe', { scaleX: 0, transformOrigin: '0 50%', duration: 1.2 }, 0);
    tl.fromTo('[data-hero]:not(.ln)', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, stagger: .1 }, .45);
    tl.from('.sticker', { scale: 0, rotate: -40, duration: 1, ease: 'elastic.out(1,.5)' }, .9);
    tl.add(function () { Core.sfx.pop(); }, .9);
    gsap.to('.hero .stripe', { backgroundPositionX: '-200px', duration: 8, repeat: -1, ease: 'none' });
    gsap.to('.mega', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.sticker', { rotate: 8, y: 14, repeat: -1, yoyo: true, duration: 2.2, ease: 'sine.inOut' });
    Core.marquee($('.tape .marquee'), 26);
    gsap.from('.cta .ln', { yPercent: 110, duration: 1.1, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.cta', start: 'top 70%', once: true } });
    // glitch the hero on hover
    $$('.hero .ln').forEach(function (l) { l.addEventListener('pointerenter', function () { gsap.fromTo(l, { x: -6, skewX: 6 }, { x: 0, skewX: 0, duration: .5, ease: 'elastic.out(1,.3)' }); }); });
    gsap.from('.app', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.app', start: 'top 92%', once: true } });
    return tl;
  }
  Core.start({ pre: pre, main: main, sfx: { kind: 'clack', root: 48, scale: [0, 3, 5, 7, 10] }, burst: { colors: ['#c8ff00', '#ff4d00', '#111', '#fff'], shape: 'square', size: 11, spread: 150 }, volume: .6, eggTitle: 'BIN FULL OF CONFETTI', eggMsg: 'Warehouse party mode.', loadTime: 1.5 });
})();

;(function(){if(!window.gsap||!window.ScrollTrigger||(window.Core&&Core.RM))return;document.querySelectorAll('.svc__i').forEach(function(el,i){gsap.from(el,{opacity:0,y:46,rotate:i%2?1.2:-1.2,duration:1,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 95%',once:true}})});})();
