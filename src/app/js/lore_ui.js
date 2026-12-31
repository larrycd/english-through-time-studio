/* English Through Time Studio - page, version 1.1 views - by Larry Dalton
   Anglish, word origins, the Great Vowel Shift, Scots and Yola, secret slang, Australian English,
   spelling-reform alphabets and Basic English. */
'use strict';
var LORE = { ready: false };
function oc(c) { return ET.ORIGIN[c] || ET.ORIGIN['?']; }
function legendHTML() { return ['G', 'N', 'H', 'D', 'F', 'L', 'K', 'O', 'M', '?'].map(function (c) { return '<span><i style="background:' + oc(c).col + '"></i>' + esc(oc(c).short) + '</span>'; }).join(''); }
function meterHTML(m, label) {
  var order = ['G', 'N', 'H', 'D', 'F', 'L', 'K', 'O', 'M', '?'], tot = m.total || 1;
  return '<div class="hint">' + esc(label || '') + ' <b style="color:var(--acc2);font-size:16px">' + m.germanic + '%</b> Germanic (of words whose origin is known); ' + m.contentGermanic + '% of the ' + m.contentN + ' content words (leaving out the, of, and...)</div><div class="meter">' +
    order.filter(function (c) { return m.counts[c]; }).map(function (c) { return '<div title="' + esc(oc(c).name + ': ' + m.counts[c]) + '" style="width:' + (100 * m.counts[c] / tot) + '%;background:' + oc(c).col + '"></div>'; }).join('') + '</div>';
}
function chip(w, o) { return '<span class="chip" title="' + esc(oc(o.c).name + (o.how ? ' - ' + o.how : '')) + '" style="border-bottom-color:' + oc(o.c).col + '">' + esc(w) + '</span>'; }
function chainText(o) { return (o.chain || []).map(function (s) { return s.lang + ' ' + s.term; }).join(' ← '); }

/* ---------------- Anglish */
var A_SAMPLES = ['The government announced a new policy because the people demanded justice. Please explain the science of astronomy to the children.',
  'We found a computer in the library and used the dictionary to study the language.',
  'The police officers questioned several members of the community about the problem.',
  'I really love my beautiful family very much, and I will always remember our journey to the city.',
  'In the beginning God created the heaven and the earth. And the earth was without form, and void.'];
makeSeg('amode', [['att', 'real words only'], ['coin', 'allow coined words']], 'm', 'att', doAnglish);
$('asample').innerHTML = '<option value="">choose…</option>' + A_SAMPLES.map(function (s, i) { return '<option value="' + i + '">' + esc(s.slice(0, 50)) + '…</option>'; }).join('');
$('asample').onchange = function () { var s = A_SAMPLES[+$('asample').value]; if (s) { $('asrc').value = s; doAnglish(); } };
$('ago').onclick = doAnglish; $('acopy').onclick = function () { navigator.clipboard.writeText($('aout').textContent); };
var at = null; $('asrc').oninput = function () { clearTimeout(at); at = setTimeout(doAnglish, 350); };
function doAnglish() {
  if (!LORE.ready) { $('aout').innerHTML = '<span class="loading">Still loading the word origins…</span>'; return; }
  var src = $('asrc').value, r = ET.anglish(src, { coined: segVal('amode', 'm') === 'coin' });
  $('aout').textContent = r.text;
  $('astat').textContent = r.changed + ' word' + (r.changed === 1 ? '' : 's') + ' swapped';
  $('ameter').innerHTML = meterHTML(ET.originMeter(src), 'Before:') + meterHTML(ET.originMeter(r.text), 'After:');
  $('alegend').innerHTML = legendHTML();
  $('awords').innerHTML = r.words.filter(function (w) { return w.kind !== 'native'; }).map(function (w) {
    var k = w.kind === 'attested' ? '<span class="okc">' + esc(w.out) + '</span>' : w.kind === 'coined' ? '<span style="color:var(--warn)">' + esc(w.out) + '</span> <span class="hint">(coined)</span>' : '<span class="hint">kept: no Anglish word in the wordbook</span>';
    var more = w.choices ? '<div class="hint">also: ' + esc(w.choices.attested.concat(w.choices.coined).filter(function (x) { return x !== w.out.toLowerCase(); }).slice(0, 5).join(', ')) + '</div>' : '';
    return '<tr><td class="w">' + chip(w.w, w.o) + '</td><td>' + k + more + '</td><td class="hint">' + esc(oc(w.o.c).name) + (w.o.chain && w.o.chain.length ? ': ' + esc(chainText(w.o).slice(0, 110)) : '') + '</td></tr>';
  }).join('') || '<tr><td class="hint">Every word is already of Germanic stock.</td></tr>';
}
$('afamous').innerHTML = '<div class="cards">' + ET.ANGLISH_FAMOUS.map(function (f) { return '<div><b>' + esc(f[0]) + '</b><div class="hint" style="margin:3px 0 6px">' + esc(f[1]) + '</div>' + f[2].map(function (p) { return '<div><span style="font:16px ETCA,serif">' + esc(p[0]) + '</span> <span class="hint">= ' + esc(p[1]) + '</span></div>'; }).join('') + '</div>'; }).join('') + '</div>';

