/* Sound: looping generated music (user-toggled) + tiny synthesised UI sfx. Default OFF; starts only on click. */
(function () {
  var W = window, D = document;
  var cfg = D.body.dataset, track = cfg.track || 'assets/music';
  var Snd = W.Snd = { on: false, voice: { wave: 'sine', base: 520, vol: .5 }, ctx: null, ducked: false };
  var audio = new Audio(); audio.loop = true; audio.preload = 'none'; audio.volume = 0;
  function src() { var ok = false; audio.src = track + (ok ? '.ogg' : '.mp3'); }
  var vol = 0, target = 0, raf = 0, MAX = parseFloat(cfg.vol || .5);
  function fade() {
    cancelAnimationFrame(raf);
    (function step() {
      vol += (target - vol) * .06; if (Math.abs(target - vol) < .004) vol = target;
      audio.volume = Math.max(0, Math.min(1, vol));
      if (vol === target) { if (target === 0) audio.pause(); return; }
      raf = requestAnimationFrame(step);
    })();
  }
  function ctx() {
    if (!Snd.ctx) { var C = W.AudioContext || W.webkitAudioContext; if (!C) return null; Snd.ctx = new C(); }
    if (Snd.ctx.state === 'suspended') Snd.ctx.resume(); return Snd.ctx;
  }
  /* ---------- sfx ---------- */
  function tone(f, t0, dur, type, g, slide) {
    var c = ctx(); if (!c) return; var o = c.createOscillator(), a = c.createGain(), now = c.currentTime + (t0 || 0);
    o.type = type || Snd.voice.wave; o.frequency.setValueAtTime(f, now); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), now + dur);
    a.gain.setValueAtTime(0, now); a.gain.linearRampToValueAtTime((g || .2) * Snd.voice.vol, now + .006); a.gain.exponentialRampToValueAtTime(.0001, now + dur);
    o.connect(a); a.connect(c.destination); o.start(now); o.stop(now + dur + .02);
  }
  var lastTick = 0;
  Snd.tick = function (k) { if (!Snd.on) return; var n = performance.now(); if (n - lastTick < 45) return; lastTick = n; tone(Snd.voice.base * 2 * (1 + (k || 0) * .06), 0, .06, null, .09); };
  Snd.pop = function () { if (!Snd.on) return; tone(Snd.voice.base * 1.5, 0, .12, null, .22, .5); tone(Snd.voice.base * 3, .02, .09, 'triangle', .1); };
  Snd.step = function (i) { if (!Snd.on) return; var sc = [0, 2, 4, 7, 9, 12, 14, 16]; tone(Snd.voice.base * Math.pow(2, sc[(i || 0) % 8] / 12), 0, .22, null, .16); };
  Snd.win = function () { if (!Snd.on) return; [0, 4, 7, 12, 16].forEach(function (s, i) { tone(Snd.voice.base * 2 * Math.pow(2, s / 12), i * .07, .4, null, .15); }); };
  Snd.whoosh = function () {
    if (!Snd.on) return; var c = ctx(); if (!c) return; var n = c.sampleRate * .5, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(400, c.currentTime); f.frequency.exponentialRampToValueAtTime(3500, c.currentTime + .45); g.gain.value = .14 * Snd.voice.vol * 2;
    s.connect(f); f.connect(g); g.connect(c.destination); s.start();
  };
  Snd.duck = function (d) { Snd.ducked = d; target = (Snd.on && !d) ? MAX : 0; if (target > 0 && audio.paused) { audio.play().catch(function () {}); } fade(); };
  /* ---------- toggle ---------- */
  var b = D.createElement('button'); b.className = 'snd'; b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Toggle background music');
  b.innerHTML = '<span class="snd__bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="snd__t">Sound off</span>';
  D.body.appendChild(b);
  function set(on) {
    Snd.on = on; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.querySelector('.snd__t').textContent = on ? 'Sound on' : 'Sound off';
    if (on) { if (!audio.src) src(); ctx(); audio.play().catch(function () {}); target = Snd.ducked ? 0 : MAX; fade(); setTimeout(Snd.pop, 30); } else { target = 0; fade(); }
  }
  b.addEventListener('click', function () { set(!Snd.on); });
  Snd.set = set;
  /* delegated hover/click feedback */
  D.addEventListener('pointerover', function (e) { var t = e.target.closest && e.target.closest('button:not(.snd),a,[data-tick],.chip,.tick'); if (t && e.pointerType !== 'touch') Snd.tick(Math.random() * 4 | 0); });
  D.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('button:not(.snd),[data-pop],.chip,.tick'); if (t) Snd.pop(); });
})();
