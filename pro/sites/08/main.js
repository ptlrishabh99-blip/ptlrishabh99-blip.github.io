(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DPR = Math.min(devicePixelRatio || 1, 1.75);

  /* ---------- hero: living metaball cells with thin-film iridescence ---------- */
  var FRAG = `
  uniform vec3 uBg;
  vec2 ball(float i,float t){return vec2(sin(t*.31+i*2.3)*.5+cos(t*.17+i*5.1)*.2, cos(t*.27+i*1.7)*.32+sin(t*.21+i*3.9)*.18);}
  void main(){
    float asp=uRes.x/uRes.y; vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y; vec2 sh=asp>1.?vec2(.32,0.):vec2(0.,-.28); p-=sh;
    float t=uTime*.9; float field=0.; vec2 grad=vec2(0.); float nuc=0.;
    for(int i=0;i<9;i++){
      float fi=float(i); vec2 c=ball(fi,t)*(asp>1.?1.:.9); float r=.1+.045*sin(fi*3.1+t*.4)+.03*float(i==0);
      vec2 d=p-c; float d2=dot(d,d)+1e-4; float f=r*r/d2; field+=f; grad+=-2.*f*d/d2; nuc+=smoothstep(r*.4,r*.18,sqrt(d2));
    }
    vec2 mp=(uMouse-.5)*vec2(asp,1.)-sh; vec2 dm=p-mp; float d2=dot(dm,dm)+1e-4; float fm=.0085/d2; field+=fm; grad+=-2.*fm*dm/d2;
    float inside=smoothstep(.96,1.08,field); grad*=min(1.,12./(length(grad)+1e-3));
    vec3 n=normalize(vec3(-grad*.06,1.));
    float fres=pow(1.-clamp(n.z,0.,1.),1.4);
    float ph=field*.06+n.x*.9+n.y*.6+uTime*.04;
    vec3 irid=.8+.2*cos(6.28318*(vec3(0.,.33,.67)+ph));
    vec3 col=mix(vec3(1.),irid,.55+.45*fres);
    col=mix(col,vec3(.74,.66,.95),clamp(nuc,0.,1.)*.5);
    vec3 L=normalize(vec3(-.4,.6,.7)); float sp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),36.);
    float rim=smoothstep(.85,1.0,field)*(1.-smoothstep(1.0,1.3,field));
    vec2 uv=gl_FragCoord.xy/uRes;
    vec3 bg=uBg; bg=mix(bg,vec3(.93,.88,1.),smoothstep(.9,.0,distance(uv,vec2(.15,.9)))*.7); bg=mix(bg,vec3(.88,.97,.94),smoothstep(.8,.0,distance(uv,vec2(.95,.15)))*.6); bg=mix(bg,vec3(1.,.93,.88),smoothstep(.7,.0,distance(uv,vec2(.5,-.1)))*.6);
    float shadow=smoothstep(.2,.9,field)*.07;
    vec3 outc=bg*(1.-shadow);
    outc=mix(outc,col,inside*.92);
    outc+=rim*vec3(.55,.42,.95)*.28; outc+=sp*inside*.7;
    outc+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;
    gl_FragColor=vec4(outc,1.);
  }`;
  var gl = Core.shader($('#cells'), FRAG, { scale: .75, still: 6, dpr: 1.4 });
  if (gl) { gl.u.uBg = [.968, .96, .985]; if (Core.RM) gl.render(); }

  /* ---------- DNA helix ---------- */
  var hv = $('#helix'), hc = hv.getContext('2d'), HP = { p: 0 }, hvis = true;
  new IntersectionObserver(function (e) { hvis = e[0].isIntersecting; }, { rootMargin: '80px' }).observe(hv);
  function helix(t) {
    var W = 900, H = 900, N = 44, R = 210, hl = HP.p * (N + 12) - 6; hc.clearRect(0, 0, W, H);
    var beads = [];
    var rot = t * .35 + HP.p * Math.PI * 7;
    for (var i = 0; i < N; i++) {
      var a = i * .46 + rot, y = 70 + i * (760 / (N - 1)), c = Math.cos(a), s = Math.sin(a), near = Math.max(0, 1 - Math.abs(i - hl) / 7);
      var x1 = 450 + c * R, x2 = 450 - c * R, z1 = s, z2 = -s;
      // rung
      var g = hc.createLinearGradient(x1, y, x2, y); g.addColorStop(0, 'oklch(82% .1 300 / ' + (.25 + near * .6) + ')'); g.addColorStop(1, 'oklch(90% .09 170 / ' + (.25 + near * .6) + ')');
      hc.strokeStyle = g; hc.lineWidth = 3 + near * 3; hc.lineCap = 'round'; hc.beginPath(); hc.moveTo(x1, y); hc.lineTo(x2, y); hc.stroke();
      beads.push({ x: x1, y: y, z: z1, k: 0, n: near }); beads.push({ x: x2, y: y, z: z2, k: 1, n: near });
    }
    for (var k = 0; k < 2; k++) { hc.beginPath(); for (var q = 0; q < N; q++) { var b0 = beads[q * 2 + k]; q ? hc.lineTo(b0.x, b0.y) : hc.moveTo(b0.x, b0.y); } hc.strokeStyle = k ? 'oklch(86% .09 190 / .55)' : 'oklch(76% .13 305 / .55)'; hc.lineWidth = 5; hc.lineJoin = 'round'; hc.stroke(); }
    beads.sort(function (a, b) { return a.z - b.z; });
    beads.forEach(function (b) {
      var r = 12 + b.z * 5 + b.n * 8, al = .55 + (b.z + 1) * .22;
      var col = b.k ? 'oklch(' + (86 - b.n * 14) + '% ' + (.1 + b.n * .08) + ' ' + (190 - b.n * 20) + ' / ' + al + ')' : 'oklch(' + (80 - b.n * 22) + '% ' + (.12 + b.n * .1) + ' ' + (310 + b.n * 20) + ' / ' + al + ')';
      if (b.n > .3) { hc.shadowColor = b.k ? 'oklch(70% .12 190)' : 'oklch(60% .2 310)'; hc.shadowBlur = 24 * b.n; } else hc.shadowBlur = 0;
      hc.fillStyle = col; hc.beginPath(); hc.arc(b.x, b.y, r, 0, 7); hc.fill();
      hc.shadowBlur = 0; hc.fillStyle = 'rgba(255,255,255,' + (.35 * al) + ')'; hc.beginPath(); hc.arc(b.x - r * .3, b.y - r * .3, r * .32, 0, 7); hc.fill();
    });
  }
  if (Core.RM) helix(2);

  /* ---------- molecule ---------- */
  var mv = $('#mol'), mc = mv.getContext('2d'), mrot = { x: .5, y: 0 }, mvel = { x: 0, y: .006 }, drag = false, mvis = true, lastp = null;
  var ATOMS = [], BONDS = [];
  (function () { for (var i = 0; i < 6; i++) { var a = i / 6 * Math.PI * 2; ATOMS.push([Math.cos(a) * 1, Math.sin(a) * 1, 0, i % 3 === 0 ? 1 : 0]); BONDS.push([i, (i + 1) % 6]); }
    ATOMS.push([2, 1.1, .5, 2]); BONDS.push([1, 6]); ATOMS.push([2.9, 0.4, 1, 3]); BONDS.push([6, 7]); ATOMS.push([-2, .9, -.6, 2]); BONDS.push([4, 8]); ATOMS.push([-2.9, 1.8, -1, 3]); BONDS.push([8, 9]); ATOMS.push([.3, -2, .8, 2]); BONDS.push([5, 10]); ATOMS.push([1.6, -2.7, 1.4, 3]); BONDS.push([10, 11]); ATOMS.push([-1.1, -2.3, -.3, 3]); BONDS.push([10, 12]); })();
  var ACOL = ['oklch(70% .15 300)', 'oklch(80% .12 190)', 'oklch(80% .13 40)', 'oklch(88% .04 300)'];
  function sizeCv(c) { var r = c.getBoundingClientRect(); var w = Math.max(10, Math.round(r.width * DPR)), h = Math.max(10, Math.round(r.height * DPR)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }
  function mol() {
    sizeCv(mv); var W = mv.width, H = mv.height, sc = Math.min(W, H) / 7.2; mc.clearRect(0, 0, W, H);
    var cx = Math.cos(mrot.x), sx = Math.sin(mrot.x), cy = Math.cos(mrot.y), sy = Math.sin(mrot.y), P = ATOMS.map(function (a) { var x = a[0], y = a[1], z = a[2]; var x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx; return { x: W / 2 + x1 * sc, y: H / 2 + y1 * sc * 1, z: z2, k: a[3] }; });
    mc.lineCap = 'round';
    BONDS.forEach(function (b) { var A = P[b[0]], B = P[b[1]]; mc.strokeStyle = 'rgba(70,50,120,.28)'; mc.lineWidth = (5 + (A.z + B.z) * .5) * DPR * .8; mc.beginPath(); mc.moveTo(A.x, A.y); mc.lineTo(B.x, B.y); mc.stroke(); });
    P.slice().sort(function (a, b) { return a.z - b.z; }).forEach(function (a) { var r = (a.k === 3 ? 9 : 17) * DPR * (1 + a.z * .08); var g = mc.createRadialGradient(a.x - r * .3, a.y - r * .3, r * .1, a.x, a.y, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, ACOL[a.k]); g.addColorStop(1, 'oklch(45% .15 295)'); mc.fillStyle = g; mc.beginPath(); mc.arc(a.x, a.y, r, 0, 7); mc.fill(); });
  }
  mv.addEventListener('pointerdown', function (e) { drag = true; lastp = [e.clientX, e.clientY]; mv.setPointerCapture(e.pointerId); mv.style.cursor = 'grabbing'; });
  mv.addEventListener('pointermove', function (e) { if (!drag) return; mvel.y = (e.clientX - lastp[0]) * .01; mvel.x = (e.clientY - lastp[1]) * .01; lastp = [e.clientX, e.clientY]; });
  mv.addEventListener('pointerup', function () { drag = false; mv.style.cursor = 'grab'; });
  new IntersectionObserver(function (e) { mvis = e[0].isIntersecting; }).observe(mv);

  /* ---------- cell culture ---------- */
  var cv = $('#cult'), cc = cv.getContext('2d'), cells = [], cvis = true, cm = { x: -999, y: -999 };
  for (var i = 0; i < 34; i++) cells.push({ x: Math.random(), y: Math.random(), vx: 0, vy: 0, r: .026 + Math.random() * .03, h: Math.random() * 360, ph: Math.random() * 6 });
  new IntersectionObserver(function (e) { cvis = e[0].isIntersecting; }).observe(cv);
  cv.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); cm.x = (e.clientX - r.left) / r.width; cm.y = (e.clientY - r.top) / r.height; });
  cv.addEventListener('pointerleave', function () { cm.x = cm.y = -999; });
  function cult(t) {
    sizeCv(cv); var W = cv.width, H = cv.height, S = Math.min(W, H); cc.clearRect(0, 0, W, H);
    cells.forEach(function (c, i) {
      if (!Core.RM) { c.vx += (Math.random() - .5) * .00022; c.vy += (Math.random() - .5) * .00022; var dx = cm.x - c.x, dy = (cm.y - c.y) * (H / W), d = Math.hypot(dx, dy); if (d < .3 && d > .001) { c.vx += dx / d * .00005 * (1 - d / .3) * 6; c.vy += dy / d * .00005 * (1 - d / .3) * 6; } for (var j = i + 1; j < cells.length; j++) { var o = cells[j], ox = c.x - o.x, oy = (c.y - o.y) * (H / W), od = Math.hypot(ox, oy), mn = (c.r + o.r) * (S / W) * 1.05; if (od < mn && od > 1e-4) { var f = (mn - od) * .02; c.vx += ox / od * f; c.vy += oy / od * f / (H / W); o.vx -= ox / od * f; o.vy -= oy / od * f / (H / W); } } c.vx *= .96; c.vy *= .96; c.x += c.vx; c.y += c.vy; if (c.x < .03 || c.x > .97) c.vx *= -1; if (c.y < .03 || c.y > .97) c.vy *= -1; c.x = Math.min(.97, Math.max(.03, c.x)); c.y = Math.min(.97, Math.max(.03, c.y)); }
      var px = c.x * W, py = c.y * H, r = c.r * S * (1 + Math.sin(t * 1.4 + c.ph) * .05), hue = 290 + Math.sin(c.h + t * .2) * 60;
      var g = cc.createRadialGradient(px - r * .3, py - r * .3, r * .1, px, py, r); g.addColorStop(0, 'oklch(98% .02 ' + hue + ' / .95)'); g.addColorStop(.7, 'oklch(88% .09 ' + hue + ' / .75)'); g.addColorStop(1, 'oklch(72% .14 ' + hue + ' / .9)');
      cc.fillStyle = g; cc.beginPath(); cc.arc(px, py, r, 0, 7); cc.fill();
      cc.fillStyle = 'oklch(55% .17 295 / .55)'; cc.beginPath(); cc.arc(px + r * .1, py + r * .05, r * .34, 0, 7); cc.fill();
    });
  }
  if (Core.RM) { mol(); cult(1); }

  /* ECG + checklist helpers */
  var chk = $$('.chk li');
  if (Core.RM) chk.forEach(function (l) { l.classList.add('done'); });
  $$('.ring circle.v').forEach(function (c) { var C = 2 * Math.PI * 42; c.style.strokeDasharray = C; c.style.strokeDashoffset = Core.RM ? C * (1 - +c.dataset.v) : C; });

  Core.start({
    main: function (rm) {
      document.body.classList.remove('is-loading');
      if (rm) return;
      var heroEls = $$('[data-hero]'); gsap.set(heroEls, { opacity: 0, y: 20 });
      gsap.ticker.add(function (time) { var t = time; if (hvis) helix(t); if (mvis && !document.hidden) { if (!drag) { mvel.x *= .97; mvel.y += (.006 - mvel.y) * .02; } mrot.x += mvel.x * .6; mrot.y += mvel.y; mol(); } if (cvis && !document.hidden) cult(t); });
      Core.marquee($('.marquee'), 34);

      /* pinned science: helix scrubbed with text */
      gsap.matchMedia().add('(min-width: 900px)', function () {
        var steps = $$('.st'), dots = $$('.dots4 i'), cur = -1;
        function set(i) { if (i === cur) return; cur = i; steps.forEach(function (s, j) { gsap.to(s, { opacity: j === i ? 1 : 0, y: j === i ? 0 : (j < i ? -24 : 24), duration: .5, overwrite: true }); }); dots.forEach(function (d, j) { d.classList.toggle('on', j === i); }); }
        gsap.set(steps, { opacity: 0 }); set(0);
        ScrollTrigger.create({ trigger: '.sci', start: 'top top', end: '+=320%', pin: '.sci__pin', scrub: .7, onUpdate: function (s) { HP.p = s.progress; set(Math.min(3, Math.floor(s.progress * 4))); } });
        gsap.to('.halo', { scale: 1.5, opacity: .35, ease: 'none', scrollTrigger: { trigger: '.sci', start: 'top top', end: '+=320%', scrub: true } });
      });
      gsap.matchMedia().add('(max-width: 899px)', function () { ScrollTrigger.create({ trigger: '.sci', start: 'top bottom', end: 'bottom top', scrub: true, onUpdate: function (s) { HP.p = s.progress; } }); });

      /* bento micro-animations */
      $$('.ring circle.v').forEach(function (c) { var C = 2 * Math.PI * 42; gsap.to(c, { strokeDashoffset: C * (1 - +c.dataset.v), duration: 2, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%' } }); });
      gsap.from('#ecg', { drawSVG: '0%', duration: 2.4, ease: 'power1.inOut', repeat: -1, repeatDelay: .8, scrollTrigger: { trigger: '#ecg', start: 'top 92%' } });
      ScrollTrigger.create({ trigger: '.chk', start: 'top 85%', onEnter: function () { chk.forEach(function (l, i) { setTimeout(function () { l.classList.add('done'); }, 400 + i * 650); }); } });

      /* principles reveal */
      gsap.from('.plist li', { opacity: 0, y: 50, stagger: .1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.plist', start: 'top 85%' } });
      gsap.to('.orb', { scale: 1.15, ease: 'none', scrollTrigger: { trigger: '.join', start: 'top bottom', end: 'bottom bottom', scrub: true } });

      /* intro: one cell divides, goo wipes away */
      document.body.classList.add('is-loading');
      gsap.set('.goo i', { scale: .4 }); gsap.set('.loader__w', { opacity: 0 });
      var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.to('.goo i', { scale: 1, duration: 1, ease: 'elastic.out(1,.6)' }, 0)
        .to('.loader__w', { opacity: 1, duration: .8 }, .4)
        .to('.cellA', { x: -90, duration: 1.1, ease: 'power3.inOut' }, 1.1).to('.cellB', { x: 90, duration: 1.1, ease: 'power3.inOut' }, 1.1)
        .to('.loader__w', { opacity: 0, duration: .4 }, 1.4)
        .to('.goo i', { scale: 26, duration: 1.4, ease: 'expo.in' }, 2.2)
        .to('.loader', { opacity: 0, duration: .5, ease: 'power2.out' }, 3.15)
        .add(function () { document.body.classList.remove('is-loading'); }, 3.7)
        .add(Core.lines('.hl', { yPercent: 130, duration: 1.5, stagger: .12 }), 2.9)
        .to(heroEls, { opacity: 1, y: 0, duration: 1.2, stagger: .1 }, 3.2)
        .from('.nav', { yPercent: -120, duration: 1.1 }, 3.2);
      return tl;
    }
  });
  if (Core.RM) document.body.classList.remove('is-loading');
})();