/* ---------------- Word origins */
var LANG_DATE = { 'Middle English': 'c. 1150-1500', 'Old English': 'c. 450-1150', 'Proto-West Germanic': 'c. 200-500 AD, not written', 'Proto-Germanic': 'c. 500 BC, not written', 'Proto-Indo-European': 'c. 4000-2500 BC, not written', 'Old French': 'c. 850-1400', 'Anglo-Norman': 'French of England, 1066-1400', 'Latin': 'Rome', 'Ancient Greek': 'to c. 300 AD', 'Old Norse': 'the Viking age, c. 800-1300', 'Middle French': 'c. 1400-1600', 'French': '', 'Vulgar Latin': 'spoken Latin' };
var REL_WORD = { i: 'came down from', b: 'borrowed from', d: 'from', c: 'translated from', f: 'shortened from' };
$('ogo').onclick = doOrigins; $('osample').onchange = function () { $('osrc').value = $('osample').value; doOrigins(); };
$('osrc').onkeydown = function (e) { if (e.key === 'Enter') doOrigins(); };
function doOrigins() {
  if (!LORE.ready) return;
  var w = $('osrc').value.trim().toLowerCase(), f = ET.family(w), o = f.o;
  if (!o.chain || (!o.chain.length && o.c === '?')) { $('otree').innerHTML = '<div class="hint">"' + esc(w) + '" is not in the etymology data (' + esc(o.how || '') + ').</div>'; $('orel').innerHTML = ''; $('ogrimm').innerHTML = ''; return; }
  var h = '<div class="tree"><div class="n" style="border-color:' + oc(o.c).col + '">' + esc(o.word || w) + '<small>modern English · ' + esc(oc(o.c).name) + '</small></div>';
  o.chain.forEach(function (s) { h += '<div class="a">↑ ' + esc(REL_WORD[s.rel] || 'from') + '</div><div class="n">' + esc(s.term) + '<small>' + esc(s.lang) + (LANG_DATE[s.lang] ? ' · ' + esc(LANG_DATE[s.lang]) : '') + '</small></div>'; });
  h += '</div><div class="hint" style="margin-top:8px">' + esc(o.how) + '. A * marks a word rebuilt by comparing languages: nobody wrote it down.</div>';
  $('otree').innerHTML = h;
  var r = '';
  if (f.pie) {
    var nat = f.relatives.filter(function (x) { return oc(x.c).native; }), bor = f.relatives.filter(function (x) { return !oc(x.c).native; });
    r += '<div class="hint">All from the Proto-Indo-European root <b style="font:17px ETCA,serif;color:var(--text)">' + esc(f.pie) + '</b></div>';
    r += '<h3>English relatives that came down through Old English</h3><div>' + (nat.length ? nat.map(function (x) { return chip(x.w, x); }).join(' ') : '<span class="hint">none in the data</span>') + '</div>';
    r += '<h3>English relatives borrowed from other languages</h3><div>' + (bor.length ? bor.map(function (x) { return chip(x.w, x) + '<span class="hint"> ' + esc(x.lang || '') + '</span>'; }).join(' &nbsp; ') : '<span class="hint">none in the data</span>') + '</div>';
    var cg = Object.keys(f.cognates || {}); if (cg.length) r += '<h3>Cousins in the classical languages</h3>' + cg.map(function (l) { return '<div><span class="hint">' + esc(l) + ':</span> <span style="font:17px ETCA,serif">' + esc(f.cognates[l].join(', ')) + '</span></div>'; }).join('');
  } else r = '<div class="hint">The data does not trace this word back to a Proto-Indo-European root.</div>';
  $('orel').innerHTML = r;
  $('ogrimm').innerHTML = f.grimm.length ? f.grimm.map(function (g) { return '<div class="note"><b>' + esc(g.rule) + '</b>: ' + esc(g.latin) + ' ~ ' + esc(g.english) + '</div>'; }).join('') : '<div class="hint">' + (o.c === 'G' ? 'No Grimm\'s Law pair found for this word in the data.' : 'This word was borrowed, so it never went through the Germanic sound shift.') + '</div>';
}
$('ogtable').innerHTML = ET.GRIMM.map(function (g) { return '<tr><td>' + esc(g[0]) + '</td><td>' + esc(g[1]) + '</td><td style="font:16px ETCA,serif">' + esc(g[2]) + '</td><td class="w">' + esc(g[3]) + '</td></tr>'; }).join('');
$('mgo').onclick = doMeter; var mt = null; $('msrc').oninput = function () { clearTimeout(mt); mt = setTimeout(doMeter, 350); };
function doMeter() {
  if (!LORE.ready) return;
  var m = ET.originMeter($('msrc').value), toks = ET.tokens($('msrc').value), i = 0;
  $('mlegend').innerHTML = legendHTML();
  $('mout').innerHTML = toks.map(function (t) { if (!ET.isWord(t.t)) return esc(t.t) + esc(t.sp); var x = m.words[i++]; return chip(t.t, x.o) + esc(t.sp); }).join('');
  $('mmeter').innerHTML = meterHTML(m, '');
}

