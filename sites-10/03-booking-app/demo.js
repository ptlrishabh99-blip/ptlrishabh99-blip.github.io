/* Sundial demo — simulated studio availability + real booking logic. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var KEY = 'sundial-demo-v1', esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var SERV = [{ id: 'wheel', n: 'Wheel-throwing taster', d: 90, p: 48, t: 'Centre a clay ball and pull your first bowl.' }, { id: 'hand', n: 'Hand-building evening', d: 120, p: 62, t: 'Coils, slabs and pinch pots, relaxed pace.' }, { id: 'priv', n: 'Private lesson', d: 60, p: 85, t: 'One teacher, one wheel, your project.' }, { id: 'glaze', n: 'Glaze and firing slot', d: 30, p: 16, t: 'Glaze a finished piece for the next firing.' }];
  var STAFF = ['Ottilie', 'Basil'], OPEN = 9 * 60, CLOSE = 18 * 60, CELL = 30;
  var S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } if (!S) S = { bookings: [], blocks: [] };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var dk = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ h >>> 15) >>> 0) / 4294967296; }
  var hm = function (m) { var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + String(mm).padStart(2, '0') + ap; };
  var isOpen = function (d) { var w = d.getDay(); return w >= 2 && w <= 6 && d >= today; };
  /* cell state: 'free' | 'busy' (generated) | 'mine' | 'block' */
  function cell(date, staff, m) {
    var key = dk(date);
    for (var i = 0; i < S.bookings.length; i++) { var b = S.bookings[i]; if (b.date === key && b.staff === staff && m >= b.start && m < b.start + b.dur + 0) return { s: 'mine', b: b }; }
    for (var j = 0; j < S.blocks.length; j++) { var k = S.blocks[j]; if (k.date === key && k.staff === staff && k.start === m) return { s: 'block' }; }
    var r = hash(key + staff + ((m / 30) | 0)), r2 = hash(key + staff + (((m / 30) | 0) - 1)), r3 = hash(key + staff + (((m / 30) | 0) - 2));
    var busy = r < .22 || (r2 < .16 && r3 < .5 && r < .6);
    return { s: busy ? 'busy' : 'free' };
  }
  function free(date, staff, start, dur) { if (start < OPEN || start + dur > CLOSE) return false; for (var m = start; m < start + dur; m += CELL) if (cell(date, staff, m).s !== 'free') return false; return true; }
  function slots(date, svc, who) { var out = []; if (!isOpen(date)) return out; for (var m = OPEN; m + svc.d <= CLOSE; m += CELL) { var ok = (who === 'any' ? STAFF : [who]).filter(function (st) { return free(date, st, m, svc.d + 0); }); if (date.getTime() === today.getTime()) { var now = new Date(), nm = now.getHours() * 60 + now.getMinutes(); if (m < nm + 60) continue; } if (ok.length) out.push({ m: m, staff: ok[0], all: ok }); } return out; }
  var st = { step: 0, svc: null, date: null, slot: null, who: 'any', month: new Date(today.getFullYear(), today.getMonth(), 1), resched: null, done: null };
  var stage = $('#stage'), sum = $('#summary');
  function setStep(n) { st.step = n; $$('#stepbar li').forEach(function (li, i) { li.classList.toggle('on', i === n); li.classList.toggle('past', i < n); }); render(); if (window.gsap && !Core.RM) gsap.from(stage.children, { opacity: 0, y: 22, duration: .6, stagger: .05, ease: 'expo.out' }); }
  function render() { [s1, s2, s3, s4][st.step](); renderSum(); $('#mineN').textContent = S.bookings.length; }
  function renderSum() {
    var s = st.svc, h = '<h3>Your booking</h3>';
    h += s ? '<p><b>' + esc(s.n) + '</b><span>' + s.d + ' min · $' + s.p + '</span></p>' : '<p class="muted">Choose a service to begin.</p>';
    if (st.date) h += '<p><b>' + st.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + '</b>' + (st.slot ? '<span>' + hm(st.slot.m) + ' – ' + hm(st.slot.m + s.d) + ' with ' + st.slot.staff + '</span>' : '<span class="muted">pick a time</span>') + '</p>';
    if (st.resched) h += '<p class="note">Rescheduling an existing booking</p>';
    h += '<p class="fine">Demo only. No payment taken. Nothing leaves this page.</p>'; sum.innerHTML = h;
  }
  function s1() {
    stage.innerHTML = '<h3 class="q">What would you like to do?</h3><div class="cards">' + SERV.map(function (s) { return '<button class="svc ' + (st.svc && st.svc.id === s.id ? 'on' : '') + '" data-id="' + s.id + '"><span class="dur">' + s.d + ' min</span><b>' + esc(s.n) + '</b><span>' + esc(s.t) + '</span><em>$' + s.p + '</em></button>'; }).join('') + '</div>';
    $$('.svc', stage).forEach(function (b) { b.addEventListener('click', function () { st.svc = SERV.filter(function (s) { return s.id === b.getAttribute('data-id'); })[0]; st.slot = null; setStep(1); }); });
  }
  function s2() {
    var m = st.month, y = m.getFullYear(), mo = m.getMonth(), first = new Date(y, mo, 1), pad = (first.getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate(), cells = '';
    for (var i = 0; i < pad; i++) cells += '<i></i>';
    for (var d = 1; d <= days; d++) { var dt = new Date(y, mo, d), n = slots(dt, st.svc, st.who).length, sel = st.date && dk(st.date) === dk(dt), dis = !isOpen(dt) || !n; cells += '<button class="dayc ' + (sel ? 'on' : '') + (dt.getTime() === today.getTime() ? ' today' : '') + '" ' + (dis ? 'disabled' : '') + ' data-d="' + d + '"><b>' + d + '</b>' + (dis ? '' : '<s style="--n:' + Math.min(n, 12) + '"></s>') + '</button>'; }
    var canPrev = new Date(y, mo, 1) > new Date(today.getFullYear(), today.getMonth(), 1);
    var sl = st.date ? slots(st.date, st.svc, st.who) : [], groups = [['Morning', 0, 720], ['Afternoon', 720, 1020], ['Evening', 1020, 1440]];
    stage.innerHTML = '<div class="when"><div class="cal"><div class="cal__h"><button class="nbtn" id="cPrev" ' + (canPrev ? '' : 'disabled') + ' aria-label="Previous month">←</button><b>' + m.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) + '</b><button class="nbtn" id="cNext" aria-label="Next month">→</button></div><div class="dow"><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span></div><div class="dgrid">' + cells + '</div><p class="fine">Closed Sunday and Monday. Dots show how many times are free.</p></div><div class="slots"><div class="who"><span>Teacher</span><button data-w="any" class="' + (st.who === 'any' ? 'on' : '') + '">Anyone</button>' + STAFF.map(function (s) { return '<button data-w="' + s + '" class="' + (st.who === s ? 'on' : '') + '">' + s + '</button>'; }).join('') + '</div>' + (st.date ? (sl.length ? groups.map(function (g) { var a = sl.filter(function (x) { return x.m >= g[1] && x.m < g[2]; }); return a.length ? '<div class="grp"><h4>' + g[0] + '</h4><div class="sl">' + a.map(function (x) { return '<button class="slot ' + (st.slot && st.slot.m === x.m ? 'on' : '') + '" data-m="' + x.m + '">' + hm(x.m) + '</button>'; }).join('') + '</div></div>' : ''; }).join('') : '<p class="muted">No times left that day. Try another.</p>') : '<p class="muted pick">← Choose a day to see times.</p>') + '</div></div><div class="nav2"><button class="ghostbtn" id="back">← Back</button><button class="btn btn--solid" id="next" ' + (st.slot ? '' : 'disabled') + '>Continue →</button></div>';
    $('#cPrev', stage).addEventListener('click', function () { st.month = new Date(y, mo - 1, 1); s2(); renderSum(); }); $('#cNext', stage).addEventListener('click', function () { st.month = new Date(y, mo + 1, 1); s2(); renderSum(); });
    $$('.dayc', stage).forEach(function (b) { b.addEventListener('click', function () { st.date = new Date(y, mo, +b.getAttribute('data-d')); st.slot = null; s2(); renderSum(); if (window.gsap && !Core.RM) gsap.from('.slot', { opacity: 0, scale: .8, duration: .4, stagger: .02, ease: 'back.out(2)' }); }); });
    $$('.who button', stage).forEach(function (b) { b.addEventListener('click', function () { st.who = b.getAttribute('data-w'); st.slot = null; s2(); renderSum(); }); });
    $$('.slot', stage).forEach(function (b) { b.addEventListener('click', function () { var m = +b.getAttribute('data-m'); st.slot = slots(st.date, st.svc, st.who).filter(function (x) { return x.m === m; })[0]; s2(); renderSum(); }); });
    $('#back', stage).addEventListener('click', function () { setStep(0); }); $('#next', stage).addEventListener('click', function () { setStep(2); });
  }
  function s3() {
    stage.innerHTML = '<h3 class="q">Almost there. Who is it for?</h3><form id="who2" class="form"><label>Your name<input name="n" required autocomplete="name" value="' + esc(st.nm || '') + '"></label><label>Email<input name="e" type="email" required autocomplete="email" value="' + esc(st.em || '') + '"></label><label class="full">Anything we should know? <small>(optional)</small><textarea name="t" rows="3" placeholder="First time, left-handed, allergic to nothing but mornings…"></textarea></label><label class="chk"><input type="checkbox" name="r" checked> Send me a reminder the day before</label><div class="nav2 full"><button type="button" class="ghostbtn" id="back">← Back</button><button class="btn btn--solid" type="submit">Confirm booking</button></div></form><p class="fine">Use any made-up details. Nothing is sent or stored outside your browser.</p>';
    $('#back', stage).addEventListener('click', function () { setStep(1); });
    $('#who2').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target; st.nm = f.n.value.trim(); st.em = f.e.value.trim();
      if (!free(st.date, st.slot.staff, st.slot.m, st.svc.d)) { Core.sfx.err(); Core.toast('Just taken', 'That time was booked a moment ago. Pick another.'); setStep(1); return; }
      if (st.resched) { S.bookings = S.bookings.filter(function (b) { return b.id !== st.resched; }); st.resched = null; }
      var b = { id: 'FF-' + Math.floor(1000 + Math.random() * 9000), svc: st.svc.id, name: st.svc.n, dur: st.svc.d, price: st.svc.p, staff: st.slot.staff, date: dk(st.date), start: st.slot.m, who: st.nm, email: st.em, note: f.t.value.trim(), remind: f.r.checked };
      S.bookings.push(b); save(); st.done = b; Core.sfx.win(); Core.burst(innerWidth / 2, innerHeight * .4, 36, { spread: 280 }); setStep(3); renderMine(); renderStudio();
    });
  }
  function ics(b) { var d = b.date.replace(/-/g, ''), pad = function (n) { return String(n).padStart(2, '0'); }, t = function (m) { return pad(Math.floor(m / 60)) + pad(m % 60) + '00'; }; return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sundial concept//EN', 'BEGIN:VEVENT', 'UID:' + b.id + '@sundial.example', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + d + 'T' + t(b.start), 'DTEND:' + d + 'T' + t(b.start + b.dur), 'SUMMARY:' + b.name + ' at Fig & Fennel (demo)', 'DESCRIPTION:Booked with ' + b.staff + '. Concept sample, not a real booking.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'); }
  function dl(b) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics(b)], { type: 'text/calendar' })); a.download = b.id + '.ics'; document.body.appendChild(a); a.click(); a.remove(); }
  function s4() {
    var b = st.done, d = new Date(b.date + 'T00:00'), rem = new Date(d); rem.setDate(d.getDate() - 1);
    stage.innerHTML = '<div class="done"><div class="tick"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M14 27l8 8 16-17"/></svg></div><h3 class="q">You are booked, ' + esc(b.who.split(' ')[0]) + '.</h3><p class="big">' + esc(b.name) + '<br><em>' + d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + ' at ' + hm(b.start) + '</em> with ' + b.staff + '</p><p class="fine">Reference ' + b.id + '. A confirmation email would go to ' + esc(b.email) + '.</p><div class="nav2"><button class="btn btn--solid" id="ics">Add to calendar (.ics) ↓</button><button class="ghostbtn" id="again">Book another</button><button class="ghostbtn" id="peek">See the studio\'s side →</button></div>' + (b.remind ? '<div class="sms"><span>Reminder preview · sends ' + rem.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ' at 5:30pm</span><p>“Hi ' + esc(b.who.split(' ')[0]) + ', see you tomorrow at ' + hm(b.start) + ' for ' + esc(b.name) + ' at Fig &amp; Fennel. Need to move it? Tap the link.” <em>(simulated)</em></p></div>' : '') + '</div>';
    $('#ics').addEventListener('click', function () { dl(b); Core.toast('Calendar file saved', b.id + '.ics'); }); $('#again').addEventListener('click', function () { st.svc = null; st.date = null; st.slot = null; setStep(0); });
    $('#peek').addEventListener('click', function () { st.sdate = new Date(d); switchView('studio'); });
  }
  /* studio */
  var sd = new Date(today); while (!isOpen(sd)) sd.setDate(sd.getDate() + 1); st.sdate = sd;
  function renderStudio() {
    var d = st.sdate, rows = '', n = 0, tot = 0; $('#sDate').textContent = isOpen(d) || d >= today ? d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : '';
    if (!isOpen(d)) { $('#sched').innerHTML = '<p class="muted pad">Closed on ' + d.toLocaleDateString('en-US', { weekday: 'long' }) + 's. Use the arrows.</p>'; $('#occ').textContent = ''; return; }
    for (var m = OPEN; m < CLOSE; m += CELL) { rows += '<div class="r"><time>' + hm(m) + '</time>' + STAFF.map(function (s) { var c = cell(d, s, m); tot++; if (c.s !== 'free') n++; var lab = c.s === 'mine' ? (c.b.start === m ? '<b>' + esc(c.b.who) + '</b> · ' + esc(c.b.name) : '↳') : c.s === 'busy' ? 'Booked' : c.s === 'block' ? 'Blocked' : 'Open'; return '<button class="c ' + c.s + '" data-s="' + s + '" data-m="' + m + '" ' + (c.s === 'busy' ? 'disabled' : '') + '>' + lab + '</button>'; }).join('') + '</div>'; }
    $('#sched').innerHTML = '<div class="r head"><time></time>' + STAFF.map(function (s) { return '<b>' + s + '</b>'; }).join('') + '</div>' + rows; $('#occ').innerHTML = '<i style="--o:' + Math.round(n / tot * 100) + '%"></i>' + Math.round(n / tot * 100) + '% full';
    $$('#sched .c').forEach(function (b) { b.addEventListener('click', function () { var s = b.getAttribute('data-s'), m = +b.getAttribute('data-m'), c = cell(d, s, m), key = dk(d); if (c.s === 'free') { S.blocks.push({ date: key, staff: s, start: m }); Core.toast('Slot blocked', hm(m) + ' with ' + s + ' is now unavailable to clients.'); } else if (c.s === 'block') { S.blocks = S.blocks.filter(function (k) { return !(k.date === key && k.staff === s && k.start === m); }); Core.toast('Slot reopened', hm(m) + ' with ' + s); } else if (c.s === 'mine') { Core.toast(c.b.who + ' · ' + c.b.id, c.b.name + ' with ' + c.b.staff + (c.b.note ? '. Note: ' + c.b.note : '')); } save(); renderStudio(); if (st.step === 1) s2(); }); });
  }
  $('#sPrev').addEventListener('click', function () { var x = new Date(st.sdate); x.setDate(x.getDate() - 1); while (!isOpen(x) && x >= today) x.setDate(x.getDate() - 1); if (x >= today) { st.sdate = x; renderStudio(); } });
  $('#sNext').addEventListener('click', function () { var x = new Date(st.sdate); x.setDate(x.getDate() + 1); while (!isOpen(x)) x.setDate(x.getDate() + 1); st.sdate = x; renderStudio(); });
  /* mine */
  function renderMine() {
    var l = $('#mineList'); $('#mineN').textContent = S.bookings.length;
    l.innerHTML = S.bookings.length ? S.bookings.map(function (b) { var d = new Date(b.date + 'T00:00'); return '<li><div><b>' + esc(b.name) + '</b><span>' + d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' + hm(b.start) + ' · ' + b.staff + ' · ' + b.id + '</span></div><div class="acts"><button class="ghostbtn" data-ics="' + b.id + '">.ics</button><button class="ghostbtn" data-rs="' + b.id + '">Reschedule</button><button class="ghostbtn red" data-cx="' + b.id + '">Cancel</button></div></li>'; }).join('') : '<li class="empty">No bookings yet. Make one in the client view, it will show up here.</li>';
    $$('[data-cx]', l).forEach(function (b) { b.addEventListener('click', function () { S.bookings = S.bookings.filter(function (x) { return x.id !== b.getAttribute('data-cx'); }); save(); renderMine(); renderStudio(); Core.toast('Booking cancelled', 'The slot is open again.'); }); });
    $$('[data-ics]', l).forEach(function (b) { b.addEventListener('click', function () { dl(S.bookings.filter(function (x) { return x.id === b.getAttribute('data-ics'); })[0]); }); });
    $$('[data-rs]', l).forEach(function (b) { b.addEventListener('click', function () { var x = S.bookings.filter(function (y) { return y.id === b.getAttribute('data-rs'); })[0]; st.svc = SERV.filter(function (s) { return s.id === x.svc; })[0]; st.resched = x.id; st.date = null; st.slot = null; switchView('client'); setStep(1); }); });
  }
  function switchView(v) { $$('.booker__tabs .seg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); $$('.view').forEach(function (x) { x.classList.toggle('on', x.id === 'v-' + v); }); if (v === 'studio') renderStudio(); if (v === 'mine') renderMine(); }
  $$('.booker__tabs .seg button').forEach(function (b) { b.addEventListener('click', function () { switchView(b.getAttribute('data-v')); }); });
  $('#resetB').addEventListener('click', function () { S = { bookings: [], blocks: [] }; save(); st.svc = null; st.date = null; st.slot = null; st.resched = null; switchView('client'); setStep(0); renderMine(); Core.toast('Demo reset', 'All bookings cleared.'); });
  window.SundialDemo = { st: st, setStep: setStep, switchView: switchView };
  setStep(0); renderMine();
})();
