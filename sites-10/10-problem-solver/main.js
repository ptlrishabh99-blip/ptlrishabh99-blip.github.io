(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  Snd.voice = { wave: 'sine', base: 392, vol: .7 };
  /* hero: bronze topographic contours */
  var FRAG = '\
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.1+vec2(3.1,1.7);a*=.5;}return s;}\
  void main(){\
    vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;vec2 p=(uv-.5)*vec2(asp,1.)*2.2;vec2 m=(uMouse-.5)*vec2(asp,1.)*2.2;\
    float t=uTime*.04;\
    float f=fbm(p*.9+vec2(t,-t*.7))+.35*fbm(p*2.2-t*1.3);\
    f+=.25*exp(-length(p-m)*1.6);\
    float lv=f*14.;float line=abs(fract(lv)-.5);float w=fwidth(lv)*1.0+.001;float c=1.-smoothstep(.0,w*1.4+.02,line);\
    float major=1.-smoothstep(.0,w*2.4+.03,abs(fract(lv/5.)-.5)*5./5.*1.);\
    vec3 br=vec3(.72,.53,.29);vec3 col=vec3(.03,.025,.018)+br*c*.55*(.25+f)+vec3(.85,.66,.39)*c*exp(-length(p-m)*1.8)*.9;\
    col+=br*.06*smoothstep(.3,.9,f);\
    col*=1.-.5*dot(uv-.5,uv-.5)*2.;col+=(h(gl_FragCoord.xy+uTime)-.5)*.02;\
    gl_FragColor=vec4(col,1.);\
  }';
  var gl = Core.shader($('#contours'), FRAG.replace('fwidth(lv)*1.0', '.08'), { scale: .8, still: 3, dpr: 1.3 });
  if (gl && Core.RM) gl.render();
  /* cursor spotlight */
  var spot = $('#spot'); if (Core.FINE && !Core.RM) { var sx = gsap.quickTo(spot, 'x', { duration: .8, ease: 'power3' }), sy = gsap.quickTo(spot, 'y', { duration: .8, ease: 'power3' }); addEventListener('pointermove', function (e) { sx(e.clientX); sy(e.clientY); }); }
  Core.start({
    duration: 1.25,
    main: function (rm) {
      Kit.counters(); Kit.services();
      if (rm) { document.body.classList.remove('is-loading'); return; }
      var tl = gsap.timeline();
      gsap.set(['#vc', '#vp'], { drawSVG: '0%' });
      tl.to('#vc', { drawSVG: '100%', duration: 1, ease: 'power2.inOut' }, 0).to('#vp', { drawSVG: '100%', duration: .9, ease: 'power2.inOut' }, .2)
        .from('#vw2', { opacity: 0, letterSpacing: '1em', duration: 1.1, ease: 'expo.out' }, .1)
        .to('#vs', { duration: .8, scrambleText: { text: "L'atelier des problèmes", chars: 'abcdefghij', speed: .6 } }, .3)
        .add(function () { Snd.tick(); }, .9)
        .to('.veil__c', { opacity: 0, duration: .45 }, 1.3)
        .to('.veil__l', { xPercent: -101, duration: 1.3, ease: 'expo.inOut' }, 1.45).to('.veil__r', { xPercent: 101, duration: 1.3, ease: 'expo.inOut' }, 1.45)
        .add(function () { document.body.classList.remove('is-loading'); }, 1.5)
        .set('#h1 .ln>span', { opacity: 1 }, 1.7)
        .from('#h1 .ln>span', { yPercent: 120, rotate: 2, duration: 1.4, ease: 'expo.out', stagger: .16 }, 1.7)
        .from('[data-hero]', { y: 30, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .12 }, 2.2)
        .from('#seal', { scale: .6, opacity: 0, duration: 1.8, ease: 'expo.out' }, 2.0);
      gsap.to('.hero__in', { yPercent: -16, opacity: .1, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('#seal', { y: -120, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      Core.marquee($('.belt .marquee'), 40);
      /* rooms: big numeral flips, rows light up */
      var rn = $('#rnum span'), roman = ['I', 'II', 'III', 'IV', 'V'], cur = 0;
      $$('.rl').forEach(function (r, i) {
        ScrollTrigger.create({ trigger: r, start: 'top 55%', end: 'bottom 55%', onToggle: function (s) { if (!s.isActive) return; $$('.rl').forEach(function (x, k) { x.classList.toggle('on', k === i); }); if (i !== cur) { cur = i; $('#rcur').textContent = i + 1; gsap.fromTo(rn, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .9, ease: 'expo.out', onStart: function () { rn.textContent = roman[i]; } }); Snd.step(i); } } });
      });
      /* atelier */
      gsap.from('.at', { y: 90, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.at', start: 'top 92%', once: true } });
      $$('.plan').forEach(function (p, i) { gsap.from(p, { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', delay: i * .1, scrollTrigger: { trigger: '.plans__g', start: 'top 85%', once: true } }); });
      gsap.set(['#cm1', '#cm2', '#cm3'], { drawSVG: '0%' }); gsap.to(['#cm1', '#cm2', '#cm3'], { drawSVG: '100%', duration: 2.4, ease: 'power2.inOut', stagger: .3, scrollTrigger: { trigger: '.cta', start: 'top 70%', once: true } });
      gsap.to('.cta__m', { rotate: 360, duration: 120, repeat: -1, ease: 'none' });
      var cs = SplitText.create('#cta', { type: 'lines', mask: 'lines' }); gsap.from(cs.lines, { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: .15, scrollTrigger: { trigger: '#cta', start: 'top 82%', once: true } });
    }
  });
  var vw = $('#vw'), vid = $('#vid');
  function play() { vw.classList.add('playing'); vid.controls = true; Snd.duck(true); vid.muted = false; vid.play().catch(function () { }); }
  vw.addEventListener('click', function () { if (!vw.classList.contains('playing')) play(); });
  vid.addEventListener('pause', function () { Snd.duck(false); }); vid.addEventListener('play', function () { Snd.duck(true); }); vid.addEventListener('ended', function () { vw.classList.remove('playing'); vid.controls = false; Snd.duck(false); });
  Kit.egg($('#wm'), 3, function () { Kit.toast('A private viewing — noted.'); var r = $('#wm').getBoundingClientRect(); Kit.confetti(r.left + 40, r.top + 20, ['#b8864b', '#d9a964', '#efe6d6'], 120); gsap.fromTo('#seal', { rotate: 0 }, { rotate: 360, duration: 1.8, ease: 'expo.out' }); });
})();
