(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  Snd.voice = { wave: 'triangle', base: 330, vol: .8 };

  /* ---------- hero shader: smoke + venetian-blind light ---------- */
  var FRAG = '\
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}\
  void main(){\
    vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;vec2 p=(uv-.5)*vec2(asp,1.);\
    float t=uTime*.07;\
    vec2 m=(uMouse-.5)*vec2(asp,1.);\
    float ang=-.42+(uMouse.x-.5)*.18;float c=cos(ang),s=sin(ang);vec2 q=vec2(c*p.x-s*p.y,s*p.x+c*p.y);\
    float slat=sin((q.y+t*.4)*95.+sin(q.x*3.+t)*.5);\
    float blinds=smoothstep(.15,.5,slat);\
    float cone=smoothstep(1.25,.0,length(vec2(q.x*.55,q.y+.0)-vec2(-.55+m.x*.4,.1+m.y*.2)));\
    vec2 w=p*2.2+vec2(t*2.,-t);\
    float sm=fbm(w+vec2(n(w*1.3+t*3.),n(w*1.1-t*2.))*1.2);\
    float beam=blinds*cone*cone*(.1+sm*1.5);\
    float fog=smoothstep(.2,.9,sm)*.28*(1.-uv.y*.5);\
    vec3 col=vec3(.93,.91,.86)*beam*.7+vec3(.5,.5,.52)*fog*.5;\
    float spot=exp(-length(p-m*.9)*3.2);col+=vec3(1.,.35,.22)*spot*.07*(.5+sm);\
    col*=1.-smoothstep(.5,1.1,length(p*vec2(.8,1.1)));\
    col+=(h(gl_FragCoord.xy+uTime)-.5)*.035;\
    gl_FragColor=vec4(col,1.);\
  }';
  var hero = Core.shader($('#blinds-gl'), FRAG, { scale: .5, still: 4, dpr: 1.1 });
  if (hero && Core.RM) hero.render();

  /* ---------- signal ticker ---------- */
  var SIG = ['Halden Cycles — price page changed, −$150 on two SKUs', 'Veyra — new job post: “Head of Retail Partnerships”', 'Sable Electric — review average +0.2 this week', 'Northline — homepage headline rewritten', 'Orla Mobility — warranty extended to 3 years', 'Tarn & Co — ad volume up 40% vs last Monday'];
  var ti = 0, tk = $('#tick');
  function nextSig() { if (!window.gsap || Core.RM) { tk.textContent = SIG[ti % SIG.length]; ti++; return; } gsap.to(tk, { duration: 1.1, scrambleText: { text: SIG[ti % SIG.length], chars: '▮▯01', speed: .7, revealDelay: .1 } }); ti++; Snd.tick(1); }
  setInterval(nextSig, 3600);

  /* ---------- 3D field ---------- */
  function field() {
    var cv = $('#fld'); if (!window.THREE || !cv) return null;
    var T = THREE, ren;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { cv.parentElement.classList.add('no-gl'); return null; }
    ren.setPixelRatio(Math.min(devicePixelRatio, 1.6)); ren.setClearColor(0x0a0a0a, 1);
    var sc = new T.Scene(); sc.fog = new T.Fog(0x0a0a0a, 7, 17);
    var cam = new T.PerspectiveCamera(42, 1, .1, 50);
    var g = new T.Group(); sc.add(g);
    var grid = new T.GridHelper(10, 20, 0x3a3a3a, 0x1c1c1c); grid.position.y = -2.6; g.add(grid);
    var rings = []; for (var i = 1; i <= 3; i++) { var rg = new T.Mesh(new T.RingGeometry(i * 1.6 - .01, i * 1.6, 96), new T.MeshBasicMaterial({ color: 0x555555, transparent: true, opacity: .35, side: T.DoubleSide })); rg.rotation.x = -Math.PI / 2; rg.position.y = -2.59; g.add(rg); rings.push(rg); }
    var M = DossierData.MK.bikes.B, nodes = [], labels = [], lab = $('#fl');
    var cols = M.map(function (b) { return b[1] });
    var nz = function (k, v) { var a = M.map(function (b) { return b[k] }), lo = Math.min.apply(0, a), hi = Math.max.apply(0, a); return (v - lo) / (hi - lo) };
    var fastest = 0; M.forEach(function (b, i) { if (i && b[5] > M[fastest][5]) fastest = i; }); if (fastest === 0) fastest = 1;
    M.forEach(function (b, i) {
      var x = (nz(1, b[1]) - .5) * 7, y = (nz(2, b[2]) - .5) * 4.2, z = (nz(5, b[5]) - .5) * 6;
      var us = i === 0, hot = i === fastest, col = us ? 0xffffff : hot ? 0xff4a2a : 0xb9b6ae;
      var m = new T.Mesh(new T.SphereGeometry(us ? .2 : .13, 24, 16), new T.MeshBasicMaterial({ color: col })); m.position.set(x, y, z); g.add(m);
      var halo = new T.Mesh(new T.RingGeometry(.28, .3, 48), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .6, side: T.DoubleSide })); halo.position.copy(m.position); g.add(halo);
      var pts = [new T.Vector3(x, y, z), new T.Vector3(x, -2.6, z)]; var ln = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: col, transparent: true, opacity: .35 })); g.add(ln);
      var dot = new T.Mesh(new T.CircleGeometry(.08, 16), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .5 })); dot.rotation.x = -Math.PI / 2; dot.position.set(x, -2.59, z); g.add(dot);
      nodes.push({ m: m, halo: halo, us: us, hot: hot, p: m.position });
      var d = document.createElement('span'); d.className = 'flab' + (hot ? ' hot' : ''); d.textContent = b[0] + (us ? ' · you' : ''); lab.appendChild(d); labels.push(d);
    });
    /* whitespace marker: wire torus at an under-populated corner */
    var gap = new T.Mesh(new T.TorusGeometry(.7, .012, 8, 80), new T.MeshBasicMaterial({ color: 0xff4a2a, transparent: true, opacity: 0 })); gap.position.set(-.4, .4, -1.9); gap.rotation.x = Math.PI / 2; g.add(gap);
    var gapl = document.createElement('span'); gapl.className = 'flab hot'; gapl.textContent = 'Whitespace'; gapl.style.opacity = 0; lab.appendChild(gapl);
    /* dust */
    var N = 500, pos = new Float32Array(N * 3); for (var k = 0; k < N; k++) { pos[k * 3] = (Math.random() - .5) * 16; pos[k * 3 + 1] = (Math.random() - .5) * 8; pos[k * 3 + 2] = (Math.random() - .5) * 16; }
    var dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(pos, 3)); var dust = new T.Points(dg, new T.PointsMaterial({ color: 0x777777, size: .03, transparent: true, opacity: .6 })); g.add(dust);
    var st = { p: 0, step: 0, tx: 0, ty: 0 }, vis = true, v3 = new T.Vector3();
    function size() { var r = cv.getBoundingClientRect(); ren.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.fov = r.width < 700 ? 58 : 42; cam.updateProjectionMatrix(); }
    size(); addEventListener('resize', size);
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }, { rootMargin: '100px' }).observe(cv);
    var t0 = performance.now();
    function frame() {
      requestAnimationFrame(frame); if (!vis || document.hidden) return;
      var t = (performance.now() - t0) / 1000, p = st.p;
      st.tx += (Core.mouse.x - .5 - st.tx) * .05; st.ty += (Core.mouse.y - .5 - st.ty) * .05;
      var ang = .5 + p * Math.PI * 1.5 + st.tx * .5 + Math.sin(t * .15) * .1, rad = 9.2 - Math.sin(p * Math.PI) * 2.2 - (p > .5 ? 0 : 0), hgt = 2.4 + Math.sin(p * Math.PI * 2) * 1.4 + st.ty * 1.4;
      cam.position.set(Math.sin(ang) * rad, hgt, Math.cos(ang) * rad); cam.lookAt(0, -.3, 0);
      var s = st.step; gap.material.opacity += ((s === 1 ? .95 : 0) - gap.material.opacity) * .08; gap.scale.setScalar(1 + Math.sin(t * 3) * .06);
      nodes.forEach(function (n, i) { var pulse = 1 + Math.sin(t * 2.4 + i) * .1; var target = (s === 2 && n.hot) ? 2.1 : (s === 3 && n.us) ? 1.8 : 1; n.m.scale.x += (target * pulse - n.m.scale.x) * .1; n.m.scale.y = n.m.scale.z = n.m.scale.x; n.halo.lookAt(cam.position); n.halo.scale.setScalar(1 + (t * .6 + i * .3) % 1 * .9); n.halo.material.opacity = .6 * (1 - (t * .6 + i * .3) % 1); });
      dust.rotation.y = t * .01;
      var w = cv.clientWidth, h = cv.clientHeight;
      nodes.forEach(function (n, i) { v3.copy(n.p); g.localToWorld(v3); v3.project(cam); var el = labels[i]; el.style.transform = 'translate(' + (v3.x * .5 + .5) * w + 'px,' + (-v3.y * .5 + .5) * h + 'px) translate(14px,-50%)'; el.style.opacity = (s === 1 ? .3 : 1); el.classList.toggle('dim', (s === 2 && !n.hot) || (s === 3 && !n.us && false)); });
      v3.copy(gap.position); g.localToWorld(v3); v3.project(cam); gapl.style.transform = 'translate(' + (v3.x * .5 + .5) * w + 'px,' + (-v3.y * .5 + .5) * h + 'px) translate(-30px,-60px)'; gapl.style.opacity = s === 1 ? 1 : 0;
      ren.render(sc, cam);
    }
    if (!Core.RM) frame(); else { st.p = .1; (function once() { cam.position.set(6, 3, 7); cam.lookAt(0, -.3, 0); ren.render(sc, cam); })(); }
    return st;
  }
  var F = field();

  /* ---------- boot ---------- */
  var bl = $('#blinds'); for (var i = 0; i < 12; i++) bl.appendChild(document.createElement('i'));
  Core.start({
    duration: 1.1,
    main: function (rm) {
      Kit.counters(); Kit.services();
      $$('.step').forEach(function (s) { s.style.transition = rm ? 'none' : ''; });
      if (rm) { document.body.classList.remove('is-loading'); $$('.manif__t .w').forEach(function (w) { w.style.opacity = 1 }); return; }
      /* title letters: split each word into chars for the kinetic lift */
      var splits = $$('#h1 .w').map(function (w) { return SplitText.create(w, { type: 'chars', charsClass: 'ch' }); });
      var tl = gsap.timeline();
      tl.add(function () { document.body.classList.add('is-loading'); })
        .to('#fileno', { duration: .9, scrambleText: { text: 'CASE FILE 0614', chars: '0123456789#', speed: .8 } }, 0)
        .from('.shutters__txt .serif', { yPercent: 40, opacity: 0, duration: .9, ease: 'expo.out' }, .1)
        .add(function () { Snd.tick(); }, .9)
        .to('.shutters__txt', { opacity: 0, duration: .35 }, 1.25)
        .to('#blinds i', { scaleY: 0, duration: .9, ease: 'expo.inOut', stagger: { each: .045, from: 'center' } }, 1.25)
        .add(function () { document.body.classList.remove('is-loading'); }, 1.3)
        .set('#h1 .w', { opacity: 1 }, 1.4).fromTo('#h1 .w', { yPercent: 115 }, { yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: .1 }, 1.45);
      splits.forEach(function (s) { tl.from(s.chars, { yPercent: 40, rotate: 6, opacity: 0, duration: .8, ease: 'back.out(2)', stagger: .018 }, 1.45); });
      tl.from('[data-hero]', { opacity: 0, y: 28, duration: 1, ease: 'expo.out', stagger: .12 }, 1.9);
      tl.add(function () { nextSig(); }, 2.2);
      /* manifesto words lit by scroll */
      var mf = SplitText.create('#manif', { type: 'words', wordsClass: 'w' });
      gsap.to(mf.words, { opacity: 1, stagger: .12, ease: 'none', scrollTrigger: { trigger: '#manif', start: 'top 80%', end: 'bottom 55%', scrub: .6 } });
      /* hero mega type drifts and fades as you leave */
      gsap.to('.hero__in', { yPercent: -18, opacity: .1, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('#h1 .stroke', { x: -120, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      Core.marquee($('.belt .marquee'), 28);
      /* field steps + camera */
      if (F) ScrollTrigger.create({ trigger: '.field', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: function (s) { F.p = s.progress; var i = Math.min(3, Math.floor(s.progress * 4)); if (i !== F.step) { F.step = i; $$('.step').forEach(function (e, k) { e.classList.toggle('on', k === i); }); Snd.step(i * 2); } } });
      else ScrollTrigger.create({ trigger: '.field', start: 'top top', end: 'bottom bottom', onUpdate: function (s) { var i = Math.min(3, Math.floor(s.progress * 4)); $$('.step').forEach(function (e, k) { e.classList.toggle('on', k === i); }); } });
      /* how cards: tilt-in from alternating sides */
      $$('.card').forEach(function (c, i) { gsap.from(c, { rotate: (i - 1) * 4, y: 120, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true } }); });
      /* cta: type splits */
      var cs = SplitText.create('#cta', { type: 'chars', charsClass: 'ch' });
      gsap.from(cs.chars, { yPercent: 100, opacity: 0, rotate: 8, stagger: .02, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '#cta', start: 'top 85%', once: true } });
      /* services: row numbers tick as they pass */
      return tl;
    }
  });

  /* ---------- video ---------- */
  var vw = $('#vw'), vid = $('#vid');
  function play() { vw.classList.add('playing'); vid.controls = true; Snd.duck(true); vid.muted = false; vid.play().catch(function () {}); }
  vw.addEventListener('click', function (e) { if (!vw.classList.contains('playing')) play(); });
  vid.addEventListener('pause', function () { Snd.duck(false); }); vid.addEventListener('ended', function () { vw.classList.remove('playing'); vid.controls = false; Snd.duck(false); }); vid.addEventListener('play', function () { Snd.duck(true); });

  /* ---------- hidden details ---------- */
  Kit.egg($('#mark'), 3, function () { Kit.toast('Case 0614 reopened.'); Kit.confetti(innerWidth / 2, 80, ['#ff4a2a', '#e9e6df']); });
  addEventListener('keydown', function (e) { if ((e.key === 'c' || e.key === 'C') && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { Kit.toast('Black, no sugar. The brief is on the desk.'); Kit.confetti(innerWidth / 2, innerHeight / 2, ['#5a3a22', '#e9e6df', '#ff4a2a'], 60); } });
})();
