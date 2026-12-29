(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var FRAG = `
  uniform vec3 uA,uB,uC;
  float f(vec2 p){float t=uTime*.16;p+=vec2(sin(p.y*1.3+t),cos(p.x*1.1-t))*.6;float a=sin(p.x*2.1+sin(p.y*1.7+t)*1.4);a+=.5*sin(p.x*4.3-p.y*2.9+t*1.3);a+=.1*sin(p.y*6.1+p.x*3.3-t);return a;}
  float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){
    vec2 uv=gl_FragCoord.xy/uRes; vec2 p=(uv-.5)*vec2(uRes.x/uRes.y,1.)*2.6; p+=(uMouse-.5)*.5; float e=.012;
    vec2 g=vec2(f(p+vec2(e,0.))-f(p-vec2(e,0.)),f(p+vec2(0.,e))-f(p-vec2(0.,e)))/(2.*e);
    vec3 n=normalize(vec3(-g*.17,1.)); vec3 L=normalize(vec3(-.5+(uMouse.x-.5)*1.4,.55+(uMouse.y-.5),.7));
    float d=clamp(dot(n,L),0.,1.); float sp=pow(clamp(dot(reflect(-L,n),vec3(0.,0.,1.)),0.,1.),50.);
    vec3 col=mix(uA,uB,smoothstep(.35,.95,d)); col+=uC*sp*.9; col+=uC*pow(1.-n.z,2.)*.12;
    col*=1.-.35*dot(uv-.5,uv-.5)*2.; col+=(hh(gl_FragCoord.xy+uTime)-.5)*.03;
    gl_FragColor=vec4(col,1.);
  }`;
  var sk = Core.shader($('#silk'), FRAG, { scale: .7, still: 3.1, dpr: 1.4, speed: 1 });
  if (sk) { sk.u.uA = [.05, .01, .01]; sk.u.uB = [.82, .16, .07]; sk.u.uC = [1, .82, .7]; if (Core.RM) sk.render(); }

  /* pieces: floating preview following the cursor */
  var imgs = [1, 2, 3, 4, 5, 6].map(function (i) { return 'assets/plate-' + i + '.jpg'; });
  imgs.forEach(function (s) { var i = new Image(); i.src = s; });
  var fl = $('#float'), fin = $('#floatIn'), list = $('#list');

  Core.start({
    main: function (rm) {
      document.body.classList.remove('is-loading');
      $$('.acc .ac').forEach(function (a) { a.addEventListener('mouseenter', function () { if (Core.FINE) act(a); }); a.addEventListener('click', function () { act(a); }); });
      function act(a) { $$('.acc .ac').forEach(function (x) { x.classList.toggle('on', x === a); }); }
      if (rm) return;

      /* list hover */
      if (Core.FINE) {
        var xt = gsap.quickTo(fl, 'x', { duration: .6, ease: 'power3' }), yt = gsap.quickTo(fl, 'y', { duration: .6, ease: 'power3' }), rt = gsap.quickTo(fl, 'rotation', { duration: .8, ease: 'power3' }), lx = 0;
        $$('#list li').forEach(function (li) {
          li.addEventListener('mouseenter', function () { fin.style.backgroundImage = 'url(' + imgs[+li.dataset.i] + ')'; fl.classList.add('on'); list.classList.add('dim'); });
          li.addEventListener('mouseleave', function () { fl.classList.remove('on'); list.classList.remove('dim'); });
          li.addEventListener('mousemove', function (e) { xt(e.clientX + 30); yt(e.clientY - 100); rt((e.clientX - lx) * .15); lx = e.clientX; });
        });
      }

      /* manifesto */
      var mf = SplitText.create('#manif', { type: 'words', wordsClass: 'w' });
      gsap.to(mf.words, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '#manif', start: 'top 78%', end: 'bottom 50%', scrub: .6 } });

      /* pinned horizontal lookbook with counter-moving ghost word and image parallax */
      gsap.matchMedia().add('(min-width: 900px)', function () {
        var rail = $('.rail'), dist = function () { return rail.scrollWidth - innerWidth; };
        var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.look', start: 'top top', end: function () { return '+=' + dist() * 1.1; }, pin: '.look__pin', scrub: .7, invalidateOnRefresh: true } });
        tl.to(rail, { x: function () { return -dist(); } }, 0).to('.look__bg', { x: function () { return -dist() * .35 + innerWidth * .15; } }, 0);
        $$('.plate .img').forEach(function (img, i) { gsap.fromTo(img, { backgroundPosition: '30% 50%' }, { backgroundPosition: '70% 50%', ease: 'none', scrollTrigger: { trigger: '.look', start: 'top top', end: function () { return '+=' + dist() * 1.1; }, scrub: true } }); });
      });
      gsap.from('.list li', { opacity: 0, y: 40, stagger: .08, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '#list', start: 'top 85%' } });
      gsap.from('.acc .ac', { clipPath: 'inset(100% 0 0 0)', stagger: .12, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.acc', start: 'top 82%' } });
      Core.marquee($('.marquee'), 40);
      addEventListener('pointermove', function (e) { $('.out').style.setProperty('--wx', (e.clientX / innerWidth * 100) + '%'); }, { passive: true });

      /* hero parallax out */
      gsap.to('.hero__txt', { yPercent: 25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.l2', { xPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

      /* intro: counter, curtain opens, hero type lifts */
      var heroEls = $$('[data-hero]'); gsap.set(heroEls, { opacity: 0, y: 16 });
      document.body.classList.add('is-loading');
      var o = { n: 0 }, tl2 = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl2.to(o, { n: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: function () { $('#cnt').textContent = String(Math.round(o.n)).padStart(2, '0'); } }, 0)
        .from('.curtain__c em', { yPercent: 60, opacity: 0, duration: 1.4 }, .2)
        .to('.curtain__c', { opacity: 0, duration: .5, ease: 'power2.in' }, 1.5)
        .to('.curtain__l', { xPercent: -101, duration: 1.5, ease: 'expo.inOut' }, 1.7)
        .to('.curtain__r', { xPercent: 101, duration: 1.5, ease: 'expo.inOut' }, 1.7)
        .add(function () { document.body.classList.remove('is-loading'); }, 3.3)
        .add(Core.lines('.mega span', { yPercent: 130, duration: 1.8, stagger: .14 }), 2.1)
        .to(heroEls, { opacity: 1, y: 0, duration: 1.2, stagger: .12 }, 2.8)
        .from('.nav > *', { opacity: 0, y: -14, stagger: .1, duration: 1 }, 2.7);
      return tl2;
    }
  });
  if (Core.RM) document.body.classList.remove('is-loading');
})();
