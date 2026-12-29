/* Hush demo — a small, honest retrieval engine over an editable knowledge base. Simulated; nothing leaves the page. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var KEY = 'hush-demo-v1', esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var BASE = [
    ['Watering schedule', 'water watering thirsty dry soil drench overwater often how much', 'Most of our houseplants like a thorough drink when the top 3 cm of soil feels dry, usually every 7 to 10 days in summer and every 2 to 3 weeks in winter. Water until it drains, then empty the saucer.'],
    ['Light needs', 'light sun sunlight bright shade dark window low north south direct', 'Bright, indirect light suits most plants: a metre or so from a south or west window. Low-light plants like the ZZ and snake plant cope well with north-facing rooms. Every product page shows a light rating from 1 to 5.'],
    ['Yellow leaves', 'yellow yellowing leaves leaf brown crispy droop drooping dying sad', 'Yellow lower leaves usually mean overwatering; crispy brown tips mean dry air or underwatering. Check the soil first, trim affected leaves, and let the plant dry out a little before the next drink.'],
    ['Repotting', 'repot repotting pot bigger root rootbound roots soil compost', 'Repot in spring when roots circle the pot or poke out of the drainage holes. Choose a pot only 2 to 4 cm wider and use fresh, airy compost. Water lightly afterwards.'],
    ['Pests and fungus gnats', 'pest pests bug bugs gnats fungus flies insects mites spider webbing sticky', 'Tiny flies around the soil are fungus gnats: let the top layer dry out, add a layer of grit, and use yellow sticky traps. For webbing or sticky leaves, wipe with a damp cloth and treat with a gentle insecticidal soap.'],
    ['Pet safety', 'pet pets cat cats dog dogs toxic poison safe safety nontoxic', 'Several popular plants are toxic to cats and dogs, including monstera, pothos and lilies. Our product pages carry a pet-safe badge; calathea, spider plant and parlour palm are all pet-friendly.'],
    ['Delivery times', 'delivery deliver shipping ship dispatch arrive arrival long take when days courier', 'Orders placed before 1pm leave the nursery the same working day. Standard delivery takes 2 to 4 working days within the UK; a pot or two more days for very large plants, which travel by pallet.'],
    ['Delivery cost', 'delivery shipping cost price fee charge free postage threshold pay', 'Delivery is free over £40 and £4.95 below that. Large plants over 90 cm are a flat £14.95 with a two-person handover.'],
    ['International delivery', 'international abroad overseas ireland europe cork dublin eu country customs outside worldwide', 'We deliver to the UK and Ireland. Orders to Ireland arrive in 3 to 5 working days with a plant passport included. We cannot yet ship elsewhere.'],
    ['Winter shipping', 'winter cold frost freezing heat pack weather snow temperature', 'From November to March we add a heat pack and extra insulation, and pause dispatch if the forecast drops below -2°C so plants never sit in a cold van.'],
    ['Arrival guarantee', 'guarantee arrival arrived dead damaged broken snapped crushed bent refund replacement photo', 'If a plant arrives damaged or unwell, send us a photo within 7 days with your order number and we will replace it or refund you, your choice. Healthy plants that struggle later are covered by our 30-day care guarantee.'],
    ['Returns', 'return returns send back changed mind unwanted refund exchange', 'Unused pots, tools and accessories can be returned within 30 days for a refund. Live plants are not returnable if they are healthy, but see our arrival guarantee if something is wrong.'],
    ['Order tracking', 'track tracking order status where parcel number shipment progress locate', 'Every dispatch email has a tracking link. If you give me your order number, which looks like FW-1042, I can show the latest status here.'],
    ['Changing or cancelling an order', 'cancel cancellation change amend edit address order mistake modify', 'You can change or cancel an order until it is dispatched, usually within two hours of placing it. After that, our returns and arrival guarantee apply.'],
    ['Plant of the month', 'subscription subscribe monthly plant of the month club box skip pause', 'Plant of the Month is £22 a month with free delivery. Skip or pause any month from your account, and cancel at any time before the 20th.'],
    ['Fertiliser', 'fertiliser fertilizer feed feeding food plant food nutrients', 'Feed monthly from spring to early autumn with a balanced liquid feed at half strength. Do not feed in winter or when a plant is stressed or newly repotted.'],
    ['Gift cards', 'gift card voucher present birthday wedding give', 'Digital gift cards from £15 to £150 arrive by email instantly and never expire. Gift wrapping with a handwritten note is £4 per order.'],
    ['Contact and opening hours', 'contact hours open opening phone call email speak human person agent talk showroom address nursery', 'Our team answers chat and email Monday to Friday, 9am to 5:30pm. For anything urgent, say “speak to a person” and I will hand this over with a summary.']
  ];
  function seedKB() { return BASE.map(function (a, i) { return { id: 'a' + i, t: a[0], k: a[1], b: a[2], mine: false }; }); }
  var S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } if (!S || !S.kb) S = { kb: seedKB(), un: [], thr: 35, tone: 'friendly' };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  var STOP = {}; 'a an the is are do does i you my me we can how what when where why to of for in on it and or be with this that if there your our any have has get u ur im just please would could should will about into need want like'.split(' ').forEach(function (w) { STOP[w] = 1; });
  var SYN = { 'ship': 'deliver', 'shipping': 'deliver', 'shipped': 'deliver', 'dispatch': 'deliver', 'post': 'deliver', 'postage': 'deliver', 'parcel': 'order', 'package': 'order', 'broke': 'damag', 'broken': 'damag', 'dead': 'damag', 'died': 'damag', 'dying': 'damag', 'cost': 'price', 'costs': 'price', 'much': 'price', 'refund': 'return', 'money': 'return', 'cats': 'pet', 'dogs': 'pet', 'cat': 'pet', 'dog': 'pet', 'kitten': 'pet', 'puppy': 'pet', 'poisonous': 'toxic', 'bugs': 'pest', 'bug': 'pest', 'flies': 'gnat', 'gnats': 'gnat', 'fly': 'gnat', 'thirsty': 'water', 'drink': 'water', 'sunlight': 'light', 'sun': 'light', 'dark': 'light', 'shade': 'light', 'hello': 'hi', 'ireland': 'international', 'cork': 'international', 'dublin': 'international', 'abroad': 'international', 'overseas': 'international', 'europe': 'international', 'france': 'international', 'germany': 'international', 'usa': 'international', 'america': 'international' };
  var stem = function (w) { return w.replace(/(ing|ed|es|s|ly)$/, ''); };
  function tok(s) { return s.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(function (w) { return w && !STOP[w]; }).map(function (w) { return stem(SYN[w] || w); }); }
  var idx = null;
  function build() { idx = { docs: S.kb.map(function (a) { var m = {}; tok(a.t).forEach(function (w) { m[w] = (m[w] || 0) + 3; }); tok(a.k).forEach(function (w) { m[w] = (m[w] || 0) + 2; }); tok(a.b).forEach(function (w) { m[w] = (m[w] || 0) + 1; }); return { a: a, m: m }; }), df: {} }; idx.docs.forEach(function (d) { Object.keys(d.m).forEach(function (w) { idx.df[w] = (idx.df[w] || 0) + 1; }); }); }
  function rank(q) {
    if (!idx) build(); var qt = tok(q), N = idx.docs.length, idf = function (w) { return Math.log(1 + N / (1 + (idx.df[w] || 0))); }, known = qt.filter(function (w) { return idx.df[w]; });
    var tot = qt.reduce(function (a, w) { return a + (idx.df[w] ? idf(w) : idf(w) * .6); }, 0) || 1, cap = 3;
    var r = idx.docs.map(function (d) { var s = 0; qt.forEach(function (w) { if (d.m[w]) s += idf(w) * Math.min(d.m[w], cap) / cap; }); var tmatch = tok(d.a.t).some(function (w) { return qt.indexOf(w) > -1; }); return { a: d.a, s: Math.min(.99, s / tot * (tmatch ? 1.12 : 1) * (known.length ? 1 : .2)) }; }).sort(function (x, y) { return y.s - x.s; });
    return r;
  }
  function tone(txt, kind) {
    var first = txt.split(/(?<=[.!?])\s+/)[0];
    if (S.tone === 'concise') return first.length > 40 ? first : txt.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ');
    if (S.tone === 'formal') return 'Certainly. ' + txt + ' Please let us know if we can assist further.';
    return ({ a: 'Happy to help! ', b: 'Good question. ', c: 'Of course. ' }[kind] || '') + txt;
  }
  var msgs = $('#msgs'), lastQ = '';
  function add(who, html, extra) {
    var m = document.createElement('div'); m.className = 'm ' + who; m.innerHTML = '<div class="bub">' + html + '</div>'; if (extra) m.appendChild(extra); msgs.appendChild(m); msgs.scrollTop = msgs.scrollHeight;
    if (window.gsap && !Core.RM) gsap.from(m, { opacity: 0, y: 16, scale: .94, duration: .5, ease: 'back.out(2)' }); return m;
  }
  function why(res, q) {
    var w = $('#why'); w.innerHTML = '<p class="q">“' + esc(q) + '”</p>' + res.slice(0, 3).map(function (r, i) { var p = Math.round(r.s * 100); return '<div class="sc' + (i === 0 && r.s >= S.thr / 100 ? ' win' : '') + '"><span>' + esc(r.a.t) + '</span><b>' + p + '%</b><i><u style="width:0" data-w="' + p + '"></u></i></div>'; }).join('') + '<div class="line" style="--l:' + S.thr + '%"><em>confidence line ' + S.thr + '%</em></div>';
    requestAnimationFrame(function () { requestAnimationFrame(function () { $$('#why u').forEach(function (u) { u.style.width = u.getAttribute('data-w') + '%'; }); }); });
  }
  function order(no) { var n = +no.replace(/\D/g, ''), st = ['Order confirmed', 'Packed at the nursery', 'Dispatched', 'Out for delivery', 'Delivered'][n % 5]; var d = new Date(); d.setDate(d.getDate() + (n % 5 < 4 ? 1 + n % 3 : 0)); return 'Order <b>FW-' + n + '</b>: <b>' + st + '</b>. ' + (n % 5 === 4 ? 'It was delivered earlier this week.' : 'Estimated delivery ' + d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) + '.') + ' <small>(Demo status generated from the number.)</small>'; }
  function fb(botMsg, q, top) {
    var f = document.createElement('div'); f.className = 'fb'; f.innerHTML = '<button aria-label="Helpful" data-v="up">👍</button><button aria-label="Not helpful" data-v="down">👎</button>';
    f.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.getAttribute('data-v') === 'up') { Core.toast('Thanks!', 'Marked helpful.'); Core.burst(e.clientX, e.clientY, 10); } else { logUn(q, 'Marked unhelpful'); Core.toast('Logged for review', 'It will appear in “Couldn’t answer”.'); } f.remove(); });
    return f;
  }
  function logUn(q, why) { if (S.un.some(function (u) { return u.q === q; })) return; S.un.unshift({ q: q, w: why }); S.un = S.un.slice(0, 8); save(); renderUn(); }
  function reply(q) {
    lastQ = q; var typing = add('bot', '<span class="dots"><i></i><i></i><i></i></span>'); Core.sfx.send(); $('#status').textContent = 'Assistant · typing…';
    setTimeout(function () {
      typing.remove(); $('#status').textContent = 'Assistant · online'; Core.sfx.recv();
      var ord = q.match(/\bFW-?\s?(\d{3,6})\b/i);
      if (ord) { add('bot', order(ord[1]), srcChip('Order lookup (demo)')); why([{ a: { t: 'Order lookup' }, s: .98 }].concat(rank(q)), q); return; }
      if (/\b(person|human|agent|representative|someone|manager)\b/i.test(q)) { add('bot', 'Of course. I have passed this over to the team with a summary: <i>“' + esc(S.un.length ? S.un[0].q : 'Customer asked to speak to a person') + '”</i>. A person will reply by email within one working day.', srcChip('Handover · summary attached')); Core.burst(innerWidth / 2, innerHeight * .5, 10); return; }
      if (/^\s*(hi|hello|hey|good (morning|afternoon|evening))\b/i.test(q) && q.split(' ').length < 4) { add('bot', 'Hello! Welcome to Fernwick Plants. Ask me about plant care, delivery, returns or an order.'); return; }
      if (/\b(thanks|thank you|cheers)\b/i.test(q)) { add('bot', 'You are very welcome. Anything else I can help with?'); return; }
      var res = rank(q), top = res[0]; why(res, q); var thr = S.thr / 100;
      if (top.s >= thr) {
        var m = add('bot', tone(esc(top.a.b), ['a', 'b', 'c'][q.length % 3]), srcChip(top.a.t, Math.round(top.s * 100), top.a.id)); m.appendChild(fb(m, q, top));
        if (res[1].s > thr * .8 && res[1].s > .2) setTimeout(function () { add('bot', 'You might also want: <b>' + esc(res[1].a.t) + '</b>.', null); }, 600);
      } else {
        logUn(q, 'Below ' + S.thr + '% confidence'); var m2 = add('bot', 'I\'m not sure I have that in my notes, and I\'d rather not guess. The closest articles are <b>' + esc(res[0].a.t) + '</b> and <b>' + esc(res[1].a.t) + '</b>. Say “speak to a person” and I\'ll hand this over.', srcChip('No article above ' + S.thr + '%'));
        Core.sfx.err();
      }
    }, 600 + Math.random() * 400);
  }
  function srcChip(t, p, id) { var s = document.createElement('div'); s.className = 'src'; s.innerHTML = '<span>Source</span> ' + esc(t) + (p ? ' · ' + p + '%' : ''); if (id) { s.setAttribute('role', 'button'); s.tabIndex = 0; s.addEventListener('click', function () { var li = $('#kb li[data-id="' + id + '"]'); if (li) { li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); li.classList.add('hl'); setTimeout(function () { li.classList.remove('hl'); }, 1600); } }); } return s; }
  $('#form').addEventListener('submit', function (e) { e.preventDefault(); var v = $('#inp').value.trim(); if (!v) return; add('me', esc(v)); $('#inp').value = ''; reply(v); });
  ['How long does delivery take?', 'My monstera has yellow leaves', 'Do you ship to Cork?', 'Is a pothos safe for my cat?', 'Where is order FW-1042?', 'It arrived damaged', 'Do you sell tractors?', 'Can I speak to a person?'].forEach(function (q) { var b = document.createElement('button'); b.className = 'chip'; b.type = 'button'; b.textContent = q; b.addEventListener('click', function () { add('me', esc(q)); reply(q); }); $('#chips').appendChild(b); });
  /* tone + threshold */
  $$('#tone button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === S.tone); b.addEventListener('click', function () { S.tone = b.getAttribute('data-t'); $$('#tone button').forEach(function (x) { x.classList.toggle('on', x === b); }); save(); Core.toast('Tone: ' + S.tone, 'Ask again to hear it.'); }); });
  var thr = $('#thr'); thr.value = S.thr; $('#thrV').textContent = S.thr + '%'; thr.addEventListener('input', function () { S.thr = +thr.value; $('#thrV').textContent = S.thr + '%'; save(); if (lastQ) why(rank(lastQ), lastQ); });
  /* kb */
  function renderKB() { build(); $('#kbn').textContent = S.kb.length + ' articles'; $('#kb').innerHTML = S.kb.slice().reverse().map(function (a) { return '<li data-id="' + a.id + '"' + (a.mine ? ' class="mine"' : '') + '><b>' + esc(a.t) + '</b>' + (a.mine ? '<small>taught by you</small><button class="x" data-del aria-label="Delete article">✕</button>' : '') + '</li>'; }).join(''); $$('#kb [data-del]').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); var id = b.closest('li').getAttribute('data-id'); S.kb = S.kb.filter(function (a) { return a.id !== id; }); save(); renderKB(); }); }); $$('#kb li').forEach(function (li) { li.addEventListener('click', function () { var a = S.kb.filter(function (x) { return x.id === li.getAttribute('data-id'); })[0]; add('me', 'Tell me about: ' + esc(a.t.toLowerCase())); reply(a.t); }); }); }
  $('#kbAdd').addEventListener('click', function () { $('#kbForm').hidden = !$('#kbForm').hidden; if (!$('#kbForm').hidden) $('#kbForm input').focus(); });
  $('#kbX').addEventListener('click', function () { $('#kbForm').hidden = true; });
  $('#kbForm').addEventListener('submit', function (e) { e.preventDefault(); var f = e.target; S.kb.push({ id: 'u' + Date.now(), t: f.t.value.trim(), b: f.b.value.trim(), k: f.k.value.trim() + ' ' + f.t.value.trim(), mine: true }); S.un = S.un.filter(function (u) { return rank(u.q)[0].s < S.thr / 100; }); save(); f.reset(); f.hidden = true; renderKB(); renderUn(); Core.sfx.win(); Core.burst(innerWidth / 2, innerHeight / 2, 28, { spread: 240 }); Core.toast('Learned', 'Ask the same question again.'); var kb = $('#kb li.mine'); if (kb) kb.classList.add('hl'); });
  function renderUn() { $('#unN').textContent = S.un.length; $('#un').innerHTML = S.un.length ? S.un.map(function (u, i) { return '<li><span>“' + esc(u.q) + '”<small>' + esc(u.w) + '</small></span><button class="mini" data-teach="' + i + '">Teach it</button></li>'; }).join('') : '<li class="muted">Nothing yet. Ask something odd, like “do you sell tractors”.</li>'; $$('#un [data-teach]').forEach(function (b) { b.addEventListener('click', function () { var u = S.un[+b.getAttribute('data-teach')]; $('#kbForm').hidden = false; $('#kbForm input[name=t]').value = u.q.replace(/\?$/, '').slice(0, 60); $('#kbForm input[name=k]').value = u.q; $('#kbForm textarea').focus(); $('#kbForm').scrollIntoView({ block: 'center', behavior: 'smooth' }); }); }); }
  renderKB(); renderUn();
  add('bot', 'Hello, welcome to Fernwick Plants. I only answer from our help pages, and I\'ll show you which one. What can I help with?');
  window.HushDemo = { reply: reply, add: add };
})();
