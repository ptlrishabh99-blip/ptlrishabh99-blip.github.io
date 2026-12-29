/* Voltline demo — simulated leads, real cadence/scoring/reminder logic. Nothing is sent anywhere. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var KEY = 'voltline-demo-v1', esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var STAGES = [['new', 'NEW'], ['contacted', 'CONTACTED'], ['replied', 'REPLIED'], ['meeting', 'MEETING'], ['won', 'WON']];
  var CAD = [{ k: 'intro', gap: 0, n: 'Intro' }, { k: 'nudge', gap: 2, n: 'Nudge' }, { k: 'value', gap: 3, n: 'Value' }, { k: 'close', gap: 4, n: 'Break-up' }];
  var START = new Date(); START.setHours(9, 0, 0, 0);
  var NAMES = [['Iris Calder', 'Foxglove Dental', 'Practice owner', 'Website form', 3], ['Marcus Obi', 'Tallow & Thread', 'Founder', 'Referral', 2], ['Priya Venkataraman', 'Northgate Physio', 'Clinic manager', 'Website form', 2], ['Jonas Eklund', 'Birchwood Joinery', 'Director', 'Event list', 1], ['Amara Nwosu', 'Kettle & Crumb', 'Owner', 'Cold list', 1], ['Lucía Montoya', 'Halcyon Pilates', 'Studio lead', 'Referral', 2], ['Theo Brandt', 'Brandt Fabrication', 'Ops manager', 'Website form', 3], ['Saoirse Quinn', 'Quinn & Vale Legal', 'Partner', 'Referral', 2], ['Kenji Arai', 'Lantern Ramen Group', 'Founder', 'Event list', 3], ['Nadia Haddad', 'Olive Row Florals', 'Owner', 'Cold list', 1], ['Felix Romero', 'Romero Roofing', 'Owner', 'Website form', 2], ['Hattie Mbeki', 'Fernhill Veterinary', 'Practice manager', 'Website form', 3], ['Oskar Lind', 'Lind Cycle Works', 'Founder', 'Cold list', 1], ['Wren Tavares', 'Tavares Architecture', 'Principal', 'Referral', 2]];
  var NEWNAMES = [['Imogen Pryce', 'Pryce Physio', 'Owner'], ['Rafael Duarte', 'Duarte Print Co', 'Director'], ['Mei Lin Tan', 'Tan & Co Accounting', 'Partner'], ['Gideon Marsh', 'Marsh Landscapes', 'Owner'], ['Sana Qureshi', 'Brightside Dental', 'Manager'], ['Elio Ricci', 'Ricci Bakehouse', 'Founder'], ['Bea Lindqvist', 'Nordlys Interiors', 'Principal'], ['Tariq Aziz', 'Aziz Auto Care', 'Owner']];
  function score(l) { var s = 20 + (l.z - 1) * 14 + ({ 'Referral': 28, 'Website form': 22, 'Event list': 10, 'Cold list': 0 }[l.src] || 0) + (/owner|founder|director|partner|principal/i.test(l.role) ? 14 : 4) + (l.engaged ? 12 : 0); return Math.max(5, Math.min(99, s)); }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ h >>> 15) >>> 0) / 4294967296; }
  var uid = 1;
  function mk(n, c, r, src, z, day) { var l = { id: uid++, name: n, co: c, role: r, src: src, z: z, stage: 'new', added: day, touches: [], due: day, step: 0, reply: null, out: false }; l.score = score(l); l.log = [{ d: day, t: 'Captured from ' + src + '. Score ' + l.score + '.' }]; return l; }
  function seed() { var s = { day: 1, leads: NAMES.map(function (a, i) { return mk(a[0], a[1], a[2], a[3], a[4], 1); }), r: 0, m: 0, feed: [] }; var l = s.leads; /* stagger a few already underway */ l[0].stage = 'contacted'; l[0].step = 1; l[0].due = 1; l[0].touches = [{ d: 0, k: 'intro' }]; l[0].log.unshift({ d: 0, t: 'Intro sent.' }); l[1].stage = 'contacted'; l[1].step = 2; l[1].due = 2; l[1].touches = [{ d: -4, k: 'intro' }, { d: -2, k: 'nudge' }]; l[1].log.unshift({ d: -2, t: 'Nudge sent.' }, { d: -4, t: 'Intro sent.' }); s.feed = ['Day 1: 14 leads on the board.']; return s; }
  var S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } if (!S || !S.leads) S = seed(); uid = Math.max.apply(null, S.leads.map(function (l) { return l.id; })) + 1;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  var sel = null, auto = null, autoSend = false;
  var first = function (l) { return l.name.split(' ')[0]; };
  var PAIN = { 'Website form': 'the enquiry you sent through our site', 'Referral': 'the introduction from a mutual contact', 'Event list': 'meeting at the trade event', 'Cold list': 'a short note out of the blue' };
  function draft(l, k) {
    var f = first(l), co = l.co;
    if (k === 'intro') return 'Hi ' + f + ',\n\nThanks for ' + PAIN[l.src] + '. I help teams like ' + co + ' stop losing enquiries between inbox and calendar. Would a 15-minute call on Thursday suit?\n\nBest,\nAlex';
    if (k === 'nudge') return 'Hi ' + f + ',\n\nQuick nudge in case my note slipped past. One idea for ' + co + ': reply to every new enquiry within the hour, automatically. Happy to show how it looks.\n\nAlex';
    if (k === 'value') return 'Hi ' + f + ',\n\nSharing a one-page checklist we use to set up follow-ups for small teams like ' + co + '. No strings. If it helps, the offer of a call stands.\n\nAlex';
    return 'Hi ' + f + ',\n\nI will stop here so I don\'t clutter your inbox. If follow-ups for ' + co + ' ever become a priority, just reply and I will pick it back up.\n\nAll the best,\nAlex';
  }
  function dateOf(d) { var x = new Date(START); x.setDate(x.getDate() + d - 1); return x.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); }
  function pushFeed(t) { S.feed.unshift('Day ' + S.day + ': ' + t); S.feed = S.feed.slice(0, 30); renderFeed(); }
  function renderFeed() { var f = $('#feed'); if (!f) return; f.innerHTML = S.feed.slice(0, 5).map(function (t, i) { return '<li' + (i === 0 ? ' class="new"' : '') + '>' + esc(t) + '</li>'; }).join(''); $('#hudDay').textContent = 'DAY ' + String(S.day).padStart(2, '0'); $('#hudR').textContent = S.r; $('#hudM').textContent = S.m; }
  /* sending */
  function sendIt(l, text) {
    var c = CAD[l.step]; if (!c) return; text = text || draft(l, c.k); var d = S.day;
    l.touches.push({ d: d, k: c.k }); l.log.unshift({ d: d, t: c.n + ' sent.' }); l.stage = l.stage === 'new' ? 'contacted' : l.stage;
    // will they reply? deterministic, favours high scores
    var p = (l.score / 100) * .34 * (c.k === 'close' ? .8 : 1) + (c.k === 'intro' ? .02 : .08), r = hash(l.id + c.k + l.name);
    if (!l.reply && r < p) l.reply = d + 1 + Math.floor(hash(l.name + c.k) * 2);
    l.step++; if (l.step >= CAD.length) { l.due = null; l.closeDay = d + 3; } else l.due = d + CAD[l.step].gap; save();
  }
  function dueList() { return S.leads.filter(function (l) { return l.due != null && l.due <= S.day && l.stage !== 'replied' && l.stage !== 'meeting' && l.stage !== 'won' && l.stage !== 'lost' && CAD[l.step]; }); }
  function advance(n) {
    S.day++; var events = [];
    S.leads.forEach(function (l) {
      if (l.reply && l.reply <= S.day && l.stage !== 'replied' && l.stage !== 'meeting' && l.stage !== 'won') { l.stage = 'replied'; l.log.unshift({ d: S.day, t: 'Replied. Cadence stopped.' }); l.due = null; S.r++; events.push(first(l) + ' from ' + l.co + ' replied'); }
      if (l.closeDay && l.closeDay <= S.day && l.stage === 'contacted') { l.stage = 'lost'; l.log.unshift({ d: S.day, t: 'No reply after four touches. Closed politely.' }); events.push(l.co + ' closed politely'); }
    });
    if (autoSend) dueList().forEach(function (l) { var c = CAD[l.step]; sendIt(l); events.push(CAD[l.step - 1].n + ' sent to ' + first(l)); });
    S.feed.unshift('Day ' + S.day + ': ' + (events.length ? events.slice(0, 2).join(' · ') : 'quiet day, ' + dueList().length + ' follow-ups waiting.')); S.feed = S.feed.slice(0, 30); save(); render();
    var rep = events.filter(function (e) { return /replied/.test(e); }).length; if (rep) { Core.sfx.win(); Core.toast(rep + ' new repl' + (rep > 1 ? 'ies' : 'y'), events.filter(function (e) { return /replied/.test(e); })[0]); var rc = $('.lane[data-s="replied"]'); if (rc) { var r = rc.getBoundingClientRect(); Core.burst(r.left + r.width / 2, Math.max(120, r.top + 60), 22, { spread: 160 }); } } else Core.sfx.pop();
  }
  /* render */
  function scoreCls(s) { return s >= 70 ? 'hi' : s >= 40 ? 'mid' : 'lo'; }
  function render() {
    var due = dueList(); $('#dueN').textContent = due.length; $('#clk').textContent = 'Day ' + S.day; $('#clkDate').textContent = dateOf(S.day);
    var b = $('#board'); b.innerHTML = STAGES.map(function (st) {
      var ls = S.leads.filter(function (l) { return l.stage === st[0]; }).sort(function (a, c) { return c.score - a.score; });
      return '<div class="lane" data-s="' + st[0] + '"><h4 class="mono">' + st[1] + ' <b>' + ls.length + '</b></h4><div class="cards">' + ls.map(function (l) { var isDue = due.indexOf(l) > -1; return '<article class="lead ' + (isDue ? 'due ' : '') + (sel === l.id ? 'sel' : '') + '" draggable="true" data-id="' + l.id + '" tabindex="0"><div class="lead__top"><b>' + esc(l.name) + '</b><span class="sc ' + scoreCls(l.score) + '">' + l.score + '</span></div><small>' + esc(l.co) + '</small><div class="dots">' + CAD.map(function (c, i) { return '<i class="' + (i < l.step ? 'done' : (i === l.step && isDue ? 'now' : '')) + '"></i>'; }).join('') + '</div>' + (isDue ? '<em class="mono">' + CAD[l.step].n.toUpperCase() + ' DUE</em>' : '') + (l.stage === 'lost' ? '' : '') + '</article>'; }).join('') + (!ls.length ? '<p class="empty mono">—</p>' : '') + '</div></div>';
    }).join('') + (S.leads.some(function (l) { return l.stage === 'lost'; }) ? '<div class="lane lostlane" data-s="lost"><h4 class="mono">CLOSED <b>' + S.leads.filter(function (l) { return l.stage === 'lost'; }).length + '</b></h4><div class="cards">' + S.leads.filter(function (l) { return l.stage === 'lost'; }).map(function (l) { return '<article class="lead ' + (sel === l.id ? 'sel' : '') + '" draggable="true" data-id="' + l.id + '" tabindex="0"><div class="lead__top"><b>' + esc(l.name) + '</b><span class="sc lo">' + l.score + '</span></div><small>' + esc(l.co) + '</small></article>'; }).join('') + '</div></div>' : '');
    $('#due').innerHTML = due.length ? due.slice(0, 6).map(function (l) { var c = CAD[l.step], t = draft(l, c.k); return '<div class="duec" data-id="' + l.id + '"><div class="duec__h"><b>' + esc(l.name) + '</b><span class="mono">' + c.n.toUpperCase() + ' · ' + esc(l.co) + '</span></div><textarea rows="5" aria-label="Draft message">' + esc(t) + '</textarea><div class="acts"><button class="btn sm solid" data-send>SEND (SIMULATED)</button><button class="btn sm ghost" data-snooze>+1 DAY</button></div></div>'; }).join('') + (due.length > 6 ? '<p class="mono muted">+' + (due.length - 6) + ' more waiting…</p>' : '') : '<p class="muted">Nothing due. Advance the day, or run the automation.</p>';
    var tot = S.leads.length, contacted = S.leads.filter(function (l) { return l.touches.length; }).length, rep = S.leads.filter(function (l) { return l.stage === 'replied' || l.stage === 'meeting' || l.stage === 'won'; }).length, meet = S.leads.filter(function (l) { return l.stage === 'meeting' || l.stage === 'won'; }).length;
    S.m = meet; $('#metrics').innerHTML = [['LEADS', tot], ['CONTACTED', contacted], ['REPLY RATE', contacted ? Math.round(rep / contacted * 100) + '%' : '0%'], ['MEETINGS', meet], ['DUE TODAY', due.length]].map(function (m) { return '<div class="met"><span class="mono">' + m[0] + '</span><b>' + m[1] + '</b></div>'; }).join('');
    renderInsp(); renderFeed(); wire(); save();
  }
  function renderInsp() {
    var l = S.leads.filter(function (x) { return x.id === sel; })[0], p = $('#insp'); if (!l) { p.innerHTML = '<h3 class="mono">LEAD INSPECTOR</h3><p class="muted">Click a card to see its score, thread and next step.</p>'; return; }
    p.innerHTML = '<h3 class="mono">LEAD INSPECTOR</h3><div class="insp"><div class="insp__h"><div><b>' + esc(l.name) + '</b><small>' + esc(l.role) + ', ' + esc(l.co) + '</small></div><span class="sc big ' + scoreCls(l.score) + '">' + l.score + '</span></div><div class="why mono">SCORE = fit ' + (l.z * 14 + 6) + ' + source (' + esc(l.src) + ') + seniority' + (l.engaged ? ' + engagement' : '') + '</div><div class="acts">' + (l.stage === 'replied' ? '<button class="btn sm solid" data-act="meet">BOOK MEETING</button>' : '') + (l.stage === 'meeting' ? '<button class="btn sm solid" data-act="won">MARK WON</button><button class="btn sm ghost" data-act="lost">NOT NOW</button>' : '') + (l.stage !== 'replied' && l.stage !== 'meeting' && l.stage !== 'won' && l.stage !== 'lost' ? '<button class="btn sm" data-act="engage">' + (l.engaged ? 'ENGAGED ✓' : 'MARK ENGAGED +12') + '</button>' : '') + '<select data-act="move" aria-label="Move to stage">' + STAGES.concat([['lost', 'CLOSED']]).map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === l.stage ? ' selected' : '') + '>Move: ' + s[1] + '</option>'; }).join('') + '</select></div><ul class="tl">' + l.log.slice(0, 8).map(function (e) { return '<li><span class="mono">' + dateOf(e.d) + '</span>' + esc(e.t) + '</li>'; }).join('') + '</ul></div>';
    $$('[data-act]', p).forEach(function (el) { el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'click', function () { var a = el.getAttribute('data-act'); if (a === 'meet') { l.stage = 'meeting'; l.log.unshift({ d: S.day, t: 'Meeting booked.' }); pushFeed('Meeting booked with ' + first(l)); Core.sfx.win(); Core.burst(innerWidth / 2, innerHeight / 2, 30, { spread: 260 }); } else if (a === 'won') { l.stage = 'won'; l.log.unshift({ d: S.day, t: 'Won.' }); pushFeed(l.co + ' WON'); Core.sfx.win(); for (var i = 0; i < 5; i++) setTimeout(function () { Core.burst(innerWidth * Math.random(), innerHeight * (.2 + Math.random() * .4), 28, { spread: 240 }); }, i * 120); Core.toast('DEAL WON', l.co + ' signed (simulated).'); } else if (a === 'lost') { l.stage = 'lost'; l.log.unshift({ d: S.day, t: 'Parked: not now.' }); } else if (a === 'engage') { l.engaged = true; l.score = score(l); l.log.unshift({ d: S.day, t: 'Marked engaged. Score now ' + l.score + '.' }); } else if (a === 'move') { l.stage = el.value; l.log.unshift({ d: S.day, t: 'Moved to ' + el.value + ' by hand.' }); if (el.value === 'replied' || el.value === 'meeting' || el.value === 'won') l.due = null; } save(); render(); }); });
  }
  function wire() {
    $$('.lead').forEach(function (c) {
      var id = +c.getAttribute('data-id'); c.addEventListener('click', function () { sel = id; render(); }); c.addEventListener('keydown', function (e) { if (e.key === 'Enter') { sel = id; render(); } });
      c.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', id); c.classList.add('drag'); }); c.addEventListener('dragend', function () { c.classList.remove('drag'); });
    });
    $$('.lane').forEach(function (ln) {
      ln.addEventListener('dragover', function (e) { e.preventDefault(); ln.classList.add('over'); }); ln.addEventListener('dragleave', function () { ln.classList.remove('over'); });
      ln.addEventListener('drop', function (e) { e.preventDefault(); ln.classList.remove('over'); var l = S.leads.filter(function (x) { return x.id === +e.dataTransfer.getData('text/plain'); })[0]; if (!l) return; var s = ln.getAttribute('data-s'); if (l.stage === s) return; l.stage = s; l.log.unshift({ d: S.day, t: 'Moved to ' + s + ' by hand.' }); if (s === 'replied' || s === 'meeting' || s === 'won') l.due = null; Core.sfx.pop(); var r = ln.getBoundingClientRect(); Core.burst(e.clientX, e.clientY, 10); sel = l.id; render(); });
    });
    $$('.duec').forEach(function (d) {
      var l = S.leads.filter(function (x) { return x.id === +d.getAttribute('data-id'); })[0];
      $('[data-send]', d).addEventListener('click', function (e) { var r = e.currentTarget.getBoundingClientRect(); sendIt(l, $('textarea', d).value); Core.sfx.send(); Core.burst(r.left + r.width / 2, r.top, 14); pushFeed(CAD[l.step - 1].n + ' sent to ' + first(l)); render(); });
      $('[data-snooze]', d).addEventListener('click', function () { l.due = S.day + 1; render(); });
    });
  }
  $('#adv').addEventListener('click', function () { advance(); });
  $('#autoSend').addEventListener('change', function (e) { autoSend = e.target.checked; Core.toast(autoSend ? 'Auto-send ON' : 'Auto-send OFF', autoSend ? 'Due drafts will go out as days pass (simulated).' : 'You approve each draft.'); });
  $('#auto').addEventListener('click', function () { var b = $('#auto'); if (auto) { clearInterval(auto); auto = null; b.setAttribute('aria-pressed', 'false'); b.textContent = 'RUN AUTOMATION'; return; } autoSend = true; $('#autoSend').checked = true; b.setAttribute('aria-pressed', 'true'); b.textContent = '■ STOP AUTOMATION'; auto = setInterval(function () { advance(); if (S.day > 60) $('#auto').click(); }, 1800); advance(); });
  $('#newLead').addEventListener('click', function () { $('#addF').hidden = !$('#addF').hidden; if (!$('#addF').hidden) $('#addF input').focus(); });
  $('#addX').addEventListener('click', function () { $('#addF').hidden = true; });
  $('#addF').addEventListener('submit', function (e) { e.preventDefault(); var f = e.target, l = mk(f.n.value.trim(), f.c.value.trim(), 'Owner', f.s.value, +f.z.value, S.day); S.leads.push(l); sel = l.id; pushFeed('New lead: ' + l.name + ' (score ' + l.score + ')'); f.reset(); f.hidden = true; Core.sfx.pop(); render(); });
  var ni = 0; $('#inbound').addEventListener('click', function (e) { var a = NEWNAMES[ni++ % NEWNAMES.length], l = mk(a[0], a[1], a[2], 'Website form', 1 + Math.floor(Math.random() * 3), S.day); S.leads.push(l); sel = l.id; pushFeed('⚡ Inbound: ' + l.name + ' (score ' + l.score + ')'); Core.sfx.win(); Core.burst(e.clientX, e.clientY, 18, { spread: 140 }); render(); var c = $('.lead[data-id="' + l.id + '"]'); if (c && window.gsap) gsap.from(c, { scale: .6, opacity: 0, duration: .7, ease: 'elastic.out(1,.5)' }); });
  $('#rst').addEventListener('click', function () { if (auto) $('#auto').click(); S = seed(); uid = S.leads.length + 1; sel = null; save(); render(); Core.toast('Board reset', 'Back to day 1.'); });
  render();
})();
