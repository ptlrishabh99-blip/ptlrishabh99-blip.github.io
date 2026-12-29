(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  Snd.voice = { wave: 'square', base: 392, vol: .45 };
  var COLS = ['#ff3d8b', '#ffd400', '#2b3cff', '#2fe0b0', '#ff7a29', '#b79bff'];
  /* floating memphis shapes */
  var SVGS = [
    function (c) { return '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="' + c + '" stroke="#14110f" stroke-width="5"/></svg>'; },
    function (c) { return '<svg viewBox="0 0 100 100"><path d="M50 8 L94 88 L6 88Z" fill="' + c + '" stroke="#14110f" stroke-width="5" stroke-linejoin="round"/></svg>'; },
    function (c) { return '<svg viewBox="0 0 160 60"><path d="M6 30 q20 -30 40 0 t40 0 t40 0 t28 0" fill="none" stroke="#14110f" stroke-width="8" stroke-linecap="round"/><path d="M6 30 q20 -30 40 0 t40 0 t40 0 t28 0" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/></svg>'; },
    function (c) { return '<svg viewBox="0 0 100 100"><path d="M38 6h24v32h32v24H62v32H38V62H6V38h32z" fill="' + c + '" stroke="#14110f" stroke-width="5" stroke-linejoin="round"/></svg>'; },
    function (c) { return '<svg viewBox="0 0 100 50"><path d="M4 48a46 46 0 0 1 92 0z" fill="' + c + '" stroke="#14110f" stroke-width="5" stroke-linejoin="round"/></svg>'; },
    function (c) { return '<svg viewBox="0 0 120 60"><path d="M4 50 L24 10 L44 50 L64 10 L84 50 L104 10 L116 34" fill="none" stroke="#14110f" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path d="M4 50 L24 10 L44 50 L64 10 L84 50 L104 10 L116 34" fill="none" stroke="' + c + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>'; }
  ];
  var layer = $('#shapes'), shapes = [];
  var POS = [[3, 14, 90], [88, 8, 70], [46, 5, 110], [93, 48, 80], [74, 72, 120], [4, 70, 100], [28, 84, 80], [60, 88, 70], [50, 40, 54], [16, 40, 56]];
  POS.forEach(function (p, i) {
    var d = document.createElement('div'); d.className = 'sh'; d.style.cssText = 'left:' + p[0] + '%;top:' + p[1] + '%;width:' + p[2] + 'px'; d.innerHTML = SVGS[i % SVGS.length](COLS[i % COLS.length]); d.dataset.depth = (.2 + (i % 4) * .15).toFixed(2);
    d.addEventListener('click', function () { var r = d.getBoundingClientRect(); Kit.confetti(r.left + r.width / 2, r.top + r.height / 2, [COLS[i % COLS.length], '#14110f', '#fff'], 36); if (window.gsap) gsap.fromTo(d, { scale: .3 }, { scale: 1, duration: 1, ease: 'elastic.out(1,.35)' }); Snd.step(i); });
    layer.appendChild(d); shapes.push(d);
  });
  /* hero mini calendar */
  var hg = $('#hcg'); for (var i = 0; i < 28; i++) { hg.appendChild(document.createElement('i')); }
  function fillCard() { var cells = $$('#hcg i'); cells.forEach(function (c, i) { setTimeout(function () { if (Math.random() > .22) { c.style.background = COLS[(i * 7 + (i >> 2)) % COLS.length]; c.classList.add('on'); } Snd.tick(i % 7); }, i * 55); }); }

  Core.start({
    duration: 1.0,
    cursor: false,
    main: function (rm) {
      Kit.counters(); Kit.services();
      if (rm) { document.body.classList.remove('is-loading'); fillCard(); return; }
      /* loader: bubbles pop, counter climbs */
      var bub = $('.pop__c');
      for (var i = 0; i < 14; i++) { var b = document.createElement('i'), s = 60 + Math.random() * 220; b.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + Math.random() * 100 + '%;top:' + Math.random() * 100 + '%;background:' + COLS[i % COLS.length]; bub.appendChild(b); }
      var o = { v: 0 }, tl = gsap.timeline();
      tl.to('.pop__c i', { scale: 1, duration: .5, ease: 'back.out(2.5)', stagger: .05 }, 0)
        .to(o, { v: 100, duration: 1.2, ease: 'power2.inOut', onUpdate: function () { $('#pt').textContent = Math.round(o.v); } }, 0)
        .add(function () { Snd.tick(); }, .7)
        .to('.pop__t', { scale: 1.2, duration: .25, ease: 'back.out(3)' }, 1.2)
        .to('.pop', { clipPath: 'circle(0% at 50% 50%)', duration: .8, ease: 'expo.inOut' }, 1.45)
        .add(function () { document.body.classList.remove('is-loading'); }, 1.5)
        .set('#h1 .b', { opacity: 1 }, 1.5)
        .from('#h1 .b', { yPercent: 130, rotate: function (i) { return i % 2 ? 12 : -12 }, duration: 1, ease: 'back.out(1.8)', stagger: .12 }, 1.5)
        .from('.sh', { scale: 0, rotate: 180, duration: 1.1, ease: 'elastic.out(1,.5)', stagger: { each: .07, from: 'random' } }, 1.7)
        .from('[data-hero]:not(#hcard)', { y: 30, opacity: 0, duration: .9, ease: 'back.out(1.6)', stagger: .1 }, 2.1)
        .from('#hcard', { y: 160, rotate: 18, opacity: 0, duration: 1.2, ease: 'back.out(1.4)' }, 1.9)
        .add(fillCard, 2.6);
      /* shapes parallax with pointer + scroll */
      addEventListener('pointermove', function (e) { var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; shapes.forEach(function (s) { var d = +s.dataset.depth; gsap.to(s, { x: x * 120 * d, y: y * 120 * d, duration: 1.2, ease: 'power3' }); }); });
      gsap.to('.hero__card', { y: -60, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      /* ribbons ride scroll speed */
      Core.marquee($('.rib--a .marquee'), 24); Core.marquee($('.rib--b .marquee'), 30, true);
      /* engine: idea splits into chips, scrubbed */
      var stage = $('#stage'), chips = $$('.chip', stage), idea = $('#idea'), rays = $('.rays', stage);
      var ang = chips.map(function (c, i) { return -90 + i * 60; });
      chips.forEach(function (c) { gsap.set(c, { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 }); c.style.setProperty('--c', c.dataset.c); });
      gsap.matchMedia().add('(min-width: 1px)', function () {
        var R = function () { return Math.min(stage.clientWidth, stage.clientHeight) * .4; };
        var tl2 = gsap.timeline({ defaults: { ease: 'back.out(1.6)' }, scrollTrigger: { trigger: '.engine', start: 'top top', end: 'bottom bottom', scrub: .7, invalidateOnRefresh: true } });
        tl2.from(idea, { scale: .2, rotate: -40, duration: .5 }, 0)
           .to(idea, { rotate: 8, duration: 1.4, ease: 'none' }, .5);
        chips.forEach(function (c, i) { var a = ang[i] * Math.PI / 180; tl2.to(c, { x: function () { return Math.cos(a) * R() }, y: function () { return Math.sin(a) * R() }, scale: 1, opacity: 1, rotate: (i % 2 ? 4 : -4), duration: .6 }, 1 + i * .22); });
        tl2.to({}, { duration: .6 });
        tl2.to(stage, { rotate: 12, duration: 1.2, ease: 'none' }, 1); tl2.to(chips, { rotate: -12, duration: 1.2, ease: 'none' }, 1);
      });
      ScrollTrigger.create({ trigger: '.engine', start: 'top top', end: 'bottom bottom', onUpdate: function (s) { var i = s.progress < .22 ? 0 : s.progress < .5 ? 1 : 2; $$('#esteps li').forEach(function (l, k) { l.classList.toggle('on', k === i) }); } });
      /* tiles pop in */
      $$('.tile').forEach(function (t, i) { gsap.from(t, { y: 140, rotate: (i % 2 ? 8 : -8), scale: .8, opacity: 0, duration: 1.1, ease: 'back.out(1.7)', scrollTrigger: { trigger: t, start: 'top 92%', once: true } }); });
      $$('.plan').forEach(function (t, i) { gsap.from(t, { y: 120, opacity: 0, duration: 1, ease: 'back.out(1.5)', delay: i * .08, scrollTrigger: { trigger: '.plans__g', start: 'top 85%', once: true } }); });
      var ct = SplitText.create('#cta span:first-child', { type: 'chars' }); gsap.from(ct.chars, { yPercent: 120, rotate: 20, opacity: 0, duration: .8, ease: 'back.out(2)', stagger: .04, scrollTrigger: { trigger: '#cta', start: 'top 85%', once: true } });
      gsap.from('#cta .hl', { scale: 0, rotate: -20, duration: 1, ease: 'elastic.out(1,.45)', scrollTrigger: { trigger: '#cta', start: 'top 80%', once: true } });
      /* calendar head cards tilt on scroll */
      gsap.from('.zc', { y: 100, rotate: -1.5, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.zc', start: 'top 92%', once: true } });
    }
  });
  /* video */
  var vw = $('#vw'), vid = $('#vid');
  function play() { vw.classList.add('playing'); vid.controls = true; Snd.duck(true); vid.muted = false; vid.play().catch(function () { }); }
  vw.addEventListener('click', function () { if (!vw.classList.contains('playing')) play(); });
  vid.addEventListener('pause', function () { Snd.duck(false); }); vid.addEventListener('play', function () { Snd.duck(true); }); vid.addEventListener('ended', function () { vw.classList.remove('playing'); vid.controls = false; Snd.duck(false); });
  /* hidden: logo x3 = rainbow party */
  Kit.egg($('#logo'), 3, function () { Kit.toast('Party mode!'); var r = $('#logo').getBoundingClientRect(); Kit.confetti(r.left + 40, r.top + 20, COLS, 150); shapes.forEach(function (s, i) { gsap.to(s, { rotate: '+=360', duration: 1.2, ease: 'power3.out', delay: i * .05 }); }); });
})();