/* ---------------- Vowel shift */
var V_SAMPLES = ['name', 'bite', 'meet', 'meat', 'boat', 'boot', 'house', 'knight', 'great', 'time', 'stone', 'mouse'];
$('vsamples').innerHTML = V_SAMPLES.map(function (w) { return '<button class="b" data-w="' + w + '" style="padding:2px 7px">' + w + '</button>'; }).join(' ');
$('vsamples').onclick = function (e) { if (e.target.dataset.w) { $('vsrc').value = e.target.dataset.w; doShift(); } };
$('vgo').onclick = doShift; $('vsrc').onkeydown = function (e) { if (e.key === 'Enter') doShift(); };
var VS = null, VPER = ['me', 'me', 'eme', 'eme', 'mod'];
function doShift() {
  if (!READY.dict) return;
  VS = ET.vowelShift($('vsrc').value);
  if (!VS.ok) { $('vstages').innerHTML = '<div class="hint">"' + esc($('vsrc').value) + '": ' + esc(VS.why) + '. Try a word with a long vowel, such as name, bite, meet, meat, boat, boot or house.</div>'; drawChart(null); return; }
  $('vstages').innerHTML = '<div class="stg">' + VS.stages.map(function (s, i) { return '<div><div class="s">' + esc(ET.GVS_STAGES[i]) + '</div><div class="i">[' + esc(s) + ']</div><button class="b" data-i="' + i + '">▶</button></div>'; }).join('') + '</div><div class="note">' + esc(VS.row.me) + ' → ' + esc(VS.row.path[4]) + ': ' + esc(VS.row.note) + '. Other words like it: ' + esc(VS.row.ex) + '.</div>';
  $('vstages').querySelectorAll('button[data-i]').forEach(function (b) { b.onclick = function () { sayStage(+b.dataset.i, b); }; });
  drawChart(VS);
}
async function sayStage(i, btn) {
  try { if (btn) btn.disabled = true; $('vstat').textContent = 'making speech…'; var r = await ET.speakIPA(VS.stages[i], VPER[i], 120); var a = $('vaudio'); a.src = URL.createObjectURL(new Blob([r.wav], { type: 'audio/wav' })); await a.play().catch(function () { }); await new Promise(function (res) { a.onended = res; setTimeout(res, 2500); }); $('vstat').textContent = r.dropped.length ? 'sounds the voice does not have were left out: ' + r.dropped.join(' ') : ''; }
  catch (e) { $('vstat').textContent = 'Speech failed: ' + e.message; } finally { if (btn) btn.disabled = false; }
}
$('vplay').onclick = async function () { if (!VS || !VS.ok) doShift(); if (!VS || !VS.ok) return; for (var i = 0; i < 5; i++) await sayStage(i, null); };
var VXY = { 'iː': [90, 52], 'ɪi': [118, 78], 'eː': [112, 132], 'eɪ': [132, 146], 'ɛː': [138, 210], 'æː': [156, 250], 'aː': [175, 290], 'əi': [222, 170], 'ʌi': [232, 232], 'aɪ': [222, 290],
  'uː': [380, 52], 'ʊu': [352, 78], 'oː': [380, 132], 'ɔː': [380, 210], 'əu': [268, 170], 'ʌu': [282, 232], 'aʊ': [300, 290], 'əʊ': [322, 160] };
function drawChart(v) {
  var W = 460, H = 330, xy = function (k) { return VXY[k] || [230, 170]; };
  var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="background:#14110d;border-radius:8px"><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#776a55"/></marker><marker id="ag" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#e2b65c"/></marker></defs>';
  s += '<polygon points="60,30 420,30 420,310 150,310" fill="none" stroke="#3a3226"/>';
  [['aː', 'ɛː'], ['ɛː', 'eː'], ['eː', 'iː'], ['iː', 'aɪ'], ['ɔː', 'oː'], ['oː', 'uː'], ['uː', 'aʊ']].forEach(function (e) { var a = xy(e[0]), b = xy(e[1]); s += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="#5c5242" stroke-width="1.5" marker-end="url(#ar)" stroke-dasharray="4 3"/>'; });
  ['iː', 'eː', 'ɛː', 'aː', 'uː', 'oː', 'ɔː', 'aɪ', 'aʊ'].forEach(function (k) { var p = xy(k); s += '<text x="' + (p[0] + (p[0] > 300 ? 16 : -16)) + '" y="' + (p[1] + 5) + '" fill="#a69a86" font-size="15" text-anchor="middle" font-family="Consolas">' + k + '</text>'; });
  if (v && v.ok) {
    var pts = v.row.path.map(function (k) { return xy(k); });
    for (var i = 1; i < pts.length; i++) if (pts[i][0] !== pts[i - 1][0] || pts[i][1] !== pts[i - 1][1]) s += '<line x1="' + pts[i - 1][0] + '" y1="' + pts[i - 1][1] + '" x2="' + pts[i][0] + '" y2="' + pts[i][1] + '" stroke="#e2b65c" stroke-width="3" marker-end="url(#ag)"/>';
    pts.forEach(function (p, i) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i === 0 || i === 4 ? 6 : 3.5) + '" fill="#e2b65c"/>'; });
    s += '<text x="' + (W / 2) + '" y="' + (H - 4) + '" fill="#f1eadb" font-size="15" text-anchor="middle" font-family="Georgia">' + esc(v.word) + ': ' + esc(v.row.path[0]) + ' (1400) → ' + esc(v.row.path[4]) + ' (today)</text>';
  }
  $('vchart').innerHTML = s + '<text x="70" y="22" fill="#a69a86" font-size="12">front, high</text><text x="410" y="22" fill="#a69a86" font-size="12" text-anchor="end">back, high</text></svg>';
}
$('vtable').innerHTML = Object.keys(ET.GVS).map(function (k) { var r = ET.GVS[k]; return '<tr>' + r.path.map(function (p) { return '<td style="font:15px Consolas,monospace">' + esc(p) + '</td>'; }).join('') + '<td class="hint">' + r.ex.split(', ').map(function (w) { return '<a href="#" data-w="' + w + '">' + w + '</a>'; }).join(', ') + '</td></tr>'; }).join('');
$('vtable').onclick = function (e) { if (e.target.dataset.w) { e.preventDefault(); $('vsrc').value = e.target.dataset.w; doShift(); } };

