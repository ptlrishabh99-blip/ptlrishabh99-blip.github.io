(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  Snd.voice = { wave: 'sine', base: 660, vol: .55 };
  /* hero mini sheet that fixes itself in a loop */
  var HR = [['  priya  SHARMA', 'priya@gmial.com', '5/3/24', 'india'], ['John Miller', 'john@yahoo.com', '2024-03-07', 'USA'], ['aiko TANAKA', 'aiko.t@outlook.com', 'Mar 9 2024', 'japan'], ['priya sharma', 'priya@gmail.com', '5 March 2024', 'IN'], ['Emma Clarke', '', '12th Mar 2024', 'u.k.']];
  var FX = [['Priya Sharma', 'priya@gmail.com', '2024-03-05', 'India'], ['John Miller', 'john@yahoo.com', '2024-03-07', 'United States'], ['Aiko Tanaka', 'aiko.t@outlook.com', '2024-03-09', 'Japan'], null, ['Emma Clarke', '', '2024-03-12', 'United Kingdom']];
  var ht = $('#htab');
  function drawHero(state) {
    var h = '<thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Country</th></tr></thead><tbody>';
    HR.forEach(function (r, i) { var dup = i === 3 && state[i] > 0; h += '<tr class="' + (dup ? 'dup' : '') + '">' + r.map(function (v, c) { var fixed = state[i] > c && FX[i]; var val = fixed ? FX[i][c] : v, cl = ''; if (fixed && FX[i][c] !== v) cl = 'fx'; if (i === 4 && c === 1 && state[i] > c) { cl = 'fl'; val = '— missing'; } return '<td class="' + cl + '">' + (val || '&nbsp;') + '</td>'; }).join('') + '</tr>'; });
    ht.innerHTML = h + '</tbody>';
  }
  var hstate = HR.map(function () { return 0; }); drawHero(hstate);
  var hrun = 0;
  function heroLoop() {
    if (Core.RM) { hstate = hstate.map(function () { return 4; }); drawHero(hstate); $('#hfix').textContent = '9 / 9 fixed'; return; }
    hstate = HR.map(function () { return 0; }); drawHero(hstate); var n = 0, total = 9, steps = [];
    HR.forEach(function (_, i) { for (var c = 1; c <= 4; c++) steps.push([i, c]); });
    $('#hfix').textContent = '0 / ' + total + ' fixed'; var k = 0;
    var iv = setInterval(function () {
      if (k >= steps.length) { clearInterval(iv); $('#hfix').textContent = total + ' / ' + total + ' fixed ✓'; Snd.win(); setTimeout(heroLoop, 3600); return; }
      var s = steps[k++]; hstate[s[0]] = s[1]; drawHero(hstate); var fixedNow = $$('#htab td.fx').length + $$('#htab td.fl').length + $$('#htab tr.dup').length; $('#hfix').textContent = Math.min(total, fixedNow) + ' / ' + total + ' fixed'; if (s[1] === 1) Snd.tick(s[0]);
    }, 150);
  }
  Core.start({
    duration: 1.0,
    main: function (rm) {
      Kit.counters(); Kit.services();
      if (rm) { document.body.classList.remove('is-loading'); heroLoop(); $$('.co').forEach(function (c) { c.style.opacity = 1; }); $$('.spec__steps li').forEach(function (l) { l.classList.add('in'); }); return; }
      /* boot: sheet is drawn, counter runs */
      var o = { v: 0 }, tl = gsap.timeline();
      gsap.set(['#bx', '#bl', '#bc', '#bd'], { drawSVG: '0%' });
      tl.to(['#bx', '#bc'], { drawSVG: '100%', duration: .9, ease: 'power2.inOut' }, 0)
        .to(['#bl', '#bd'], { drawSVG: '100%', duration: .7, ease: 'power2.inOut' }, .2)
        .to(o, { v: 100, duration: 1.1, ease: 'power1.inOut', onUpdate: function () { $('#bs').textContent = Math.round(o.v) + '%'; } }, 0)
        .to('#bt', { duration: .8, scrambleText: { text: 'DRAFTING SHEET 08 · REV C', chars: '01+-/', speed: .8 } }, 0)
        .add(function () { Snd.tick(); }, .8)
        .to('.boot', { clipPath: 'inset(0 0 100% 0)', duration: .8, ease: 'expo.inOut' }, 1.2)
        .add(function () { document.body.classList.remove('is-loading'); }, 1.3)
        .set('#h1 .ln>span', { opacity: 1 }, 1.3)
        .from('#h1 .ln>span', { yPercent: 120, duration: 1.1, ease: 'expo.out', stagger: .14 }, 1.3)
        .from('[data-hero]', { y: 30, opacity: 0, duration: .9, ease: 'expo.out', stagger: .1 }, 1.7)
        .from('#dimp', { drawSVG: '0%', duration: 1, ease: 'power2.inOut' }, 2.1)
        .add(heroLoop, 2.0);
      /* hero parallax */
      gsap.to('.hero__r', { y: -50, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      Core.marquee($('.belt .marquee'), 26);
      /* the drawing: lines draw as you scroll, callouts fade in one by one */
      var paths = $$('#dw path, #dw rect');
      gsap.set(paths, { drawSVG: '0%' });
      var dt = gsap.timeline({ scrollTrigger: { trigger: '#dwg', start: 'top 75%', end: 'bottom 55%', scrub: .8 } });
      dt.to(paths, { drawSVG: '100%', stagger: .08, ease: 'none', duration: 1 }, 0);
      $$('.co').forEach(function (c, i) {
        gsap.set(c.querySelector('path'), { drawSVG: '0%' });
        dt.to(c, { opacity: 1, duration: .2, onStart: function () { Snd.tick(i); } }, 1.1 + i * .2).to(c.querySelector('path'), { drawSVG: '100%', duration: .4 }, 1.1 + i * .2);
      });
      $$('.spec__steps li').forEach(function (l) { ScrollTrigger.create({ trigger: l, start: 'top 75%', onEnter: function () { l.classList.add('in'); Snd.tick(2); } }); gsap.from(l, { opacity: 0, x: 40, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: l, start: 'top 88%', once: true } }); });
      /* cta circles */
      gsap.set(['#cc1', '#cc2', '#cc3'], { drawSVG: '0%' });
      gsap.to(['#cc1', '#cc2', '#cc3'], { drawSVG: '100%', duration: 2, ease: 'power2.inOut', stagger: .2, scrollTrigger: { trigger: '.cta', start: 'top 70%', once: true } });
      gsap.to('#cc2', { rotate: 360, transformOrigin: '50% 50%', duration: 40, repeat: -1, ease: 'none' });
      var cs = SplitText.create('#cta', { type: 'lines', mask: 'lines' }); gsap.from(cs.lines, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '#cta', start: 'top 82%', once: true } });
      $$('.plan').forEach(function (p, i) { gsap.from(p, { opacity: 0, y: 60, duration: 1, ease: 'expo.out', delay: i * .1, scrollTrigger: { trigger: '.plans__g', start: 'top 85%', once: true } }); });
      gsap.from('.wb', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.wb', start: 'top 92%', once: true } });
    }
  });
  var vw = $('#vw'), vid = $('#vid');
  function play() { vw.classList.add('playing'); vid.controls = true; Snd.duck(true); vid.muted = false; vid.play().catch(function () { }); }
  vw.addEventListener('click', function () { if (!vw.classList.contains('playing')) play(); });
  vid.addEventListener('pause', function () { Snd.duck(false); }); vid.addEventListener('play', function () { Snd.duck(true); }); vid.addEventListener('ended', function () { vw.classList.remove('playing'); vid.controls = false; Snd.duck(false); });
  /* hidden: G toggles the drafting grid; logo x4 fires the scanline */
  addEventListener('keydown', function (e) { if ((e.key === 'g' || e.key === 'G') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { document.body.classList.toggle('nogrid'); Kit.toast(document.body.classList.contains('nogrid') ? 'Grid off' : 'Grid on'); Snd.tick(); } });
  Kit.egg($('#mark'), 3, function () { Kit.toast('Sheet re-plotted.'); var s = $('#scan'); gsap.fromTo(s, { top: 0, opacity: 1 }, { top: innerHeight - 4, duration: 1.2, ease: 'power2.inOut', onComplete: function () { gsap.set(s, { opacity: 0 }); } }); Snd.whoosh(); });
})();
