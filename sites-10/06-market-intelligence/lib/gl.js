/* Tiny full-screen fragment-shader runner. Adaptive resolution, pauses off-screen, static frame for reduced motion. */
(function () {
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  Core.shader = function (canvas, frag, o) {
    o = o || {};
    var gl = canvas.getContext('webgl', { antialias: false, alpha: !!o.alpha, powerPreference: 'high-performance', premultipliedAlpha: false }) || canvas.getContext('experimental-webgl');
    if (!gl) { canvas.parentElement && canvas.parentElement.classList.add('no-gl'); return null; }
    var hp = gl.getShaderPrecisionFormat && gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    var ext = gl.getExtension('OES_standard_derivatives');
    var pre = (ext ? '#extension GL_OES_standard_derivatives : enable\n' : '') + 'precision ' + (hp && hp.precision > 0 ? 'highp' : 'mediump') + ' float;\nuniform vec2 uRes;uniform float uTime;uniform vec2 uMouse;uniform float uScroll;\n';
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn('shader', gl.getShaderInfoLog(x)); return null; } return x; }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, pre + frag);
    if (!vs || !fs) { canvas.parentElement.classList.add('no-gl'); return null; }
    var pg = gl.createProgram(); gl.attachShader(pg, vs); gl.attachShader(pg, fs); gl.linkProgram(pg); gl.useProgram(pg);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pg, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var locs = {}; function L(n) { return n in locs ? locs[n] : (locs[n] = gl.getUniformLocation(pg, n)); }
    var api = { u: {}, scale: o.scale || .75, time: 0, visible: true, gl: gl };
    var mx = .5, my = .5, vis = true, last = performance.now(), acc = 0, n = 0, running = false, t0 = performance.now();
    var maxDpr = o.dpr || 1.75;
    function size() {
      var r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, maxDpr) * api.scale;
      var w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    }
    function draw(t) {
      size();
      var m = Core.mouse; mx += (m.x - mx) * .06; my += (m.y - my) * .06;
      gl.uniform2f(L('uRes'), canvas.width, canvas.height); gl.uniform1f(L('uTime'), t); gl.uniform2f(L('uMouse'), mx, my);
      gl.uniform1f(L('uScroll'), (window.scrollY || 0) / Math.max(1, document.body.scrollHeight - innerHeight));
      for (var k in api.u) { var v = api.u[k], l = L(k); if (l == null) continue; if (typeof v === 'number') gl.uniform1f(l, v); else if (v.length === 2) gl.uniform2fv(l, v); else if (v.length === 3) gl.uniform3fv(l, v); else if (v.length === 4) gl.uniform4fv(l, v); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function loop(now) {
      if (!running) return;
      var dt = now - last; last = now; acc += dt; n++;
      if (n === 45) { if (acc / n > 26 && api.scale > .35) { api.scale *= .8; } acc = 0; n = 0; }
      api.time = (now - t0) / 1000 * (o.speed || 1);
      draw(api.time + (o.offset || 0));
      requestAnimationFrame(loop);
    }
    function play() { if (running || Core.RM) return; running = true; last = performance.now(); requestAnimationFrame(loop); }
    function stop() { running = false; }
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; api.visible = vis; if (vis && !document.hidden) play(); else stop(); }, { rootMargin: '100px' }).observe(canvas);
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (vis) play(); });
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); });
    addEventListener('resize', function () { if (Core.RM || !running) draw(api.time + (o.offset || 0) + (Core.RM ? (o.still || 3) : 0)); });
    if (Core.RM) draw(o.still || 3);
    api.render = function () { draw(api.time + (o.offset || 0)); };
    api.play = play; api.stop = stop;
    return api;
  };
})();
