/* Loopline map builder — simulated. Fictional workflows. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(t, a) { var e = document.createElementNS(NS, t); for (var k in a || {}) e.setAttribute(k, a[k]); return e; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var OWN = { Sales: '#e8548a', Finance: '#f6b91d', Ops: '#ff5a2c', Support: '#1aa6a0', System: '#2a1233' };
  var TYPES = { start: 'Start', task: 'Task', decision: 'Decision', auto: 'Automation', handoff: 'Handoff', end: 'End' };
  var TPL = {
    invoice: { n: 'Invoice approval', runs: 120, nodes: [
      ['n1', 'start', 'Invoice arrives', 'Finance', 1, 60, 260, 0], ['n2', 'task', 'Open & read email', 'Finance', 4, 200, 260, 1], ['n3', 'task', 'Key data into sheet', 'Finance', 8, 350, 260, 1], ['n4', 'decision', 'Over $5k?', 'Finance', 1, 500, 260, 0],
      ['n5', 'task', 'Manager sign-off', 'Ops', 25, 660, 130, 0], ['n6', 'task', 'Match to purchase order', 'Finance', 6, 660, 390, 1], ['n7', 'task', 'Schedule payment', 'Finance', 5, 820, 260, 1], ['n8', 'end', 'Paid & filed', 'Finance', 1, 950, 260, 0]],
      edges: [['n1', 'n2'], ['n2', 'n3'], ['n3', 'n4'], ['n4', 'n5', 'Yes'], ['n4', 'n6', 'No'], ['n5', 'n7'], ['n6', 'n7'], ['n7', 'n8']] },
    onboard: { n: 'Customer onboarding', runs: 40, nodes: [
      ['n1', 'start', 'Deal won', 'Sales', 1, 60, 260, 0], ['n2', 'task', 'Send welcome form', 'Sales', 6, 190, 260, 1], ['n3', 'task', 'Collect documents', 'Support', 20, 330, 260, 0], ['n4', 'decision', 'Docs complete?', 'Support', 1, 480, 260, 0],
      ['n5', 'task', 'Chase missing items', 'Support', 15, 480, 440, 1], ['n6', 'task', 'Create accounts', 'Ops', 12, 640, 260, 1], ['n7', 'task', 'Kick-off call', 'Sales', 30, 790, 260, 0], ['n8', 'end', 'Customer live', 'Sales', 1, 940, 260, 0]],
      edges: [['n1', 'n2'], ['n2', 'n3'], ['n3', 'n4'], ['n4', 'n6', 'Yes'], ['n4', 'n5', 'No'], ['n5', 'n3'], ['n6', 'n7'], ['n7', 'n8']] },
    ticket: { n: 'Support ticket', runs: 400, nodes: [
      ['n1', 'start', 'Ticket received', 'Support', 1, 60, 260, 0], ['n2', 'task', 'Triage & tag', 'Support', 5, 210, 260, 1], ['n3', 'decision', 'Known issue?', 'Support', 1, 370, 260, 0],
      ['n4', 'task', 'Send help-centre answer', 'Support', 3, 560, 140, 1], ['n5', 'task', 'Escalate to engineer', 'Ops', 40, 560, 390, 0], ['n6', 'task', 'Reply & close', 'Support', 8, 760, 390, 1], ['n7', 'end', 'Resolved', 'Support', 1, 940, 260, 0]],
      edges: [['n1', 'n2'], ['n2', 'n3'], ['n3', 'n4', 'Yes'], ['n3', 'n5', 'No'], ['n4', 'n7'], ['n5', 'n6'], ['n6', 'n7']] }
  };
  var S = { tpl: 'invoice', nodes: [], edges: [], sel: null, conn: false, src: null, id: 100, sim: false, automated: false, runs: 120, base: null };
  function load(k) {
    S.tpl = k; var t = TPL[k]; S.nodes = t.nodes.map(function (n) { return { id: n[0], type: n[1], label: n[2], owner: n[3], min: n[4], x: n[5], y: n[6], rep: !!n[7], auto: false }; });
    S.edges = t.edges.map(function (e) { return { from: e[0], to: e[1], label: e[2] || '' }; }); S.sel = null; S.automated = false; S.runs = t.runs; $('#runs').value = t.runs; $('#runv').textContent = t.runs;
    S.base = null; draw(); insp(); stats(); $('#sim').innerHTML = 'Simulation log appears here.';
  }
  function node(id) { return S.nodes.filter(function (n) { return n.id === id })[0]; }
  function orth(a, b) {
    var x1 = a.x, y1 = a.y, x2 = b.x, y2 = b.y, r = 16, back = x2 <= x1 - 10;
    if (back) { var yy = Math.max(y1, y2) + 70; return 'M' + x1 + ' ' + y1 + ' V' + yy + ' H' + x2 + ' V' + y2; }
    if (Math.abs(y1 - y2) < 2) return 'M' + x1 + ' ' + y1 + ' H' + x2;
    var mx = (x1 + x2) / 2, s = y2 > y1 ? 1 : -1;
    return 'M' + x1 + ' ' + y1 + ' H' + (mx - r) + ' Q' + mx + ' ' + y1 + ' ' + mx + ' ' + (y1 + s * r) + ' V' + (y2 - s * r) + ' Q' + mx + ' ' + y2 + ' ' + (mx + r) + ' ' + y2 + ' H' + x2;
  }
  var pathCache = {};
  function draw() {
    var svg = $('#svg'); svg.innerHTML = ''; pathCache = {};
    var ge = svgEl('g'), gl = svgEl('g'), gn = svgEl('g'); svg.appendChild(ge); svg.appendChild(gl); svg.appendChild(gn);
    var slow = slowest();
    S.edges.forEach(function (e, i) {
      var a = node(e.from), b = node(e.to); if (!a || !b) return; var d = orth(a, b), p = svgEl('path', { d: d, class: 'edge', stroke: OWN[a.owner] || '#2a1233' }); ge.appendChild(p); pathCache[i] = p;
      if (e.label) { var pt = p.getPointAtLength(Math.min(p.getTotalLength() * .6, p.getTotalLength() - 30)); var g = svgEl('g'); g.appendChild(svgEl('rect', { x: pt.x - 20, y: pt.y - 11, width: 40, height: 22, rx: 11, class: 'elabbg', stroke: '#2a1233', 'stroke-width': 2.5 })); var t = svgEl('text', { x: pt.x, y: pt.y + 4, class: 'elab', 'text-anchor': 'middle' }); t.textContent = e.label; g.appendChild(t); gl.appendChild(g); }
      var arrow = svgEl('path', { d: 'M-7 -7 L7 0 L-7 7Z', fill: OWN[a.owner] || '#2a1233', stroke: '#2a1233', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }); var L = p.getTotalLength(), q = p.getPointAtLength(L - 26), q2 = p.getPointAtLength(L - 30); arrow.setAttribute('transform', 'translate(' + q.x + ',' + q.y + ') rotate(' + (Math.atan2(q.y - q2.y, q.x - q2.x) * 180 / Math.PI) + ')'); gl.appendChild(arrow);
    });
    S.nodes.forEach(function (n) {
      var g = svgEl('g', { class: 'nd' + (S.sel === n.id ? ' sel' : '') + (n.auto ? ' auto' : '') + (slow === n.id && !n.auto ? ' slow' : '') + (S.src === n.id ? ' src' : ''), 'data-id': n.id, transform: 'translate(' + n.x + ',' + n.y + ')', tabindex: 0, role: 'button', 'aria-label': n.label });
      var sh; if (n.type === 'decision') sh = svgEl('path', { d: 'M0 -26 L30 0 L0 26 L-30 0Z', class: 'sh', 'stroke-linejoin': 'round' }); else if (n.type === 'start' || n.type === 'end') sh = svgEl('rect', { x: -34, y: -18, width: 68, height: 36, rx: 18, class: 'sh' }); else if (n.type === 'handoff') sh = svgEl('rect', { x: -22, y: -22, width: 44, height: 44, rx: 8, class: 'sh' }); else sh = svgEl('circle', { r: 20, class: 'sh' });
      g.appendChild(sh);
      if (n.auto || n.type === 'auto') { g.appendChild(svgEl('path', { d: 'M3 -12 L-8 3 H0 L-3 13 L8 -3 H0Z', fill: '#f6b91d', stroke: '#2a1233', 'stroke-width': 1.5, 'stroke-linejoin': 'round' })); }
      else g.appendChild(svgEl('circle', { r: 6, fill: OWN[n.owner] || '#2a1233', stroke: n.type === 'task' ? 'none' : 'none' }));
      var t = svgEl('text', { y: n.type === 'decision' ? -38 : -30 }); t.textContent = n.label.length > 21 ? n.label.slice(0, 20) + '…' : n.label; var tt = svgEl('title'); tt.textContent = n.label; g.appendChild(tt); g.appendChild(t);
      var m = svgEl('text', { y: 44, class: 'mins' }); m.textContent = n.type === 'start' || n.type === 'end' || n.type === 'decision' ? n.owner : n.min + ' min · ' + n.owner; g.appendChild(m);
      gn.appendChild(g); bind(g, n);
    });
  }
  /* pointer drag, connect, select */
  var drag = null;
  function pt(ev) { var svg = $('#svg'), p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  function bind(g, n) {
    g.addEventListener('pointerdown', function (ev) {
      if (S.sim) return; ev.preventDefault(); if (S.conn) { if (!S.src) { S.src = n.id; $('#cvhint').textContent = 'Now click the destination stop'; draw(); } else if (S.src !== n.id) { var lbl = node(S.src).type === 'decision' ? (S.edges.filter(function (e) { return e.from === S.src }).length ? 'No' : 'Yes') : ''; S.edges.push({ from: S.src, to: n.id, label: lbl }); S.src = null; S.conn = false; $('#bconn').classList.remove('on'); $('#cvhint').textContent = 'Connected'; draw(); stats(); Snd.pop(); } return; }
      var p = pt(ev); drag = { n: n, dx: n.x - p.x, dy: n.y - p.y, moved: 0, g: g }; g.setPointerCapture(ev.pointerId); select(n.id, true);
    });
    g.addEventListener('pointermove', function (ev) { if (!drag || drag.n !== n) return; var p = pt(ev); n.x = Math.max(30, Math.min(970, Math.round((p.x + drag.dx) / 10) * 10)); n.y = Math.max(40, Math.min(480, Math.round((p.y + drag.dy) / 10) * 10)); drag.moved++; redrawEdges(); g.setAttribute('transform', 'translate(' + n.x + ',' + n.y + ')'); });
    g.addEventListener('pointerup', function () { if (drag && drag.moved > 2) { Snd.tick(2); } drag = null; draw(); });
    g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select(n.id); } });
  }
  function redrawEdges() { var svg = $('#svg'), ge = svg.firstChild, gl = svg.childNodes[1]; ge.innerHTML = ''; gl.innerHTML = ''; S.edges.forEach(function (e) { var a = node(e.from), b = node(e.to); if (!a || !b) return; ge.appendChild(svgEl('path', { d: orth(a, b), class: 'edge', stroke: OWN[a.owner] || '#2a1233' })); }); }
  function select(id, keep) { S.sel = id; if (!keep) draw(); else Array.prototype.forEach.call(document.querySelectorAll('.nd'), function (g) { g.classList.toggle('sel', g.dataset.id === id); }); insp(); Snd.tick(1); }
  function insp() {
    var box = $('#insp'), n = node(S.sel); if (!n) { box.innerHTML = '<p class="mono dim">Select a stop to edit it. Drag to move. Use Connect to draw a link.</p>'; return; }
    box.innerHTML = '<label class="f"><span>Stop name</span><input id="il" value="' + esc(n.label).replace(/"/g, '&quot;') + '" maxlength="30"></label><div class="two"><label class="f"><span>Owner</span><select id="io">' + Object.keys(OWN).map(function (o) { return '<option' + (o === n.owner ? ' selected' : '') + '>' + o + '</option>' }).join('') + '</select></label><label class="f"><span>Minutes</span><input id="im" type="number" min="1" max="600" value="' + n.min + '"></label></div><label class="f"><span>Type</span><select id="it">' + Object.keys(TYPES).map(function (k) { return '<option value="' + k + '"' + (k === n.type ? ' selected' : '') + '>' + TYPES[k] + '</option>' }).join('') + '</select></label>';
    $('#il').oninput = function () { n.label = this.value || 'Untitled'; draw(); };
    $('#io').onchange = function () { n.owner = this.value; draw(); stats(); }; $('#im').oninput = function () { n.min = Math.max(1, +this.value || 1); draw(); stats(); };
    $('#it').onchange = function () { n.type = this.value; if (n.type === 'auto') { n.auto = true; n.owner = 'System'; n.min = Math.min(n.min, 2); } draw(); insp(); stats(); };
  }
  /* analysis */
  function out(id) { return S.edges.filter(function (e) { return e.from === id }); }
  function pathOrder(choose) {
    var start = S.nodes.filter(function (n) { return n.type === 'start' })[0] || S.nodes[0], seen = {}, order = [], cur = start; if (!cur) return order;
    while (cur && !seen[cur.id]) { seen[cur.id] = 1; order.push(cur); var o = out(cur.id); if (!o.length) break; var e = (cur.type === 'decision' && choose) ? (o.filter(function (x) { return x.label === choose(cur) })[0] || o[0]) : o[0]; cur = node(e.to); }
    return order;
  }
  function slowest() { var m = null; S.nodes.forEach(function (n) { if (!n.auto && n.type !== 'start' && n.type !== 'end' && n.type !== 'decision' && (!m || n.min > m.min)) m = n; }); return m ? m.id : null; }
  function totals() {
    var all = S.nodes.filter(function (n) { return n.type === 'task' || n.type === 'handoff' || n.type === 'auto' }), hand = S.edges.filter(function (e) { var a = node(e.from), b = node(e.to); return a && b && a.owner !== b.owner }).length;
    var path = pathOrder(), mins = path.reduce(function (s, n) { return s + (n.type === 'task' || n.type === 'handoff' || n.type === 'auto' ? n.min : 0) }, 0), manual = all.filter(function (n) { return !n.auto && n.type !== 'auto' }).length;
    return { steps: all.length, hand: hand, mins: mins, manual: manual, auto: all.length - manual, pct: all.length ? Math.round((all.length - manual) / all.length * 100) : 0 };
  }
  function stats() {
    var t = totals(); if (S.base == null) S.base = t.mins; var save = Math.max(0, S.base - t.mins), hrs = Math.round(save * S.runs / 60);
    $('#stats').innerHTML = '<div class="stat"><b>' + t.steps + '</b><span>Steps</span></div><div class="stat"><b>' + t.hand + '</b><span>Handoffs</span></div><div class="stat hl"><b>' + t.mins + 'm</b><span>Happy-path time</span></div><div class="stat' + (t.pct > 0 ? ' good' : '') + '"><b>' + t.pct + '%</b><span>Automated</span></div>' + (save > 0 ? '<div class="stat good" style="grid-column:1/-1"><b>' + hrs + ' h / month</b><span>Hours given back at ' + S.runs + ' runs</span></div>' : '');
  }
  function simulate() {
    if (S.sim) return; var path = pathOrder(function (d) { return Math.random() < .5 ? 'Yes' : 'No'; }); if (path.length < 2) { Kit.toast('Add a Start and connect some stops'); return; }
    S.sim = true; var btn = $('#bsim'); btn.classList.add('busy'); btn.firstElementChild.textContent = '… running'; var log = $('#sim'); log.innerHTML = '<b>Job #' + (1000 + (Math.random() * 900 | 0)) + '</b> enters the line.'; var clock = 0, owners = {}, svg = $('#svg');
    var tok = svgEl('circle', { r: 11, class: 'tok', cx: path[0].x, cy: path[0].y }); svg.appendChild(tok);
    var i = 0, prevN = null;
    function hop() {
      if (i >= path.length) { done(); return; }
      var n = path[i], prev = prevN; prevN = n;
      var go = function () {
        var wait = n.type === 'task' || n.type === 'handoff' || n.type === 'auto' ? n.min : 0; clock += wait; owners[n.owner] = (owners[n.owner] || 0) + wait;
        var g = document.querySelector('.nd[data-id="' + n.id + '"]'); if (g && window.gsap && !Core.RM) gsap.fromTo(g, { scale: 1 }, { scale: 1.12, svgOrigin: n.x + ' ' + n.y, duration: .25, yoyo: true, repeat: 1, ease: 'back.out(3)' });
        log.insertAdjacentHTML('beforeend', '<br>' + (n.type === 'start' ? '' : '→ ') + '<b>' + esc(n.label) + '</b> · ' + n.owner + (wait ? ' · <i>' + wait + ' min</i>' : '') + (n.type === 'decision' ? ' · branch ' + (path[i + 1] && S.edges.filter(function (e) { return e.from === n.id && e.to === path[i + 1].id })[0] ? S.edges.filter(function (e) { return e.from === n.id && e.to === path[i + 1].id })[0].label : '') : ''));
        log.scrollTop = 1e6; Snd.step(i); i++; setTimeout(hop, Core.RM ? 0 : 260);
      };
      if (!prev || Core.RM || !window.gsap) { tok.setAttribute('cx', n.x); tok.setAttribute('cy', n.y); go(); return; }
      var e = S.edges.filter(function (x) { return x.from === prev.id && x.to === n.id })[0], pi = S.edges.indexOf(e), p = pathCache[pi];
      if (!p) { tok.setAttribute('cx', n.x); tok.setAttribute('cy', n.y); go(); return; }
      var L = p.getTotalLength(), o = { t: 0 }; gsap.to(o, { t: 1, duration: Math.max(.5, L / 520), ease: 'power1.inOut', onUpdate: function () { var q = p.getPointAtLength(L * o.t); tok.setAttribute('cx', q.x); tok.setAttribute('cy', q.y); }, onComplete: go });
    }
    function done() {
      tok.remove(); S.sim = false; btn.classList.remove('busy'); btn.firstElementChild.textContent = '▶ Simulate again'; var top = Object.keys(owners).sort(function (a, b) { return owners[b] - owners[a] })[0]; var hand = 0; for (var k = 1; k < path.length; k++) if (path[k].owner !== path[k - 1].owner) hand++;
      log.insertAdjacentHTML('beforeend', '<br><b>■ Done</b> — <i>' + clock + ' min</i> of work, ' + hand + ' handoff(s). Most time sits with <b>' + top + '</b> (' + owners[top] + ' min).'); log.scrollTop = 1e6; Snd.win();
    }
    hop();
  }
  function automate() {
    if (S.sim) return; var n = 0; S.nodes.forEach(function (x) { if (!x.auto && x.rep && x.type === 'task') { x.auto = true; x.type = 'auto'; x.owner = 'System'; x.min = Math.max(1, Math.round(x.min * .1)); n++; } });
    if (!n) { Kit.toast(S.automated ? 'Already automated what can be' : 'No repetitive stops to automate here'); return; }
    S.automated = true; draw(); stats(); insp(); var t = totals(), hrs = Math.round(Math.max(0, S.base - t.mins) * S.runs / 60);
    $('#sim').innerHTML = '<b>⚡ ' + n + ' stop(s) automated.</b> Happy path ' + S.base + ' → <i>' + t.mins + ' min</i>. That gives back about <b>' + hrs + ' hours a month</b> at ' + S.runs + ' runs.';
    Snd.win(); var b = $('#bauto').getBoundingClientRect(); Kit.confetti(b.left + b.width / 2, b.top, ['#f6b91d', '#ff5a2c', '#1aa6a0', '#e8548a'], 80);
    if (window.gsap && !Core.RM) S.nodes.forEach(function (x, i) { if (!x.auto) return; var g = document.querySelector('.nd[data-id="' + x.id + '"]'); if (g) gsap.fromTo(g, { scale: 1.45 }, { scale: 1, svgOrigin: x.x + ' ' + x.y, duration: .8, ease: 'elastic.out(1,.4)', delay: i * .06 }); });
  }
  function addNode(type) {
    var n = { id: 'n' + (S.id++), type: type, label: TYPES[type] === 'Task' ? 'New task' : 'New ' + TYPES[type].toLowerCase(), owner: type === 'auto' ? 'System' : 'Ops', min: type === 'task' || type === 'handoff' ? 10 : type === 'auto' ? 1 : 1, x: 120 + (S.nodes.length % 8) * 100, y: 80 + ((S.nodes.length * 70) % 360), rep: false, auto: type === 'auto' }; S.nodes.push(n); S.sel = n.id; draw(); insp(); stats(); Snd.pop();
    var g = document.querySelector('.nd[data-id="' + n.id + '"]'); if (g && window.gsap && !Core.RM) gsap.from(g, { scale: 0, svgOrigin: n.x + ' ' + n.y, duration: .6, ease: 'back.out(3)' });
  }
  function del() { if (!S.sel) { Kit.toast('Select a stop first'); return; } S.nodes = S.nodes.filter(function (n) { return n.id !== S.sel }); S.edges = S.edges.filter(function (e) { return e.from !== S.sel && e.to !== S.sel }); S.sel = null; draw(); insp(); stats(); Snd.pop(); }
  function sop() {
    var path = pathOrder(function () { return 'Yes'; }), t = totals(), md = '# SOP — ' + TPL[S.tpl].n + ' (concept sample, simulated)\n\nHappy-path time: ' + t.mins + ' min · ' + t.hand + ' handoffs · ' + t.pct + '% automated\n\n';
    path.forEach(function (n, i) { md += (i + 1) + '. **' + n.label + '** — ' + n.owner + (n.type === 'task' || n.type === 'auto' || n.type === 'handoff' ? ' (' + n.min + ' min)' : '') + (n.auto ? ' ⚡ automated' : '') + '\n'; var o = out(n.id); if (n.type === 'decision') o.forEach(function (e) { md += '   - If **' + (e.label || '?') + '** → ' + node(e.to).label + '\n'; }); });
    return md;
  }
  function init() {
    if (!$('#pb')) return;
    var s = $('#tpl'); Object.keys(TPL).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = TPL[k].n; s.appendChild(o); }); s.onchange = function () { load(s.value); Snd.whoosh(); };
    var ad = $('#adds'); [['start', 'r', 'Start'], ['task', 'p', 'Task'], ['decision', 'd', 'Decision'], ['auto', 'a', 'Automation'], ['handoff', 'p', 'Handoff'], ['end', 'r', 'End']].forEach(function (a) { var b = document.createElement('button'); b.className = 'ab'; b.innerHTML = '<i class="' + a[1] + '"></i>' + a[2]; b.onclick = function () { addNode(a[0]); }; ad.appendChild(b); });
    $('#bconn').onclick = function () { S.conn = !S.conn; S.src = null; this.classList.toggle('on', S.conn); $('#cvhint').textContent = S.conn ? 'Click the starting stop' : 'Drag stops · click to select'; draw(); };
    $('#bdel').onclick = del; $('#bsim').onclick = simulate; $('#bauto').onclick = automate; $('#bundo').onclick = function () { load(S.tpl); Snd.whoosh(); };
    $('#runs').oninput = function () { S.runs = +this.value; $('#runv').textContent = this.value; stats(); Snd.tick(S.runs / 100); if (S.automated) { var t = totals(); } };
    $('#bsvg').onclick = function () { var svg = $('#svg').cloneNode(true); svg.setAttribute('xmlns', NS); var bg = svgEl('rect', { width: 1000, height: 520, fill: '#fff8e8' }); svg.insertBefore(bg, svg.firstChild); var css = '<style>text{font:700 12px monospace;text-anchor:middle;fill:#2a1233}.edge{fill:none;stroke-width:8;stroke-linecap:round}.sh{fill:#fff;stroke:#2a1233;stroke-width:5}.auto .sh{fill:#1aa6a0}.elab{font-size:11px}.elabbg{fill:#fff8e8}.mins{fill:#ff5a2c;font-size:10px}</style>'; Kit.download('loopline-' + S.tpl + '-map.svg', '<?xml version="1.0"?>' + svg.outerHTML.replace('>', '>' + css), 'image/svg+xml'); Kit.toast('Map exported · SVG'); };
    $('#bsop').onclick = function () { Kit.download('loopline-' + S.tpl + '-sop.md', sop(), 'text/markdown'); Kit.toast('SOP exported · Markdown'); };
    addEventListener('keydown', function (e) { if ((e.key === 'Delete' || e.key === 'Backspace') && S.sel && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && document.querySelector('#pb:hover')) { e.preventDefault(); del(); } });
    load('invoice');
    window.LoopDemo = { S: S, simulate: simulate, automate: automate, load: load, sop: sop };
  }
  document.addEventListener('DOMContentLoaded', init);
})();