/* ---------------- Scots, Yola, Fingallian */
makeSeg('ylang', [['scots', 'Scots'], ['yola', 'Yola'], ['fingal', 'Fingallian']], 'l', 'scots', function () { dSetup(); doDialect(); });
makeSeg('ydir', [['to', 'English → dialect'], ['from', 'dialect → English']], 'd', 'to', doDialect);
var D_SAMPLES = { scots: ['I do not know where my old mother went. She will come home tonight with the children.', 'What a beautiful little girl! Will you come to church with us tomorrow?'].concat(ET.SCOTS_TEXTS.map(function (t) { return t[1]; })), yola: ['The man had a good drink at the end of the day.', 'I will go home about the time of the heat.'], fingal: [''] };
function dSetup() {
  var l = segVal('ylang', 'l');
  $('dnote').textContent = l === 'scots' ? 'Scots is the language of Lowland Scotland, a sister of English since both grew out of Old English (Scots from its Northumbrian dialect); it is still spoken by about 1.5 million people. The studio gives a broad Lowland Scots rendering from its own word list and sound rules, and from Wiktionary word histories going the other way; real Scots varies from region to region.' : l === 'yola' ? ET.YOLA_NOTE : ET.FINGALLIAN;
  $('dsample').innerHTML = '<option value="">choose…</option>' + D_SAMPLES[l].filter(Boolean).map(function (s, i) { return '<option value="' + i + '">' + esc(s.slice(0, 50)) + '…</option>'; }).join('');
  if (l === 'scots') segOn('ydir', 'd', segVal('ydir', 'd') || 'to');
  dList();
}
$('dsample').onchange = function () { var l = segVal('ylang', 'l'), s = D_SAMPLES[l].filter(Boolean)[+$('dsample').value]; if (!s) return; $('dsrc').value = s; segOn('ydir', 'd', l === 'scots' && /Wee|auld/.test(s) ? 'from' : 'to'); doDialect(); };
$('dgo').onclick = doDialect; var dt = null; $('dsrc').oninput = function () { clearTimeout(dt); dt = setTimeout(doDialect, 350); };
function doDialect() {
  if (!LORE.ready) return;
  var l = segVal('ylang', 'l'), dir = segVal('ydir', 'd'), r;
  if (l === 'fingal') { $('dout').textContent = 'Too little Fingallian survives to translate.'; $('dwords').innerHTML = ''; return; }
  if (l === 'scots') r = dir === 'to' ? ET.toScots($('dsrc').value) : ET.fromScots($('dsrc').value);
  else { if (dir === 'from') { var Y = ET.L.dialects.Yola, how = [], out = ET.tokens($('dsrc').value).map(function (t) { var y = Y[t.t.toLowerCase()]; if (ET.isWord(t.t) && y) { how.push([t.t, y[0][0], y[1].replace(/^M:/, 'Middle English ')]); return ET.caseLike(t.t, y[0][0]) + t.sp; } return t.t + t.sp; }).join(''); r = { text: out, changes: how }; } else r = ET.toYola($('dsrc').value); }
  $('dout').textContent = r.text;
  $('dwords').innerHTML = r.changes.map(function (c) { return '<tr><td class="w">' + esc(c[0]) + '</td><td class="w">' + esc(c[1]) + '</td><td class="hint">' + esc(c[2] || '') + '</td></tr>'; }).join('');
}
$('dfind').oninput = dList;
function dList() {
  if (!LORE.ready) return;
  var l = segVal('ylang', 'l'), q = $('dfind').value.trim().toLowerCase(), rows = [];
  if (l === 'scots') { $('dlisth').textContent = 'Scots word list (' + Object.keys(ET.SCOTS).length + ')'; Object.keys(ET.SCOTS).forEach(function (e) { var s = ET.SCOTS[e]; if (s && s !== e && (!q || e.indexOf(q) >= 0 || s.indexOf(q) >= 0)) rows.push('<tr><td class="w">' + esc(s) + '</td><td>' + esc(e) + '</td></tr>'); }); }
  else if (l === 'yola') { var Y = ET.L.dialects.Yola; $('dlisth').textContent = 'Yola words (' + Object.keys(Y).length + ', matched through Middle English)'; Object.keys(Y).sort().forEach(function (y) { var e = Y[y][0].join(', '); if (!q || y.indexOf(q) >= 0 || e.indexOf(q) >= 0) rows.push('<tr><td class="w">' + esc(y) + '</td><td>' + esc(e) + '</td><td class="hint">' + esc(Y[y][1].replace(/^M:/, 'ME ').replace(/^O:/, 'OE ')) + '</td></tr>'); }); }
  else { $('dlisth').textContent = 'Fingallian'; rows.push('<tr><td class="hint">' + esc(ET.FINGALLIAN) + '</td></tr>'); }
  $('dlist').innerHTML = '<table>' + rows.slice(0, 900).join('') + '</table>';
}

