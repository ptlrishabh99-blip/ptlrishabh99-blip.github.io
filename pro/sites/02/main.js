(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var S = { m: 0, x: 0, y: 0, s: 1, rot: 0, op: 1 };       // scroll-driven scene state

  /* ---------- Three.js latent-space field ---------- */
  var field = null;
  function initField() {
    var cv = $('#field'), small = innerWidth < 700, side = small ? 96 : 160, N = side * side;
    var r; try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: true, powerPreference: 'high-performance' }); } catch (e) { document.body.classList.add('no-gl'); return null; }
    r.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.5)); r.setClearColor(0x000000, 0);
    var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, .1, 50); cam.position.z = 7;
    var P0 = new Float32Array(N * 3), P1 = new Float32Array(N * 3), P2 = new Float32Array(N * 3), P3 = new Float32Array(N * 3), seed = new Float32Array(N);
    var ga = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var k = i * 3, sd = Math.random(); seed[i] = sd;
      // 0: sphere (fibonacci)
      var y = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - y * y), th = ga * i;
      P0[k] = Math.cos(th) * rr * 2.1; P0[k + 1] = y * 2.1; P0[k + 2] = Math.sin(th) * rr * 2.1;
      // 1: torus knot cloud
      var t = (i / N) * Math.PI * 2 * 3, q = 2, pp = 3, rad = 1.5 + Math.cos(q * t / pp * 1) * .5;
      var tt = (i / N) * Math.PI * 2 * 1, kx = (2 + Math.cos(3 * tt)) * Math.cos(2 * tt), ky = (2 + Math.cos(3 * tt)) * Math.sin(2 * tt), kz = Math.sin(3 * tt);
      var a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * .38;
      P1[k] = kx * .95 + Math.cos(a) * d; P1[k + 1] = ky * .95 + Math.sin(a) * d; P1[k + 2] = kz * .95 + (Math.random() - .5) * d;
      // 2: lattice sheet
      var ix = i % side, iy = Math.floor(i / side), u = ix / (side - 1) - .5, v = iy / (side - 1) - .5;
      P2[k] = u * 9; P2[k + 1] = Math.sin(u * 9) * .5 + Math.cos(v * 9) * .5 - .4; P2[k + 2] = v * 9;
      // 3: spiral galaxy
      var arm = i % 3, rg = Math.pow(Math.random(), .6) * 3.6, ang = rg * 1.5 + arm * 2.094 + (Math.random() - .5) * .55 * (1.2 - rg / 4);
      P3[k] = Math.cos(ang) * rg; P3[k + 1] = (Math.random() - .5) * .35 * (1.3 - rg / 4); P3[k + 2] = Math.sin(ang) * rg;
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P0, 3));
    g.setAttribute('p1', new THREE.BufferAttribute(P1, 3)); g.setAttribute('p2', new THREE.BufferAttribute(P2, 3)); g.setAttribute('p3', new THREE.BufferAttribute(P3, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
    var mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      uniforms: { uM: { value: 0 }, uT: { value: 0 }, uPx: { value: r.getPixelRatio() }, uMouse: { value: new THREE.Vector3(9, 9, 0) }, uOp: { value: 1 }, uRot: { value: 0 } },
      vertexShader: `
      attribute vec3 p1;attribute vec3 p2;attribute vec3 p3;attribute float seed;
      uniform float uM,uT,uPx,uRot;uniform vec3 uMouse;varying vec3 vC;varying float vA;
      float st(float x,float s){return smoothstep(0.,1.,clamp((x-s*.5)/.5,0.,1.));}
      vec3 lch(float L,float C,float H){vec3 lab=vec3(L,C*cos(H),C*sin(H));float l_=lab.x+.3963377774*lab.y+.2158037573*lab.z,m_=lab.x-.1055613458*lab.y-.0638541728*lab.z,s_=lab.x-.0894841775*lab.y-1.291485548*lab.z;float l=l_*l_*l_,m=m_*m_*m_,s=s_*s_*s_;vec3 r=vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s);return pow(clamp(r,0.,1.),vec3(1./2.2));}
      void main(){
        vec3 p=position; p=mix(p,p1,st(uM,seed)); p=mix(p,p2,st(uM-1.,seed)); p=mix(p,p3,st(uM-2.,seed));
        float c=cos(uRot+uT*.08),s=sin(uRot+uT*.08); p.xz=mat2(c,-s,s,c)*p.xz;
        p+= .06*vec3(sin(p.y*2.+uT*.8+seed*6.),cos(p.z*2.+uT*.7+seed*5.),sin(p.x*2.+uT*.6+seed*4.));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        vec4 pr=projectionMatrix*mv; vec2 ndc=pr.xy/pr.w;
        vec2 dm=ndc-uMouse.xy; float dd=length(dm*vec2(1.6,1.)); float push=smoothstep(.34,0.,dd);
        mv.xy+= normalize(dm+1e-4)*push*.7*(mv.z*-.18);
        gl_Position=projectionMatrix*mv;
        float depth=clamp(1.-(-mv.z-4.)/9.,.15,1.);
        gl_PointSize=(2.3+seed*2.6+push*4.)*uPx*(8./-mv.z);
        float hue=mix(3.05,5.4,fract(seed*3.+p.y*.12+p.x*.05+uM*.12))+push*1.2;
        vC=lch(.84-.18*fract(seed*7.),.16,hue);
        vA=depth*(.5+.5*seed);
      }`,
      fragmentShader: `precision mediump float;varying vec3 vC;varying float vA;uniform float uOp;
      void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float a=smoothstep(.5,0.,d);a=pow(a,1.4);gl_FragColor=vec4(vC,a*vA*uOp*1.15);}`
    });
    var pts = new THREE.Points(g, mat); pts.frustumCulled = false; scene.add(pts);
    function size() { r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
    size(); addEventListener('resize', size);
    var mx = 9, my = 9, running = true, t0 = performance.now();
    function frame() {
      var t = (performance.now() - t0) / 1000; mat.uniforms.uT.value = Core.RM ? 3 : t;
      mat.uniforms.uM.value = S.m; mat.uniforms.uOp.value = S.op; mat.uniforms.uRot.value = S.rot;
      var tx = Core.moved ? Core.mouse.x * 2 - 1 : 9, ty = Core.moved ? Core.mouse.y * 2 - 1 : 9; mx += (tx - mx) * .12; my += (ty - my) * .12;
      mat.uniforms.uMouse.value.set(Core.FINE ? mx : 9, my, 0);
      pts.position.set(S.x, S.y, 0); pts.scale.setScalar(S.s);
      pts.rotation.x = .25 + (Core.mouse.y - .5) * .15; r.render(scene, cam);
    }
    if (Core.RM) frame(); else gsap.ticker.add(frame);
    addEventListener('resize', function () { if (Core.RM) frame(); });
    return { frame: frame };
  }

  /* ---------- simulated console ---------- */
  var ANS = [
    'Attention lets a model weigh every part of its input against every other part. Each token asks a question, every token offers an answer, and the strongest matches shape what comes next. (Simulated text.)',
    'Monday: define the question and the failure case. Tuesday to Thursday: small-scale experiments with held-out evals. Friday: write up what failed, then decide what earns more compute. (Simulated text.)',
    'I am not sure how this sandbox would behave outside the demo — there is no model behind it. A real system should say that, and say how sure it is. (Simulated text.)'
  ];
  function ask(q, i) {
    var out = $('#out'); out.innerHTML = '<span class="q">› ' + q.replace(/</g, '&lt;') + '</span>';
    var text = ANS[i == null ? Math.floor(Math.random() * 3) : i], words = text.split(' '), p = document.createElement('p'); out.appendChild(p);
    var n = 0; clearInterval(ask.t);
    ask.t = setInterval(function () { if (n >= words.length) return clearInterval(ask.t); var s = document.createElement('span'); s.className = 'tok'; if (Core.RM) s.style.animation = 'none', s.style.opacity = 1, s.style.transform = 'none'; s.textContent = words[n++] + ' '; p.appendChild(s); }, Core.RM ? 0 : 55);
  }
  $$('.chips button').forEach(function (b) { b.addEventListener('click', function () { ask(b.textContent, +b.dataset.q); }); });
  $('#qf').addEventListener('submit', function (e) { e.preventDefault(); var v = $('#qi').value.trim(); if (v) { ask(v); $('#qi').value = ''; } });

  /* ---------- decorative DOM generators ---------- */
  for (var i = 0; i < 64; i++) $('.heat').appendChild(document.createElement('i'));
  for (i = 0; i < 18; i++) $('.bars').appendChild(document.createElement('i'));
  for (i = 0; i < 14 * 6; i++) $('#attn').appendChild(document.createElement('i'));

  var loadObj = { n: 0 };
  Core.start({
    main: function (rm) {
      document.body.classList.remove('is-loading');
      field = initField();
      if (rm) { $$('.heat i').forEach(function (e) { e.style.opacity = Math.random() * .8 + .1; }); $$('.bars i').forEach(function (e) { e.style.height = (20 + Math.random() * 70) + '%'; }); $$('#attn i').forEach(function (e) { e.style.opacity = Math.random() * .8 + .1; }); return; }

      /* scene state tied to scroll */
      var big = innerWidth > 900;
      var sc = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: 'main', start: 'top top', end: 'bottom bottom', scrub: 1.2 } });
      sc.to(S, { m: 1, x: big ? 0 : 0, s: big ? 1.1 : .8, rot: 1.0, op: .55, duration: 2 }, 0.8)       // research
        .to(S, { m: 2, x: 0, y: -.4, s: 1, rot: 2, op: .35, duration: 2 })                                // method
        .to(S, { m: 2.6, x: big ? 2.4 : 0, s: .9, rot: 2.6, op: .5, duration: 2 })                      // playground
        .to(S, { m: 3, x: 0, y: 0, s: 1.25, rot: 4, op: .5, duration: 2 })                               // principles
        .to(S, { m: 0, x: 0, s: .75, rot: 6, op: .9, duration: 2 });                                      // cta
      S.x = big ? 2.3 : 0; S.s = big ? .88 : .7; sc.fromTo(S, { x: big ? 2.3 : 0 }, { x: 0, duration: .8 }, 0);

      /* decorative loops */
      gsap.to('.heat i', { opacity: function () { return .1 + Math.random() * .9; }, duration: 1.2, stagger: { each: .02, repeat: -1, repeatRefresh: true, yoyo: true }, ease: 'sine.inOut' });
      gsap.to('.bars i', { height: function () { return (20 + Math.random() * 75) + '%'; }, duration: 1, repeat: -1, repeatRefresh: true, yoyo: true, stagger: .06, ease: 'sine.inOut' });
      gsap.to('#attn i', { opacity: function () { return Math.random() < .12 ? 1 : .08 + Math.random() * .3; }, duration: .9, repeat: -1, repeatRefresh: true, yoyo: true, stagger: { amount: 1.2, from: 'random' } });
      gsap.to('.o1', { rotation: 360, duration: 9, repeat: -1, ease: 'none' }); gsap.to('.o2', { rotation: -360, duration: 14, repeat: -1, ease: 'none' }); gsap.to('.o3', { rotation: 360, duration: 22, repeat: -1, ease: 'none' });
      gsap.fromTo('.nodes path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 2.2, repeat: -1, yoyo: true, ease: 'power1.inOut' });
      gsap.fromTo('.spark', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 2.4, repeat: -1, repeatDelay: 1, ease: 'power2.inOut' });
      gsap.to('#wv', { attr: { d: 'M0 45 Q20 85 40 45T80 45T120 45T160 45T200 45T240 45' }, duration: 1.6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      var phr = ['I might be wrong.', 'Here is my confidence.', 'Check my reasoning.', 'I do not know yet.'], pi = 0;
      setInterval(function () { if (!document.hidden) gsap.to('#scr', { duration: 1.1, scrambleText: { text: phr[++pi % phr.length], chars: '01·+', speed: .5 } }); }, 3200);
      Core.marquee($('.marquee'), 30);

      /* method: word wash */
      var sp = SplitText.create('#big', { type: 'words', wordsClass: 'w' });
      gsap.to(sp.words, { color: '#f4f2fb', stagger: .1, ease: 'none', scrollTrigger: { trigger: '#big', start: 'top 75%', end: 'bottom 45%', scrub: .6 } });

      /* horizontal research track (desktop) */
      gsap.matchMedia().add('(min-width: 900px)', function () {
        var tr = $('.track');
        gsap.to(tr, { x: function () { return -(tr.scrollWidth - innerWidth + 0); }, ease: 'none', scrollTrigger: { trigger: '.research', start: 'top top', end: function () { return '+=' + (tr.scrollWidth); }, pin: '.research__pin', scrub: .7, invalidateOnRefresh: true } });
        gsap.set('.research__pin', { minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' });
      });

      /* intro */
      var heroEls = $$('[data-hero]'); gsap.set(heroEls, { opacity: 0, y: 24 });
      var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      var ln = $('#ldNum'), txt = $('#ldTxt');
      document.body.classList.add('is-loading');                              // show loader first
      tl.to(loadObj, { n: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: function () { ln.textContent = String(Math.round(loadObj.n)).padStart(3, '0'); } }, 0)
        .to('.loader__bar', { scaleX: 1, duration: 1.3, ease: 'power2.inOut' }, 0)
        .to(txt, { duration: 1.2, scrambleText: { text: 'latent space ready', chars: '01', speed: .8 } }, 0)
        .to('.loader', { yPercent: -100, duration: 1, ease: 'expo.inOut' }, 1.5)
        .add(Core.lines('.hl', { duration: 1.5, stagger: .12 }), 1.9)
        .fromTo('.display em', { filter: 'blur(14px)' }, { filter: 'blur(0px)', duration: 1.6 }, 2.1)
        .to(heroEls, { opacity: 1, y: 0, duration: 1.2, stagger: .1 }, 2.2)
        .from('.nav', { yPercent: -120, duration: 1 }, 2.3)
        .add(function () { document.body.classList.remove('is-loading'); }, 2.6);
      return tl;
    }
  });
  if (Core.RM) { document.body.classList.remove('is-loading'); }
})();
