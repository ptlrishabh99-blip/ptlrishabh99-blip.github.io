(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  /* spokes */
  [[300, 296], [900, 296]].forEach(function (c, k) {
    var g = $$('.spokes')[k]; for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2, l = document.createElementNS(NS, 'line'); l.setAttribute('x1', c[0] + Math.cos(a) * 14); l.setAttribute('y1', c[1] + Math.sin(a) * 14); l.setAttribute('x2', c[0] + Math.cos(a) * 50); l.setAttribute('y2', c[1] + Math.sin(a) * 50); g.appendChild(l); }
  });

  var cl = $('#carG').cloneNode(true); cl.removeAttribute('id'); $('#storySvg').appendChild(cl); cl.querySelector('.fillb').setAttribute('style', 'fill:url(#paint2)'); cl.querySelectorAll('.lamp').forEach(function(l){l.style.opacity=1;});
  /* horizon + light streaks */
  var FRAG = `
  float h(float x){return fract(sin(x*127.1)*43758.5453);}
  float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){
    vec2 uv=gl_FragCoord.xy/uRes; float asp=uRes.x/uRes.y;
    float hz=.36;
    vec2 c=vec2(.74+(uMouse.x-.5)*.1,hz+.02);
    vec2 d=(uv-c)*vec2(asp,1.7);
    float glow=exp(-dot(d,d)*6.5);
    float sky=smoothstep(1.,hz,uv.y);
    vec3 wine=vec3(.24,.04,.05), gold=vec3(.98,.74,.38);
    vec3 col=mix(vec3(.035,.028,.024),wine,pow(sky,1.6));
    col+=gold*glow*.6;
    col+=wine*1.6*exp(-dot(d,d)*1.3)*.35;
    // streaks
    float y=uv.y*64.; float id=floor(y); float r=h(id);
    float speed=.05+r*.22;
    float x=fract(uv.x*.55-uTime*speed+r*9.);
    float thick=1.-smoothstep(.0,.3,abs(fract(y)-.5));
    float lenS=smoothstep(.55,1.,x)*step(.5,r)*(1.-smoothstep(.985,1.,x));
    float band=smoothstep(.04,.2,uv.y)*smoothstep(.62,.34,uv.y);
    col+=gold*lenS*thick*band*.38*(.4+glow*1.5+.5*r);
    // ground
    float g=smoothstep(hz,hz-.02,uv.y);
    vec3 ground=mix(vec3(.01),vec3(.045,.02,.02),smoothstep(0.,hz,uv.y));
    ground+=gold*glow*.12*smoothstep(0.,hz,uv.y)*(.6+.4*sin(uv.x*90.+uTime));
    col=mix(col,ground,g*.9);
    col+=(hh(gl_FragCoord.xy+uTime)-.5)*.035;
    col*=1.-.55*dot(uv-.5,uv-.5)*1.4;
    gl_FragColor=vec4(col,1.);
  }`;
  var sky = Core.shader($('#sky'), FRAG, { scale: .7, still: 4, dpr: 1.3 });

  /* paints */
  var P = [
    { n: 'Oxblood', s: ['oklch(48% .15 20)', 'oklch(22% .08 20)', 'oklch(9% .02 20)'], t: 'oklch(26% .11 20)' },
    { n: 'Nocturne', s: ['oklch(42% .07 262)', 'oklch(19% .045 262)', 'oklch(8% .02 262)'], t: 'oklch(21% .06 262)' },
    { n: 'Verdigris', s: ['oklch(62% .09 175)', 'oklch(32% .06 185)', 'oklch(10% .02 190)'], t: 'oklch(24% .06 185)' },
    { n: 'Ivory Dust', s: ['oklch(93% .03 85)', 'oklch(78% .04 80)', 'oklch(42% .03 70)'], t: 'oklch(32% .04 80)' },
    { n: 'Tungsten', s: ['oklch(70% .012 250)', 'oklch(40% .012 250)', 'oklch(14% .01 250)'], t: 'oklch(24% .015 250)' }
  ], cur = -1;
  $$('#t1,#t2,#t3,#s1,#s2,#s3').forEach(function (e) { e.style.transition = 'stop-color 1.1s ease'; });
  function paint(i) {
    if (i === cur) return; cur = i; var p = P[i];
    ['t1', 't2', 't3'].forEach(function (id, k) { $('#' + id).style.stopColor = p.s[k]; });
    $('.story').style.setProperty('--tint', p.t);
    $$('.paintname').forEach(function (e, j) { e.classList.toggle('is-on', j === i); });
    $$('.sw').forEach(function (e, j) { e.classList.toggle('on', j === i); });
    $('#pn').textContent = '0' + (i + 1);
  }
  paint(0);

  Core.start({
    main: function (rm) {
      document.body.classList.remove('is-loading');
      if (rm) {
        $$('.sw').forEach(function (b) { b.addEventListener('click', function () { paint(+b.dataset.i); }); });
        $$('#heroCarSvg .line, #heroCarSvg .lamp').forEach(function (e) { e.style.opacity = 1; }); return;
      }
      /* swatches */
      var storyST;
      $$('.sw').forEach(function (b) { b.addEventListener('click', function () { var i = +b.dataset.i; if (storyST && matchMedia('(min-width:900px)').matches) { var y = storyST.start + (i + .5) / 5 * (storyST.end - storyST.start); Core.lenis ? Core.lenis.scrollTo(y, { duration: 1.4 }) : scrollTo(0, y); } else paint(i); }); });

      /* hero scrub: car slides, ghost word drifts the other way, wheels spin */
      gsap.to('#heroCarSvg', { xPercent: 12, scale: 1.06, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__ghost', { xPercent: -62, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__top', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: '20% top', end: 'bottom top', scrub: true } });
      $$('#heroCarSvg .wheel').forEach(function (w, i) { var c = i ? 900 : 300; gsap.to(w, { rotation: 720, svgOrigin: c + ' 296', ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } }); });
      Core.marquee($('.marquee'), 34);

      /* quote word wash */
      var sp = SplitText.create('#quote', { type: 'words', wordsClass: 'w' });
      gsap.to(sp.words, { color: 'oklch(15% .02 40)', stagger: .1, ease: 'none', scrollTrigger: { trigger: '#quote', start: 'top 78%', end: 'bottom 50%', scrub: .6 } });
      gsap.from('.stats b', { yPercent: 40, opacity: 0, stagger: .12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.stats', start: 'top 85%' } });

      /* pinned paint story */
      gsap.matchMedia().add('(min-width: 900px)', function () {
        var co = $$('.co');
        gsap.set(co, { opacity: 0 }); gsap.set('.co i', { scaleX: 0 });
        storyST = ScrollTrigger.create({ trigger: '.story', start: 'top top', end: '+=420%', pin: '.story__pin', scrub: true,
          onUpdate: function (s) { paint(Math.min(4, Math.floor(s.progress * 5))); } });
        var tl = gsap.timeline({ scrollTrigger: { trigger: '.story', start: 'top top', end: '+=420%', scrub: .8 } });
        tl.fromTo('#storySvg', { xPercent: 6, scale: 1.0 }, { xPercent: -4, scale: 1.22, ease: 'none', duration: 5 }, 0);
        [[0, .3], [1, 1.4], [2, 2.6]].forEach(function (a) { tl.to(co[a[0]], { opacity: 1, duration: .3 }, a[1]).to(co[a[0]].querySelector('i'), { scaleX: 1, duration: .4 }, a[1]).to(co[a[0]], { opacity: 0, duration: .3 }, a[1] + 1); });
        return function () { storyST = null; };
      });

      /* models: tilt on pointer */
      if (Core.FINE) $$('.model .art').forEach(function (a) { a.addEventListener('pointermove', function (e) { var r = a.getBoundingClientRect(); gsap.to(a.querySelector('.no'), { x: (e.clientX - r.left - r.width / 2) * .08, y: (e.clientY - r.top - r.height / 2) * .08, duration: .8, ease: 'power3.out' }); }); });
      gsap.from('.model', { y: 80, opacity: 0, stagger: .15, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.models', start: 'top 85%' } });

      /* intro: monogram draws, wordmark tracks open, loader lifts, car is drawn in light */
      var heroEls = $$('[data-hero]'); gsap.set(heroEls, { opacity: 0, y: 20 });
      var lines = $$('#heroCarSvg .line'), lamps = $$('#heroCarSvg .lamp');
      gsap.set(lines, { drawSVG: '0%' }); gsap.set('#heroCarSvg .fillb,#heroCarSvg .glass', { opacity: 0 }); gsap.set(lamps, { opacity: 0 }); gsap.set('#heroCarSvg .spokes line', { opacity: 0 });
      gsap.set('#mk', { drawSVG: '0%' }); gsap.set('#lw', { opacity: 0, letterSpacing: '.9em' });
      var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      document.body.classList.add('is-loading');
      tl.to('#mk', { drawSVG: '100%', duration: 1.4, ease: 'power2.inOut' }, 0)
        .to('#lw', { opacity: 1, letterSpacing: '.3em', duration: 1.6 }, .4)
        .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.2, ease: 'expo.inOut' }, 1.9)
        .add(function () { document.body.classList.remove('is-loading'); }, 3.2)
        .add(Core.lines('.hl', { yPercent: 130, duration: 1.8, stagger: .15 }), 2.3)
        .to(lines, { drawSVG: '100%', duration: 2.6, stagger: .08, ease: 'power2.inOut' }, 2.4)
        .to('#heroCarSvg .fillb', { opacity: 1, duration: 1.8, ease: 'power2.out' }, 4.2)
        .to('#heroCarSvg .glass', { opacity: 1, duration: 1.6 }, 4.4)
        .to('#heroCarSvg .spokes line', { opacity: 1, duration: 1, stagger: .03 }, 4.4)
        .to(lamps, { opacity: 1, duration: .6, stagger: .15, ease: 'power4.in' }, 4.7)
        .fromTo('#heroCarSvg .beam', { opacity: 0, scale: .4, transformOrigin: '1150px 238px' }, { opacity: .75, scale: 1.3, duration: 1.6 }, 4.7)
        .to(heroEls, { opacity: 1, y: 0, duration: 1.4, stagger: .12 }, 3)
        .from('.nav', { yPercent: -120, duration: 1.2 }, 2.8);
      return tl;
    }
  });
  if (Core.RM) document.body.classList.remove('is-loading');
})();
