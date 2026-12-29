(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var FRAG = `
  uniform float uAlt; uniform vec2 uPar;
  float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.1+vec3(3.1,1.7,5.3);a*=.5;}return s;}
  float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  vec3 stars(vec2 uv){
    vec3 c=vec3(0.);
    for(int k=0;k<2;k++){
      float sc=k==0?60.:130.; vec2 g=uv*sc; vec2 id=floor(g); vec2 f=fract(g)-.5;
      float r=h2(id+float(k)*17.); vec2 o=vec2(h2(id+3.1),h2(id+7.7))-.5;
      float d=length(f-o*.7); float tw=.6+.4*sin(uTime*(1.+r*3.)+r*40.);
      float s=smoothstep(.07+r*.06,0.,d)*step(.8,r)*tw;
      c+=s*mix(vec3(.7,.85,1.),vec3(1.,.8,.6),h2(id+9.));
    }
    return c;
  }
  void main(){
    vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;
    float s=smoothstep(0.,1.,uAlt);
    float R=mix(3.4,.4,s);
    vec2 c=vec2(mix(0.,.44*uRes.x/uRes.y*.62,s),mix(-.3,.0,s)-0.0)+uPar*.02;
    c.y=mix(-.3-R+.0, 0., s)+ (1.-s)*0.0; 
    if(uAlt<1.) c.y=mix(-R-.3+0.0, 0., s);
    vec3 col=mix(vec3(.012,.016,.04),vec3(.02,.03,.075),uv.y+.5)+stars(uv+uPar*.004*(1.+uAlt))*(.35+.65*s);
    // nebula wash
    col+=vec3(.05,.02,.08)*fbm(vec3(uv*1.6,uTime*.02))*.5*(.4+s);
    vec2 p=(uv-c)/R; float r2=dot(p,p); float d=sqrt(r2);
    vec3 L=normalize(vec3(-.75,.45,.55));
    vec3 atm=mix(vec3(.25,.55,1.),vec3(1.,.5,.2),.15);
    if(r2<1.){
      vec3 n=vec3(p,sqrt(1.-r2));
      float a=uTime*.03+uAlt*.8; float ca=cos(a),sa=sin(a); vec3 q=vec3(ca*n.x+sa*n.z,n.y,-sa*n.x+ca*n.z);
      float land=fbm(q*2.4+vec3(4.,1.,2.)); float lm=smoothstep(.46,.56,land);
      vec3 ocean=mix(vec3(.01,.04,.12),vec3(.03,.12,.28),fbm(q*5.));
      vec3 ground=mix(vec3(.45,.17,.07),vec3(.95,.62,.32),smoothstep(.5,.75,land)); ground=mix(ground,vec3(.95),smoothstep(.82,.9,abs(q.y)+land*.12));
      vec3 sf=mix(ocean,ground,lm);
      float cl=smoothstep(.52,.8,fbm(q*4.6+vec3(uTime*.02,0.,0.)));
      sf=mix(sf,vec3(.95,.95,1.),cl*.85);
      float dif=clamp(dot(n,L),0.,1.);
      float spec=pow(clamp(dot(reflect(-L,n),vec3(0,0,1)),0.,1.),22.)*(1.-lm)*.7;
      vec3 lit=sf*(dif*1.25+.025)+spec*vec3(1.,.9,.8);
      float fr=pow(1.-n.z,2.6);
      lit+=atm*fr*(.12+dif*1.1);
      // night-side city glow warmth
      lit+=vec3(1.,.55,.2)*lm*smoothstep(.0,-.4,dot(n,L))*step(.6,fbm(q*14.))*.35;
      col=lit;
    }
    float g=exp(-(d-1.)*7.5)*step(1.,d);
    float side=smoothstep(-.5,.9,dot(normalize(p+1e-5),L.xy));
    col+=atm*g*.7*side*(.4+.6*s);
    col+=vec3(1.,.6,.3)*exp(-(d-1.)*30.)*step(1.,d)*pow(max(dot(normalize(p+1e-5),L.xy),0.),6.)*.5;
    // sun bloom in corner
    vec2 sp=uv-vec2(-.7*uRes.x/uRes.y*.5-.1,.35); col+=vec3(1.,.7,.4)*exp(-dot(sp,sp)*4.5)*.14;
    col=pow(col,vec3(.92));
    col*=1.-.5*dot(uv*.8,uv*.8);
    gl_FragColor=vec4(col,1.);
  }`;
  var gl = Core.shader($('#space'), FRAG, { scale: .72, still: 6, dpr: 1.4 });
  var A = { alt: 0 };
  if (gl) gl.u.uAlt = 0;
  function setAlt(v) { A.alt = v; if (gl) { gl.u.uAlt = v; if (Core.RM) gl.render(); } }

  /* clock */
  function tick() { var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); }; $('#clock').textContent = 'UTC ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ':' + p(d.getUTCSeconds()); }
  tick(); setInterval(tick, 1000);

  /* telemetry canvas */
  (function () {
    var cv = $('#tele'), c = cv.getContext('2d'), vis = true, t = 0;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }, { rootMargin: '50px' }).observe(cv);
    function draw() {
      c.clearRect(0, 0, 600, 220); c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 1;
      for (var i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, i * 36.6); c.lineTo(600, i * 36.6); c.stroke(); }
      var cols = ['#ff8f3a', '#9fe3ff'];
      for (var k = 0; k < 2; k++) {
        c.beginPath(); c.lineWidth = 2; c.strokeStyle = cols[k];
        for (var x = 0; x <= 600; x += 4) { var y = 110 + Math.sin(x * .02 + t * (1 + k * .6) + k * 2) * (38 - k * 12) + Math.sin(x * .07 - t * 2.2) * 12 + Math.sin(x * .013 + t * .5 * k) * 24; x ? c.lineTo(x, y) : c.moveTo(x, y); }
        c.stroke();
      }
    }
    function loop() { if (vis && !document.hidden) { t += .03; draw(); } requestAnimationFrame(loop); }
    draw(); if (!Core.RM) loop();
  })();
  /* wireframe globe */
  (function () {
    var cv = $('#globe'), c = cv.getContext('2d'), vis = true, a = 0, tilt = .45;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }, { rootMargin: '50px' }).observe(cv);
    function P(lat, lon, r) { var x = Math.cos(lat) * Math.sin(lon + a), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon + a); var y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt); return [200 + x * r, 200 - y2 * r, z2]; }
    function draw() {
      c.clearRect(0, 0, 400, 400); var r = 150;
      var g = c.createRadialGradient(150, 140, 10, 200, 200, 170); g.addColorStop(0, 'rgba(120,200,255,.25)'); g.addColorStop(1, 'rgba(10,20,50,.1)'); c.fillStyle = g; c.beginPath(); c.arc(200, 200, r, 0, 7); c.fill();
      c.lineWidth = 1;
      for (var lat = -75; lat <= 75; lat += 15) { c.beginPath(); var f = true; for (var lon = 0; lon <= 360; lon += 6) { var p = P(lat * Math.PI / 180, lon * Math.PI / 180, r); c.strokeStyle = 'rgba(160,220,255,.35)'; if (p[2] < 0) { f = true; continue; } f ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1]); f = false; } c.stroke(); }
      for (var lo = 0; lo < 360; lo += 20) { c.beginPath(); f = true; for (var la = -90; la <= 90; la += 5) { var q = P(la * Math.PI / 180, lo * Math.PI / 180, r); if (q[2] < 0) { f = true; continue; } f ? c.moveTo(q[0], q[1]) : c.lineTo(q[0], q[1]); f = false; } c.stroke(); }
      // orbiting craft
      var o = a * 2.2, ox = 200 + Math.cos(o) * 185, oy = 200 + Math.sin(o) * 60 * Math.cos(tilt) - Math.sin(o) * 0, oz = Math.sin(o);
      c.strokeStyle = 'rgba(255,143,58,.5)'; c.beginPath(); c.ellipse(200, 200, 185, 60, 0, 0, 7); c.stroke();
      c.fillStyle = '#ff8f3a'; c.beginPath(); c.arc(ox, 200 + Math.sin(o) * 60, 5, 0, 7); c.fill();
    }
    function loop() { if (vis && !document.hidden) { a += .006; draw(); } requestAnimationFrame(loop); }
    draw(); if (!Core.RM) loop();
  })();

  Core.start({
    main: function (rm) {
      document.body.classList.remove('is-loading');
      if (rm) { $('#alt').textContent = '408.0'; setAlt(.9); return; }
      var heroEls = $$('[data-hero]'); gsap.set(heroEls, { opacity: 0, y: 20 });
      var stages = $$('.st'); gsap.set(stages, { opacity: 0 });

      /* ascent */
      var disp = $('#disp'), altEl = $('#alt'), stg = $('#stg'), stgn = $('#stgn'), names = ['Ignition', 'Max-Q', 'Orbit'], cur = 0;
      gsap.matchMedia().add('(min-width: 900px)', function () {
        gsap.set(disp, { fontStretch: '60%' });
        var o = { v: 0 };
        ScrollTrigger.create({ trigger: '.ascent', start: 'top top', end: '+=360%', pin: '.ascent__pin', scrub: .8,
          onUpdate: function (s) {
            var p = s.progress; setAlt(p); altEl.textContent = (p * 408).toFixed(1).padStart(5, '0'); $('#altb').style.transform = 'scaleX(' + p + ')';
            gsap.set(disp, { fontStretch: (60 + Math.min(1, p * 2.4) * 90) + '%' });
            gsap.set('.hero', { opacity: 1 - Math.min(1, Math.max(0, (p - .35) / .25)), y: -p * 80 });
            var i = p < .34 ? 0 : p < .67 ? 1 : 2; if (i !== cur) { cur = i; stg.textContent = '0' + (i + 1); stgn.textContent = names[i]; }
            stages.forEach(function (e, j) { var a = j === i ? 1 : 0; if (j === 0 && p < .06) a = 0; gsap.to(e, { opacity: a, y: a ? 0 : (j < i ? -16 : 16), duration: .5, overwrite: true }); });
          } });
      });
      gsap.matchMedia().add('(max-width: 899px)', function () {
        ScrollTrigger.create({ trigger: '.ascent', start: 'top top', end: 'bottom top', scrub: true, onUpdate: function (s) { setAlt(s.progress); altEl.textContent = (s.progress * 408).toFixed(1).padStart(5, '0'); } });
      });
      setAlt(0);
      /* later sections: keep the planet a slow backdrop */
      Core.marquee($('.marquee'), 32);
      gsap.to('#space', { opacity: .42, ease: 'none', scrollTrigger: { trigger: '.ticker', start: 'top bottom', end: 'top 20%', scrub: true } });

      /* mission profile */
      gsap.matchMedia().add('(min-width: 900px)', function () {
        var legs = $$('.legs li'), sat = $('#sat');
        gsap.set('#trajA,#trajB,#trajC,#trajD', { drawSVG: '0%' }); gsap.set(sat, { x: 320, y: 406 });
        var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.mission', start: 'top top', end: '+=300%', pin: '.mission__pin', scrub: .7,
          onUpdate: function (s) { var i = Math.min(3, Math.floor(s.progress * 4)); legs.forEach(function (l, j) { l.classList.toggle('on', j === i); }); } } });
        [['#trajA', 1], ['#trajB', 1], ['#trajC', 1.6], ['#trajD', 1]].forEach(function (a) {
          tl.to(a[0], { drawSVG: '100%', duration: a[1] }, '>').to(sat, { motionPath: { path: a[0], align: a[0], alignOrigin: [.5, .5] }, duration: a[1] }, '<');
        });
      });
      gsap.set('.legs li:first-child', { className: '+=on' });

      /* fleet micro-interactions */
      var rk = $$('.rk');
      rk.forEach(function (p) { gsap.set(p, { drawSVG: '100%' }); });
      $('.t-a').addEventListener('pointerenter', function () { gsap.fromTo(rk, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.2, stagger: .06, ease: 'power2.inOut', overwrite: true }); });
      gsap.fromTo('.lg', { drawSVG: '0%' }, { drawSVG: '100%', duration: 2, ease: 'power2.inOut', scrollTrigger: { trigger: '.t-e', start: 'top 85%' } });

      /* intro: pre-flight checks, countdown, lift-off */
      var items = $$('#chk li b'), cd = $('#cdn'), ldb = $('#ldb'), o2 = { n: 10 };
      document.body.classList.add('is-loading');
      var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      items.forEach(function (b, i) { tl.to(b, { duration: .35, scrambleText: { text: 'GO', chars: '01', speed: 1 } }, .3 + i * .35); });
      tl.to(o2, { n: 0, duration: 1.7, ease: 'none', onUpdate: function () { cd.textContent = 'T-' + String(Math.ceil(o2.n)).padStart(2, '0'); } }, .2)
        .to(ldb, { scaleX: 1, duration: 1.7, ease: 'none' }, .2)
        .to('.loader__in', { scale: 1.6, opacity: 0, duration: .6, ease: 'power3.in' }, 2)
        .to('.loader', { opacity: 0, duration: .7, ease: 'power2.out' }, 2.15)
        .add(function () { document.body.classList.remove('is-loading'); }, 2.9)
        .fromTo('#space', { scale: 1.25 }, { scale: 1, duration: 2.6 }, 2.1)
        .add(Core.lines('.dl', { duration: 1.6, stagger: .12 }), 2.4)
        .to(heroEls, { opacity: 1, y: 0, duration: 1.2, stagger: .1 }, 2.7)
        .from('.nav > *', { yPercent: -120, opacity: 0, duration: 1, stagger: .1 }, 2.6);
      return tl;
    }
  });
  if (Core.RM) document.body.classList.remove('is-loading');
})();
