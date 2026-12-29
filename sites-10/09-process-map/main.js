(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  Snd.voice = { wave: 'triangle', base: 440, vol: .6 };
  /* ---------- hero: 70s sunset + perspective grid ---------- */
  var FRAG = '\
  vec3 pal(float i){ if(i<.5) return vec3(1.,.35,.17); if(i<1.5) return vec3(.97,.73,.11); if(i<2.5) return vec3(.10,.65,.63); return vec3(.91,.33,.54); }\
  void main(){\
    vec2 uv=gl_FragCoord.xy/uRes; float asp=uRes.x/uRes.y; vec2 p=(uv-vec2(.5,0.))*vec2(asp,1.);\
    float hor=.40; vec3 col;\
    if(uv.y>hor){\
      float k=(uv.y-hor)/(1.-hor);\
      col=mix(vec3(1.,.5,.22),vec3(.16,.07,.2),pow(k,.55));\
      vec2 sc=vec2((uMouse.x-.5)*.1+.4*min(asp,1.6),hor+.17+(uMouse.y-.5)*.03); float d=length(p-sc); float R=.27;\
      float idx=floor((d-R*1.1)/.04);\
      if(d>R*1.1 && idx>=0. && idx<4.){ col=mix(col,pal(idx),.95); }\
      if(d<R){ float y=(p.y-sc.y)/R; vec3 sunc=mix(vec3(.97,.73,.11),vec3(1.,.35,.17),smoothstep(.6,-.8,y)); float band=1.; if(y<.15){ band=step(fract(y*8.+uTime*.12),clamp(.62+y*.7,.04,1.)); } col=mix(col,sunc,band); }\
      col+=vec3(1.,.6,.3)*.12*exp(-length(p-sc)*3.);\
    } else {\
      float z=1./(hor-uv.y+.003); float gx=abs(fract(p.x*z*.55)-.5); float gz=abs(fract(z*.4+uTime*.35)-.5);\
      float line=smoothstep(.03*z*.6+.005,.0,gx)+smoothstep(.03,.0,gz*1.0/(z*.12+1.));\
      vec3 fl=mix(vec3(.16,.07,.2),vec3(.25,.1,.3),clamp(z*.04,0.,1.));\
      col=fl+vec3(.1,.65,.63)*clamp(line,0.,1.)*exp(-z*.035)*1.2; col+=vec3(1.,.4,.2)*.18*exp(-(hor-uv.y)*14.);\
    }\
    col*=1.-.35*dot(uv-.5,uv-.5)*2.; col+=(fract(sin(dot(gl_FragCoord.xy+uTime,vec2(12.9,78.2)))*43758.5)-.5)*.03;\
    gl_FragColor=vec4(col,1.);\
  }';
  var sun = Core.shader($('#sun'), FRAG, { scale: .85, still: 2, dpr: 1.3 });
  if (sun && Core.RM) sun.render();

  /* ---------- 3D route fly-through ---------- */
  var NAMES = ['Intake', 'Map', 'Waste', 'Automate', 'Document', 'Hand over'];
  function route() {
    var cv = $('#rt'); if (!window.THREE || !cv) return null; var T = THREE, ren;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { cv.parentElement.classList.add('no-gl'); return null; }
    ren.setPixelRatio(Math.min(devicePixelRatio, 1.5)); ren.setClearColor(0x2a1233, 1);
    var sc = new T.Scene(); sc.fog = new T.FogExp2(0x2a1233, .045); var cam = new T.PerspectiveCamera(60, 1, .1, 120);
    var pts = [[0, 0, 0], [6, 1, -6], [12, -2, -2], [18, 2, -9], [14, 5, -17], [6, 2, -21], [-2, 4, -15], [-6, 0, -8], [-4, -3, 0], [2, -1, 5]].map(function (p) { return new T.Vector3(p[0], p[1], p[2]); });
    var curve = new T.CatmullRomCurve3(pts, false, 'catmullrom', .5);
    var cols = [0xff5a2c, 0xf6b91d, 0x1aa6a0];
    [0, 1, 2].forEach(function (i) { var off = (i - 1) * .22, c2 = new T.CatmullRomCurve3(pts.map(function (p, k) { return new T.Vector3(p.x, p.y + off, p.z + off * 1.5) }), false, 'catmullrom', .5); var tube = new T.Mesh(new T.TubeGeometry(c2, 400, .08, 8, false), new T.MeshBasicMaterial({ color: cols[i] })); sc.add(tube); });
    var stations = [], lab = $('#rl'), labels = [], N = NAMES.length;
    for (var i = 0; i < N; i++) {
      var t = (i + .5) / N * .96 + .02, p = curve.getPointAt(t), ring = new T.Mesh(new T.TorusGeometry(.55, .1, 12, 40), new T.MeshBasicMaterial({ color: 0xf4e7cf })); ring.position.copy(p); sc.add(ring);
      var core = new T.Mesh(new T.SphereGeometry(.26, 20, 14), new T.MeshBasicMaterial({ color: 0xff5a2c })); core.position.copy(p); sc.add(core);
      stations.push({ t: t, p: p, ring: ring, core: core });
      var d = document.createElement('span'); d.className = 'rlab'; d.textContent = (i + 1) + ' · ' + NAMES[i]; lab.appendChild(d); labels.push(d);
    }
    var NP = 700, pos = new Float32Array(NP * 3), pc = new Float32Array(NP * 3), pal = [[1, .35, .17], [.97, .73, .11], [.1, .65, .63], [.91, .33, .54], [.96, .9, .8]];
    for (var k = 0; k < NP; k++) { pos[k * 3] = (Math.random() - .3) * 50; pos[k * 3 + 1] = (Math.random() - .5) * 26; pos[k * 3 + 2] = (Math.random() - .85) * 50; var c = pal[k % 5]; pc[k * 3] = c[0]; pc[k * 3 + 1] = c[1]; pc[k * 3 + 2] = c[2]; }
    var pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('color', new T.BufferAttribute(pc, 3));
    var dust = new T.Points(pg, new T.PointsMaterial({ size: .16, vertexColors: true, transparent: true, opacity: .85, sizeAttenuation: true })); sc.add(dust);
    var sunM = new T.Mesh(new T.CircleGeometry(9, 48), new T.MeshBasicMaterial({ color: 0xff5a2c, transparent: true, opacity: .22, fog: false })); sunM.position.set(2, 6, -34); sc.add(sunM);
    var st = { p: 0, i: 0, mx: 0, my: 0 }, vis = true, v3 = new T.Vector3(), look = new T.Vector3();
    function size() { var r = cv.getBoundingClientRect(); ren.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.fov = r.width < 700 ? 75 : 60; cam.updateProjectionMatrix(); }
    size(); addEventListener('resize', size);
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }, { rootMargin: '100px' }).observe(cv);
    var t0 = performance.now();
    function frame() {
      requestAnimationFrame(frame); if (!vis || document.hidden) return;
      var tt = (performance.now() - t0) / 1000, p = Math.min(.985, Math.max(.0, st.p)); st.mx += (Core.mouse.x - .5 - st.mx) * .05; st.my += (Core.mouse.y - .5 - st.my) * .05;
      var at = curve.getPointAt(Math.max(0, p - .02)), to = curve.getPointAt(Math.min(1, p + .035)), tan = curve.getTangentAt(Math.max(.001, Math.min(.999, p)));
      cam.position.set(at.x, at.y + 2.6 + st.my * 1.2, at.z); cam.position.addScaledVector(new T.Vector3(-tan.z, 0, tan.x).normalize(), st.mx * 2.5 + 3.4);
      look.copy(to); look.y -= .6; cam.lookAt(look); cam.rotation.z += Math.sin(tt * .6) * .01 + (tan.x * -.08);
      var cur = Math.min(N - 1, Math.floor(p * N / .96)); st.i = cur;
      stations.forEach(function (s, i) { s.ring.rotation.y = tt * .8 + i; s.ring.rotation.x = tt * .4; var on = i === cur; var sc2 = on ? 1.35 + Math.sin(tt * 4) * .08 : 1; s.core.scale.setScalar(sc2); s.ring.scale.setScalar(on ? 1.3 : 1); s.core.material.color.setHex(on ? 0xf6b91d : 0xff5a2c); });
      dust.rotation.y = tt * .01; sunM.material.opacity = .18 + Math.sin(tt * .5) * .03;
      var w = cv.clientWidth, h = cv.clientHeight;
      stations.forEach(function (s, i) { v3.copy(s.p); v3.y += 1.1; v3.project(cam); var el = labels[i], front = v3.z < 1 && v3.z > 0 && Math.abs(v3.x) < 1.2; var dist = cam.position.distanceTo(s.p); el.style.opacity = front && dist < 28 ? Math.max(0, Math.min(1, (28 - dist) / 10)) : 0; el.style.transform = 'translate(' + ((v3.x * .5 + .5) * w) + 'px,' + ((-v3.y * .5 + .5) * h) + 'px) translate(-50%,-100%)'; el.classList.toggle('on', i === cur); });
      ren.render(sc, cam);
    }
    if (!Core.RM) frame(); else { cam.position.set(4, 3, 6); cam.lookAt(8, 0, -8); ren.render(sc, cam); }
    return st;
  }
  var R = route();

  Core.start({
    duration: 1.0,
    main: function (rm) {
      Kit.counters(); Kit.services();
      if (rm) { document.body.classList.remove('is-loading'); return; }
      var tl = gsap.timeline();
      tl.fromTo('.launch__sun', { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: 1.1, ease: 'expo.out' }, 0)
        .to('.launch__stripes i', { scaleX: 1, duration: .6, ease: 'expo.inOut', stagger: .08, transformOrigin: '0 50%' }, .25)
        .from('#lt', { yPercent: 60, opacity: 0, duration: .9, ease: 'expo.out' }, .2)
        .to('#ls', { duration: .9, scrambleText: { text: 'DEPARTING · LINE 09', chars: '▮▯◆', speed: .8 } }, .3)
        .add(function () { Snd.tick(); }, .9)
        .to('.launch', { clipPath: 'circle(0% at 50% 55%)', duration: .9, ease: 'expo.inOut' }, 1.3)
        .add(function () { document.body.classList.remove('is-loading'); }, 1.35)
        .set('#h1 .ln>span', { opacity: 1 }, 1.4)
        .from('#h1 .ln>span', { yPercent: 125, duration: 1.2, ease: 'expo.out', stagger: .12 }, 1.4)
        .from('[data-hero]', { y: 30, opacity: 0, duration: .9, ease: 'expo.out', stagger: .12 }, 1.85);
      gsap.to('.hero__in', { yPercent: -14, opacity: .15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      Core.marquee($('.belt .marquee'), 22);
      if (R) ScrollTrigger.create({ trigger: '.route', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: function (s) { R.p = .02 + s.progress * .96; var i = Math.min(5, Math.floor(s.progress * 6)); $$('.rc').forEach(function (e, k) { e.classList.toggle('on', k === i); }); $$('#rdots i').forEach(function (e, k) { e.classList.toggle('on', k === i); }); if (i !== R.ci) { R.ci = i; Snd.step(i); } } });
      else ScrollTrigger.create({ trigger: '.route', start: 'top top', end: 'bottom bottom', onUpdate: function (s) { var i = Math.min(5, Math.floor(s.progress * 6)); $$('.rc').forEach(function (e, k) { e.classList.toggle('on', k === i); }); } });
      $$('.gc').forEach(function (c, i) { gsap.from(c, { y: 120, opacity: 0, rotate: i % 2 ? 4 : -4, duration: 1.1, ease: 'back.out(1.5)', delay: i * .06, scrollTrigger: { trigger: '.get__g', start: 'top 85%', once: true } }); });
      $$('.plan').forEach(function (p, i) { gsap.from(p, { y: 90, opacity: 0, duration: 1, ease: 'expo.out', delay: i * .1, scrollTrigger: { trigger: '.plans__g', start: 'top 85%', once: true } }); });
      gsap.from('.pb', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.pb', start: 'top 92%', once: true } });
      gsap.to('.cta__sun', { rotate: 360, duration: 120, repeat: -1, ease: 'none' });
      var cs = SplitText.create('#cta', { type: 'lines', mask: 'lines' }); gsap.from(cs.lines, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '#cta', start: 'top 82%', once: true } });
      /* services line draws: stations pop as they enter */
      $$('.svc__i').forEach(function (e) { ScrollTrigger.create({ trigger: e, start: 'top 85%', once: true, onEnter: function () { gsap.fromTo(e, { '--s': 0 }, { '--s': 1, duration: .1 }); Snd.tick(Math.random() * 6 | 0); } }); });
    }
  });
  var vw = $('#vw'), vid = $('#vid');
  function play() { vw.classList.add('playing'); vid.controls = true; Snd.duck(true); vid.muted = false; vid.play().catch(function () { }); }
  vw.addEventListener('click', function () { if (!vw.classList.contains('playing')) play(); });
  vid.addEventListener('pause', function () { Snd.duck(false); }); vid.addEventListener('play', function () { Snd.duck(true); }); vid.addEventListener('ended', function () { vw.classList.remove('playing'); vid.controls = false; Snd.duck(false); });
  Kit.egg($('#logo'), 3, function () { Kit.toast('All aboard — hidden stop unlocked.'); var r = $('#logo').getBoundingClientRect(); Kit.confetti(r.left + 30, r.top + 20, ['#ff5a2c', '#f6b91d', '#1aa6a0', '#e8548a'], 140); gsap.fromTo('.logo svg', { rotate: 0 }, { rotate: 720, duration: 1.4, ease: 'expo.out' }); });
})();
