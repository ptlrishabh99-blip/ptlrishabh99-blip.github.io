(function () {
  var $ = Core.$, $$ = Core.$$;
  /* loader */
  /* hero mini conversation loops */
  function heroChat() {
    var box = $('#heroChat'); if (!box) return;
    var script = [['me', 'Do you ship to Cork?'], ['bot', 'Yes! We deliver to Ireland in 3–5 working days, with a plant passport included.', 'Source · International delivery · 91%'], ['me', 'It arrived damaged 😞'], ['bot', 'I am so sorry. Send a photo and your order number within 7 days and we will replace it or refund you.', 'Source · Arrival guarantee · 88%'], ['me', 'Do you sell tractors?'], ['bot', 'I am not sure I have that, so I will not guess. Want me to pass you to a person?', 'Handing over, with a summary']], i = 0;
    function step() {
      if (!document.body.contains(box)) return; var s = script[i % script.length]; if (i % script.length === 0) box.innerHTML = '';
      var d = document.createElement('div'); d.className = 'hb ' + s[0]; d.innerHTML = s[1] + (s[2] ? '<small>' + s[2] + '</small>' : ''); box.appendChild(d);
      if (!Core.RM) gsap.from(d, { opacity: 0, y: 20, scale: .9, duration: .6, ease: 'back.out(2)' }); while (box.scrollHeight > box.clientHeight + 4 && box.children.length > 1) box.firstChild.remove();
      i++; setTimeout(step, s[0] === 'me' ? 1100 : 2400);
    }
    setTimeout(step, 1000);
  }
  function bubbles() {
    var wrap = $('#bubbles'); if (!wrap) return; var cols = ['#b9a6ff', '#ffc2a6', '#a9ecd4', '#a8d4ff', '#ffb3dc'], n = innerWidth < 700 ? 8 : 16;
    for (var i = 0; i < n; i++) { var b = document.createElement('i'); b.className = 'bb'; var sz = 36 + Math.random() * 90; b.style.cssText = 'width:' + sz + 'px;height:' + sz + 'px;left:' + Math.random() * 94 + '%;top:' + Math.random() * 90 + '%;--c:' + cols[i % cols.length]; wrap.appendChild(b); wrap.style.pointerEvents = 'auto'; gsap.to(b, { y: -30 - Math.random() * 60, x: (Math.random() - .5) * 60, duration: 3 + Math.random() * 4, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: Math.random() * 2 }); }
    wrap.addEventListener('click', function (e) { var b = e.target.closest('.bb'); if (!b) return; var r = b.getBoundingClientRect(); Core.burst(r.left + r.width / 2, r.top + r.height / 2, 14, { shape: 'dot', colors: [b.style.getPropertyValue('--c'), '#fff'], spread: 90 }); Core.sfx.pop(); gsap.to(b, { scale: 0, opacity: 0, duration: .25, onComplete: function () { b.remove(); if (!wrap.children.length) Core.toast('All popped', 'Satisfying, wasn\'t it?'); } }); });
  }
  function pre() {
    var lis = $$('.blist li'), on = -1, sc = $$('#stack > div');
    function set(i) { if (i === on) return; on = i; lis.forEach(function (l, k) { l.classList.toggle('on', k === i); }); sc.forEach(function (c, k) { gsap.to(c, { opacity: k <= i ? 1 : 0, y: k <= i ? 0 : 40, scale: k <= i ? 1 : .94, duration: .7, ease: 'back.out(1.6)' }); }); $$('.mb i').forEach(function (b) { if (i === 1) gsap.fromTo(b, { opacity: 0 }, { opacity: 1, duration: .8 }); }); if (i > 0) Core.sfx.pop(); }
    gsap.set(sc, { opacity: 0 });
    if (innerWidth > 1000) ScrollTrigger.create({ trigger: '.beats', start: 'top top', end: '+=' + innerHeight * 2.2, pin: '.beats__pin', scrub: true, onUpdate: function (s) { set(Math.min(3, Math.floor(s.progress * 4))); } });
    else lis.forEach(function (l, i) { ScrollTrigger.create({ trigger: l, start: 'top 75%', onEnter: function () { set(i); } }); });
    set(0);
  }
  function main(rm) {
    heroChat(); if (rm) return null;
    var tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
    tl.from('.hero .hl > .fl', { yPercent: 115, duration: 1.2, stagger: .14 }, 0);
    tl.fromTo('[data-hero]:not(.hl)', { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 1, stagger: .1 }, .3);
    tl.from('.phone', { y: 80, rotate: 6, opacity: 0, duration: 1.4 }, .4);
    tl.from('.float', { scale: 0, duration: 1, stagger: .15, ease: 'elastic.out(1,.5)' }, 1);
    tl.add(function () { Core.sfx.pop(); }, .9);
    gsap.to('.b1', { yPercent: 25, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1 } });
    gsap.to('.b2', { yPercent: -35, xPercent: -10, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1 } });
    gsap.to('.hero__chat', { y: -50, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    Core.marquee($('.marquee'), 34, true);
    gsap.from('.hush', { y: 80, opacity: 0, duration: 1.3, scrollTrigger: { trigger: '.hush', start: 'top 92%', once: true } });
    gsap.from('.cta .hl > .fl', { yPercent: 115, duration: 1.2, stagger: .15, scrollTrigger: { trigger: '.cta', start: 'top 70%', once: true } });
    bubbles();
    // aurora follows the pointer a touch
    if (Core.FINE) { var q1 = gsap.quickTo('.b4', 'x', { duration: 2 }), q2 = gsap.quickTo('.b4', 'y', { duration: 2 }); addEventListener('pointermove', function (e) { q1((e.clientX / innerWidth - .5) * 120); q2((e.clientY / innerHeight - .5) * 120); }, { passive: true }); }
    return tl;
  }
  Core.start({ pre: pre, main: main, sfx: { kind: 'glass', root: 69, scale: [0, 2, 4, 7, 9] }, burst: { colors: ['#6a4cff', '#ff7a59', '#a9ecd4', '#b9a6ff', '#ffb3dc'], shape: 'dot', size: 11, spread: 150 }, volume: .5, eggTitle: 'Pure joy', eggMsg: 'Every hidden detail found.', onEgg: function () { $$('.aurora i').forEach(function (b) { gsap.fromTo(b, { scale: 1 }, { scale: 1.4, duration: 1, yoyo: true, repeat: 1 }); }); } });
})();

;(function(){if(!window.gsap||!window.ScrollTrigger||(window.Core&&Core.RM))return;document.querySelectorAll('.svc__i').forEach(function(el,i){gsap.from(el,{opacity:0,y:46,rotate:i%2?1.2:-1.2,duration:1,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 95%',once:true}})});})();
