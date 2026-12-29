(function () {
  var $ = Core.$, $$ = Core.$$;
  function heroChart() {
    var p = $('#hLine'), a = $('#hArea'), d = $('#hDot'), N = 60, pts = [], s = 7;
    for (var i = 0; i < N; i++) { s = (s * 9301 + 49297) % 233280; var r = s / 233280; pts.push(150 - i * 1.15 - Math.sin(i / 4.2) * 26 + (r - .5) * 28 - (i === 22 ? 44 : 0) + (i === 41 ? 38 : 0)); }
    var X = function (i) { return i / (N - 1) * 1200; }, dd = pts.map(function (y, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Math.max(12, Math.min(208, y)).toFixed(1); }).join('');
    p.setAttribute('d', dd); a.setAttribute('d', dd + 'L1200 220L0 220Z'); d.setAttribute('cx', 1200); d.setAttribute('cy', Math.max(12, pts[N - 1]));
  }
  function pre() {
    // how pinned
    var steps = $$('.step'), on = -1;
    function setStep(i) { if (i === on) return; on = i; steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); }); var g = ['#gConnect', '#gGrid', '#gAsk']; g.forEach(function (id, k) { gsap.to(id, { autoAlpha: k === i ? 1 : 0, scale: k === i ? 1 : .94, transformOrigin: '50% 50%', duration: .6, ease: 'power3.out' }); }); if (i === 1) gsap.fromTo('#gGrid .bar', { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .8, stagger: .1, ease: 'back.out(2)' }); if (i === 2) gsap.from('#gAsk rect', { scaleX: 0, transformOrigin: '0 50%', duration: .8, stagger: .08, ease: 'expo.out' }); if (on > 0) Core.sfx.pop(); }
    gsap.set('#gGrid,#gAsk', { autoAlpha: 0 });
    if (innerWidth > 1000) ScrollTrigger.create({ trigger: '.how', start: 'top top', end: '+=' + innerHeight * 2.2, pin: '.how__pin', scrub: true, onUpdate: function (s) { setStep(Math.min(2, Math.floor(s.progress * 3))); } });
    else steps.forEach(function (s, i) { ScrollTrigger.create({ trigger: s, start: 'top 70%', onEnter: function () { setStep(i); } }); });
    setStep(0);
  }
  function main(rm) {
    heroChart();
    if (rm) return null;
    var tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
    tl.from('.hero .hl', { yPercent: 115, duration: 1.2, stagger: .12 }, 0);
    tl.from('.hero .eyebrow', { opacity: 0, y: 14, duration: .8 }, .15);
    tl.fromTo('[data-hero]:not(.hl)', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, stagger: .12 }, .5);
    tl.fromTo('#hLine', { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.8, ease: 'power3.inOut' }, .5);
    tl.from('#hArea', { opacity: 0, duration: 1.4 }, 1);
    tl.from('#hDot', { scale: 0, transformOrigin: '50% 50%', duration: .8, ease: 'back.out(4)' }, 2);
    tl.add(function () { Core.sfx.pop(); }, 2.1);
    // hero parallax: giant word drifts
    gsap.to('.mega', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__chart', { y: -60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    // marquee
    Core.marquee($('.marquee'), 36);
    // demo section: dashboard lifts in
    gsap.from('.dash', { y: 90, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.dash', start: 'top 92%', once: true, onEnter: function () { setTimeout(function () { PlinthDemo.draw(true); }, 150); } } });
    // CTA words
    gsap.from('.cta .hl', { yPercent: 110, duration: 1.3, stagger: .15, ease: 'expo.out', scrollTrigger: { trigger: '.cta', start: 'top 70%', once: true } });
    gsap.to('.logo .dotmark', { y: -4, repeat: -1, yoyo: true, duration: .9, ease: 'sine.inOut' });
    return tl;
  }
  Core.start({ pre: pre, main: main, sfx: { kind: 'soft', root: 69, scale: [0, 2, 4, 7, 9] }, burst: { colors: ['#e5321a', '#0b0b0b', '#f0eee7', '#ff7a5c'], shape: 'square', size: 9 }, volume: .5, eggTitle: 'Every dot, found', eggMsg: 'Plinth salutes your attention to detail.', onEgg: function () { document.documentElement.style.setProperty('--red', 'oklch(70% .22 145)'); setTimeout(function () { document.documentElement.style.setProperty('--red', 'oklch(60% .245 29)'); }, 6000); } });
})();

;(function(){var r=document.documentElement;addEventListener('pointermove',function(e){document.body.style.setProperty('--mx',e.clientX+'px');document.body.style.setProperty('--my',e.clientY+'px');document.body.style.setProperty('--mx-n',(e.clientX/innerWidth).toFixed(3))},{passive:true})})();

;(function(){if(!window.gsap||!window.ScrollTrigger||(window.Core&&Core.RM))return;document.querySelectorAll('.svc__i').forEach(function(el,i){gsap.from(el,{opacity:0,y:46,rotate:i%2?1.2:-1.2,duration:1,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 95%',once:true}})});})();
