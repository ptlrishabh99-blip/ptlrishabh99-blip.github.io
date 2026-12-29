/* Gridwright workbench — simulated cleaning + extraction. All data fictional; pasted CSV stays in the browser. */
(function () {
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var SAMPLE = 'Name,Email,Phone,Joined,Country,Amount\n' + [
    ' priya  sharma ,Priya.Sharma@gmial.com,98765 43210,05/03/2024,india,"$1,250.5"',
    'JOHN   MILLER,john.miller@yahoo.com,(415) 555-0132,2024-03-07,USA,980',
    'Aiko tanaka,aiko.t@outlook.com,+81 90 1234 5678,Mar 9 2024,japan,"2,400"',
    'priya sharma,priya.sharma@gmail.com,9876543210,5 March 2024,IN,1250.50',
    'carlos  ruiz,CARLOS.RUIZ@hotmial.com,612 555 0188,2024.03.11,Spain,310.0',
    'Emma Clarke ,emma.clarke@clarke.co.uk,020 7946 0958,12th March 2024,u.k.,"£1,075"',
    'liam o\'brien,liam.obrien@proton.me,,13/03/2024,ireland,540',
    'FATIMA al-sayed,fatima@alsayed.ae,050 123 4567,2024-03-14,UAE,"2,010.75"',
    'Noah Becker,noah.becker@@web.de,030 1234567,15-03-2024,germany,780',
    'Sofia Rossi,sofia.rossi@libero.it,06 1234 5678,Mar 16 2024,Italy,$ 455',
    'john miller,John.Miller@yahoo.com,415-555-0132,17/03/2024,United States,980.00',
    'Ananya Iyer,ananya.iyer@yaho.com,99887 76655,18/03/2024,India,"1,640"',
    '  Chloe Martin,chloe.martin@orange.fr,01 23 45 67 89,2024/03/19,france,420',
    'Mateo Silva,,11 91234 5678,20.03.2024,brazil,365.9',
    'Yuki Sato,yuki.sato@gmail.com,090 9876 5432,Mar 21 2024,Japan,"3,100"',
    'Olivia Brown,olivia.brown@gmial.com,(212) 555-0147,22/03/2024,usa,890',
    'Arjun Mehta,arjun.mehta@gmail.com,+91 98100 22334,23-03-2024,india,1.2k',
    'Hana Novak,hana.novak@seznam.cz,601 123 456,24.03.2024,czechia,510',
    'emma clarke,Emma.Clarke@clarke.co.uk,+44 20 7946 0958,25/03/2024,United Kingdom,1075.00',
    'Lucas Meyer,lucas.meyer,0151 2345 6789,26.03.2024,Germany,615'
  ].join('\n');
  var RULES = [
    { id: 'trim', n: 'Trim & collapse spaces', on: 1 }, { id: 'case', n: 'Fix name casing', on: 1 }, { id: 'email', n: 'Repair email typos', on: 1 },
    { id: 'phone', n: 'Standardise phones', on: 1 }, { id: 'date', n: 'Dates → ISO 8601', on: 1 }, { id: 'country', n: 'Unify countries', on: 1 },
    { id: 'amount', n: 'Amounts → numbers', on: 1 }, { id: 'dedupe', n: 'Remove duplicates', on: 1 }, { id: 'blank', n: 'Flag blanks & bad values', on: 1 }
  ];
  var CTRY = { india: 'India', in: 'India', usa: 'United States', us: 'United States', 'u.s.a.': 'United States', 'united states': 'United States', japan: 'Japan', jp: 'Japan', spain: 'Spain', 'u.k.': 'United Kingdom', uk: 'United Kingdom', 'united kingdom': 'United Kingdom', ireland: 'Ireland', uae: 'United Arab Emirates', germany: 'Germany', italy: 'Italy', france: 'France', brazil: 'Brazil', czechia: 'Czechia', 'czech republic': 'Czechia' };
  var MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12, january: 1, february: 2, march: 3, april: 4, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 };
  var S = { head: [], rows: [], clean: null, log: [], busy: false, cells: null };
  function parseCSV(t) {
    var rows = [], r = [], c = '', q = false;
    for (var i = 0; i < t.length; i++) {
      var ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true; else if (ch === ',') { r.push(c); c = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); rows.push(r); r = []; c = ''; } else c += ch;
    }
    if (c.length || r.length) { r.push(c); rows.push(r); }
    return rows.filter(function (x) { return x.some(function (y) { return y.trim() }) });
  }
  function toCSV(head, rows) { var q = function (s) { s = String(s == null ? '' : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s }; return [head.map(q).join(',')].concat(rows.map(function (r) { return r.map(q).join(',') })).join('\n'); }
  function colType(h) { h = h.toLowerCase(); if (/name/.test(h)) return 'name'; if (/mail/.test(h)) return 'email'; if (/phone|tel|mobile/.test(h)) return 'phone'; if (/date|joined|created|signup/.test(h)) return 'date'; if (/country|nation/.test(h)) return 'country'; if (/amount|total|price|value|spend|revenue/.test(h)) return 'amount'; return 'text'; }
  function titleCase(s) { return s.toLowerCase().replace(/(^|[\s'\-])([a-zà-ÿ])/g, function (m, a, b) { return a + b.toUpperCase(); }).replace(/\bO'(\w)/g, function (m, a) { return "O'" + a.toUpperCase(); }); }
  function fixEmail(v) {
    var o = v.trim().toLowerCase().replace(/@@+/g, '@'); var m = o.match(/^([^@\s]+)@([^@\s]+)$/); if (!m) return { v: o, bad: o !== '' };
    var d = m[2], map = { 'gmial.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gmail.con': 'gmail.com', 'hotmial.com': 'hotmail.com', 'yaho.com': 'yahoo.com', 'yahooo.com': 'yahoo.com', 'outlok.com': 'outlook.com' };
    if (map[d]) d = map[d]; return { v: m[1] + '@' + d, bad: !/\./.test(d) };
  }
  function fixPhone(v, ctry) {
    var raw = v.trim(); if (!raw) return null; var plus = raw[0] === '+', d = raw.replace(/\D/g, '');
    if (plus && d.length >= 10) { if (d.startsWith('91') && d.length === 12) return '+91 ' + d.slice(2, 7) + ' ' + d.slice(7); if (d.startsWith('44')) return '+44 ' + d.slice(2, 4) + ' ' + d.slice(4, 8) + ' ' + d.slice(8); if (d.startsWith('81')) return '+81 ' + d.slice(2, 4) + ' ' + d.slice(4, 8) + ' ' + d.slice(8); return '+' + d; }
    if (d.length === 10 && /united states/i.test(ctry || '')) return '+1 (' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
    if (d.length === 10 && /india/i.test(ctry || '')) return '+91 ' + d.slice(0, 5) + ' ' + d.slice(5);
    if (d.length === 10) return d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6); return raw.replace(/\s+/g, ' ');
  }
  function iso(y, m, d) { return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'); }
  function fixDate(v) {
    var s = v.trim(); if (!s) return null; var m;
    if ((m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/))) return iso(m[1], m[2], m[3]);
    if ((m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/))) { var a = +m[1], b = +m[2]; if (b > 12 && a <= 12) return iso(m[3], a, b); return iso(m[3], b, a); }
    if ((m = s.match(/^([A-Za-z]+)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/)) && MON[m[1].toLowerCase()]) return iso(m[3], MON[m[1].toLowerCase()], m[2]);
    if ((m = s.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)\.?,?\s+(\d{4})$/)) && MON[m[2].toLowerCase()]) return iso(m[3], MON[m[2].toLowerCase()], m[1]);
    return null;
  }
  function fixAmt(v) { var s = v.trim(); if (!s) return null; var k = /k$/i.test(s); s = s.replace(/[^\d.,\-k]/gi, '').replace(/k$/i, ''); if (s.indexOf(',') > -1 && s.indexOf('.') > -1) s = s.replace(/,/g, ''); else if (/,\d{3}$/.test(s)) s = s.replace(/,/g, ''); else s = s.replace(',', '.'); var n = parseFloat(s); if (isNaN(n)) return null; if (k) n *= 1000; return n.toFixed(2); }
  /* compute full cleaning result as list of steps, each with cell changes */
  function compute(head, rows, on) {
    var types = head.map(colType), out = rows.map(function (r) { return r.slice(); }), steps = [], flags = {}, dup = {};
    var step = function (id, name, fn) { if (!on[id]) return; var ch = []; fn(ch); steps.push({ id: id, name: name, ch: ch }); };
    var set = function (ch, r, c, to, why) { if (out[r][c] !== to) { ch.push({ r: r, c: c, from: out[r][c], to: to, why: why }); out[r][c] = to; } };
    step('trim', 'Trim & collapse spaces', function (ch) { out.forEach(function (row, r) { row.forEach(function (v, c) { var t = String(v).replace(/\s+/g, ' ').trim(); set(ch, r, c, t, 'whitespace'); }); }); });
    step('case', 'Fix name casing', function (ch) { out.forEach(function (row, r) { types.forEach(function (t, c) { if (t === 'name' && row[c]) set(ch, r, c, titleCase(row[c]), 'casing'); }); }); });
    step('email', 'Repair email typos', function (ch) { out.forEach(function (row, r) { types.forEach(function (t, c) { if (t === 'email' && row[c]) { var f = fixEmail(row[c]); set(ch, r, c, f.v, 'typo / case'); } }); }); });
    step('country', 'Unify countries', function (ch) { out.forEach(function (row, r) { types.forEach(function (t, c) { if (t === 'country' && row[c]) { var k = row[c].toLowerCase(); set(ch, r, c, CTRY[k] || titleCase(row[c]), 'country name'); } }); }); });
    step('phone', 'Standardise phones', function (ch) { var ci = types.indexOf('country'); out.forEach(function (row, r) { types.forEach(function (t, c) { if (t === 'phone' && row[c]) { var p = fixPhone(row[c], ci > -1 ? row[ci] : ''); if (p) set(ch, r, c, p, 'phone format'); } }); }); });
    step('date', 'Dates → ISO 8601', function (ch) { out.forEach(function (row, r) { types.forEach(function (t, c) { if (t === 'date' && row[c]) { var d = fixDate(row[c]); if (d) set(ch, r, c, d, 'ISO date'); else flags[r + ':' + c] = 'unreadable date'; } }); }); });
    step('amount', 'Amounts → numbers', function (ch) { out.forEach(function (row, r) { types.forEach(function (t, c) { if (t === 'amount' && row[c]) { var a = fixAmt(row[c]); if (a != null) set(ch, r, c, a, 'number'); else flags[r + ':' + c] = 'not a number'; } }); }); });
    step('dedupe', 'Remove duplicates', function (ch) { var ei = types.indexOf('email'), ni = types.indexOf('name'), seen = {}; out.forEach(function (row, r) { var key = ei > -1 && row[ei] ? row[ei] : (ni > -1 ? row[ni].toLowerCase() : row.join('|')); if (seen[key] != null) { dup[r] = seen[key]; ch.push({ r: r, c: -1, from: '', to: '', why: 'duplicate of row ' + (seen[key] + 1) }); } else seen[key] = r; }); });
    step('blank', 'Flag blanks & bad values', function (ch) { var ei = types.indexOf('email'); out.forEach(function (row, r) { if (dup[r] != null) return; row.forEach(function (v, c) { if (!v) { flags[r + ':' + c] = 'blank'; } if (types[c] === 'email' && v && !fixEmail(v).v.match(/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/)) flags[r + ':' + c] = 'invalid email'; }); }); Object.keys(flags).forEach(function (k) { var p = k.split(':'); if (dup[p[0]] == null) ch.push({ r: +p[0], c: +p[1], from: out[p[0]][p[1]], to: out[p[0]][p[1]], why: flags[k], flag: 1 }); }); });
    return { head: head, out: out, steps: steps, dup: dup, flags: flags };
  }
  function renderTable(el, head, rows, st) {
    var h = '<thead><tr><th>#</th>' + head.map(function (x) { return '<th>' + esc(x) + '</th>' }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r, i) {
      var dup = st && st.dup[i] != null && st.dupOn;
      h += '<tr data-r="' + i + '" class="' + (dup ? 'dup' : '') + '"><td class="rn">' + (i + 1) + '</td>' + head.map(function (_, c) { var k = i + ':' + c, cl = '', pre = ''; if (st) { if (st.fx[k]) { cl = 'fx'; pre = '<s>' + esc(st.fx[k]) + '</s>'; } if (st.fl[k]) cl = 'fl'; } return '<td data-k="' + k + '" class="' + cl + '" title="' + (st && st.fl[k] ? esc(st.fl[k]) : '') + '">' + pre + esc(r[c]) + '</td>'; }).join('') + '</tr>';
    });
    el.innerHTML = h + '</tbody>';
  }
  var view = { fx: {}, fl: {}, dup: {}, dupOn: false };
  function showRaw() { view = { fx: {}, fl: {}, dup: {}, dupOn: false }; renderTable($('#ctab'), S.head, S.rows, view); S.clean = null; $('#cdl').disabled = true; $('#cstat').textContent = 'Ready · ' + S.rows.length + ' rows · 0 issues fixed'; $('#clog').innerHTML = '<p class="mono">Change log appears here.</p>'; }
  function load(text) { var p = parseCSV(text); if (p.length < 2) { Kit.toast('Needs a header and at least one row'); return false; } S.head = p[0].map(function (x) { return x.trim() }); S.rows = p.slice(1).map(function (r) { while (r.length < S.head.length) r.push(''); return r.slice(0, S.head.length); }); if (S.rows.length > 400) { S.rows = S.rows.slice(0, 400); Kit.toast('Demo cleans the first 400 rows'); } showRaw(); return true; }
  function run() {
    if (S.busy) return; var on = {}; RULES.forEach(function (r) { on[r.id] = r.on; }); if (!Object.keys(on).some(function (k) { return on[k] })) { Kit.toast('Switch on at least one rule'); return; }
    S.busy = true; var btn = $('#cgo'); btn.firstElementChild.textContent = '… cleaning'; showRaw(); var res = compute(S.head, S.rows, on); S.res = res; var fixed = 0, flagged = 0, dups = 0, i = 0, log = $('#clog'); log.innerHTML = '';
    var scan = $('#scan'); if (window.gsap && !Core.RM) { var tb = $('#ctab').getBoundingClientRect(); gsap.set(scan, { opacity: 1, top: Math.max(0, tb.top) }); gsap.to(scan, { top: Math.min(innerHeight - 4, tb.bottom), duration: 1.2, ease: 'power1.inOut', repeat: 1, yoyo: true, onComplete: function () { gsap.set(scan, { opacity: 0 }); } }); }
    (function next() {
      if (i >= res.steps.length) { finish(); return; }
      var s = res.steps[i++]; var n = 0;
      s.ch.forEach(function (c) { if (c.c === -1) { view.dup[c.r] = 1; view.dupOn = true; dups++; } else if (c.flag) { view.fl[c.r + ':' + c.c] = c.why; flagged++; } else { view.fx[c.r + ':' + c.c] = c.from; fixed++; n++; } });
      view.dupOn = view.dupOn || dups > 0;
      var rowsNow = S.rows.map(function (r, ri) { return r.map(function (v, ci) { var k = ri + ':' + ci; var lastStep = res.steps.slice(0, i); var cur = v; lastStep.forEach(function (st) { st.ch.forEach(function (c) { if (c.r === ri && c.c === ci && !c.flag) cur = c.to; }); }); return cur; }); });
      renderTable($('#ctab'), S.head, rowsNow, view);
      log.insertAdjacentHTML('beforeend', '<p><b>✓</b> ' + esc(s.name) + ' — <i>' + (s.id === 'dedupe' ? s.ch.length + ' duplicate row(s)' : s.id === 'blank' ? s.ch.length + ' cell(s) flagged' : n + ' cell(s) fixed') + '</i></p>'); log.scrollTop = 1e6;
      $('#cstat').textContent = 'Cleaning… ' + fixed + ' fixed'; Snd.step(i);
      var cells = document.querySelectorAll('#ctab td.fx'); if (window.gsap && !Core.RM && cells.length) gsap.fromTo(Array.prototype.slice.call(cells, -Math.max(1, n)), { scale: 1.12 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
      var first = document.querySelector('#ctab td.fx:last-of-type'); setTimeout(next, Core.RM ? 0 : 650);
    })();
    function finish() {
      S.busy = false; btn.firstElementChild.textContent = '▶ Clean again'; $('#cdl').disabled = false;
      $('#cstat').textContent = '✓ ' + fixed + ' fixed · ' + dups + ' duplicates · ' + flagged + ' flagged for review';
      var cleaned = res.out.filter(function (r, i) { return res.dup[i] == null || !on.dedupe; }); S.clean = toCSV(S.head, cleaned);
      log.insertAdjacentHTML('beforeend', '<p><b>■</b> Done — ' + cleaned.length + ' of ' + S.rows.length + ' rows kept. Flagged cells are amber; nothing was guessed.</p>'); log.scrollTop = 1e6;
      var r = btn.getBoundingClientRect(); Kit.confetti(r.left + r.width / 2, r.top, ['#7fe3ff', '#ffd166', '#7dffb2', '#fff'], 70);
    }
  }
  /* ---------- invoices ---------- */
  var INV = [
    { id: 'A', vendor: 'Harbourline Freight Ltd', no: 'HF-20417', date: '2026-10-02', due: '2026-11-01', cur: '$', lines: [['Pallet transfer — Dock 4', 6, 185], ['Cold-chain surcharge', 1, 240], ['Documentation fee', 1, 35]], tax: .08, stated: null, note: 'clean' },
    { id: 'B', vendor: 'Pinecrest Office Supply', no: 'PC-88213', date: '2026-10-09', due: '2026-10-09', cur: '$', lines: [['A4 paper, 80gsm (box)', 12, 28.5], ['Whiteboard markers (set)', 8, 11.2], ['Desk organiser', 4, 19]], tax: .07, stated: 598.0, note: 'total mismatch' },
    { id: 'C', vendor: 'Lumen Cloud Services', no: 'LC-3391', date: '2026-10-14', due: '2026-11-13', cur: '$', lines: [['Compute — standard (hrs)', 720, 0.38], ['Storage — 2 TB', 2, 23], ['Priority support', 1, 99]], tax: 0, stated: null, note: 'duplicate' }
  ];
  var ledger = [], cur = 0, extracted = null;
  function inv$(i) { var sub = i.lines.reduce(function (s, l) { return s + l[1] * l[2] }, 0), tax = +(sub * i.tax).toFixed(2); return { sub: sub, tax: tax, tot: +(sub + tax).toFixed(2) }; }
  function money(n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function renderList() { var box = $('#ilist'); box.innerHTML = ''; INV.forEach(function (i, k) { var b = document.createElement('button'); b.className = 'ib' + (k === cur ? ' on' : '') + (i.done ? ' done' : ''); b.innerHTML = '<b>' + esc(i.vendor) + '</b><span>' + i.no + '</span>'; b.onclick = function () { cur = k; extracted = null; renderList(); renderDoc(); resetOut(); }; box.appendChild(b); }); }
  function renderDoc() {
    var i = INV[cur], t = inv$(i), stated = i.stated != null ? i.stated : t.tot;
    $('#idoc').innerHTML = '<div class="row"><div><h4 data-f="vendor">' + esc(i.vendor) + '</h4><small>Fictional vendor · sample document</small></div><div style="text-align:right"><small>Invoice</small><b data-f="no">' + i.no + '</b></div></div>' +
      '<div class="meta"><div><small>Bill to</small>Sample Client Co.<br>12 Placeholder Street</div><div><small>Issued</small><span data-f="date">' + i.date + '</span><br><small style="margin-top:8px">Due</small><span data-f="due">' + i.due + '</span></div></div>' +
      '<table><thead><tr><th>Description</th><th>Qty</th><th>Unit</th><th>Amount</th></tr></thead><tbody data-f="lines">' + i.lines.map(function (l) { return '<tr><td>' + esc(l[0]) + '</td><td>' + l[1] + '</td><td>' + money(l[2]) + '</td><td>' + money(l[1] * l[2]) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<div class="tot"><div><span>Subtotal</span><span>' + money(t.sub) + '</span></div><div data-f="tax"><span>Tax (' + Math.round(i.tax * 100) + '%)</span><span>' + money(t.tax) + '</span></div><div class="g" data-f="total"><span>Total due</span><span>' + money(stated) + '</span></div></div><div class="stamp">APPROVED</div><div class="beam"></div>';
    $('#idoc').dataset.noted = i.note;
  }
  function resetOut() { $('#iout').innerHTML = '<p class="mono">Pick an invoice, press Extract. Bounding boxes appear on the document, the fields land here.</p>'; $('#ichk').innerHTML = ''; $('#iok').disabled = true; extracted = null; }
  function checks(i) {
    var t = inv$(i), stated = i.stated != null ? i.stated : t.tot, dupl = ledger.some(function (l) { return l.no === i.no; }) || i.note === 'duplicate' && ledger.length > 1 && false;
    var list = [{ ok: Math.abs(stated - t.tot) < .005, t: 'Line items add up to the stated total' + (Math.abs(stated - t.tot) < .005 ? '' : ' — stated ' + money(stated) + ', computed ' + money(t.tot)) }, { ok: i.due >= i.date && i.due !== i.date, t: 'Due date is after the issue date' + (i.due === i.date ? ' — due the same day' : '') }, { ok: !ledger.some(function (l) { return l.no === i.no }), t: 'Invoice number not already in the ledger' }, { ok: t.tot < 5000, t: 'Under the approval threshold ($5,000)' }];
    if (i.id === 'C') list[3] = { ok: true, t: 'Recurring vendor — matches last month\'s pattern (simulated)' };
    return list;
  }
  function extract(done) {
    var i = INV[cur], doc = $('#idoc'), out = $('#iout'), chk = $('#ichk'); $('#iext').firstElementChild.textContent = '… reading'; resetOut(); out.innerHTML = ''; chk.innerHTML = '';
    doc.querySelectorAll('.bb').forEach(function (b) { b.remove(); });
    var beam = doc.querySelector('.beam'), H = doc.offsetHeight; Snd.whoosh();
    if (window.gsap && !Core.RM) { gsap.fromTo(beam, { top: 0, opacity: 1 }, { top: H - 3, duration: 1.4, ease: 'power1.inOut', onComplete: function () { gsap.set(beam, { opacity: 0 }); } }); }
    var t = inv$(i), stated = i.stated != null ? i.stated : t.tot;
    var fields = [['vendor', 'Vendor', i.vendor], ['no', 'Invoice no.', i.no], ['date', 'Issued', i.date], ['due', 'Due', i.due], ['lines', 'Line items', i.lines.length + ' lines'], ['tax', 'Tax', money(t.tax)], ['total', 'Total', money(stated)]];
    var dr = doc.getBoundingClientRect(), k = 0;
    function addField() {
      if (k >= fields.length) { return checksStep(); }
      var f = fields[k++], src = doc.querySelector('[data-f="' + f[0] + '"]'); if (src) { var r = src.getBoundingClientRect(), bb = document.createElement('div'); bb.className = 'bb' + (f[0] === 'total' && i.stated != null ? ' err' : ''); bb.style.cssText = 'left:' + (r.left - dr.left - 3) + 'px;top:' + (r.top - dr.top - 2) + 'px;width:' + (r.width + 6) + 'px;height:' + (r.height + 4) + 'px'; bb.innerHTML = '<em>' + f[1] + '</em>'; doc.appendChild(bb); if (window.gsap && !Core.RM) gsap.fromTo(bb, { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: .4, ease: 'back.out(3)' }); else bb.style.opacity = 1; }
      var row = document.createElement('div'); if (f[0] === 'lines') { row.innerHTML = '<div class="kv" style="opacity:1;border:0;display:block"><span>Line items</span></div>' + i.lines.map(function (l) { return '<div class="li"><span>' + esc(l[0]) + '</span><span>×' + l[1] + '</span><b style="font-weight:400">' + money(l[1] * l[2]) + '</b></div>'; }).join(''); } else row.innerHTML = '<div class="kv"><span>' + f[1] + '</span><b>' + esc(f[2]) + '</b></div>'; out.appendChild(row);
      var kids = row.querySelectorAll('.kv,.li'); if (window.gsap && !Core.RM) gsap.to(kids, { opacity: 1, duration: .4, stagger: .08 }); else kids.forEach(function (e) { e.style.opacity = 1; });
      Snd.step(k); setTimeout(addField, Core.RM ? 0 : 320);
    }
    function checksStep() {
      var cs = checks(i); extracted = { i: i, ok: cs.every(function (c) { return c.ok }), t: t, stated: stated };
      cs.forEach(function (c, n) { var d = document.createElement('div'); d.className = 'ck ' + (c.ok ? 'ok' : 'bad'); d.innerHTML = '<i>' + (c.ok ? '✓' : '!') + '</i>' + esc(c.t); chk.appendChild(d); if (window.gsap && !Core.RM) gsap.to(d, { opacity: 1, duration: .4, delay: n * .18, onStart: function () { c.ok ? Snd.tick(n) : Snd.pop(); } }); else d.style.opacity = 1; });
      $('#iext').firstElementChild.textContent = '▶ Extract again'; $('#iok').disabled = !!i.done; $('#iok').textContent = extracted.ok ? 'Approve → ledger' : 'Approve anyway (override)';
      if (done) setTimeout(done, Core.RM ? 0 : 900);
    }
    setTimeout(addField, Core.RM ? 0 : 500);
  }
  function approve() {
    if (!extracted || extracted.i.done) return; var i = extracted.i; i.done = 1; ledger.push({ no: i.no, vendor: i.vendor, date: i.date, total: extracted.stated, flag: !extracted.ok }); renderList(); renderLedger(); Snd.win();
    var st = $('#idoc .stamp'); if (window.gsap && !Core.RM) gsap.fromTo(st, { opacity: 0, scale: 3, rotate: -40 }, { opacity: .9, scale: 1, rotate: -12, duration: .5, ease: 'back.out(2)' }); else st.style.opacity = .9; $('#iok').disabled = true;
    var r = $('#iok').getBoundingClientRect(); Kit.confetti(r.left + 40, r.top, ['#7fe3ff', '#7dffb2', '#fff'], 50);
  }
  function renderLedger() {
    var tot = ledger.reduce(function (s, l) { return s + l.total }, 0); $('#ltot').textContent = ledger.length + ' approved · ' + money(tot);
    $('#lrows').innerHTML = ledger.length ? ledger.map(function (l) { return '<div class="lrow"><span>' + l.no + '</span><span>' + esc(l.vendor) + (l.flag ? ' <i style="color:#ffd166;font-style:normal">· overridden</i>' : '') + '</span><span>' + l.date + '</span><b>' + money(l.total) + '</b></div>'; }).join('') : '<p class="mono dim">Nothing approved yet.</p>';
    var mx = Math.max.apply(0, ledger.map(function (l) { return l.total }).concat([1])); $('#lbars').innerHTML = ledger.map(function (l) { return '<i style="height:' + Math.round(l.total / mx * 70 + 6) + 'px"><span>' + l.no + '</span></i>'; }).join('');
  }
  function processAll() {
    var seq = INV.map(function (_, k) { return k }), n = 0;
    (function nxt() { if (n >= seq.length) return; cur = seq[n++]; extracted = null; renderList(); renderDoc(); extract(function () { if (extracted && !INV[cur].done) approve(); setTimeout(nxt, Core.RM ? 0 : 700); }); })();
  }
  function init() {
    if (!$('#wb')) return;
    var rb = $('#rules'); RULES.forEach(function (r) { var b = document.createElement('button'); b.className = 'rule' + (r.on ? ' on' : ''); b.textContent = r.n; b.setAttribute('aria-pressed', !!r.on); b.onclick = function () { r.on = r.on ? 0 : 1; b.classList.toggle('on', !!r.on); b.setAttribute('aria-pressed', !!r.on); }; rb.appendChild(b); });
    load(SAMPLE);
    $('#cgo').onclick = run; $('#creset').onclick = function () { if (S.busy) return; load(SAMPLE); };
    $('#cpaste').onclick = function () { var p = $('#paste'); p.classList.toggle('on'); if (p.classList.contains('on')) { $('#ptxt').value = SAMPLE.split('\n').slice(0, 6).join('\n'); } };
    $('#pgo').onclick = function () { if (load($('#ptxt').value)) { $('#paste').classList.remove('on'); Kit.toast('CSV loaded · ' + S.rows.length + ' rows'); } };
    $('#cdl').onclick = function () { if (S.clean) { Kit.download('cleaned.csv', S.clean, 'text/csv'); Kit.toast('Downloaded cleaned.csv'); } };
    $$('.wb__tabs button').forEach(function (b) { b.onclick = function () { $$('.wb__tabs button').forEach(function (x) { x.classList.toggle('on', x === b); }); $$('.pane').forEach(function (p) { p.classList.toggle('on', p.id === 'p-' + b.dataset.tab); }); if (b.dataset.tab === 'inv') { renderDoc(); } }; });
    renderList(); renderDoc(); renderLedger();
    $('#iext').onclick = function () { extract(); }; $('#iok').onclick = approve; $('#iall').onclick = processAll;
    $('#lcsv').onclick = function () { if (!ledger.length) { Kit.toast('Approve an invoice first'); return; } Kit.download('ledger.csv', toCSV(['Invoice', 'Vendor', 'Date', 'Total', 'Overridden'], ledger.map(function (l) { return [l.no, l.vendor, l.date, l.total.toFixed(2), l.flag ? 'yes' : 'no']; })), 'text/csv'); };
    window.GW = { run: run, extract: extract, approve: approve, S: S, compute: compute, parseCSV: parseCSV, SAMPLE: SAMPLE, switchTab: function (t) { $('[data-tab=' + t + ']').click(); } };
  }
  document.addEventListener('DOMContentLoaded', init);
})();
