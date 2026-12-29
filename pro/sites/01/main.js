(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---- hero shader: a field of OKLCH tiles ---- */
  var FRAG = `
  uniform vec3 uBg;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(11.,7.);a*=.5;}return s;}
  vec3 lch(float L,float C,float H){
    vec3 lab=vec3(L,C*cos(H),C*sin(H));
    float l_=lab.x+.3963377774*lab.y+.2158037573*lab.z,m_=lab.x-.1055613458*lab.y-.0638541728*lab.z,s_=lab.x-.0894841775*lab.y-1.291485548*lab.z;
    float l=l_*l_*l_,m=m_*m_*m_,s=s_*s_*s_;
    vec3 r=vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s);
    return pow(clamp(r,0.,1.),vec3(1./2.2));
  }
  void main(){
    vec2 fc=gl_FragCoord.xy; float asp=uRes.x/uRes.y;
    float cols=asp<1.?15.:38.; float cell=uRes.x/cols;
    vec2 id=floor(fc/cell); vec2 cuv=fract(fc/cell)-.5; vec2 uv=(id+.5)*cell/uRes;
    float t=uTime*.1;
    float f=fbm(uv*vec2(2.4*asp,2.4)+vec2(t,-t*.6));
    float ycen=asp<1.?.16:.24;
    float wave=ycen+.1*sin(uv.x*5.5*(asp<1.?.8:1.)+t*5.)+(f-.5)*.55;
    float band=smoothstep(.0,.9,1.-abs(uv.y-wave)*3.4);
    vec2 a2=vec2(asp,1.);
    float md=distance(uv*a2,uMouse*a2);
    float near=smoothstep(.3,0.,md);
    float size=clamp(band*.96+near*.62,0.,.97);
    float pop=.5+.5*sin(t*14.+h(id)*6.28);
    size*=mix(1.,.82+.18*pop,band);
    float r=.16; vec2 q=abs(cuv)-vec2(size*.5)+r; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r;
    float aa=2./cell; float a=1.-smoothstep(-aa,aa,d); a*=step(.02,size);
    float k=clamp(f*1.1+uv.x*.55-.1+near*.2,0.,1.);
    float H=mix(2.2,5.25,k); H=mix(H,.6+6.28,near*.85);
    vec3 col=lch(.82-.24*k+.04*near, .17, H);
    float dotr=length(cuv); float dotm=1.-smoothstep(.02,.05,dotr);
    vec3 bg=uBg; vec3 outc=mix(bg,bg*.82,dotm*.5);
    outc=mix(outc,col,a);
    // paper vignette to protect headline legibility
    float v=smoothstep(.55,1.,uv.y)*.55*(1.-band);
    outc=mix(outc,bg,v);
    gl_FragColor=vec4(outc,1.);
  }`;
  var cv = $('#heroGL'), gl = Core.shader(cv, FRAG, { scale: .8, speed: 1, still: 5, dpr: 1.5 });
  if (gl) gl.u.uBg = [.953, .949, .929];

  /* ---- loader: tiles fall away ---- */
  var lg = $('.loader__grid'); for (var i = 0; i < 60; i++) { lg.appendChild(document.createElement('i')); }

  Core.start({
    main: function (rm) {
      document.body.classList.remove('is-loading');
      /* typed code sketch */
      var codes = [
        '<span class="c"># placeholder request — not a real endpoint</span>\n<span class="k">curl</span> https://api.tessel.example/v1/payments \\\n  -H <span class="s">"Idempotency-Key: k_7f2…"</span> \\\n  -d amount=<span class="s">4200</span> -d currency=<span class="s">eur</span> \\\n  -d route=<span class="s">"auto"</span>',
        '<span class="c">// placeholder SDK — illustrative only</span>\n<span class="k">const</span> pay = <span class="k">await</span> tessel.payments.create({\n  amount: <span class="s">4200</span>, currency: <span class="s">"eur"</span>,\n  route: <span class="s">"auto"</span>,\n  idempotencyKey: <span class="s">"k_7f2…"</span>,\n});',
        '<span class="c"># placeholder SDK — illustrative only</span>\npay = tessel.payments.create(\n    amount=<span class="s">4200</span>, currency=<span class="s">"eur"</span>,\n    route=<span class="s">"auto"</span>,\n    idempotency_key=<span class="s">"k_7f2…"</span>,\n)'
      ];
      var pre = $('#codeBlock'), cur = 0, typing = null;
      function show(i) {
        cur = i; $$('.editor__tabs button').forEach(function (b, j) { b.classList.toggle('on', j === i); });
        if (rm) { pre.innerHTML = codes[i]; return; }
        if (typing) typing.kill();
        var plain = codes[i], o = { n: 0 }; var tmp = document.createElement('div'); tmp.innerHTML = plain; var total = tmp.textContent.length;
        typing = gsap.to(o, { n: total, duration: .9, ease: 'none', onUpdate: function () { pre.innerHTML = cut(plain, Math.round(o.n)) + '<span class="caret"></span>'; }, onComplete: function () { pre.innerHTML = plain; } });
      }
      function cut(html, n) { var out = '', c = 0, tag = false; for (var i = 0; i < html.length && c < n; i++) { var ch = html[i]; out += ch; if (ch === '<') tag = true; else if (ch === '>') tag = false; else if (!tag) c++; } var open = out.match(/<span[^>]*>/g) || [], close = out.match(/<\/span>/g) || []; for (var j = 0; j < open.length - close.length; j++) out += '</span>'; return out; }
      $$('.editor__tabs button').forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
      pre.innerHTML = codes[0];
      if (rm) { $$('.stream').forEach(function (s) { s.innerHTML = '<div><em>evt</em> payment.authorized</div><div><em>evt</em> route.selected</div><div><em>evt</em> payment.settled</div>'; }); return; }
      ScrollTrigger.create({ trigger: '.dev', start: 'top 70%', once: true, onEnter: function () { show(0); } });

      /* scroll-filled statement */
      var f = SplitText.create('#fill', { type: 'words', wordsClass: 'w' });
      gsap.to(f.words, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.intro', start: 'top 70%', end: 'bottom 55%', scrub: .5 } });

      /* pinned storytelling */
      var mm = gsap.matchMedia();
      mm.add('(min-width: 900px)', function () {
        var steps = $$('.step'), nodes = $$('.node'), lines = $$('.ln');
        gsap.set('#p1,#p2,#p3', { drawSVG: '0%' });
        var pk = $('#packet'), pg = $('#packetGlow');
        var pos = function (x, y) { gsap.set([pk, pg], { x: x, y: y }); };
        pos(60, 260);
        function setStep(i) {
          steps.forEach(function (s, j) { gsap.to(s, { opacity: j === i ? 1 : 0, y: j === i ? 0 : (j < i ? -24 : 24), duration: .5, overwrite: true, ease: 'power3.out' }); });
          lines.forEach(function (l) { l.classList.toggle('on', +l.dataset.l === i); });
          var on = [[0, 1], [0, 1, 2, 3, 4, 5], [2, 4], [4, 6]][i]; nodes.forEach(function (n, j) { n.classList.toggle('on', on.indexOf(j) > -1); });
        }
        gsap.set(steps, { opacity: 0 }); setStep(0);
        var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.flow', start: 'top top', end: '+=320%', pin: '.flow__pin', scrub: .6, onUpdate: function (s) { var i = Math.min(3, Math.floor(s.progress * 4 - .0001)); i = Math.max(0, i); if (i !== setStep.cur) { setStep.cur = i; setStep(i); } } } });
        tl.to('#flowBar', { scaleX: 1, duration: 4 }, 0);
        tl.to('#p1', { drawSVG: '100%', duration: 1.6 }, 0)
          .to([pk, pg], { x: 360, duration: 1.6 }, 0)
          .to('#p2', { drawSVG: '100%', duration: 1.2 }, 1.6)
          .to([pk, pg], { x: 520, duration: 1.2 }, 1.6)
          .to('#p3', { drawSVG: '100%', duration: 1.2 }, 2.8)
          .to([pk, pg], { motionPath: { path: '#p3', align: '#p3', alignOrigin: [0.5, 0.5] }, duration: 1.2 }, 2.8);
      });

      /* ledger rows, fx scramble, event stream, idempotency */
      gsap.from('.rows li', { y: 24, opacity: 0, stagger: .12, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: '.rows', start: 'top 88%', once: true } });
      var pairs = [['USD', 'EUR'], ['GBP', 'JPY'], ['CHF', 'SGD'], ['CAD', 'AUD'], ['BRL', 'MXN']], pi = 0;
      gsap.ticker.add(function () { });
      setInterval(function () { if (document.hidden) return; pi = (pi + 1) % pairs.length; gsap.to('#fxA', { duration: .8, scrambleText: { text: pairs[pi][0], chars: 'upperCase', speed: .6 } }); gsap.to('#fxB', { duration: .8, delay: .1, scrambleText: { text: pairs[pi][1], chars: 'upperCase', speed: .6 } }); }, 2600);
      var evts = ['payment.authorized', 'route.selected', 'payment.settled', 'ledger.balanced', 'payout.queued', 'card.created'], ei = 0, st = $('#stream');
      setInterval(function () { if (document.hidden) return; var d = document.createElement('div'); d.innerHTML = '<em>evt</em> ' + evts[ei++ % evts.length]; st.appendChild(d); gsap.from(d, { opacity: 0, y: 12, duration: .5 }); if (st.children.length > 7) st.removeChild(st.firstChild); }, 900);
      var cks = $$('.ck'); cks.forEach(function (c) { var l = c.getTotalLength ? c.getTotalLength() : 60; gsap.set(c, { strokeDasharray: l, strokeDashoffset: l }); });
      gsap.to(cks, { strokeDashoffset: 0, stagger: .35, duration: .8, ease: 'power2.out', repeat: -1, repeatDelay: 1.6, scrollTrigger: { trigger: '.idem', start: 'top 90%' } });

      /* 3D tilt card */
      var tc = $('[data-tilt]'), pl = $('.plastic');
      if (Core.FINE) {
        tc.addEventListener('pointermove', function (e) { var r = tc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; gsap.to(pl, { rotateY: x * 28, rotateX: -y * 28, duration: .5, ease: 'power3.out' }); pl.style.setProperty('--sh', (x * 220) + '%'); });
        tc.addEventListener('pointerleave', function () { gsap.to(pl, { rotateY: 0, rotateX: 0, duration: 1, ease: 'elastic.out(1,.5)' }); pl.style.setProperty('--sh', '-120%'); });
      }
      /* wordmark gradient follows pointer */
      var wd = $('#word'); window.addEventListener('pointermove', function (e) { wd.style.setProperty('--wx', (e.clientX / innerWidth * 100) + '%'); }, { passive: true });
      Core.marquee($('.marquee'), 36);

      /* intro: tiles fall away, hero builds */
      var tiles = $$('.loader__grid i');
      var heroEls = $$('[data-hero]');
      gsap.set(heroEls, { opacity: 0, y: 24 });
      var tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: function () { var l = $('.loader'); if (l) l.style.display = 'none'; } });
      tl.fromTo('.loader__word', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8 }, 0)
        .to('.loader__word', { opacity: 0, yPercent: -30, duration: .5, ease: 'power2.in' }, .9)
        .to(tiles, { scale: 0, duration: .7, ease: 'power3.inOut', stagger: { each: .012, from: 'center', grid: [5, 12] } }, 1.1)
        .add(Core.lines('.h1l', { yPercent: 130, duration: 1.4, stagger: .12 }), 1.45)
        .to(heroEls, { opacity: 1, y: 0, duration: 1.2, stagger: .1 }, 1.7)
        .from('.nav', { yPercent: -100, duration: 1, ease: 'expo.out' }, 1.8);
      if (gl) { gl.u.uBg = [.953, .949, .929]; }
      return tl;
    }
  });
  if (Core.RM) { document.body.classList.remove('is-loading'); var l = document.querySelector('.loader'); if (l) l.remove(); }
})();