/* ---------------- Secret slang */
makeSeg('slang', [['cockney', 'Cockney rhyming'], ['backslang', 'Back slang'], ['polari', 'Polari'], ['cant', 'Thieves\' cant'], ['flash', 'Flash (convict Australia)']], 'k', 'cockney', function () { sSetup(); doSlang(); });
makeSeg('sdir', [['to', 'English → slang'], ['from', 'slang → English']], 'd', 'to', doSlang);
var S_SAMPLES = { backslang: 'Look at the old woman and the boy with the police and the money.', cockney: 'Look at my wife going up the stairs with money in her pocket.', polari: 'Look at the good man with the pretty face and the wonderful hair.', cant: 'The man and woman drink in the alehouse at night and steal cheese and bread.', flash: 'The man will hide the stolen goods in the house before the magistrate sees his watch.' };
function sSetup() { var k = segVal('slang', 'k'), S = ET.SLANG[k]; $('snote').innerHTML = '<b>' + esc(S.when) + '.</b> ' + esc(S.note); $('ssrc').value = S_SAMPLES[k]; segOn('sdir', 'd', 'to');
  $('slisth').textContent = S.name + ' (' + S.words.length + ' words)';
  $('slist').innerHTML = '<table><thead><tr><th>English</th><th>Slang</th><th>Source</th></tr></thead>' + S.words.slice().sort(function (a, b) { return a[0].localeCompare(b[0]); }).map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td class="w">' + esc(x[1]) + (x[2] ? ' <span class="hint">(often just "' + esc(x[2]) + '")</span>' : '') + '</td><td class="hint">' + esc(x[3] || '') + '</td></tr>'; }).join('') + '</table>'; }
$('sgo').onclick = doSlang; var st2 = null; $('ssrc').oninput = function () { clearTimeout(st2); st2 = setTimeout(doSlang, 350); };
function doSlang() { var k = segVal('slang', 'k'), d = segVal('sdir', 'd'), r = ET.slang($('ssrc').value, k, d); $('sout').textContent = r.text; $('swords').innerHTML = r.changes.length ? r.changes.map(function (c) { return '<tr><td>' + esc(c[0]) + '</td><td class="w">' + esc(c[1]) + '</td></tr>'; }).join('') : '<tr><td class="hint">' + (d === 'to' ? 'None of these words is in the ' + esc(ET.SLANG[k].name) + ' list, so nothing changed. Slang replaced only certain words: try ' + esc(ET.SLANG[k].words.slice(0, 8).map(function (x) { return x[0]; }).join(', ')) + ' (the full list is on the right).' : 'No ' + esc(ET.SLANG[k].name) + ' words found. Is the direction right? (English → slang is the other button.)') + '</td></tr>'; }
sSetup();

/* ---------------- Australian English */
(function () { var kinds = []; ET.AUSSIE.forEach(function (a) { if (kinds.indexOf(a[3]) < 0) kinds.push(a[3]); }); $('ufilter').innerHTML += kinds.map(function (k) { return '<option>' + esc(k) + '</option>'; }).join(''); })();
$('ufilter').onchange = uList; $('ufind').oninput = uList;
function uList() { var f = $('ufilter').value, q = $('ufind').value.toLowerCase(); $('ulist').innerHTML = ET.AUSSIE.filter(function (a) { return (!f || a[3] === f) && (!q || (a[0] + a[1]).toLowerCase().indexOf(q) >= 0); }).map(function (a) { return '<tr><td class="w">' + esc(a[0]) + '</td><td>' + esc(a[1]) + '</td><td>' + esc(a[2]) + '</td><td class="hint">' + esc(a[3]) + '</td></tr>'; }).join(''); }
uList();

/* ---------------- Alphabets */
makeSeg('halpha', [['shavian', 'Shavian'], ['deseret', 'Deseret'], ['webster', 'American spelling (Webster)'], ['ssb', 'Simplified spelling (1906)']], 'a', 'shavian', function () { hSetup(); doAlpha(); });
makeSeg('hdir', [['to', 'English → alphabet'], ['from', 'alphabet → English']], 'd', 'to', doAlpha);
function hSetup() {
  var a = segVal('halpha', 'a'), N = ET.ALPHA_NAMES[a];
  if (N) $('hnote').innerHTML = '<b>' + esc(N.name) + ' (' + N.when + '):</b> ' + esc(N.who) + ' Spelling follows each word\'s sounds in the pronouncing dictionary, so it shows a pronunciation, not the spelling.';
  else if (a === 'webster') $('hnote').innerHTML = '<b>Noah Webster</b>\'s American Dictionary of the English Language (1828) dropped the u of colour and honour, turned centre and theatre round and wrote defense and catalog: the start of American spelling. The studio applies his rules and the words he and his successors changed.';
  else $('hnote').innerHTML = '<b>The Simplified Spelling Board</b>, funded by Andrew Carnegie, published a list of 300 simpler spellings in 1906 (thru, tho, thoro, dropt, kist); President Theodore Roosevelt ordered the government printer to use them, but Congress refused and he backed down. The studio holds ' + ET.SSB1906.length + ' words from that list.';
  $('hdir').style.display = N ? '' : 'none';
  $('hout').className = 'big' + (N ? ' alpha' : '');
  var key = '';
  if (a === 'shavian') { var S = [['𐑐', 'peep'], ['𐑚', 'bib'], ['𐑑', 'tot'], ['𐑛', 'dead'], ['𐑒', 'kick'], ['𐑜', 'gag'], ['𐑓', 'fee'], ['𐑝', 'vow'], ['𐑔', 'thigh'], ['𐑞', 'they'], ['𐑕', 'so'], ['𐑟', 'zoo'], ['𐑖', 'sure'], ['𐑠', 'measure'], ['𐑗', 'church'], ['𐑡', 'judge'], ['𐑘', 'yea'], ['𐑢', 'woe'], ['𐑙', 'hung'], ['𐑣', 'ha-ha'], ['𐑤', 'loll'], ['𐑮', 'roar'], ['𐑥', 'mime'], ['𐑯', 'nun'], ['𐑦', 'if'], ['𐑰', 'eat'], ['𐑧', 'egg'], ['𐑱', 'age'], ['𐑨', 'ash'], ['𐑲', 'ice'], ['𐑩', 'ado'], ['𐑳', 'up'], ['𐑪', 'on'], ['𐑴', 'oak'], ['𐑫', 'wool'], ['𐑵', 'ooze'], ['𐑬', 'out'], ['𐑶', 'oil'], ['𐑭', 'ah'], ['𐑷', 'awe'], ['𐑸', 'are'], ['𐑹', 'or'], ['𐑺', 'air'], ['𐑻', 'err'], ['𐑼', 'array'], ['𐑽', 'ear'], ['𐑾', 'Ian'], ['𐑿', 'yew']];
    key = '<div class="cards" style="grid-template-columns:repeat(auto-fill,minmax(88px,1fr))">' + S.map(function (x) { return '<div style="text-align:center"><div class="alpha" style="font-size:34px">' + x[0] + '</div><div class="hint">' + x[1] + '</div></div>'; }).join('') + '</div><div class="note">Letters are named by a word with their sound. Four common words have one-letter forms: 𐑞 the, 𐑝 of, 𐑯 and, 𐑑 to.</div>'; }
  else if (a === 'deseret') { var Dn = ['Long I (eat)', 'Long E (ate)', 'Long A (art)', 'Long Ah (ought)', 'Long O (oak)', 'Long Oo (ooze)', 'Short I (it)', 'Short E (et)', 'Short A (at)', 'Short Ah (ot)', 'Short O (ut)', 'Short Oo (book)', 'Ay (ice)', 'Ow (owl)', 'Wu', 'Yee', 'H', 'Pee', 'Bee', 'Tee', 'Dee', 'Chee', 'Jee', 'Kay', 'Gay', 'Ef', 'Vee', 'Eth (thigh)', 'Thee (the)', 'Es', 'Zee', 'Esh', 'Zhee', 'Er', 'El', 'Em', 'En', 'Eng', 'Oi', 'Ew'];
    key = '<div class="cards" style="grid-template-columns:repeat(auto-fill,minmax(100px,1fr))">' + Dn.map(function (n, i) { return '<div style="text-align:center"><div class="alpha" style="font-size:34px">' + String.fromCodePoint(0x10400 + i) + ' ' + String.fromCodePoint(0x10428 + i) + '</div><div class="hint">' + esc(n) + '</div></div>'; }).join('') + '</div>'; }
  else if (a === 'webster') key = '<table><tr><th>British</th><th>Webster</th></tr><tr><td>colour, honour, labour</td><td>color, honor, labor</td></tr><tr><td>centre, theatre, metre</td><td>center, theater, meter</td></tr><tr><td>defence, offence, licence</td><td>defense, offense, license</td></tr><tr><td>catalogue, dialogue</td><td>catalog, dialog</td></tr><tr><td>realise, organise</td><td>realize, organize</td></tr><tr><td>travelled, cancelled</td><td>traveled, canceled</td></tr><tr><td>plough, axe, gaol</td><td>plow, ax, jail</td></tr></table>';
  else key = '<div style="font:15px/1.8 ETCA,serif">' + ET.SSB1906.map(esc).join(', ') + '</div>';
  $('hkeyh').textContent = N ? 'The ' + N.name + ' letters' : a === 'webster' ? 'Webster\'s changes' : 'The 1906 list';
  $('hkey').innerHTML = key;
  if (!N) segOn('hdir', 'd', 'to');
}
$('hgo').onclick = doAlpha; var ht = null; $('hsrc').oninput = function () { clearTimeout(ht); ht = setTimeout(doAlpha, 350); };
$('hcopy').onclick = function () { navigator.clipboard.writeText($('hout').textContent); };
function doAlpha() {
  if (!READY.dict) { $('hout').innerHTML = '<span class="loading">Still loading the pronouncing dictionary…</span>'; return; }
  var a = segVal('halpha', 'a'), dir = segVal('hdir', 'd'), r;
  if (a === 'shavian' || a === 'deseret') {
    if (dir === 'from') { $('hmiss').textContent = 'working… (the first time builds a sound index of 130,000 words)'; r = ET.fromAlphabet($('hsrc').value, a); $('hout').className = 'big'; $('hout').textContent = r.text; $('hmiss').textContent = r.missing.length ? 'Not found: ' + r.missing.slice(0, 12).join(' ') : 'Each word is the commonest spelling with those sounds, so sound-alikes may differ (their / there).'; return; }
    r = ET.toAlphabet($('hsrc').value, a); $('hout').className = 'big alpha'; $('hout').textContent = r.text; $('hmiss').textContent = r.missing.length ? 'Not in the pronouncing dictionary, left as they are: ' + r.missing.join(', ') : '';
  } else { r = ET.respell($('hsrc').value, a); $('hout').className = 'big'; $('hout').textContent = r.text; $('hmiss').textContent = r.changes.length ? r.changes.length + ' changed: ' + r.changes.map(function (c) { return c[0] + ' → ' + c[1]; }).join(', ') : 'Nothing to change.'; }
}

/* ---------------- Basic English */
$('bgo').onclick = doBasic; var bt = null; $('bsrc').oninput = function () { clearTimeout(bt); bt = setTimeout(doBasic, 350); };
$('brules').textContent = ET.BASIC_RULES;
function doBasic() {
  if (!LORE.ready) return;
  var r = ET.basicCheck($('bsrc').value, ET.basic850), toks = ET.tokens($('bsrc').value), i = 0;
  $('bout').innerHTML = toks.map(function (t) { if (!(ET.isWord(t.t) || /^\d+$/.test(t.t))) return esc(t.t) + esc(t.sp); var x = r.words[i++]; return (x.ok ? esc(t.t) : '<mark class="out" title="not in the 850">' + esc(t.t) + '</mark>') + esc(t.sp); }).join('');
  $('bstat').innerHTML = '<b style="color:var(--acc2);font-size:16px">' + r.pct + '%</b> <span class="hint">of the words are Basic English (' + r.outside + ' outside the 850)</span>';
  $('bsug').innerHTML = r.words.filter(function (x) { return !x.ok; }).map(function (x) { return '<tr><td class="w bad">' + esc(x.w) + '</td><td>' + (x.swap ? 'in Basic: <b>' + esc(x.swap) + '</b>' : '<span class="hint">say it another way</span>') + '</td></tr>'; }).join('');
}
function bList() { var L2 = ET.basic850; $('blist').innerHTML = Object.keys(L2).map(function (c) { return '<h3>' + esc(c) + ' (' + L2[c].length + ')</h3><div style="font:15px/1.7 ETCA,serif">' + L2[c].map(esc).join(', ') + '</div>'; }).join(''); }

/* ---------------- Dictionary: the version 1.1 word lists (called by ui.js) */
function ent(head, cls, body, extra) { return '<div class="ent"><span class="hw ' + (cls || '') + '">' + esc(head) + '</span>' + body + (extra || '') + '</div>'; }
window.loreDict = function (src, dir, q) {
  var box = $('dres'); if (!LORE.ready) { box.innerHTML = '<span class="loading">Still loading the word lists…</span>'; return; }
  if (!q) { box.innerHTML = ''; return; }
  var w = q.toLowerCase(), out = [], A = ET.L.anglish, Y = ET.L.dialects.Yola, S = ET.L.dialects.Scots;
  if (src === 'ang') {
    if (dir === 'en') {
      var an = ET.analyze(w), lem = (an.find(function (x) { return A[x.lemma] || ET.ANGLISH_PICK[x.lemma]; }) || { lemma: w }).lemma, e = A[lem], o = ET.originOf(lem);
      if (e || ET.ANGLISH_PICK[lem]) out.push(ent(lem, '', '<span class="pos">' + esc(e ? e[0] : '') + '</span><span class="hint"> ' + esc(oc(o.c).name) + '</span><ol>' + (ET.ANGLISH_PICK[lem] ? '<li><b>' + esc(ET.ANGLISH_PICK[lem]) + '</b> <span class="hint">the studio\'s first choice</span></li>' : '') + (e && e[1].length ? '<li>real Germanic words: ' + esc(e[1].join(', ')) + '</li>' : '') + (e && e[2].length ? '<li>coined by Anglish writers: ' + esc(e[2].join(', ')) + '</li>' : '') + '</ol>', o.chain && o.chain.length ? '<div class="ety">' + esc(chainText(o)) + '</div>' : ''));
      else if (ET.ORIGIN[o.c] && ET.ORIGIN[o.c].native) out.push(ent(w, '', '<div class="hint">Already Germanic (' + esc(oc(o.c).name) + '), so it is Anglish as it stands.</div>'));
    } else {
      Object.keys(A).forEach(function (k) { if (out.length < 40 && (A[k][1].indexOf(w) >= 0 || A[k][2].indexOf(w) >= 0)) out.push(ent(w, '', '<span class="hint"> = </span><b>' + esc(k) + '</b> <span class="hint">(' + (A[k][1].indexOf(w) >= 0 ? 'a real Germanic word' : 'coined') + ')</span>')); });
      Object.keys(ET.ANGLISH_PICK).forEach(function (k) { if (ET.ANGLISH_PICK[k] === w && !A[k]) out.push(ent(w, '', '<span class="hint"> = </span><b>' + esc(k) + '</b>')); });
    }
  } else if (src === 'sco') {
    if (dir === 'en') { if (ET.SCOTS[w]) out.push(ent(ET.SCOTS[w], '', '<span class="hint">Scots for </span><b>' + esc(w) + '</b> <span class="hint">(studio word list)</span>')); Object.keys(S).forEach(function (k) { if (S[k][0].indexOf(w) >= 0 && out.length < 30) out.push(ent(k, '', '<span class="hint">Scots, from ' + esc(S[k][1].replace(/^M:/, 'Middle English ').replace(/^O:/, 'Old English ')) + ', like English </span><b>' + esc(S[k][0].join(', ')) + '</b>')); }); }
    else { Object.keys(ET.SCOTS).forEach(function (k) { if (ET.SCOTS[k] === w) out.push(ent(w, '', '<span class="hint"> = </span><b>' + esc(k) + '</b> <span class="hint">(studio word list)</span>')); }); if (S[w]) out.push(ent(w, '', '<span class="hint">from ' + esc(S[w][1].replace(/^M:/, 'Middle English ').replace(/^O:/, 'Old English ')) + ', like English </span><b>' + esc(S[w][0].join(', ')) + '</b>')); var oS = ET.originOf(w); }
  } else if (src === 'yola') {
    Object.keys(Y).forEach(function (k) { if (out.length < 40 && (dir === 'en' ? Y[k][0].indexOf(w) >= 0 : k === w || k.indexOf(w) === 0)) out.push(ent(k, '', '<span class="hint">Yola, from ' + esc(Y[k][1].replace(/^M:/, 'Middle English ').replace(/^O:/, 'Old English ')) + ', like English </span><b>' + esc(Y[k][0].join(', ')) + '</b>')); });
  } else if (src === 'slang') {
    Object.keys(ET.SLANG).forEach(function (k) { ET.SLANG[k].words.forEach(function (x) { var hit = dir === 'en' ? x[0].toLowerCase() === w : (x[1].toLowerCase().indexOf(w) >= 0 || (x[2] && x[2].toLowerCase() === w)); if (hit) out.push(ent(dir === 'en' ? x[1] : x[1], '', '<span class="pos">' + esc(ET.SLANG[k].name) + '</span><span class="hint"> = </span><b>' + esc(x[0]) + '</b>' + (x[2] ? ' <span class="hint">(often just "' + esc(x[2]) + '")</span>' : ''), '<div class="ety">' + esc(ET.SLANG[k].when) + '</div>')); }); });
  } else if (src === 'aus') {
    ET.AUSSIE.forEach(function (a) { if ((a[0] + ' ' + a[1]).toLowerCase().indexOf(w) >= 0) out.push(ent(a[0], '', '<span class="pos">' + esc(a[3]) + ' · first written ' + esc(a[2]) + '</span><ol><li>' + esc(a[1]) + '</li></ol>')); });
  } else if (src === 'basic') {
    var cat = null; Object.keys(ET.basic850).forEach(function (c) { if (ET.basic850[c].indexOf(w) >= 0) cat = c; });
    var bc = ET.basicCheck(w, ET.basic850).words[0];
    out.push(ent(w, '', cat ? '<span class="pos">one of the 850: ' + esc(cat) + '</span>' : bc && bc.ok ? '<span class="pos">allowed (' + esc(bc.ok) + ')</span>' : '<span class="bad"> not in Basic English</span>' + (bc && bc.swap ? ' <span class="hint">say instead:</span> <b>' + esc(bc.swap) + '</b>' : '')));
  } else if (src === 'ety') {
    var f = ET.family(w), o2 = f.o;
    if (o2.c !== '?') out.push(ent(o2.word || w, '', '<span class="pos">' + esc(oc(o2.c).name) + '</span>', '<div class="ety">' + esc(chainText(o2) || o2.how) + '</div>' + (f.pie ? '<div class="ety">Proto-Indo-European root ' + esc(f.pie) + (f.relatives.length ? '; English relatives: ' + esc(f.relatives.map(function (r) { return r.w; }).join(', ')) : '') + '</div>' : '') + '<div class="ety"><a href="#" onclick="$(\'osrc\').value=\'' + esc(w).replace(/'/g, '') + '\';show(\'origins\');doOrigins();return false">See the family tree →</a></div>'));
  }
  box.innerHTML = out.length ? out.join('') : '<div class="hint">Nothing found for "' + esc(q) + '" in this list.</div>';
};
window.DICT_HINT = { ang: 'Anglish wordbook (Anglish Moot, CC BY-SA): type an English word to find its Anglish, or an Anglish word to find what it stands for.', sco: 'The studio\'s Scots list, plus Scots words matched through Middle English (Wiktionary).', yola: '725 Yola words matched to English through Middle English.', slang: 'Cockney rhyming slang, back slang, Polari, thieves\' cant and convict flash: the studio\'s lists plus Hotten (1874), Vaux (1812), B. E. (c. 1698) and Grose (1811).', aus: 'Australian words and where they came from.', basic: 'Is the word one of Ogden\'s 850?', ety: 'Where an English word came from (22,000 Wiktionary word histories).' };

/* ---------------- Examples: show each verse in a variety too */
(function () {
  var sel = document.createElement('select'); sel.id = 'xvar';
  sel.innerHTML = '<option value="">and also in…</option>' + [['anglish', 'Anglish'], ['scots', 'Scots'], ['yola', 'Yola'], ['cockney', 'Cockney rhyming slang'], ['backslang', 'Back slang'], ['basic', 'Basic English'], ['shavian', 'Shavian'], ['deseret', 'Deseret'], ['webster', 'American spelling'], ['ssb', '1906 spelling']].map(function (x) { return '<option value="' + x[0] + '">and also in ' + x[1] + '</option>'; }).join('');
  $('xgo').insertAdjacentElement('beforebegin', sel);
  sel.onchange = function () { doExamples(); };
})();
window.exampleExtra = function (v) {
  var k = $('xvar').value; if (!k || !LORE.ready) return '';
  var modern = v[1][5] || v[1][4]; if (!modern) return '';
  var r = ET.VARIETIES[k].to(modern);
  return '<div class="col"><div class="lab">' + esc(ET.VARIETIES[k].name) + ' <span class="hint">(the studio\'s rendering of the ' + (v[1][5] ? 'modern' : 'King James') + ' text)</span></div><div class="tx ' + (k === 'shavian' || k === 'deseret' ? 'alpha' : '') + '" style="' + (k === 'shavian' || k === 'deseret' ? 'font-size:22px' : '') + '">' + esc(r.text) + '</div></div>';
};

/* ---------------- loading (called by ui.js once the dictionaries are in) */
window.loreReady = async function () {
  for (var n of ['origins', 'anglish', 'dialects', 'slang']) ET.loadLore(n, await j('data/' + n + '.json'));
  ET.basic850 = await j('data/basic850.json');
  LORE.ready = true;
  hSetup(); dSetup(); bList();
  doAnglish(); doOrigins(); doMeter(); doShift(); doDialect(); doSlang(); doAlpha(); doBasic();
};
