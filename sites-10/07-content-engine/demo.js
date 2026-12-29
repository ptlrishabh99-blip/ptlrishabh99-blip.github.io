/* Zingle calendar — simulated generation. Fictional brand, placeholder copy. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  function el(t, a, kids) { var e = document.createElement(t); for (var k in a || {}) { if (k === 'text') e.textContent = a[k]; else e.setAttribute(k, a[k]); } (kids || []).forEach(function (c) { e.appendChild(c); }); return e; }
  var CH = { ig: { n: 'Social', c: '#ff3d8b', f: ['Carousel', 'Reel script', 'Photo post', 'Story set'] }, li: { n: 'LinkedIn', c: '#2b3cff', f: ['Text post', 'Poll', 'Article teaser'] }, blog: { n: 'Blog', c: '#ffd400', f: ['Blog post'] }, news: { n: 'Newsletter', c: '#2fe0b0', f: ['Newsletter'] }, vid: { n: 'Short video', c: '#ff7a29', f: ['15s video', '30s explainer'] } };
  var IND = {
    coffee: { n: 'Coffee roaster', t: ['why fresh beats cheap', 'the 4 brew methods, ranked', 'meet the farm behind this month\'s bag', 'what "single origin" really means', 'how to store beans so they last', 'behind the roast: a 12-minute story', 'the grinder mistake everyone makes', 'cold brew vs iced coffee', 'a barista\'s morning routine', 'decaf, demystified', 'the gift guide for coffee people', 'how we pick a roast profile'] },
    dental: { n: 'Dental clinic', t: ['what to expect at your first visit', 'floss myths, busted', 'whitening: what works and what doesn\'t', 'how often to really replace a toothbrush', 'kids\' first appointment, calmly', 'the truth about sugar-free gum', 'meet the team', 'a day in the life of a hygienist', 'signs you should not ignore', 'braces vs aligners in plain words', 'sensitive teeth: five fixes', 'how we sterilise our instruments'] },
    fit: { n: 'Fitness studio', t: ['the 20-minute class that changes your week', 'form check: the perfect squat', 'rest days are training days', 'beginner questions answered', 'protein myths, busted', 'member milestone of the month', 'how to stay consistent when life gets busy', 'meet your coaches', 'what to wear to your first class', 'mobility you can do at your desk', 'a 7-day reset plan', 'the warm-up nobody skips'] },
    law: { n: 'Law firm', t: ['five contract clauses to read twice', 'what a retainer actually covers', 'how to prepare for a first consultation', 'plain-English guide to NDAs', 'common mistakes founders make', 'meet our associates', 'when to call a lawyer vs. when not to', 'how long does it really take?', 'a checklist for hiring your first employee', 'what a good engagement letter includes', 'myths about small claims', 'how we price our work'] },
    saas: { n: 'SaaS startup', t: ['the problem we couldn\'t stop thinking about', 'three shortcuts to try this week', 'a feature, explained in 30 seconds', 'how our customers use it differently', 'behind the build: our last sprint', 'what we got wrong (and fixed)', 'a day in support', 'the roadmap, in plain words', 'integration spotlight', 'a template you can steal', 'tips from the team', 'five questions we get asked most'] }
  };
  var TONE = {
    friendly: { h: ['Quick one for you:', 'Here\'s something we love:', 'Let\'s talk about it —', 'Small thing, big difference:'], c: ['Tell us what you think below.', 'Save this for later.', 'Send it to a friend who needs it.'] },
    bold: { h: ['Stop scrolling.', 'Unpopular opinion:', 'Read this twice.', 'Nobody tells you this:'], c: ['Do it today.', 'Agree? Say so.', 'Make the move.'] },
    expert: { h: ['A practical guide to', 'What the evidence says about', 'Three things worth knowing about', 'In plain terms:'], c: ['Read the full guide.', 'Bookmark for reference.', 'Questions? Ask us.'] },
    playful: { h: ['Plot twist:', 'We did the thing —', 'Hot take, served warm:', 'Okay, hear us out:'], c: ['Tap if you agree.', 'Drop a ✶ if this is you.', 'Tag your partner in crime.'] }
  };
  var VIS = { Carousel: '6 slides · big type on colour · last slide = call to action', 'Reel script': '3 hooks, 15s, text-on-screen, trending-style cut', 'Photo post': 'Bright natural-light photo · short caption · one question', 'Story set': '3 frames · poll sticker · link on last frame', 'Text post': 'Text-only · strong first line · 3 short paragraphs', Poll: '4 options · result recap next week', 'Article teaser': 'Pull quote + link to the blog post', 'Blog post': '900 words · 3 sub-heads · key-takeaway box', Newsletter: 'One story · one link · one ask', '15s video': 'Vertical · hook in first second · captions burned in', '30s explainer': 'Voice-over · 4 beats · end card' };
  var state = { posts: [], mon: 0, sel: null, id: 1, tone: 'friendly', ch: { ig: 1, li: 1, blog: 1, news: 1, vid: 1 }, y: 2026, m: 10 };
  var rnd = function (a) { return a[Math.random() * a.length | 0]; };
  function seeded(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  function cap(topic, fmt, tone, biz) {
    var T = TONE[tone], h = rnd(T.h), c = rnd(T.c);
    if (tone === 'expert') return h + ' ' + topic + '. At ' + biz + ' we see it every week, so we wrote it down. ' + c;
    return h + ' ' + topic.charAt(0).toUpperCase() + topic.slice(1) + '. ' + biz + ' has been thinking about this a lot lately — here\'s the short version. ' + c;
  }
  function fmtOf(ch) { return rnd(CH[ch].f); }
  function mk(ch, day, topic) { var tone = state.tone, biz = $('#biz').value.trim() || 'Your brand', f = fmtOf(ch); return { id: state.id++, ch: ch, day: day, f: f, title: topic.charAt(0).toUpperCase() + topic.slice(1), cap: cap(topic, f, tone, biz) }; }
  function daysIn() { return new Date(state.y, state.m + 1, 0).getDate(); }
  function gen() {
    var ind = IND[$('#ind').value], on = Object.keys(state.ch).filter(function (k) { return state.ch[k] }); if (!on.length) { Kit.toast('Pick at least one channel'); return false; }
    var ppw = +$('#ppw').value, N = daysIn(), first = new Date(state.y, state.m, 1).getDay(), topics = ind.t.slice().sort(function () { return Math.random() - .5 }); var ti = 0, posts = [];
    state.posts = [];
    var wk = {}; for (var d = 1; d <= N; d++) { var dow = (first + d - 1) % 7, w = Math.floor((first + d - 1) / 7); (wk[w] = wk[w] || []).push({ d: d, dow: dow }); }
    Object.keys(wk).forEach(function (w) {
      var days = wk[w].filter(function (x) { return x.dow > 0 && x.dow < 6 }); if (!days.length) days = wk[w];
      var full = wk[w].length >= 6, per = full ? ppw : Math.max(1, Math.round(ppw * wk[w].length / 7));
      var plan = []; if (state.ch.blog && full) plan.push('blog'); if (state.ch.news && full) plan.push('news');
      var rest = on.filter(function (k) { return k !== 'blog' && k !== 'news' }); var i = 0; while (plan.length < per && (rest.length || plan.length < per)) { if (!rest.length) { plan.push(rnd(on)); } else plan.push(rest[i++ % rest.length]); if (plan.length > 14) break; }
      plan.slice(0, per).forEach(function (ch, k) {
        var d = ch === 'news' ? (days.filter(function (x) { return x.dow === 4 })[0] || days[days.length - 1]) : ch === 'blog' ? (days.filter(function (x) { return x.dow === 2 })[0] || days[0]) : days[(k * 2 + 1) % days.length];
        state.posts.push(mk(ch, d.d, ind.t[ti++ % ind.t.length]));
      });
    });
    return true;
  }
  function pop(label) { var b = $('#go'); b.classList.add('busy'); b.firstElementChild.textContent = 'Thinking up posts…'; return b; }
  function stats() {
    var box = $('#stats'); box.innerHTML = ''; var tot = el('span', { class: 'st tot' }); tot.textContent = state.posts.length + ' posts'; box.appendChild(tot);
    Object.keys(CH).forEach(function (k) { var n = state.posts.filter(function (p) { return p.ch === k }).length; if (!n) return; var s = el('span', { class: 'st' }, [el('i', { style: '--c:' + CH[k].c })]); s.appendChild(document.createTextNode(CH[k].n + ' ' + n)); box.appendChild(s); });
  }
  var dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function render(anim) {
    var g = $('#grid'); g.innerHTML = ''; dow.forEach(function (d) { g.appendChild(el('div', { class: 'dow', text: d })); });
    var first = new Date(state.y, state.m, 1).getDay(), N = daysIn(), cells = Math.ceil((first + N) / 7) * 7;
    for (var i = 0; i < cells; i++) {
      var d = i - first + 1, out = d < 1 || d > N, cell = el('div', { class: 'day' + (out ? ' out' : ''), 'data-d': out ? '' : d, role: 'gridcell' });
      if (!out) { cell.appendChild(el('span', { class: 'day__n', text: d })); dnd(cell); state.posts.filter(function (p) { return p.day === d }).forEach(function (p) { cell.appendChild(postEl(p)); }); }
      g.appendChild(cell);
    }
    stats();
    if (anim && window.gsap && !Core.RM) gsap.from('#grid .post', { scale: 0, rotate: function () { return (Math.random() - .5) * 40 }, duration: .6, ease: 'back.out(2.4)', stagger: { each: .025, from: 'random' }, onStart: function () { } });
  }
  function postEl(p) {
    var e = el('button', { class: 'post' + (state.sel === p.id ? ' sel' : ''), draggable: 'true', 'data-id': p.id, style: '--c:' + CH[p.ch].c, title: CH[p.ch].n + ' · ' + p.f + ' — ' + p.title }, [el('b', { text: p.ch === 'vid' ? 'VID' : p.ch === 'news' ? 'NWS' : p.ch.toUpperCase() }), el('span', { text: p.title })]);
    e.addEventListener('click', function (ev) { ev.stopPropagation(); open(p.id); });
    e.addEventListener('dragstart', function (ev) { ev.dataTransfer.setData('text/plain', p.id); ev.dataTransfer.effectAllowed = 'move'; e.classList.add('dragging'); });
    e.addEventListener('dragend', function () { e.classList.remove('dragging'); });
    return e;
  }
  function dnd(cell) {
    cell.addEventListener('dragover', function (e) { e.preventDefault(); cell.classList.add('over'); });
    cell.addEventListener('dragleave', function () { cell.classList.remove('over'); });
    cell.addEventListener('drop', function (e) { e.preventDefault(); cell.classList.remove('over'); var id = +e.dataTransfer.getData('text/plain'), p = state.posts.filter(function (x) { return x.id === id })[0]; if (p) { move(p, +cell.dataset.d); } });
    cell.addEventListener('dblclick', function () { var p = mk(rnd(Object.keys(state.ch).filter(function (k) { return state.ch[k] }).concat(['ig'])), +cell.dataset.d, rnd(IND[$('#ind').value].t)); state.posts.push(p); render(); open(p.id); Snd.pop(); });
  }
  function move(p, d) { p.day = d; render(); Snd.pop(); var c = document.querySelector('.day[data-d="' + d + '"]'); if (c && window.gsap && !Core.RM) gsap.fromTo(c.querySelectorAll('.post'), { scale: 1.15 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.4)' }); if (state.sel === p.id) fillDay(); }
  function fillDay() { var s = $('#ed'); s.innerHTML = ''; for (var d = 1; d <= daysIn(); d++) s.appendChild(el('option', { value: d, text: dow[new Date(state.y, state.m, d).getDay()] + ' ' + d })); }
  function cur() { return state.posts.filter(function (x) { return x.id === state.sel })[0]; }
  function open(id) {
    state.sel = id; var p = cur(); if (!p) return; var dr = $('#drawer'); dr.classList.add('on'); dr.setAttribute('aria-hidden', 'false');
    var f = $('#ef'); f.innerHTML = ''; Object.keys(CH).forEach(function (k) { CH[k].f.forEach(function (x) { f.appendChild(el('option', { value: k + '|' + x, text: CH[k].n + ' · ' + x })); }); });
    f.value = p.ch + '|' + p.f; fillDay(); $('#ed').value = p.day; $('#et').value = p.title; $('#ec').value = p.cap; pv(p);
    Array.prototype.forEach.call(document.querySelectorAll('.post'), function (x) { x.classList.toggle('sel', +x.dataset.id === id); });
    Snd.tick(3);
  }
  function pv(p) { var v = $('#pv'); v.style.setProperty('--c', CH[p.ch].c); v.innerHTML = ''; v.appendChild(el('small', { text: CH[p.ch].n + ' · ' + p.f })); v.appendChild(document.createTextNode(p.title)); $('#evis').textContent = 'Visual brief: ' + (VIS[p.f] || ''); }
  function save() { var p = cur(); if (!p) return; var v = $('#ef').value.split('|'); p.ch = v[0]; p.f = v[1]; p.title = $('#et').value; p.cap = $('#ec').value; p.day = +$('#ed').value; pv(p); render(); }
  function close() { $('#drawer').classList.remove('on'); $('#drawer').setAttribute('aria-hidden', 'true'); state.sel = null; render(); }
  function csv() {
    var q = function (s) { return '"' + String(s).replace(/"/g, '""') + '"' }, rows = [['Date', 'Channel', 'Format', 'Title', 'Caption'].join(',')];
    state.posts.slice().sort(function (a, b) { return a.day - b.day }).forEach(function (p) { rows.push([new Date(state.y, state.m, p.day).toISOString().slice(0, 10), CH[p.ch].n, p.f, q(p.title), q(p.cap)].join(',')); });
    Kit.download('zingle-content-calendar.csv', rows.join('\n'), 'text/csv'); Kit.toast('Calendar exported · CSV');
  }
  function init() {
    if (!$('#zc')) return;
    var ind = $('#ind'); Object.keys(IND).forEach(function (k) { ind.appendChild(el('option', { value: k, text: IND[k].n })); });
    var tn = $('#tone'); Object.keys(TONE).forEach(function (k) { var b = el('button', { class: 'cc' + (k === state.tone ? ' on' : ''), type: 'button', text: k }); b.onclick = function () { state.tone = k; Array.prototype.forEach.call(tn.children, function (c) { c.classList.toggle('on', c === b) }); }; tn.appendChild(b); });
    var cb = $('#chn'); Object.keys(CH).forEach(function (k) { var b = el('button', { class: 'cc on', type: 'button', 'data-ch': k, style: '--c:' + CH[k].c, text: CH[k].n }); b.onclick = function () { state.ch[k] = state.ch[k] ? 0 : 1; b.classList.toggle('on', !!state.ch[k]); }; cb.appendChild(b); });
    var mon = $('#mon'); for (var i = 0; i < 4; i++) { var d = new Date(2026, 10 + i, 1); mon.appendChild(el('option', { value: i, text: d.toLocaleString('en-US', { month: 'long', year: 'numeric' }) })); }
    mon.onchange = function () { var d = new Date(2026, 10 + (+mon.value), 1); state.y = d.getFullYear(); state.m = d.getMonth(); state.posts = []; render(); };
    $('#ppw').oninput = function () { $('#ppwv').textContent = this.value; Snd.tick(+this.value); };
    $('#go').onclick = function () {
      var b = $('#go'); b.classList.add('busy'); var lbl = b.firstElementChild; lbl.textContent = 'Thinking up posts…'; Snd.whoosh();
      setTimeout(function () { if (!gen()) { b.classList.remove('busy'); lbl.textContent = 'Generate the month ✶'; return; } $('#drawer').classList.remove('on'); render(true); b.classList.remove('busy'); lbl.textContent = 'Generate again ✶'; var r = b.getBoundingClientRect(); Kit.confetti(r.left + r.width / 2, r.top + 10, ['#ff3d8b', '#ffd400', '#2b3cff', '#2fe0b0', '#ff7a29'], 110); }, Core.RM ? 0 : 900);
    };
    $('#shuf').onclick = function () { var N = daysIn(), first = new Date(state.y, state.m, 1).getDay(); state.posts.forEach(function (p) { var d; do { d = 1 + Math.random() * N | 0; } while (([0, 6].indexOf((first + d - 1) % 7) >= 0)); p.day = d; }); render(true); Snd.whoosh(); };
    $('#exp').onclick = function () { if (!state.posts.length) { Kit.toast('Generate a month first'); return; } csv(); };
    ['ef', 'ed', 'et', 'ec'].forEach(function (id) { $('#' + id).addEventListener('change', save); });
    $('#et').addEventListener('input', function () { var p = cur(); if (p) { p.title = this.value; pv(p); } });
    $('#dx').onclick = close;
    $('#eregen').onclick = function () { var p = cur(); if (!p) return; var topic = p.title.toLowerCase(); p.cap = cap(topic, p.f, state.tone, $('#biz').value.trim() || 'Your brand'); $('#ec').value = p.cap; Snd.step(3); if (window.gsap && !Core.RM) gsap.fromTo('#ec', { backgroundColor: '#fff3a8' }, { backgroundColor: '#fff', duration: .8 }); };
    $('#ecopy').onclick = function () { var t = $('#ec').value; if (navigator.clipboard) navigator.clipboard.writeText(t).catch(function () { }); Kit.toast('Caption copied'); };
    $('#edel').onclick = function () { var p = cur(); if (!p) return; state.posts = state.posts.filter(function (x) { return x !== p }); close(); };
    state.y = 2026; state.m = 10; render();
    window.ZingleDemo = { gen: function () { $('#go').click(); }, state: state };
  }
  document.addEventListener('DOMContentLoaded', init);
})();
