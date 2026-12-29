(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';

  var FRAG = `
  uniform vec3 uPaper;
  float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.02+vec2(7.3,1.9);a*=.5;}return s;}
  vec3 lch(float L,float C,float H){vec3 lab=vec3(L,C*cos(H),C*sin(H));float l_=lab.x+.3963377774*lab.y+.2158037573*lab.z,m_=lab.x-.1055613458*lab.y-.0638541728*lab.z,s_=lab.x-.0894841775*lab.y-1.291485548*lab.z;float l=l_*l_*l_,m=m_*m_*m_,s=s_*s_*s_;vec3 r=vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s);return pow(clamp(r,0.,1.),vec3(1./2.2));}
  void main(){
    vec2 uv=gl_FragCoord.xy/uRes; float asp=uRes.x/uRes.y; vec2 p=vec2(uv.x*asp,uv.y)*1.7; float t=uTime*.035;
    vec2 q=vec2(fbm(p+t),fbm(p+vec2(5.2,1.3)-t));
    float hg=fbm(p+1.7*q+vec2(0.,t*.6));
    vec2 m=uMouse*vec2(asp,1.)*1.7; float db=distance(p,m); hg+=.2*exp(-db*db*1.5);
    float lv=hg*18.; float fw=fwidth(lv)+1e-4; float d1=abs(fract(lv)-.5); d1=.5-d1;
    float minor=1.-smoothstep(fw*.5,fw*1.5,d1);
    float lv4=hg*4.5; float fw4=fwidth(lv4)+1e-4; float d4=.5-abs(fract(lv4)-.5);
    float major=1.-smoothstep(fw4*.9,fw4*2.4,d4);
    vec3 paper=uPaper;
    float hs=smoothstep(.28,.72,hg);
    vec3 col=mix(paper,lch(.9,.085,2.45),hs*.85);
    col=mix(col,lch(.84,.13,1.45),smoothstep(.62,.85,hg)*.55);
    vec2 sp=(uv-vec2(.82,.78))*vec2(asp,1.); col+=lch(.95,.1,1.4)*exp(-dot(sp,sp)*5.)*.35;
    vec3 ink=lch(.36,.08,2.65);
    float fade=mix(.3,1.,smoothstep(.15,.75,uv.x));
    col=mix(col,ink,minor*.28*fade); col=mix(col,ink,major*.7*fade);
    gl_FragColor=vec4(col,1.);
  }`;
  var gl = Core.shader($('#topo'), FRAG, { scale: .85, still: 8, dpr: 1.4, speed: 1 });
  if (gl) gl.u.uPaper = [.953, .957, .905];

  /* decorative generators */
  var trees = $('#trees'), treeEls = [];
  for (var i = 0; i < 18; i++) {
    var x = 40 + i * 42 + (i % 3) * 7, y = 462 + Math.sin(i * .9) * 16, s = .7 + (i % 4) * .18;
    var g = document.createElementNS(NS, 'g'); g.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + s + ')');
    g.innerHTML = '<g class="tr"><rect x="-3" y="-46" width="6" height="46" rx="3" fill="#7a6a55"/><circle cx="0" cy="-60" r="22" class="cn"/><circle cx="-14" cy="-46" r="15" class="cn"/><circle cx="14" cy="-48" r="16" class="cn"/></g>';
    trees.appendChild(g); treeEls.push(g.firstChild);
  }
  var co2 = $('#co2'), parts = [];
  for (i = 0; i < 30; i++) { var c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', 30 + Math.random() * 740); c.setAttribute('cy', 40 + Math.random() * 330); c.setAttribute('r', 3 + Math.random() * 4); c.setAttribute('fill', '#6e665a'); c.setAttribute('opacity', .55); co2.appendChild(c); parts.push(c); }
  $$('.cn').forEach(function (e) { e.setAttribute('fill', '#9a9382'); });

  function sceneTween(tl) {
    tl.to('.story__vis', { backgroundColor: '#bfe4f5', duration: 3.6 }, .2)
      .to('#smogR', { opacity: 0, duration: 2.6 }, 1)
      .to(parts, { opacity: 0, y: 120, duration: 2.2, stagger: { each: .04, from: 'random' } }, 1.1)
      .to('#sun', { attr: { cy: 170, r: 52 }, duration: 3.6 }, 0).to('#sunHalo', { attr: { cy: 170 }, duration: 3.6 }, 0)
      .to('#h1p', { fill: '#8fcf8e', duration: 3 }, 1.4).to('#h2p', { fill: '#5fb56a', duration: 3 }, 1.7).to('#h3p', { fill: '#2f8a4e', duration: 3 }, 2)
      .fromTo(treeEls, { scale: 0, transformOrigin: '50% 100%' }, { scale: 1, duration: 1.1, stagger: .09, ease: 'back.out(1.7)' }, 2.1)
      .to('.cn', { fill: '#3f9a58', duration: 1.6, stagger: { each: .02, from: 'random' } }, 2.4)
      .to('#birds', { opacity: 1, duration: 1 }, 3.2);
  }
  Core.start({
    main: function (rm) {
      document.body.classList.remove('is-loading');
      var h1 = $('#h1');
      if (rm) { gsap.set('.story__vis', { backgroundColor: '#bfe4f5' }); gsap.set('#h1p', { fill: '#8fcf8e' }); gsap.set('#h2p', { fill: '#5fb56a' }); gsap.set('#h3p', { fill: '#2f8a4e' }); gsap.set('.cn', { fill: '#3f9a58' }); gsap.set('#smogR', { opacity: 0 }); gsap.set(parts, { opacity: 0 }); gsap.set('#sun', { attr: { cy: 170 } }); gsap.set('#sunHalo', { attr: { cy: 170 } }); gsap.set('#birds', { opacity: 1 }); return; }

      /* hero headline: letters swell toward the cursor (variable font axes) */
      var split = SplitText.create(h1, { type: 'lines,chars', mask: 'lines', charsClass: 'ch', linesClass: 'split-line' });
      gsap.set(h1, { visibility: 'visible' });
      if (Core.FINE) {
        var chars = split.chars, ticking = false;
        var upd = function () { ticking = false; var mx = Core.mouse.px, my = Core.mouse.py; chars.forEach(function (c) { var r = c.getBoundingClientRect(), dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2), d = Math.sqrt(dx * dx + dy * dy), k = Math.exp(-Math.pow(d / 240, 2)); c.style.fontVariationSettings = '"SOFT" 100,"WONK" ' + (k > .5 ? 1 : 0) + ',"opsz" 144,"wght" ' + Math.round(300 + k * 600); }); };
        addEventListener('pointermove', function () { if (!ticking && scrollY < innerHeight) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
      }

      /* story: palette + scene scrubbed together */
      gsap.matchMedia().add('(min-width: 900px)', function () {
        var steps = $$('.st'), cur = -1;
        function setStep(i) { if (i === cur) return; cur = i; steps.forEach(function (s, j) { gsap.to(s, { opacity: j === i ? 1 : 0, y: j === i ? 0 : (j < i ? -24 : 24), duration: .5, overwrite: true }); }); }
        gsap.set(steps, { opacity: 0 }); setStep(0);
        var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.story', start: 'top top', end: '+=380%', pin: '.story__pin', scrub: .8, onUpdate: function (s) { setStep(Math.min(3, Math.floor(s.progress * 4))); } } });
        tl.to('#prog', { scaleX: 1, duration: 4 }, 0);
        tl.to(':root', { '--L': 95, '--C': .05, '--H': 128, duration: 4 }, 0);
        sceneTween(tl);
        gsap.fromTo('#birds', { x: -60 }, { x: 160, duration: 14, ease: 'none', repeat: -1, yoyo: true });
        gsap.set(treeEls, { scale: 0, transformOrigin: '50% 100%' });
        gsap.set(':root', { '--L': 96, '--C': .022, '--H': 118 });
        gsap.fromTo(':root', { '--L': 96, '--C': .022, '--H': 118 }, { '--L': 82, '--C': .018, '--H': 85, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top 85%', end: 'top top', scrub: true, immediateRender: false } });
        gsap.set('.story__vis', { backgroundColor: '#cbc5b8' });
        parts.forEach(function (p) { gsap.to(p, { y: -40, x: '+=' + (Math.random() * 60 - 30), duration: 5 + Math.random() * 4, repeat: -1, yoyo: true, ease: 'sine.inOut' }); });
        return function () { gsap.set(':root', { '--L': 96, '--C': .022, '--H': 118 }); };
      });
      gsap.matchMedia().add('(max-width: 899px)', function () {
        gsap.set(treeEls, { scale: 0, transformOrigin: '50% 100%' }); gsap.set('.story__vis', { backgroundColor: '#cbc5b8' });
        var mt = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.story__vis', start: 'top 85%', end: 'bottom 35%', scrub: .6 } }); sceneTween(mt);
        gsap.fromTo('#birds', { x: -60 }, { x: 160, duration: 14, ease: 'none', repeat: -1, yoyo: true });
      });
      /* palette returns to living paper after story */
      gsap.matchMedia().add('(min-width: 900px)', function () {
        gsap.fromTo(':root', { '--L': 95, '--C': .05, '--H': 128 }, { '--L': 96, '--C': .026, '--H': 118, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.methods', start: 'top 90%', end: 'top 40%', scrub: true } });
      });

      /* methods: blobs lean toward pointer */
      if (Core.FINE) $$('.m').forEach(function (m) { var b = m.querySelector('.blob'); m.addEventListener('pointermove', function (e) { var r = m.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * -.12, y: (e.clientY - r.top - r.height / 2) * -.12, duration: .8, ease: 'power3.out' }); }); m.addEventListener('pointerleave', function () { gsap.to(b, { x: 0, y: 0, duration: 1.2, ease: 'elastic.out(1,.5)' }); }); });

      /* chart */
      var tc = gsap.timeline({ scrollTrigger: { trigger: '.chart', start: 'top 75%' } });
      tc.from('#ln', { drawSVG: '0%', duration: 2.2, ease: 'power2.inOut' }, 0).from('#ln2', { drawSVG: '0%', duration: 2, ease: 'power2.inOut' }, .2).from('#area', { opacity: 0, duration: 1.6 }, .8)
        .fromTo('#dotc', { motionPath: { path: '#ln', align: '#ln', alignOrigin: [.5, .5], start: 0, end: 0 } }, { motionPath: { path: '#ln', align: '#ln', alignOrigin: [.5, .5], start: 0, end: 1 }, duration: 2.2, ease: 'power2.inOut' }, 0);
      Core.marquee($('.marquee'), 36);

      /* intro: rings bloom, word rises, circular reveal */
      var heroEls = $$('[data-hero]'); gsap.set(heroEls, { opacity: 0, y: 24 });
      document.body.classList.add('is-loading');
      var tl2 = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl2.from('.loader__rings circle', { scale: 0, transformOrigin: '50% 50%', duration: 1.8, stagger: .12 }, 0)
        .from('.loader__w', { opacity: 0, yPercent: 40, duration: 1.2 }, .3)
        .to('.loader', { clipPath: 'circle(0% at 50% 50%)', duration: 1.3, ease: 'expo.inOut' }, 1.6)
        .add(function () { document.body.classList.remove('is-loading'); }, 3)
        .from(split.chars, { yPercent: 130, rotate: 6, duration: 1.5, stagger: .025 }, 2.1)
        .to(heroEls, { opacity: 1, y: 0, duration: 1.2, stagger: .1 }, 2.6)
        .from('.nav', { yPercent: -120, duration: 1.1 }, 2.6);
      gsap.set('.loader', { clipPath: 'circle(150% at 50% 50%)' });
      return tl2;
    }
  });
  if (Core.RM) document.body.classList.remove('is-loading');
})();
