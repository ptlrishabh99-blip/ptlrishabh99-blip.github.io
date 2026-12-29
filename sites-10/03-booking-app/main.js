(function () {
  var $ = Core.$, $$ = Core.$$, NS = 'http://www.w3.org/2000/svg';
  function ticks(g, cx, cy, r, n, len) { for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, l = document.createElementNS(NS, 'line'), L = i % 3 === 0 ? len * 1.7 : len; l.setAttribute('x1', cx + Math.sin(a) * (r - L)); l.setAttribute('y1', cy - Math.cos(a) * (r - L)); l.setAttribute('x2', cx + Math.sin(a) * r); l.setAttribute('y2', cy - Math.cos(a) * r); l.setAttribute('class', 'tick'); g.appendChild(l); } }
  ticks($('#ticks'), 200, 200, 190, 36, 8); ticks($('#bigTicks'), 250, 250, 240, 48, 9);
  var times = ['09:00', '09:30', '10:30', '12:00', '13:30', '15:00', '16:30', '17:30'];
  function pre() {
    var ms = $$('.m'), on = -1;
    function set(i) { if (i === on) return; on = i; ms.forEach(function (m, k) { m.classList.toggle('is-on', k === i); }); var c = $$('.chip-float'); c.forEach(function (x, k) { gsap.to(x, { opacity: i >= k + 1 ? 1 : 0, y: i >= k + 1 ? 0 : 20, duration: .6, ease: 'back.out(2)' }); }); if (i > 0) Core.sfx.pop(); }
    if (innerWidth > 1000) ScrollTrigger.create({ trigger: '.day', start: 'top top', end: '+=' + innerHeight * 2.4, pin: '.day__pin', scrub: true, onUpdate: function (s) { set(Math.min(3, Math.floor(s.progress * 4))); gsap.set('#bigHand', { rotation: -50 + s.progress * 300 }); } });
    else ms.forEach(function (m, i) { ScrollTrigger.create({ trigger: m, start: 'top 70%', onEnter: function () { set(i); } }); });
    gsap.set('#bigHand', { rotation: -50 });
  }
  function main(rm) {
    if (rm) return null;
    var tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
    tl.from('.hero .hl', { yPercent: 115, duration: 1.3, stagger: .15 }, 0);
    tl.from('.arches i', { yPercent: 105, duration: 1.4, stagger: .12, ease: 'power4.out' }, 0);
    tl.from('.sun', { scale: 0, duration: 1.2, ease: 'elastic.out(1,.5)' }, .7);
    tl.fromTo('[data-hero]:not(.hl)', { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1, stagger: .1 }, .4);
    tl.from('.hero__dial', { opacity: 0, scale: .85, rotate: -12, duration: 1.4 }, .5);
    tl.add(function () { Core.sfx.pop(); }, .8);
    // hero dial: the gnomon follows the scroll across the whole page
    var dt = $('#dtime');
    gsap.set('#gnomon', { rotation: -50 });
    gsap.to('#gnomon', { rotation: 250, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: .6, onUpdate: function (s) { var i = Math.min(times.length - 1, Math.floor(s.progress * times.length)); if (dt.textContent !== times[i]) dt.textContent = times[i]; } } });
    gsap.to('.sun', { y: 180, x: -60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.a1', { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.a3', { yPercent: -22, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    Core.marquee($('.marquee'), 40, true);
    gsap.from('.booker', { y: 90, opacity: 0, duration: 1.3, scrollTrigger: { trigger: '.booker', start: 'top 92%', once: true } });
    gsap.from('.cta .hl', { yPercent: 115, duration: 1.3, stagger: .15, scrollTrigger: { trigger: '.cta', start: 'top 70%', once: true } });
    gsap.to('.hero__dial', { y: -10, repeat: -1, yoyo: true, duration: 3, ease: 'sine.inOut' });
    return tl;
  }
  // loader sun arc
  (function () { var s = $('#ldSun'); if (!s) return; var o = { v: 0 }; gsap.to(o, { v: 1, duration: 1.15, ease: 'power2.inOut', onUpdate: function () { var a = Math.PI * (1 - o.v); s.setAttribute('cx', 100 + 90 * Math.cos(a)); s.setAttribute('cy', 100 - 90 * Math.sin(a)); } }); })();
  Core.start({ pre: pre, main: main, sfx: { kind: 'warm', root: 60, scale: [0, 2, 4, 7, 9] }, burst: { colors: ['#c0532f', '#e1a53a', '#2f3b27', '#efc7b0'], shape: 'dot', size: 10 }, volume: .55, eggTitle: 'Golden hour', eggMsg: 'You found every sun.', onEgg: function () { gsap.fromTo('body', { backgroundColor: '#f7d98a' }, { backgroundColor: '#f4ecdb', duration: 3 }); } });
})();

;(function(){if(!window.gsap||!window.ScrollTrigger||(window.Core&&Core.RM))return;document.querySelectorAll('.svc__i').forEach(function(el,i){gsap.from(el,{opacity:0,y:46,rotate:i%2?1.2:-1.2,duration:1,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 95%',once:true}})});})();

;(function(){var cols=['#c8553d','#e9a83a','#8b9a5b','#f3ead8'],last=0,n=0;
addEventListener('pointermove',function(e){var t=performance.now();if(t-last<38||(window.Core&&Core.RM)||e.pointerType==='touch')return;last=t;var d=document.createElement('i');d.className='trail';d.style.left=e.clientX+'px';d.style.top=e.clientY+'px';d.style.background=cols[n++%4];document.body.appendChild(d);var a=d.animate([{transform:'scale(1)',opacity:.9},{transform:'translate('+((Math.random()-.5)*50)+'px,'+(20+Math.random()*40)+'px) scale(0)',opacity:0}],{duration:700,easing:'cubic-bezier(.2,.8,.2,1)'});a.onfinish=function(){d.remove()}},{passive:true});
if(window.ScrollTrigger&&window.gsap){var set=gsap.quickTo?gsap.quickTo(document.documentElement,'--sk',{duration:.5,ease:'power3'}):null;ScrollTrigger.create({onUpdate:function(self){var v=gsap.utils.clamp(-9,9,self.getVelocity()/-220);document.documentElement.style.setProperty('--sk',v+'deg')}})}})();
