/* English Through Time Studio engine - by Larry Dalton
   lore.js (version 1.1): Anglish, word origins and families, the Great Vowel Shift, Scots and Yola,
   Basic English, spelling-reform alphabets, secret slang and Australian English. */
(function (G) {
'use strict';
var ET = G.ET;
var L = ET.L = { origins: null, anglish: null, dialects: null };
ET.loadLore = function (name, obj) {
  L[name] = obj;
  if (name === 'slang') Object.keys(obj).forEach(function (k) {
    var S = ET.SLANG[k]; if (!S) return; var have = {}; S.words.forEach(function (x) { have[x[0] + '|' + x[1].toLowerCase()] = 1; x[3] = x[3] || 'studio list'; });
    obj[k].forEach(function (e) { if (!have[e[0] + '|' + e[1].toLowerCase()]) { S.words.push([e[0], e[1], undefined, e[2]]); have[e[0] + '|' + e[1].toLowerCase()] = 1; } });
  });
};

/* ================================================================ word origins */
ET.ORIGIN = {
  G: { name: 'Old English (Germanic)', short: 'Old English', col: '#6fb37f', native: true },
  N: { name: 'Old Norse (the Vikings)', short: 'Norse', col: '#5fa8c9', native: true },
  H: { name: 'other Germanic', short: 'Germanic', col: '#8fbf6a', native: true },
  D: { name: 'Dutch or Low German', short: 'Dutch', col: '#9fc46a', native: true },
  F: { name: 'French', short: 'French', col: '#d9706a', native: false },
  L: { name: 'Latin', short: 'Latin', col: '#d9a441', native: false },
  K: { name: 'Greek', short: 'Greek', col: '#c48ad9', native: false },
  M: { name: 'mixed (parts from different languages)', short: 'mixed', col: '#b0a080', native: false },
  O: { name: 'other languages', short: 'other', col: '#8a9bd9', native: false },
  '?': { name: 'not known', short: '?', col: '#777', native: null }
};
var FUNC = 'a an the and or but if of to in on at by for with from up down out over under into onto upon off as so than then that this these those there here where when what which who whom whose why how i me my mine we us our ours you your yours he him his she her hers it its they them their theirs be am is are was were been being have has had do does did not no nor shall should will would can could may might must one two all some any each every other such own same both few more most much many'.split(' ');
var SUFFIX = [['ation', 'L'], ['ition', 'L'], ['tion', 'L'], ['sion', 'L'], ['ment', 'F'], ['ity', 'F'], ['ous', 'F'], ['ible', 'L'], ['able', 'F'], ['ance', 'F'], ['ence', 'F'], ['ize', 'K'], ['ise', 'K'], ['ology', 'K'], ['graphy', 'K'], ['ism', 'K'], ['ist', 'K']];
/* origin of one modern word: {c, lang, chain, how} */
ET.originOf = function (w0) {
  var w = String(w0).toLowerCase().replace(/[’']s$/, '').replace(/[^a-z]/g, '');
  if (!w || !L.origins) return { c: '?', how: '' };
  var O = L.origins, get = function (x) { var e = O.w[x]; return e ? { c: e[0], lang: O.langs[e[1]], chain: e.slice(2).map(function (s) { return { rel: s[0], lang: O.langs[s[1]], term: s[2] }; }), word: x } : null; };
  var an = ET.analyze ? ET.analyze(w) : [];
  for (var k = 0; k < an.length; k++) if ((an[k].f === 'past' || an[k].f === 'pp') && ET.IRR && (ET.IRR.past[an[k].lemma] === w || ET.IRR.pp[an[k].lemma] === w)) { var ir = get(an[k].lemma); if (ir) { ir.how = 'a form of ' + an[k].lemma; return ir; } }
  var r = get(w); if (r) { r.how = 'Wiktionary etymology'; return r; }
  if (FUNC.indexOf(w) >= 0) return { c: 'G', lang: 'Old English', chain: [], how: 'an everyday grammar word from Old English', word: w };
  for (var i = 0; i < an.length; i++) { r = get(an[i].lemma); if (r) { r.how = 'from ' + an[i].lemma; return r; } }
  var ends = [['ness', 1], ['ful', 1], ['less', 1], ['ly', 1], ['ship', 1], ['hood', 1], ['dom', 1], ['some', 1], ['ish', 1], ['er', 1], ['est', 1], ['ing', 1], ['ed', 1], ['s', 1]];
  for (i = 0; i < ends.length; i++) {
    var e = ends[i][0]; if (w.length > e.length + 2 && w.slice(-e.length) === e) {
      var base = w.slice(0, -e.length); r = get(base) || get(base + 'e') || get(base.replace(/i$/, 'y'));
      if (r) { r.how = base + ' + -' + e + ' (an English ending)'; return r; }
    }
  }
  for (i = 0; i < SUFFIX.length; i++) if (w.length > SUFFIX[i][0].length + 2 && w.slice(-SUFFIX[i][0].length) === SUFFIX[i][0]) return { c: SUFFIX[i][1], lang: ET.ORIGIN[SUFFIX[i][1]].short, chain: [], how: 'guessed from the ending -' + SUFFIX[i][0] };
  return { c: '?', how: 'not in the etymology data' };
};
/* how Germanic is a text */
ET.originMeter = function (text) {
  var words = ET.tokens(text).filter(function (t) { return ET.isWord(t.t); }), n = {}, list = [];
  words.forEach(function (t) { var o = ET.originOf(t.t); n[o.c] = (n[o.c] || 0) + 1; list.push({ w: t.t, o: o }); });
  var known = words.length - (n['?'] || 0), nat = 0; Object.keys(n).forEach(function (c) { if (ET.ORIGIN[c].native) nat += n[c]; });
  var content = list.filter(function (x) { return FUNC.indexOf(x.w.toLowerCase()) < 0 && x.o.c !== '?'; }), cn = content.filter(function (x) { return ET.ORIGIN[x.o.c].native; }).length;
  return { counts: n, total: words.length, known: known, germanic: known ? Math.round(100 * nat / known) : 0, contentGermanic: content.length ? Math.round(100 * cn / content.length) : 0, contentN: content.length, words: list };
};

/* ================================================================ Anglish */
ET.ANGLISH_PICK = {"just": "only", "people": "folk", "because": "as", "very": "right", "really": "truly", "use": "wield", "state": "land", "sure": "siker", "family": "kin", "please": "kindly", "money": "gelt", "second": "other", "number": "tale", "city": "town", "company": "business", "real": "true", "different": "other", "government": "leadership", "group": "bunch", "public": "open", "system": "setup", "person": "someone", "change": "shift", "support": "back", "music": "glee", "power": "might", "try": "fand", "actually": "indeed", "order": "bid", "party": "gathering", "service": "help", "country": "land", "season": "tide", "general": "overall", "area": "field", "car": "wain", "story": "tale", "course": "way", "important": "weighty", "able": "fit", "information": "tidings", "local": "nearby", "fact": "truth", "level": "even", "single": "one", "control": "steer", "pay": "yield", "problem": "hitch", "history": "yore", "large": "big", "several": "sundry", "university": "lorestead", "remember": "mind", "air": "breath", "nice": "kind", "idea": "thought", "international": "worldwide", "possible": "likely", "cause": "bring about", "due": "owing", "human": "man", "move": "stir", "question": "ask", "community": "fellowship", "data": "findings", "future": "time to come", "million": "thousand thousand", "police": "watchmen", "stay": "bide", "age": "eld", "reason": "grounds", "form": "shape", "act": "do", "major": "main", "phone": "farspeaker", "telephone": "farspeaker", "art": "craft", "easy": "light", "plan": "lay out", "available": "at hand", "education": "learning", "final": "last", "front": "fore", "current": "stream", "example": "token", "type": "kind", "chance": "hap", "study": "learning", "action": "deed", "clear": "clean", "cost": "outlay", "moment": "while", "energy": "strength", "fine": "good", "force": "might", "term": "word", "project": "work", "site": "stead", "account": "reckoning", "include": "take in", "period": "while", "position": "standing", "record": "log", "similar": "alike", "total": "whole", "common": "everyday", "perfect": "flawless", "personal": "own", "county": "shire", "private": "hidden", "return": "come back", "sense": "feel", "view": "sight", "event": "happening", "hour": "tide", "member": "fellow", "present": "give", "result": "outcome", "design": "draught", "interest": "stake", "certain": "siker", "original": "first", "provide": "give", "source": "wellspring", "value": "worth", "evidence": "witness", "official": "steward", "production": "output", "rate": "speed", "save": "spare", "tax": "toll", "amount": "deal", "announce": "make known", "beautiful": "lovely", "justice": "fairness", "demand": "call for", "science": "lore", "language": "tongue", "animal": "deer", "vocabulary": "wordhoard", "computer": "reckoner", "television": "farseer", "photograph": "sunprint", "astronomy": "starlore", "grammar": "speechcraft", "electricity": "fireghost", "hospital": "sickhouse", "library": "bookhoard", "dictionary": "wordbook", "alphabet": "stafrow", "liberty": "freedom", "royal": "kingly", "respond": "answer", "assist": "help", "commence": "begin", "desire": "wish", "cordial": "hearty", "enquire": "ask", "inquire": "ask", "repast": "meal"};
ET.ANGLISH_VERB = { please: 'gladden', study: 'learn', use: 'wield', question: 'ask', plan: 'lay out', support: 'back', change: 'shift', order: 'bid', cause: 'bring about', move: 'stir', control: 'steer', record: 'write down', design: 'draw up', form: 'shape', act: 'do', present: 'give', rate: 'reckon', return: 'come back', view: 'see', try: 'fand', number: 'reckon', state: 'say', face: 'meet', point: 'show', pay: 'yield', save: 'spare', account: 'reckon', place: 'set', count: 'reckon', remain: 'stay behind', serve: 'help', touch: 'feel', cover: 'hide', enter: 'go in', arrive: 'come', prepare: 'make ready', destroy: 'unmake', receive: 'get', continue: 'keep on', explain: 'make clear' };
ET.ANGLISH_PHRASE = [[/\bpolice officers\b/gi, 'watchmen'], [/\bpolice officer\b/gi, 'watchman'], [/\bvery much\b/gi, 'greatly'], [/\bthank you\b/gi, 'thank you']];
var VERB_BEFORE = /^(to|will|would|can|could|shall|should|may|might|must|i|we|you|they|did|do|does|not|never|often|always|please|let|cannot)$/i;
ET.anglishWord = function (w, opt) {
  opt = opt || {};
  var low = w.toLowerCase(), o = ET.originOf(low), A = L.anglish || {};
  if (ET.ORIGIN[o.c] && ET.ORIGIN[o.c].native) return { out: w, o: o, kind: 'native' };
  var an = ET.analyze ? ET.analyze(low) : [{ lemma: low, f: 'base' }], hit = null;
  for (var i = 0; i < an.length && !hit; i++) if (A[an[i].lemma] || ET.ANGLISH_PICK[an[i].lemma]) hit = { lemma: an[i].lemma, f: an[i].f, e: A[an[i].lemma] || ['', [ET.ANGLISH_PICK[an[i].lemma]], []] };
  if (!hit) return { out: w, o: o, kind: o.c === '?' ? 'unknown' : 'kept' };
  var verbCtx = /^(past|pp|ing)$/.test(hit.f) || (opt.prev && VERB_BEFORE.test(opt.prev)) || (hit.f === '3sg' && opt.prev && /^(he|she|it|who|that)$/i.test(opt.prev));
  var att = hit.e[1], coin = hit.e[2], pick = (verbCtx && ET.ANGLISH_VERB[hit.lemma]) || ET.ANGLISH_PICK[hit.lemma] || att[0], coined = false;
  if (verbCtx && ET.ANGLISH_VERB[hit.lemma]) hit.e = ['vb', hit.e[1], hit.e[2]];
  if (opt.coined && coin.length) { pick = coin[0]; coined = true; }
  if (!pick) { if (!coin.length) return { out: w, o: o, kind: 'kept' }; pick = coin[0]; coined = true; }
  var parts = pick.split(' '), cls = hit.e[0] || '', f = hit.f;
  if (/^n/.test(cls) && f === '3sg') f = 'pl'; if (/^v/.test(cls) && f === 'pl') f = '3sg';
  if (f !== 'base' && f !== 'cmp' && f !== 'sup') {
    // a verb phrase changes its first word (calls for, made known); a noun phrase its last (seats of learning aside)
    var verbish = f === 'past' || f === 'pp' || f === 'ing' || f === '3sg', at = verbish ? 0 : parts.length - 1;
    if (verbish && parts.length > 1 && parts[parts.length - 1] === 'known' && parts[0] === 'make') { parts[0] = f === 'ing' ? 'making' : f === '3sg' ? 'makes' : 'made'; }
    else parts[at] = ET.inflect(parts[at], f);
  }
  return { out: ET.caseLike(w, parts.join(' ')), o: o, kind: coined ? 'coined' : 'attested', lemma: hit.lemma, choices: { attested: att, coined: coin } };
};
ET.anglish = function (text, opt) {
  opt = opt || {}; var src = String(text); ET.ANGLISH_PHRASE.forEach(function (p) { src = src.replace(p[0], function (m) { return ET.caseLike(m, p[1]); }); });
  var toks = ET.tokens(src), out = '', words = [], prev = '';
  toks.forEach(function (t) {
    if (!ET.isWord(t.t)) { out += t.t + t.sp; if (/[.!?;:]/.test(t.t)) prev = ''; return; }
    var r = ET.anglishWord(t.t, { coined: opt.coined, prev: prev }); r.w = t.t; words.push(r); out += r.out + t.sp; prev = t.t;
  });
  var changed = words.filter(function (x) { return x.kind === 'attested' || x.kind === 'coined'; }).length;
  return { text: out.replace(/\b(a) (?=[aeiouAEIOU])/g, '$1n ').replace(/\b(an) (?=[^aeiouAEIOU\W])/g, 'a '), words: words, changed: changed };
};
ET.ANGLISH_FAMOUS = [
  ['William Barnes (1801-1886)', 'Dorset poet and scholar who wanted English to grow its own words instead of borrowing them', [['starlore', 'astronomy'], ['wortlore', 'botany'], ['birdlore', 'ornithology'], ['speechcraft', 'grammar'], ['wit-craft', 'logic'], ['sunprint', 'photograph'], ['fireghost', 'electricity'], ['forewit', 'caution']]],
  ['Paul Jennings (Punch, 1966)', 'named the idea, imagining the English of a land where the Normans lost at Hastings in 1066', []],
  ['Poul Anderson, "Uncleftish Beholding" (1989)', 'a short text on atomic theory in Germanic words only (it is still under copyright, so only a few of its words are given here)', [['uncleftish beholding', 'atomic theory'], ['firststuff', 'element'], ['waterstuff', 'hydrogen'], ['sourstuff', 'oxygen'], ['ymirstuff', 'uranium'], ['unclefts', 'atoms']]],
  ['Everyday Germanic pairs we already have', 'English kept many native words beside the borrowed ones, often with a homelier feel', [['freedom', 'liberty'], ['kingly', 'royal'], ['answer', 'respond'], ['help', 'assist'], ['begin', 'commence'], ['wish', 'desire'], ['hearty', 'cordial'], ['ask', 'enquire'], ['meal', 'repast'], ['cow', 'beef (the Norman word for the meat)']]]
];

/* ================================================================ word family tree and Grimm's Law */
ET.GRIMM = [
  ['p', 'f', 'pater (Latin)', 'father'], ['p', 'f', 'pēs, pedis (Latin)', 'foot'], ['p', 'f', 'piscis (Latin)', 'fish'],
  ['t', 'th', 'trēs (Latin)', 'three'], ['t', 'th', 'tū (Latin)', 'thou'], ['k', 'h', 'centum (Latin)', 'hundred'], ['k', 'h', 'cornū (Latin)', 'horn'], ['k', 'h', 'canis (Latin)', 'hound'],
  ['kʷ', 'hw (wh)', 'quod (Latin)', 'what'], ['b', 'p', 'dubus (Lithuanian)', 'deep'], ['d', 't', 'decem (Latin)', 'ten'], ['d', 't', 'dēns, dentis (Latin)', 'tooth'],
  ['g', 'k', 'genū (Latin)', 'knee'], ['g', 'k', 'grānum (Latin)', 'corn'], ['gʷ', 'kw (qu)', 'gyne (Greek "woman")', 'queen'],
  ['bʰ', 'b', 'frāter (Latin; Sanskrit bhrātar)', 'brother'], ['bʰ', 'b', 'ferō (Latin; Sanskrit bharati)', 'bear (carry)'], ['dʰ', 'd', 'thura (Greek)', 'door'], ['gʰ', 'g', 'hostis (Latin "stranger")', 'guest']
];
var GR = { p: 'f', t: 'þ', k: 'h', c: 'h', q: 'hw', b: 'p', d: 't', g: 'k', f: 'b', h: 'g' };
/* does the first consonant of a Latin cognate and the English word show Grimm's Law? */
ET.grimmCheck = function (latin, english) {
  var a = ET.strip(String(latin).toLowerCase()).replace(/^qu/, 'q').charAt(0), b = String(english).toLowerCase();
  b = b.replace(/^th/, 'þ').replace(/^wh/, 'hw').replace(/^kn/, 'k').replace(/^c/, 'k');
  var want = GR[a]; if (!want) return null;
  if (b.indexOf(want) === 0 || (want === 'h' && b.charAt(0) === 'h')) return { latin: a, english: want, rule: { p: 'p → f', t: 't → th', k: 'k → h', c: 'k → h', q: 'kʷ → hw', b: 'b → p', d: 'd → t', g: 'g → k', f: 'bʰ → b (Latin f)', h: 'gʰ → g (Latin h)' }[a] };
  return null;
};
ET.family = function (w) {
  var o = ET.originOf(w); if (!o.chain) return { o: o };
  var pie = null; o.chain.forEach(function (s) { if (s.lang === 'Proto-Indo-European' && !pie) pie = s.term; });
  var fam = pie && L.origins.pie[pie];
  var rel = fam ? fam[0].filter(function (x) { return x !== o.word && ET.D.cmu[x]; }).map(function (x) { var e = ET.originOf(x); return { w: x, c: e.c, lang: e.lang }; }) : [];
  var cog = fam ? fam[1] : {}, grimm = [];
  if (ET.ORIGIN[o.c] && o.c === 'G') (cog.Latin || []).forEach(function (l) { var g = ET.grimmCheck(l, o.word); if (g) grimm.push({ latin: l, english: o.word, rule: g.rule }); });
  ET.GRIMM.forEach(function (g) { if (g[3].split(' ')[0] === o.word && !grimm.some(function (x) { return x.english === o.word; })) grimm.push({ latin: g[2], english: g[3], rule: g[0] + ' → ' + g[1] }); });
  return { o: o, pie: pie, relatives: rel, cognates: cog, grimm: grimm };
};

/* ================================================================ the Great Vowel Shift */
ET.GVS_STAGES = ['c. 1400 (Chaucer)', 'c. 1500', 'c. 1600 (Shakespeare)', 'c. 1700', 'today'];
ET.GVS = {
  i: { me: 'iː', path: ['iː', 'ɪi', 'əi', 'ʌi', 'aɪ'], ex: 'bite, time, mice, wife', note: 'the highest front vowel broke into a diphthong that slowly opened' },
  e: { me: 'eː', path: ['eː', 'iː', 'iː', 'iː', 'iː'], ex: 'meet, see, feet, deep', note: 'rose to take the place left by i' },
  E: { me: 'ɛː', path: ['ɛː', 'ɛː', 'eː', 'iː', 'iː'], ex: 'meat, sea, speak, leaf', note: 'rose twice and joined meet (break, great and steak stopped half way)' },
  a: { me: 'aː', path: ['aː', 'aː', 'æː', 'ɛː', 'eɪ'], ex: 'name, make, late, tale', note: 'moved forward and up, and became a diphthong' },
  O: { me: 'ɔː', path: ['ɔː', 'ɔː', 'oː', 'oː', 'əʊ'], ex: 'boat, stone, home, bone', note: 'rose, then became a diphthong' },
  o: { me: 'oː', path: ['oː', 'uː', 'uː', 'uː', 'uː'], ex: 'boot, food, moon, goose', note: 'rose to take the place left by u (good, foot, blood and flood were later shortened)' },
  u: { me: 'uː', path: ['uː', 'ʊu', 'əu', 'ʌu', 'aʊ'], ex: 'house, mouse, now, out', note: 'the highest back vowel broke into a diphthong that slowly opened' }
};
/* vowel chart positions (x: front 0 to back 1, y: high 0 to low 1) */
ET.GVS_CHART = { 'iː': [0.12, 0.05], 'eː': [0.2, 0.33], 'ɛː': [0.28, 0.6], 'æː': [0.34, 0.8], 'aː': [0.42, 0.97], 'uː': [0.92, 0.05], 'oː': [0.9, 0.33], 'ɔː': [0.88, 0.6], 'ɪi': [0.18, 0.15], 'əi': [0.5, 0.45], 'ʌi': [0.62, 0.65], 'aɪ': [0.45, 0.95], 'ʊu': [0.82, 0.15], 'əu': [0.5, 0.45], 'ʌu': [0.68, 0.65], 'aʊ': [0.5, 0.97], 'eɪ': [0.2, 0.33], 'əʊ': [0.55, 0.45] };
var ARPA = { AA: 'ɑ', AE: 'æ', AH: 'ʌ', AO: 'ɔ', AW: 'aʊ', AY: 'aɪ', EH: 'ɛ', ER: 'ɜr', EY: 'eɪ', IH: 'ɪ', IY: 'iː', OW: 'oʊ', OY: 'ɔɪ', UH: 'ʊ', UW: 'uː',
  B: 'b', CH: 'tʃ', D: 'd', DH: 'ð', F: 'f', G: 'ɡ', HH: 'h', JH: 'dʒ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ', P: 'p', R: 'r', S: 's', SH: 'ʃ', T: 't', TH: 'θ', V: 'v', W: 'w', Y: 'j', Z: 'z', ZH: 'ʒ' };
/* which Middle English long vowel a modern word had in its stressed syllable */
function gvsClass(word, ph) {
  var w = word.toLowerCase(), st = ph.find(function (p) { return /1$/.test(p); }) || ph.find(function (p) { return /[0-2]$/.test(p); });
  if (!st) return null; var v = st.replace(/\d/, '');
  if (v === 'AY' && /i|y/.test(w) && !/(ei|ey|uy)/.test(w)) return 'i';
  if (v === 'IY') { if (/ea/.test(w)) return 'E'; if (/ee|ie|e[^aeiou]e|^[^aeiou]*e$|e[^aeiou]$/.test(w)) return 'e'; return null; }
  if (v === 'EY') { if (/ea/.test(w)) return 'E'; if (/a[^aeiouy]e|a[^aeiouy][aeiou]|a$/.test(w) && !/(ai|ay|ei|ey)/.test(w)) return 'a'; return null; }
  if (v === 'AW' && /ou|ow/.test(w)) return 'u';
  if (v === 'UW' && /oo|o[^aeiou]e|^[^aeiou]*o$/.test(w)) return 'o';
  if (v === 'OW' && /oa|o[^aeiouw]e|o[^aeiou]$|^[^aeiou]*o$/.test(w) && !/(ow|ou)/.test(w)) return 'O';
  return null;
}
ET.vowelShift = function (word) {
  var w = String(word).toLowerCase().replace(/[^a-z']/g, ''), cmu = ET.D.cmu && ET.D.cmu[w];
  if (!cmu) return { ok: false, why: 'not in the pronouncing dictionary' };
  var ph = cmu.split(' '), cls = gvsClass(w, ph);
  if (!cls) return { ok: false, why: 'its stressed vowel was not one of the seven long vowels the shift moved (or it came into English later)', cmu: cmu };
  var row = ET.GVS[cls], stressed = ph.findIndex(function (p) { return /1$/.test(p); }); if (stressed < 0) stressed = ph.findIndex(function (p) { return /[0-2]$/.test(p); });
  var MOD = { AY: 'aɪ', IY: 'iː', EY: 'eɪ', AW: 'aʊ', UW: 'uː', OW: 'əʊ' };
  var path = row.path.slice(), modv = ph[stressed].replace(/\d/, '');
  path[4] = MOD[modv] || path[4];
  if (cls === 'E' && modv === 'EY') path = ['ɛː', 'ɛː', 'eː', 'eː', 'eɪ'];   // great, break, steak stopped half way
  var stages = path.map(function (v, si) {
    var seg = ph.map(function (p, i) {
      var base = p.replace(/\d/, ''), q = ARPA[base] || '';
      if (i === stressed) q = v; else if (/0$/.test(p) && base === 'AH') q = 'ə'; else if (/0$/.test(p) && base === 'ER') q = 'ər';
      return { q: q, v: /^(AA|AE|AH|AO|AW|AY|EH|ER|EY|IH|IY|OW|OY|UH|UW)$/.test(base) };
    });
    if (si <= 1) {   // Chaucer's time: consonants still written were said
      if (/^kn/.test(w) && seg[0].q === 'n') seg[0].q = 'kn';
      if (/^wr/.test(w) && seg[0].q === 'r') seg[0].q = 'wr';
      if (/gh/.test(w)) { var vi = stressed; seg[vi].q += /[iɪe]/.test(seg[vi].q) ? 'ç' : 'x'; }
      if (/(alk|olk)$/.test(w)) seg.splice(seg.length - 1, 0, { q: 'l', v: false });
    }
    // stress mark before the consonant that opens the stressed syllable
    var at = stressed; if (at > 0 && !seg[at - 1].v) at--; if (at > 0 && !seg[at - 1].v && /^(s|p|t|k|b|d|ɡ|f|θ)$/.test(seg[at - 1].q) && /^(r|l|w|j)$/.test(seg[at].q)) at--;
    var str = seg.map(function (x, i) { return (i === at && ph.length > 1 && seg.filter(function (y) { return y.v; }).length > 1 ? 'ˈ' : '') + x.q; }).join('');
    if (si === 0 && /(^|[^aeiou])[aeiouy][^aeiouwy]e$/.test(w) && !/le$/.test(w)) str += 'ə';
    return str.replace(/ɜr/g, 'ɛr');
  });
  return { ok: true, word: w, cls: cls, row: row, stages: stages, cmu: cmu };
};

/* ================================================================ Basic English */
ET.BASIC_RULES = 'Ogden\'s rules: the 600 things may take -s for more than one; the 300 general things may take -er, -ing and -ed; qualities may take -ly, and -er/-est through "more" and "most"; two things may be joined (teapot); and international words such as radio, hotel and telephone are allowed.';
ET.BASIC_SWAP = { enter: 'go into', ascend: 'go up', descend: 'go down', remove: 'take away', return: 'come back', depart: 'go away', arrive: 'come', receive: 'get', obtain: 'get', purchase: 'get for money', buy: 'get for money', sell: 'give for money', begin: 'make a start', start: 'make a start', finish: 'come to an end', end: 'come to an end', understand: 'see', want: 'have a desire for', need: 'have need of', love: 'have love for', like: 'take pleasure in', hate: 'have hate for', tell: 'say to', speak: 'say', talk: 'have a talk', ask: 'put a question', answer: 'give an answer', look: 'take a look', see: 'see', think: 'have an idea', know: 'have knowledge of', believe: 'have belief in', try: 'make an attempt', help: 'give help to', fly: 'go by air', walk: 'take a walk', run: 'go quickly', eat: 'take food', drink: 'take a drink', sleep: 'have a sleep', die: 'come to death', kill: 'put to death', write: 'put in writing', read: 'go through', build: 'make', destroy: 'put an end to', fight: 'have a fight', win: 'get the better of', lose: 'get no profit from', happy: 'glad', sad: 'not happy', big: 'great', large: 'great', small: 'little', fast: 'quick', quickly: 'quickly', beautiful: 'beautiful', ugly: 'not beautiful', difficult: 'hard', easy: 'simple', rich: 'having much money', poor: 'having little money', always: 'at all times', never: 'at no time', often: 'frequent', usually: 'normally', perhaps: 'possibly', city: 'town', car: 'motor', children: 'boys and girls', child: 'boy or girl', woman: 'woman', people: 'persons', person: 'person', house: 'house', food: 'food', hour: 'hour', minute: 'minute', today: 'this day', tomorrow: 'the day after this', yesterday: 'the day before this' };
ET.basicCheck = function (text, list) {
  var set = {}; Object.keys(list).forEach(function (c) { list[c].forEach(function (w) { set[w] = c; }); });
  var things = {}; ['General Things', 'Picturable Things'].forEach(function (c) { (list[c] || []).forEach(function (w) { things[w] = 1; }); });
  var gen = {}; (list['General Things'] || []).forEach(function (w) { gen[w] = 1; });
  var qual = {}; ['Qualities', 'Opposites'].forEach(function (c) { (list[c] || []).forEach(function (w) { qual[w] = 1; }); });
  var NUM = /^\d+$|^(one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|first|second|third)$/;
  var words = ET.tokens(text).filter(function (t) { return ET.isWord(t.t) || /^\d+$/.test(t.t); }).map(function (t) {
    var w = t.t.toLowerCase().replace(/[’']s$/, ''), ok = set[w] ? 'list' : null;
    if (!ok && NUM.test(w)) ok = 'number';
    if (!ok && /s$/.test(w) && (things[w.slice(0, -1)] || things[w.replace(/ies$/, 'y')] || things[w.replace(/es$/, '')])) ok = 'plural';
    if (!ok && /(er|ing|ed)$/.test(w)) { var b = w.replace(/(er|ing|ed)$/, ''); if (gen[b] || gen[b + 'e'] || gen[b.replace(/(.)\1$/, '$1')]) ok = '-er/-ing/-ed'; }
    if (!ok && /ly$/.test(w) && (qual[w.slice(0, -2)] || qual[w.replace(/ily$/, 'y')] || qual[w.replace(/ly$/, 'le')])) ok = '-ly';
    if (!ok && ({ me: 1, him: 1, her: 1, us: 1, them: 1, my: 1, his: 1, its: 1, our: 1, their: 1, your: 1, mine: 1, yours: 1, she: 1, it: 1, they: 1, we: 1, i: 1, you: 1, he: 1, am: 1, is: 1, are: 1, was: 1, were: 1, been: 1, being: 1, has: 1, had: 1, does: 1, did: 1, done: 1, got: 1, gave: 1, given: 1, went: 1, gone: 1, came: 1, kept: 1, made: 1, put: 1, seemed: 1, took: 1, taken: 1, said: 1, saw: 1, seen: 1, sent: 1, let: 1 })[w]) ok = 'form';
    if (!ok) { for (var k in things) if (w.length > k.length + 2 && w.indexOf(k) === 0 && things[w.slice(k.length)]) { ok = 'compound'; break; } }
    return { w: t.t, ok: ok, swap: ok ? null : ET.BASIC_SWAP[w] || null };
  });
  var bad = words.filter(function (x) { return !x.ok; });
  return { words: words, total: words.length, outside: bad.length, pct: words.length ? Math.round(100 * (words.length - bad.length) / words.length) : 100 };
};

/* ================================================================ spelling-reform alphabets */
var SHAV = { P: '𐑐', T: '𐑑', K: '𐑒', F: '𐑓', TH: '𐑔', S: '𐑕', SH: '𐑖', CH: '𐑗', Y: '𐑘', NG: '𐑙', B: '𐑚', D: '𐑛', G: '𐑜', V: '𐑝', DH: '𐑞', Z: '𐑟', ZH: '𐑠', JH: '𐑡', W: '𐑢', HH: '𐑣', L: '𐑤', M: '𐑥', IH: '𐑦', EH: '𐑧', AE: '𐑨', AH0: '𐑩', AA: '𐑭', R: '𐑮', N: '𐑯', IY: '𐑰', EY: '𐑱', AY: '𐑲', AH: '𐑳', OW: '𐑴', UW: '𐑵', OY: '𐑶', AO: '𐑷', AW: '𐑬', UH: '𐑫', ER: '𐑻', ER0: '𐑼', ON: '𐑪', AR: '𐑸', OR: '𐑹', AIR: '𐑺', EAR: '𐑽', IA: '𐑾', YEW: '𐑿' };
var DES = { IY: 0, EY: 1, AA: 2, AO: 3, OW: 4, UW: 5, IH: 6, EH: 7, AE: 8, ON: 9, AH: 10, UH: 11, AY: 12, AW: 13, W: 14, Y: 15, HH: 16, P: 17, B: 18, T: 19, D: 20, CH: 21, JH: 22, K: 23, G: 24, F: 25, V: 26, TH: 27, DH: 28, S: 29, Z: 30, SH: 31, ZH: 32, R: 33, L: 34, M: 35, N: 36, NG: 37, OY: 38, YEW: 39 };
ET.ALPHA_NAMES = {
  shavian: { name: 'Shavian', when: '1960', who: 'designed by Ronald Kingsley Read to fulfil George Bernard Shaw\'s will, which left money for a new phonetic alphabet; Androcles and the Lion was printed in it in 1962. One letter per sound, tall and deep letters for consonant pairs, and a "namer dot" (·) before names.' },
  deseret: { name: 'Deseret', when: '1854', who: 'devised for the Church of Jesus Christ of Latter-day Saints in Utah under Brigham Young, to help new settlers learn to read English; a few books were printed in it before it was given up in the 1870s.' }
};
/* phonemes of a word, British-leaning: [{p, stress}] with r-coloured vowels joined */
function phonemes(w, cmu) {
  var ph = cmu.split(' '), out = [];
  for (var i = 0; i < ph.length; i++) {
    var p = ph[i], base = p.replace(/\d/, ''), s = (p.match(/\d/) || [''])[0], next = (ph[i + 1] || '').replace(/\d/, '');
    if (base === 'AA' && (/o/.test(w) || /(^|[^aeiou])(w|qu)a[^r]/.test(w)) && !/(al[^l]|ar)/.test(w)) base = 'ON';
    if (base === 'AO' && next !== 'R' && /o/.test(w) && !/(aw|au|al|ough|oa)/.test(w)) base = 'ON';
    if (next === 'R' && ['AA', 'AO', 'EH', 'IH', 'IY', 'ON', 'UH'].indexOf(base) >= 0) { var nn = (ph[i + 2] || '').replace(/\d/, ''); if (!/^(AA|AE|AH|AO|AW|AY|EH|ER|EY|IH|IY|OW|OY|UH|UW)$/.test(nn)) { out.push({ p: base === 'AA' ? 'AR' : base === 'AO' || base === 'ON' ? 'OR' : base === 'EH' ? 'AIR' : base === 'UH' ? 'OR' : 'EAR', s: s }); i++; continue; } }
    if (base === 'Y' && next === 'UW') { out.push({ p: 'YEW', s: (ph[i + 1].match(/\d/) || [''])[0] }); i++; continue; }
    if (base === 'AH' && s === '0') base = 'AH0';
    if (base === 'ER' && s === '0') base = 'ER0';
    if (base === 'IY' && s === '0' && next === 'AH') { out.push({ p: 'IA', s: s }); i++; continue; }
    out.push({ p: base, s: s });
  }
  return out;
}
var SHAV_WORDS = { the: '𐑞', of: '𐑝', and: '𐑯', to: '𐑑' };
ET.toAlphabet = function (text, which) {
  var miss = [], toks = ET.tokens(text), out = '';
  toks.forEach(function (t) {
    if (!ET.isWord(t.t)) { out += t.t + t.sp; return; }
    var w = t.t.toLowerCase().replace(/’/g, "'"), cmu = ET.D.cmu && (ET.D.cmu[w] || ET.D.cmu[w.replace(/'s$/, '')]);
    if (which === 'shavian' && SHAV_WORDS[w]) { out += SHAV_WORDS[w] + t.sp; return; }
    if (!cmu) { var us = w.replace(/our(ed|s|ing|ite|able|er)?$/, 'or$1').replace(/([^aeiou])re$/, '$1er').replace(/is(e|ed|es|ing|ation)$/, 'iz$1').replace(/ll(ed|ing|er)$/, 'l$1').replace(/ogue$/, 'og'); cmu = ET.D.cmu[us]; }
    if (!cmu) { miss.push(t.t); out += t.t + t.sp; return; }
    var ps = phonemes(w, cmu), s = '';
    if (which === 'shavian') { s = ps.map(function (x) { return SHAV[x.p] || SHAV[x.p.replace(/0$/, '')] || ''; }).join(''); if (/^[A-Z]/.test(t.t) && t.t !== 'I' && (out === '' || !/[.!?]\s*$/.test(out))) s = '·' + s; }
    else {
      s = ps.map(function (x) { var p = x.p === 'AH0' ? 'AH' : x.p === 'ER0' || x.p === 'ER' ? 'ER' : x.p; if (p === 'ER') return String.fromCodePoint(0x10428 + DES.AH) + String.fromCodePoint(0x10428 + DES.R); if (p === 'AR') return String.fromCodePoint(0x10428 + DES.AA, 0x10428 + DES.R); if (p === 'OR') return String.fromCodePoint(0x10428 + DES.AO, 0x10428 + DES.R); if (p === 'AIR') return String.fromCodePoint(0x10428 + DES.EY, 0x10428 + DES.R); if (p === 'EAR') return String.fromCodePoint(0x10428 + DES.IY, 0x10428 + DES.R); if (p === 'IA') return String.fromCodePoint(0x10428 + DES.IY, 0x10428 + DES.AH); var i = DES[p]; return i === undefined ? '' : String.fromCodePoint(0x10428 + i); }).join('');
      if (/^[A-Z]/.test(t.t) && s) { var cp = s.codePointAt(0); s = String.fromCodePoint(cp - 0x28) + s.slice(2); }
    }
    out += s + t.sp;
  });
  return { text: out, missing: miss };
};
/* back to English words: look the sounds up in the pronouncing dictionary */
var REV = {};
ET.fromAlphabet = function (text, which) {
  if (!REV[which]) {
    REV[which] = {};
    // the commonest spelling for each sound: count words in the modern Bible text, then prefer words with a known history
    if (!ET._freq) { ET._freq = {}; var P = ET.D.par; if (P) Object.keys(P.v).forEach(function (k) { [4, 5].forEach(function (c) { String(P.v[k][c] || '').toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).forEach(function (w) { if (w) ET._freq[w] = (ET._freq[w] || 0) + 1; }); }); }); }
    var score = function (w) { return (ET._freq[w] || 0) * 10 + (L.origins && L.origins.w[w] ? 5 : 0) + (w.length === 1 && w !== 'a' && w !== 'i' ? -50 : 0) - w.length * 0.1; };
    Object.keys(ET.D.cmu).forEach(function (w) { if (!/^[a-z]+$/.test(w)) return; var k = ET.toAlphabet(w, which).text.replace(/^·/, ''); if (which === 'deseret') k = k.toLowerCase(); if (!REV[which][k] || score(w) > score(REV[which][k])) REV[which][k] = w; });
    Object.keys(SHAV_WORDS).forEach(function (w) { if (which === 'shavian') REV.shavian[SHAV_WORDS[w]] = w; });
  }
  var R = REV[which], miss = [];
  var out = String(text).replace(/[·]?[\u{10400}-\u{1047F}]+/gu, function (m) {
    var name = m.charAt(0) === '·', k = name ? m.slice(1) : m, cap = false;
    if (which === 'deseret') { var c0 = k.codePointAt(0); if (c0 < 0x10428) cap = true; k = Array.from(k).map(function (ch) { var c = ch.codePointAt(0); return String.fromCodePoint(c < 0x10428 ? c + 0x28 : c); }).join(''); }
    var w = R[k]; if (!w) { miss.push(m); return '[' + m + ']'; }
    return name || cap ? w.charAt(0).toUpperCase() + w.slice(1) : w;
  });
  return { text: out.replace(/(^|[.!?]\s+)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }), missing: miss };
};
/* Webster and the Simplified Spelling Board */
ET.SSB1906 = 'abridgment accouter accurst acknowledgment addrest adz affixt altho anapest anemia anesthesia anesthetic antitoxin apothem apprize arbor archeology ardor armor artizan assize ax bans bark bazar behavior blest blusht brusht bur burnt caliber candor carest catalog catechize center check checker chimera civilize clamor clangor clapt claspt clipt clue coeval color colter commixt comprest comprize confest controller coquet criticize cropt crost crusht cue curst cutlas cyclopedia dactyl dasht decalog defense demagog demeanor deposit deprest develop dieresis dike dipt discust dispatch distil distrest dolor domicil draft dram drest dript droopt dropt dulness ecumenical edile egis enamor encyclopedia endeavor envelop eon epaulet eponym era esophagus esthetic esthetics estivate ether etiology exprest fagot fantasm fantasy fantom favor favorite fervor fiber fixt flavor fulfil fulness gage gazel gelatin gild gipsy gloze glycerin good-by gram gript harbor harken heapt hematin hiccup hock homeopathy homonym honor humor husht hypotenuse idolize imprest instil jail judgment kist labor lacrimal lapt leapt legalize license licorice liter lodgment lopt luster mama maneuver materialize meager medieval meter miter mist mixt mold molder molt mullen naturalize neighbor niter nipt ocher odor offense omelet opprest orthopedic paleography paleolithic paleontology paleozoic paraffin parlor partizan past patronize pedagog phenix phenomenon pigmy plow polyp possest prest pretense preterit pretermit primeval profest program prolog propt pur quartet questor quintet rancor rapt raze recognize reconnoiter rigor rime ript rumor saber saltpeter savior savor scepter septet sepulcher sextet silvan simitar sipt skilful skipt slipt smolder snapt somber specter splendor stedfast stept stopt strest stript subpena succor suffixt sulfate sulfur sumac supprest surprize synonym tabor tapt teazel tenor theater tho thoro thorofare thoroly thru thruout tipt topt tost transgrest trapt tript tumor valor vapor vext vigor vizor wagon washt whipt whisky wilful winkt wisht wrapt'.split(' ');
var SSB_FROM = {};
(function () {
  var rules = [[/or$/, ['our']], [/er$/, ['re']], [/t$/, ['ed', 'ped', 'sed', 'ssed', 'hed', 'ked']], [/o$/, ['ough']], [/oro$/, ['orough']], [/oroly$/, ['oroughly']], [/thru$/, ['through']], [/og$/, ['ogue']], [/il$/, ['ill']], [/ize$/, ['ise']], [/ment$/, ['ement']], [/ness$/, ['lness']]];
  ET.SSB1906.forEach(function (n) {
    SSB_FROM[n] = n;
    var tries = { thru: 'through', thruout: 'throughout', tho: 'though', altho: 'although', thoro: 'thorough', thorofare: 'thoroughfare', thoroly: 'thoroughly', plow: 'plough', ax: 'axe', adz: 'adze', bur: 'burr', pur: 'purr', rime: 'rhyme', kist: 'kissed', mist: 'missed', past: 'passed', dram: 'drachm', gram: 'gramme', bark: 'barque', check: 'cheque', jail: 'gaol', draft: 'draught', mold: 'mould', molt: 'moult', smolder: 'smoulder', molder: 'moulder', fulfil: 'fulfil', distil: 'distil', instil: 'instil', skilful: 'skilful', wilful: 'wilful', 'good-by': 'good-bye', gipsy: 'gypsy', pigmy: 'pygmy', vizor: 'visor', silvan: 'sylvan', simitar: 'scimitar', subpena: 'subpoena', teazel: 'teasel', stedfast: 'steadfast', wagon: 'waggon', whisky: 'whiskey', clue: 'clew', cue: 'queue', phenix: 'phoenix', fantom: 'phantom', fantasm: 'phantasm', fantasy: 'phantasy', egis: 'aegis', edile: 'aedile', eon: 'aeon', esthetic: 'aesthetic', esthetics: 'aesthetics', estivate: 'aestivate', anemia: 'anaemia', anesthesia: 'anaesthesia', anesthetic: 'anaesthetic', archeology: 'archaeology', ecumenical: 'oecumenical', esophagus: 'oesophagus', etiology: 'aetiology', hematin: 'haematin', homeopathy: 'homoeopathy', medieval: 'mediaeval', ocher: 'ochre', paleography: 'palaeography', paleolithic: 'palaeolithic', paleontology: 'palaeontology', paleozoic: 'palaeozoic', primeval: 'primaeval', orthopedic: 'orthopaedic', pedagog: 'pedagogue', demagog: 'demagogue', decalog: 'decalogue', prolog: 'prologue', catalog: 'catalogue', dieresis: 'diaeresis', chimera: 'chimaera', cyclopedia: 'cyclopaedia', encyclopedia: 'encyclopaedia', program: 'programme', hiccup: 'hiccough', mama: 'mamma', omelet: 'omelette', quartet: 'quartette', quintet: 'quintette', septet: 'septette', sextet: 'sextette', coquet: 'coquette', epaulet: 'epaulette', gazel: 'gazelle', cutlas: 'cutlass', dike: 'dyke', domicil: 'domicile', glycerin: 'glycerine', gelatin: 'gelatine', paraffin: 'paraffine', licorice: 'liquorice', sumac: 'sumach', mullen: 'mullein', hock: 'hough', harken: 'hearken', gage: 'gauge', gloze: 'glose', era: 'aera', ether: 'aether', apprize: 'apprise', comprize: 'comprise', surprize: 'surprise', raze: 'rase', artizan: 'artisan', partizan: 'partisan', bazar: 'bazaar', bans: 'banns', colter: 'coulter', controller: 'comptroller', questor: 'quaestor', polyp: 'polype', preterit: 'preterite', dulness: 'dullness', fulness: 'fullness', abridgment: 'abridgement', acknowledgment: 'acknowledgement', judgment: 'judgement', lodgment: 'lodgement', defense: 'defence', offense: 'offence', pretense: 'pretence', license: 'licence', ardor: 'ardour', armor: 'armour', behavior: 'behaviour', candor: 'candour', clamor: 'clamour', clangor: 'clangour', color: 'colour', demeanor: 'demeanour', dolor: 'dolour', endeavor: 'endeavour', enamor: 'enamour', favor: 'favour', favorite: 'favourite', fervor: 'fervour', flavor: 'flavour', harbor: 'harbour', honor: 'honour', humor: 'humour', labor: 'labour', neighbor: 'neighbour', odor: 'odour', parlor: 'parlour', rancor: 'rancour', rigor: 'rigour', rumor: 'rumour', savior: 'saviour', savor: 'savour', splendor: 'splendour', succor: 'succour', tabor: 'tabour', tumor: 'tumour', valor: 'valour', vapor: 'vapour', vigor: 'vigour', arbor: 'arbour', tenor: 'tenour', caliber: 'calibre', center: 'centre', fiber: 'fibre', liter: 'litre', luster: 'lustre', maneuver: 'manoeuvre', meager: 'meagre', meter: 'metre', miter: 'mitre', niter: 'nitre', reconnoiter: 'reconnoitre', saber: 'sabre', saltpeter: 'saltpetre', scepter: 'sceptre', sepulcher: 'sepulchre', somber: 'sombre', specter: 'spectre', theater: 'theatre', accouter: 'accoutre', sulfur: 'sulphur', sulfate: 'sulphate', burnt: 'burned', leapt: 'leaped', blest: 'blessed', curst: 'cursed', accurst: 'accursed', dipt: 'dipped', dropt: 'dropped', stopt: 'stopped', stept: 'stepped', tipt: 'tipped', topt: 'topped', tript: 'tripped', trapt: 'trapped', wrapt: 'wrapped', clapt: 'clapped', clipt: 'clipped', cropt: 'cropped', dript: 'dripped', droopt: 'drooped', gript: 'gripped', lapt: 'lapped', lopt: 'lopped', nipt: 'nipped', propt: 'propped', ript: 'ripped', sipt: 'sipped', skipt: 'skipped', slipt: 'slipped', snapt: 'snapped', stript: 'stripped', tapt: 'tapped', whipt: 'whipped', winkt: 'winked', rapt: 'rapped', heapt: 'heaped', addrest: 'addressed', comprest: 'compressed', confest: 'confessed', deprest: 'depressed', discust: 'discussed', distrest: 'distressed', drest: 'dressed', exprest: 'expressed', imprest: 'impressed', opprest: 'oppressed', possest: 'possessed', prest: 'pressed', profest: 'professed', strest: 'stressed', supprest: 'suppressed', transgrest: 'transgressed', crost: 'crossed', tost: 'tossed', fixt: 'fixed', mixt: 'mixed', commixt: 'commixed', affixt: 'affixed', suffixt: 'suffixed', vext: 'vexed', blusht: 'blushed', brusht: 'brushed', crusht: 'crushed', dasht: 'dashed', husht: 'hushed', washt: 'washed', wisht: 'wished', claspt: 'clasped', carest: 'caressed', anapest: 'anapaest', dactyl: 'dactyle', fagot: 'faggot', hypotenuse: 'hypothenuse', synonym: 'synonyme', homonym: 'homonyme', eponym: 'eponyme', apothem: 'apotheme', antitoxin: 'antitoxine', lacrimal: 'lachrymal', civilize: 'civilise', criticize: 'criticise', catechize: 'catechise', idolize: 'idolise', legalize: 'legalise', materialize: 'materialise', naturalize: 'naturalise', patronize: 'patronise', recognize: 'recognise', assize: 'assise', develop: 'develope', envelop: 'envelope', deposit: 'deposite', dispatch: 'despatch', checker: 'chequer', gild: 'guild', pretermit: 'praetermit', silvan2: '' };
    if (tries[n] && tries[n] !== n) SSB_FROM[tries[n]] = n;
  });
  delete SSB_FROM[''];
})();
ET.SSB_FROM = SSB_FROM;
var AMERICAN = /(or|er|og|ize|ense)$|^(judgment|acknowledgment|abridgment|lodgment|plow|ax|check|checker|draft|mold|molder|molt|smolder|program|jail|esophagus|anemia|anesthesia|anesthetic|archeology|encyclopedia|medieval|homeopathy|paleontology|ocher|license|dulness|fulness|mama|gipsy|pigmy|whisky|wagon|hiccup|sulfur|sulfate|esthetic|esthetics|eon|fiber|caliber|center|luster|maneuver|meager|meter|miter|niter|saber|scepter|sepulcher|somber|specter|theater|liter|fulfil|skilful|wilful|instil|distil)$/;
ET.respell = function (text, mode) {
  var changes = [];
  var out = ET.tokens(text).map(function (t) {
    if (!ET.isWord(t.t)) return t.t + t.sp;
    var w = t.t.toLowerCase(), r = null;
    if (SSB_FROM[w] && SSB_FROM[w] !== w && (mode === 'ssb' || AMERICAN.test(SSB_FROM[w]))) r = SSB_FROM[w];
    if (!r && mode === 'webster') {
      if (/our(ed|s|ing|ite|ites|able|er|ers)?$/.test(w) && !/^(four|pour|your|tour|hour|sour|flour|dour|our|ours|yours|fours|tours|hours|pours)$/.test(w) && ET.D.cmu[w.replace(/our(ed|s|ing|ite|ites|able|er|ers)?$/, 'or$1')]) r = w.replace(/our(ed|s|ing|ite|ites|able|er|ers)?$/, 'or$1');
      else if (/([^aeiou])re$/.test(w) && ET.D.cmu[w.replace(/re$/, 'er')] && !/^(are|ore|ire|here|were|where|there|more|fire|sure|cure|pure|care|dare|share|wire|tire|bare|core|fore|store|wore|sore|bore)$/.test(w)) r = w.replace(/re$/, 'er');
      else if (/ise$|ised$|ising$|isation$/.test(w) && ET.D.cmu[w.replace(/is(e|ed|ing|ation)$/, 'iz$1')]) r = w.replace(/is(e|ed|ing|ation)$/, 'iz$1');
      else if (/ogue$/.test(w) && ET.D.cmu[w.replace(/ogue$/, 'og')]) r = w.replace(/ogue$/, 'og');
      else if (/ence$/.test(w) && ET.D.cmu[w.replace(/ence$/, 'ense')] && /^(defence|offence|pretence|licence)$/.test(w)) r = w.replace(/ence$/, 'ense');
      else if (/(ll)(ed|ing|er)$/.test(w) && ET.D.cmu[w.replace(/ll(ed|ing|er)$/, 'l$1')]) r = w.replace(/ll(ed|ing|er)$/, 'l$1');
    }
    if (!r) return t.t + t.sp;
    changes.push([t.t, r]); return ET.caseLike(t.t, r) + t.sp;
  }).join('');
  return { text: out, changes: changes };
};

/* ================================================================ Scots */
ET.SCOTS = { a: 'a', about: 'aboot', above: 'abuin', across: 'athort', after: 'efter', again: 'again', against: 'agin', ago: 'syne', all: 'aw', almost: 'maist', alone: 'alane', along: 'alang', also: 'an aw', always: 'aye', among: 'amang', and: 'an', another: 'anither', any: 'ony', anything: 'onythin', are: 'are', arm: 'airm', ask: 'speir', at: 'at', away: 'awa', baby: 'bairn', back: 'back', bad: 'bad', ball: 'baw', beautiful: 'bonnie', bed: 'bed', before: 'afore', behind: 'ahint', below: 'ablow', beneath: 'aneath', between: 'atween', big: 'muckle', bird: 'burd', black: 'black', blood: 'bluid', boat: 'boat', bone: 'bane', book: 'buik', both: 'baith', boy: 'laddie', bread: 'breid', brother: 'brither', brown: 'broon', but: 'but', by: 'by', call: 'caw', called: 'cawed', can: 'can', cannot: 'cannae', "can't": 'cannae', cat: 'cat', child: 'bairn', children: 'bairns', church: 'kirk', clothes: 'claes', cold: 'cauld', come: 'come', could: 'could', "couldn't": 'couldnae', cow: 'coo', cows: 'kye', cry: 'greet', crying: 'greetin', daughter: 'dochter', dead: 'deid', dear: 'dear', did: 'did', "didn't": 'didnae', do: 'dae', does: 'daes', dog: 'dug', "don't": 'dinnae', done: 'duin', door: 'door', down: 'doon', dull: 'dreich', ear: 'lug', ears: 'lugs', eat: 'eat', eye: 'ee', eyes: 'een', fall: 'faw', far: 'faur', father: 'faither', few: 'twa-three', fight: 'fecht', find: 'fin', fire: 'fire', fish: 'fish', foot: 'fit', feet: 'feet', for: 'fur', friend: 'freend', from: 'fae', full: 'fou', gave: 'gied', girl: 'lassie', give: 'gie', go: 'gang', going: 'gaun', gone: 'gane', good: 'guid', great: 'great', ground: 'grund', hair: 'hair', half: 'hauf', hand: 'haun', hands: 'hauns', have: 'hae', "haven't": 'havenae', he: 'he', head: 'heid', hear: 'hear', heard: 'heard', heart: 'hert', her: 'her', here: 'here', high: 'heich', him: 'him', himself: 'hissel', his: 'his', hold: 'haud', home: 'hame', horse: 'horse', house: 'hoose', how: 'hoo', i: 'A', if: 'gin', in: 'in', into: 'intae', is: 'is', "isn't": 'isnae', it: 'it', just: 'jist', know: 'ken', knew: 'kent', known: 'kent', lad: 'laddie', land: 'laund', large: 'muckle', last: 'last', late: 'late', laugh: 'lauch', learn: 'lairn', light: 'licht', little: 'wee', live: 'bide', long: 'lang', look: 'leuk', lot: 'heap', loud: 'lood', love: 'luve', made: 'made', make: 'mak', man: 'man', many: 'mony', me: 'me', mind: 'mind', more: 'mair', most: 'maist', mother: 'mither', mouse: 'moose', mouth: 'mooth', much: 'muckle', must: 'maun', my: 'ma', myself: 'masel', name: 'name', near: 'near', never: 'niver', new: 'new', night: 'nicht', no: 'nae', none: 'nane', nose: 'neb', not: 'no', nothing: 'naethin', now: 'noo', of: 'o', off: 'aff', old: 'auld', on: 'on', once: 'aince', one: 'ane', only: 'anely', or: 'or', other: 'ither', our: 'oor', out: 'oot', over: 'ower', own: 'ain', poor: 'puir', pretty: 'bonnie', pull: 'pou', put: 'pit', right: 'richt', road: 'road', room: 'room', round: 'roon', run: 'rin', said: 'said', saw: 'saw', say: 'say', school: 'schuil', see: 'see', shoe: 'shuin', shoes: 'shuin', should: 'shoud', "shouldn't": 'shouldnae', sight: 'sicht', silly: 'glaikit', small: 'wee', so: 'sae', some: 'some', something: 'somethin', son: 'son', soon: 'suin', sore: 'sair', south: 'sooth', speak: 'speak', stone: 'stane', stream: 'burn', such: 'sic', sure: 'shair', take: 'tak', taken: 'taen', talk: 'blether', tell: 'tell', told: 'telt', than: 'than', that: 'that', the: 'the', them: 'them', themselves: 'thirsels', then: 'then', there: 'there', these: 'thir', they: 'they', thing: 'thing', think: 'think', thought: 'thocht', those: 'thae', through: 'throu', to: 'tae', today: 'the day', together: 'thegither', told2: '', tomorrow: 'the morn', tonight: 'the nicht', too: 'tae', town: 'toon', tree: 'tree', two: 'twa', under: 'unner', up: 'up', us: 'us', very: 'gey', want: 'want', was: 'wis', "wasn't": 'wisnae', water: 'watter', way: 'wey', we: 'we', went: 'went', were: 'wur', "weren't": 'wurnae', what: 'whit', when: 'whan', where: 'whaur', which: 'whilk', while: 'while', who: 'wha', whole: 'hale', whose: 'wha\'s', why: 'why', wife: 'wife', will: 'will', "won't": 'winnae', with: 'wi', without: 'wioot', woman: 'wumman', women: 'weemen', word: 'wird', work: 'wark', world: 'warld', would: 'wad', "wouldn't": 'wouldnae', wrong: 'wrang', year: 'year', years: 'year', yes: 'aye', yesterday: 'yestreen', yet: 'yit', you: 'ye', your: 'yer', yourself: 'yersel', small2: '' };
delete ET.SCOTS.told2; delete ET.SCOTS.small2;
var SCO_REV = {}; Object.keys(ET.SCOTS).forEach(function (k) { var v = ET.SCOTS[k]; if (v && !SCO_REV[v.toLowerCase()]) SCO_REV[v.toLowerCase()] = k; });
ET.toScots = function (text) {
  var src = String(text).replace(/\bdo not\b/gi, "don't").replace(/\bdoes not\b/gi, "doesn't").replace(/\bdid not\b/gi, "didn't").replace(/\bcan not\b|\bcannot\b/gi, "can't").replace(/\bwill not\b/gi, "won't").replace(/\bwould not\b/gi, "wouldn't").replace(/\bis not\b/gi, "isn't").replace(/\bwas not\b/gi, "wasn't");
  var how = [], out = ET.tokens(src).map(function (t) {
    if (!ET.isWord(t.t)) return t.t + t.sp;
    var w = t.t.toLowerCase().replace(/’/g, "'"), s = ET.SCOTS[w], src2 = 'word list';
    if (!s && /n't$/.test(w)) { s = w.replace(/n't$/, 'nae'); src2 = '-n\'t → -nae'; }
    if (!s && /ing$/.test(w) && w.length > 4) { var b = w.slice(0, -3); s = (ET.SCOTS[b] || ET.SCOTS[b + 'e'] || b) + 'in'; src2 = '-ing → -in'; }
    if (!s && /ight$/.test(w)) { s = w.replace(/ight$/, 'icht'); src2 = '-ight → -icht'; }
    if (!s && /ought$/.test(w)) { s = w.replace(/ought$/, 'ocht'); src2 = '-ought → -ocht'; }
    if (!s && /^[^aeiou]*ou[^aeiou]+$/.test(w) && !/ough/.test(w)) { s = w.replace('ou', 'oo'); src2 = 'ou → oo (as in hoose)'; }
    if (!s && /old$/.test(w)) { s = w.replace(/old$/, 'auld'); src2 = '-old → -auld'; }
    if (!s && /all$/.test(w) && w.length <= 5) { s = w.replace(/all$/, 'aw'); src2 = '-all → -aw'; }
    if (!s && /s$/.test(w) && ET.SCOTS[w.slice(0, -1)]) { s = ET.SCOTS[w.slice(0, -1)] + 's'; src2 = 'word list + s'; }
    if (!s) return t.t + t.sp;
    if (s !== w) how.push([t.t, s, src2]);
    return (w === 'i' ? s : ET.caseLike(t.t, s)) + t.sp;
  }).join('');
  return { text: out, changes: how };
};
ET.fromScots = function (text) {
  text = String(text).replace(/\b(wi|an|o|gie|fa|ca|a|awa|lo)['’](?=\s|$|[,.;:!?])/gi, '$1');
  var how = [], toks = ET.tokens(text), out = toks.map(function (t, ti) {
    if (/^o$/i.test(t.t) && toks[ti + 1] && /^[,!]$/.test(toks[ti + 1].t)) return t.t + t.sp;
    if (t.t === 'A' && toks[ti + 1] && /^(am|wis|dinnae|cannae|didnae|winnae|wouldnae|ken|kent|will|wad|hae|dae|think|thocht|want|went|saw|said|telt|maun|can|could|shoud|niver|luve|like|wish|hope|gang|gaed|cam|see|heard|mind|ken't|doot)$/i.test(toks[ti + 1].t)) { how.push(['A', 'I']); return 'I' + t.sp; }
    if (!ET.isWord(t.t)) return t.t + t.sp;
    var w = t.t.toLowerCase().replace(/’/g, "'"), e = SCO_REV[w];
    if (!e && /nae$/.test(w) && w.length > 4) e = w.replace(/nae$/, "n't");
    if (!e && /in$/.test(w) && w.length > 4 && ET.D.cmu[w + 'g']) e = w + 'g';
    if (!e && /icht$/.test(w)) e = w.replace(/icht$/, 'ight');
    if (!e && /ocht$/.test(w)) e = w.replace(/ocht$/, 'ought');
    if (!e && L.dialects && L.dialects.Scots[w]) e = L.dialects.Scots[w][0][0];
    if (!e || e === w) return t.t + t.sp;
    how.push([t.t, e]); return ET.caseLike(t.t, e) + t.sp;
  }).join('');
  return { text: out, changes: how };
};
ET.SCOTS_TEXTS = [
  ['Robert Burns, "To a Mouse" (1785), first verse', 'Wee, sleekit, cow\'rin, tim\'rous beastie,\nO, what a panic\'s in thy breastie!\nThou need na start awa sae hasty,\nWi\' bickerin brattle!\nI wad be laith to rin an\' chase thee,\nWi\' murd\'rin pattle!'],
  ['Robert Burns, "Auld Lang Syne" (1788), chorus', 'For auld lang syne, my jo,\nFor auld lang syne,\nWe\'ll tak a cup o\' kindness yet,\nFor auld lang syne.']
];
ET.toYola = function (text) {
  var Y = (L.dialects && L.dialects.Yola) || {}, rev = {};
  Object.keys(Y).forEach(function (y) { Y[y][0].forEach(function (e) { if (!rev[e] || y.length < rev[e].length) rev[e] = y; }); });
  var how = [], out = ET.tokens(text).map(function (t) {
    if (!ET.isWord(t.t)) return t.t + t.sp;
    var w = t.t.toLowerCase(), y = rev[w];
    if (!y) return t.t + t.sp;
    how.push([t.t, y, Y[y][1].replace(/^M:/, 'Middle English ').replace(/^O:/, 'Old English ')]);
    return ET.caseLike(t.t, y) + t.sp;
  }).join('');
  return { text: out, changes: how };
};

/* ================================================================ secret slang and Australian English */
ET.SLANG = {
  cockney: { name: 'Cockney rhyming slang', when: 'London\'s East End, from about the 1840s', note: 'A word is replaced by a phrase that rhymes with it, and then the rhyming word is usually dropped: "use your loaf" (loaf of bread = head). Said to have started among market traders and the criminal underworld so that outsiders could not follow.', words: [['stairs', 'apples and pears'], ['phone', 'dog and bone'], ['feet', 'plates of meat'], ['wife', 'trouble and strife'], ['look', 'butcher\'s hook', 'butcher\'s'], ['mate', 'china plate', 'china'], ['head', 'loaf of bread', 'loaf'], ['road', 'frog and toad'], ['believe', 'Adam and Eve'], ['face', 'boat race'], ['eyes', 'mince pies', 'minces'], ['mouth', 'north and south'], ['lies', 'pork pies', 'porkies'], ['hair', 'Barnet Fair', 'barnet'], ['suit', 'whistle and flute', 'whistle'], ['thief', 'tea leaf'], ['talk', 'rabbit and pork', 'rabbit'], ['dead', 'brown bread'], ['teeth', 'Hampstead Heath', 'Hampsteads'], ['car', 'jam jar'], ['money', 'bees and honey', 'bees'], ['years', 'donkey\'s ears', 'donkey\'s'], ['clue', 'Scooby Doo', 'Scooby'], ['wig', 'syrup of figs', 'syrup'], ['Greek', 'bubble and squeak', 'bubble'], ['curry', 'Ruby Murray', 'Ruby'], ['alone', 'on your Tod Sloan', 'on your tod'], ['kids', 'saucepan lids', 'saucepans'], ['gloves', 'turtle doves', 'turtles'], ['boots', 'daisy roots', 'daisies'], ['sister', 'skin and blister'], ['tea', 'Rosie Lee', 'Rosie'], ['pub', 'rub-a-dub'], ['bed', 'Uncle Ned'], ['neck', 'Gregory Peck', 'Gregory'], ['stink', 'pen and ink'], ['word', 'dicky bird'], ['shoes', 'ones and twos'], ['street', 'field of wheat'], ['tale', 'Daily Mail'], ['nose', 'I suppose'], ['arms', 'chalk farms'], ['legs', 'Scotch eggs'], ['hat', 'tit for tat', 'titfer'], ['bread', 'Uncle Fred'], ['bottle', 'Aristotle', 'Aris'], ['sick', 'Tom and Dick'], ['wind', 'Pear and apple?', ''], ['beer', 'pig\'s ear'], ['cash', 'sausage and mash'], ['drink', 'tiddly wink'], ['girl', 'twist and twirl'], ['hand', 'German band'], ['knees', 'biscuits and cheese'], ['liar', 'holy friar'], ['shirt', 'Dicky dirt'], ['socks', 'almond rocks', 'almonds'], ['time', 'bird lime'], ['trouble', 'Barney Rubble', 'Barney'], ['walk', 'ball and chalk'], ['bloke', 'heap of coke'], ['sleep', 'Bo Peep'], ['pocket', 'sky rocket', 'sky'], ['friend', 'china plate', 'china'], ['phone', 'dog and bone', 'dog'], ['road', 'frog and toad', 'frog'], ['husband', 'old pot and pan', 'old pot'], ['dinner', 'Lilley and Skinner'], ['look', 'butcher\'s hook', 'butcher\'s']] },
  polari: { name: 'Polari', when: 'Britain, from the 1800s; at its height in the 1950s-60s', note: 'A secret language drawing on Italian, Romani, Yiddish, backslang and circus and theatre talk, used by performers, sailors and gay men at a time when homosexuality was a crime. It reached radio in the 1960s comedy "Round the Horne". Several words passed into everyday English: naff, camp, butch, zhoosh.', words: [['good', 'bona'], ['man', 'omee'], ['woman', 'palone'], ['look', 'vada'], ['legs', 'lallies'], ['face', 'eek'], ['hair', 'riah'], ['bad', 'cod'], ['pretty', 'dolly'], ['wonderful', 'fantabulosa'], ['toilet', 'khazi'], ['house', 'lattie'], ['no', 'nanti'], ['nothing', 'nanti'], ['run away', 'scarper'], ['walk', 'trolling'], ['nearby', 'ajax'], ['small', 'bijou'], ['policeman', 'charpering omee'], ['money', 'dinarly'], ['food', 'mangarie'], ['drink', 'bevvy'], ['glasses', 'ogle fakes'], ['eyes', 'ogles'], ['talk', 'cackle'], ['clothes', 'drag'], ['shoes', 'batts'], ['bed', 'letty'], ['young man', 'omee-palone?', ''], ['beer', 'beor'], ['dear', 'ducky'], ['tidy up', 'zhoosh'], ['one', 'una'], ['two', 'dooey'], ['three', 'tray'], ['four', 'quarter'], ['five', 'chinker'], ['six', 'say'], ['pay', 'parker'], ['shop', 'shush bag?', ''], ['stop it', 'nanti that'], ['water', 'acqua'], ['fight', 'barney'], ['masculine', 'butch'], ['effeminate', 'camp'], ['toilet', 'carsey'], ['young man', 'chicken'], ['nose', 'onk'], ['young', 'feely'], ['magazines', 'glossies'], ['dancer', 'hoofer'], ['word', 'lav'], ['fingers', 'luppers'], ['plain', 'meese'], ['ugly', 'meese'], ['teeth', 'pots'], ['dole money', 'national handbag'], ['make-up', 'slap'], ['makeup', 'slap'], ['trousers', 'strides'], ['arms', 'thews'], ['road', 'tober'], ['hands', 'lills'], ['tired', 'manky'], ['seven', 'setter'], ['eight', 'otter'], ['nine', 'nobber'], ['ten', 'daiture'], ['eleven', 'long dedger'], ['twelve', 'kenza'], ['policeman', 'sharpy'], ['money', 'gelt'], ['food', 'jarry'], ['drink', 'buvare'], ['face', 'ecaf'], ['nose', 'esong'], ['legs', 'lallies'], ['no', 'nish'], ['dear', 'duckie'], ['gossip', 'cackle'], ['wig', 'strillers?'], ['cigarette', 'vogue'], ['gin', 'vera'], ['mouth', 'screech'], ['hat', 'capella'], ['body', 'lucoddy'], ['police', 'Lily Law'], ['speak', 'palare'], ['feet', 'plates'], ['awful', 'naff'], ['terrible', 'naff'], ['nice', 'bona'], ['see', 'vada'], ['gay man', 'omee-palone'], ['handsome', 'bona'], ['lovely', 'bona'], ['go away', 'scarper'], ['walking', 'trolling'], ['wife', 'palone']] },
  cant: { name: 'Thieves\' cant', when: 'England, about 1530-1800', note: 'The secret language of beggars, rogues and thieves, written down by Thomas Harman in "A Caveat or Warening for Commen Cursetors" (1567) and in "A New Dictionary of the Terms Ancient and Modern of the Canting Crew" by "B. E." (about 1698). Shakespeare and Ben Jonson used it on stage.', words: [['good', 'bene'], ['drink', 'bouse'], ['man', 'cove'], ['woman', 'mort'], ['house', 'ken'], ['alehouse', 'bousing ken'], ['thief', 'prigger'], ['excellent', 'rum'], ['bad', 'queer'], ['night', 'darkmans'], ['day', 'lightmans'], ['cheese', 'cassan'], ['bread', 'pannam'], ['woods', 'ruffmans'], ['pocket', 'cly'], ['head', 'nab'], ['eyes', 'glaziers'], ['hat', 'nab-cheat'], ['hands', 'fambles'], ['shoes', 'stampers'], ['cloak', 'togeman'], ['hen', 'cackling cheat'], ['pig', 'grunting cheat'], ['sheep', 'bleating cheat'], ['horse', 'prancer'], ['steal', 'filch'], ['cutpurse', 'nip'], ['pickpocket', 'foist'], ['gentleman', 'gentry cove'], ['rob', 'mill'], ['look', 'toure'], ['open', 'dup'], ['kill', 'crash'], ['sleep', 'couch a hogshead'], ['money', 'lour'], ['constable', 'harmanbeck'], ['body', 'quarroms'], ['water', 'lag'], ['fool', 'cull'], ['devil', 'ruffian'], ['London', 'Rome-vile'], ['church', 'autem'], ['beggar', 'abram man'], ['girl', 'doxy'], ['clothes', 'duds'], ['fire', 'flick?', ''], ['go away', 'bing a waste'], ['meat', 'peck'], ['buttermilk', 'lap'], ['milk', 'lap'], ['gallows', 'nubbing cheat'], ['shirt', 'commission'], ['face', 'muns'], ['mouth', 'gan'], ['wine', 'rum bouse'], ['beer', 'bouse'], ['gold', 'ridge'], ['silver', 'wedge'], ['shilling', 'bob'], ['dog', 'bufe'], ['goose', 'Tib of the buttery'], ['duck', 'quacking cheat'], ['cow', 'lowing cheat'], ['bed', 'libbege'], ['town', 'vile'], ['prison', 'quier ken'], ['justice', 'quier cuffin'], ['magistrate', 'quier cuffin'], ['friend', 'cull'], ['eat', 'peck']] },
  backslang: { name: 'Back slang', when: 'London\'s street markets, from the 1840s', note: 'The costermongers (barrow traders) of Victorian London said their words backwards so customers could not follow: boy became yob, police ecilop, old woman delo nammow. John Camden Hotten printed a glossary in his Slang Dictionary (1859-1874). "Yob" passed into ordinary English. Words not in the glossary are simply spelled backwards, as the costers did.', words: [['boy', 'yob'], ['police', 'ecilop'], ['man', 'nam'], ['woman', 'namow'], ['old', 'delo'], ['good', 'doog'], ['bad', 'dab'], ['look', 'cool'], ['penny', 'yennep'], ['pot', 'top'], ['beer', 'reeb'], ['no', 'on'], ['yes', 'sey'], ['market', 'tekram'], ['fish', 'shif'], ['money', 'yenom']] },
  flash: { name: 'Flash language (convict Australia)', when: 'New South Wales, 1810s-1840s', note: 'The slang of London\'s criminal underworld, carried to Australia by the convicts. James Hardy Vaux, three times transported, wrote "A Vocabulary of the Flash Language" at the Newcastle penal settlement in 1812: the first dictionary compiled in Australia. A few words, such as swag and plant, became ordinary Australian English.', words: [['house', 'crib'], ['head', 'nob'], ['stolen goods', 'swag'], ['hide', 'plant'], ['man', 'cove'], ['friend', 'pal'], ['inform on', 'peach'], ['child', 'kid'], ['handkerchief', 'fogle'], ['watch', 'ticker'], ['magistrate', 'beak'], ['informer', 'nose'], ['transported', 'lagged'], ['knowing', 'flash'], ['horse', 'prad'], ['counterfeit money', 'smash'], ['money', 'blunt'], ['pocket', 'cly'], ['coat', 'benjamin'], ['shoes', 'crabs'], ['gaol', 'quod'], ['policeman', 'trap'], ['steal', 'nail'], ['run away', 'bolt'], ['good', 'bang up'], ['fool', 'flat'], ['hang', 'scrag'], ['face', 'dial'], ['sleep', 'doss'], ['look', 'tout'], ['eyes', 'ogles'], ['hand', 'daddle'], ['ring', 'fawney'], ['hat', 'tile'], ['trousers', 'kicks'], ['pocketbook', 'reader'], ['wallet', 'reader'], ['gold', 'ridge'], ['silver', 'wedge'], ['shilling', 'bob'], ['gin', 'blue ruin'], ['drink', 'lush'], ['drunk', 'lushy'], ['food', 'grub'], ['bread', 'pannum'], ['die', 'croak'], ['woman', 'blowen'], ['girl', 'blowen'], ['lie', 'gammon'], ['nonsense', 'gammon'], ['aware', 'fly'], ['clever', 'fly'], ['fight', 'mill'], ['crime', 'lay'], ['thief', 'prig'], ['police', 'traps'], ['judge', 'beak']] }
};
Object.keys(ET.SLANG).forEach(function (k) { var seen = {}; ET.SLANG[k].words = ET.SLANG[k].words.filter(function (x) { var key = x[0] + '|' + x[1]; if (/\?/.test(x[1]) || x[2] === '' || seen[key]) return false; seen[key] = 1; return true; }).filter(function (x, i, a) { return a.findIndex(function (y) { return y[0] === x[0]; }) === i || !/^(look|phone|road|friend)$/.test(x[0]); }); });
function backword(w) { var r = w.toLowerCase().split('').reverse().join(''); if (/^[^aeiou]{3,}/.test(r)) r = r.replace(/^([^aeiou])/, '$1e'); return r; }
ET.slang = function (text, which, dir) {
  var S = ET.SLANG[which], how = [], s = String(text);
  if (which === 'backslang') {
    var r0 = ET.slang(text, 'backslang_list', dir), out = ET.tokens(r0.text).map(function (t, i) {
      if (!ET.isWord(t.t) || t.t.length < 2 || (dir === 'to' && FUNC.indexOf(t.t.toLowerCase()) >= 0)) return t.t + t.sp;
      if (r0.done && r0.done[t.t.toLowerCase()]) return t.t + t.sp;
      if (dir === 'to') { var b = backword(t.t); how.push([t.t, b, 'spelled backwards']); return ET.caseLike(t.t, b) + t.sp; }
      if (ET.D.cmu && ET.D.cmu[t.t.toLowerCase()]) return t.t + t.sp;
      var f = t.t.toLowerCase().split('').reverse().join(''), f2 = f.replace(/^([^aeiou])e(?=[^aeiou])/, '$1');
      var e = ET.D.cmu && ET.D.cmu[f] ? f : ET.D.cmu && ET.D.cmu[f2] ? f2 : null; if (!e) return t.t + t.sp; how.push([t.t, e, 'read backwards']); return ET.caseLike(t.t, e) + t.sp;
    }).join('');
    return { text: out, changes: r0.changes.concat(how) };
  }
  if (which === 'backslang_list') S = ET.SLANG.backslang;
  if (dir === 'to') {
    var list = S.words.slice().sort(function (a, b) { return b[0].length - a[0].length; }), used = {};
    list.forEach(function (x) {
      if (used[x[0]]) return;
      // the word itself, and for a single word its plural, past and -ing forms (wives, talked, talking)
      var forms = [[x[0], x[1]]];
      if (x[0].indexOf(' ') < 0) { [['pl', 'pl'], ['past', 'past'], ['ing', 'ing']].forEach(function (f) { var a = ET.inflect(x[0], f[0]), parts = (x[2] && f[0] !== 'pl' ? x[2] : x[1]).split(' '); if (a === x[0]) return; var i = f[0] === 'pl' ? parts.length - 1 : 0; if (/'s$/.test(parts[i])) return; parts[i] = ET.inflect(parts[i], f[0]); forms.push([a, parts.join(' ')]); }); if (x[0] === 'wife') forms.push(['wives', x[1].replace(/strife$/, 'strifes')]); }
      forms.forEach(function (fm) { var re = new RegExp('\\b' + fm[0].replace(/ /g, '\\s+') + '\\b', 'gi'); if (re.test(s)) { used[x[0]] = 1; s = s.replace(re, function (m) { how.push([m, fm[1]]); return '\u0001' + ET.caseLike(m, fm[1]) + '\u0002'; }); } });
    });
    var done = {}; s.replace(/\u0001([^\u0002]*)\u0002/g, function (m, w) { w.toLowerCase().split(/\s+/).forEach(function (x) { done[x] = 1; }); });
    s = s.replace(/\u0001([^\u0002]*)\u0002/g, '$1');
    return { text: s, changes: how, done: done };
  } else {
    var list2 = []; S.words.forEach(function (x) { list2.push([x[1], x[0]]); if (x[2]) list2.push([x[2], x[0]]); });
    var seen2 = {}; list2 = list2.filter(function (x) { var k2 = x[0].toLowerCase(); if (seen2[k2]) return false; seen2[k2] = 1; return true; });
    list2.sort(function (a, b) { return b[0].length - a[0].length; });
    list2.forEach(function (x) { var re = new RegExp('\\b' + x[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+') + '\\b', 'gi'); s = s.replace(re, function (m) { how.push([m, x[1]]); return '\u0001' + ET.caseLike(m, x[1]) + '\u0002'; }); });
    var done2 = {}; s.replace(/\u0001([^\u0002]*)\u0002/g, function (m, w) { w.toLowerCase().split(/\s+/).forEach(function (x) { done2[x] = 1; }); });
    s = s.replace(/[\u0001\u0002]/g, '');
    return { text: s, changes: how, done: done2 };
  }
  return { text: s, changes: how };
};
ET.AUSSIE = [
  ['kangaroo', 'Guugu Yimithirr gangurru, recorded by James Cook\'s party at the Endeavour River in 1770', '1770', 'Aboriginal language'],
  ['boomerang', 'Dharug (Sydney) language', '1820s', 'Aboriginal language'],
  ['koala', 'Dharug gula', '1800s', 'Aboriginal language'],
  ['billabong', 'Wiradjuri bilabaŋ, a watercourse that runs only after rain', '1830s', 'Aboriginal language'],
  ['dingo', 'Dharug din-go, a tame dog', '1789', 'Aboriginal language'],
  ['wombat', 'Dharug wambad', '1798', 'Aboriginal language'],
  ['yakka', 'Yagara (Brisbane) yaga, work', '1840s', 'Aboriginal language'],
  ['cooee', 'Dharug call, used to call across the bush', '1790', 'Aboriginal language'],
  ['swag', 'convict flash language: a thief\'s bundle of loot, then a bushman\'s bedroll', '1810s', 'convict flash'],
  ['swagman', 'a man who carried his swag from job to job', '1860s', 'colonial'],
  ['bushranger', 'an escaped convict or outlaw living in the bush', '1800s', 'colonial'],
  ['squatter', 'someone who took up Crown land without title, later a wealthy grazier', '1820s', 'colonial'],
  ['outback', 'the back country beyond the settled districts', '1860s', 'colonial'],
  ['sundowner', 'a swagman who turned up at sundown, too late to work but in time for a meal', '1860s', 'colonial'],
  ['tucker', 'food: possibly from English dialect "tuck", to eat heartily', '1850s', 'British dialect'],
  ['billy', 'a tin can for boiling water over a fire', '1830s', 'origin uncertain'],
  ['damper', 'bush bread baked in the ashes', '1820s', 'British dialect'],
  ['larrikin', 'a young hooligan, later a cheeky rebel: possibly from English dialect "larrikin"', '1860s', 'British dialect'],
  ['dinkum', 'honest, genuine: English Midlands dialect "dinkum", hard work', '1880s', 'British dialect'],
  ['cobber', 'a friend: possibly Suffolk dialect "cob", to take a liking to', '1890s', 'British dialect'],
  ['digger', 'a gold miner, then an Australian soldier (Gallipoli and the Western Front)', '1850s / 1916', 'colonial'],
  ['brumby', 'a wild horse: origin disputed', '1870s', 'origin uncertain'],
  ['jumbuck', 'a sheep: origin uncertain', '1820s', 'origin uncertain'],
  ['bonzer', 'excellent: origin uncertain', '1900s', 'origin uncertain'],
  ['sheila', 'a woman: from the Irish name Síle (Sheila)', '1830s', 'Irish'],
  ['chook', 'a chicken: from English dialect "chuck"', '1850s', 'British dialect'],
  ['dunny', 'an outside toilet: from British dialect "dunnekin"', '1930s', 'British dialect'],
  ['ute', 'utility vehicle: the coupé utility designed at Ford Geelong in 1934', '1940s', 'Australian'],
  ['fair go', 'a fair chance, the Australian ideal', '1880s', 'Australian'],
  ['mate', 'a companion: mateship, in the bush and at war', '1800s+', 'British'],
  ['walkabout', 'Aboriginal Pidgin: a journey into the bush', '1820s', 'Aboriginal Pidgin'],
  ['humpy', 'Yagara ngumbi: a bark shelter', '1840s', 'Aboriginal language'],
  ['barramundi', 'possibly from a Queensland Aboriginal language', '1890s', 'Aboriginal language'],
  ['willy-willy', 'a dust storm or whirlwind: from Yindjibarndi or Wemba-Wemba', '1890s', 'Aboriginal language']
];
ET.FINGALLIAN = 'Fingallian was an English dialect spoken in Fingal, north of Dublin, from the Middle Ages until the mid-1800s. Like Yola in Wexford, it came from the English of the Anglo-Norman settlers of the 1100s and was cut off from England for centuries. Very little was written down: a few songs and a satirical poem, "Purgatorium Hibernicum" (about 1670), survive, too few for the studio to translate from.';
ET.YOLA_NOTE = 'Yola ("old") was spoken in the baronies of Forth and Bargy in County Wexford, Ireland, by descendants of the Anglo-Norman settlers who came from 1169. It kept many Middle English words and sounds (v for f, z for s, ee for long a) until it died out in the mid-1800s. Most of what survives is in Jacob Poole\'s glossary, published in 1867 by William Barnes, the same Dorset scholar who championed Anglish. Here each Yola word is matched to modern English through the Middle English word they both come from.';


/* ================================================================ version 1.1.1: every variety in the main translator */
var ANG_REV = null;
ET.fromAnglish = function (text) {
  if (!ANG_REV) {
    // only words that would not be read as ordinary English: coined words, and the studio's own first choices
    ANG_REV = {}; var A = L.anglish || {}, COMMONPICK = { right: 1, other: 1, one: 1, own: 1, good: 1, give: 1, do: 1, as: 1, for: 1, only: 1, way: 1, land: 1, back: 1, deal: 1, light: 1, clean: 1, word: 1, first: 1, last: 1, help: 1, man: 1, shape: 1, whole: 1, feel: 1, ask: 1, begin: 1, wish: 1, answer: 1, meal: 1, kind: 1, even: 1, mind: 1, true: 1, big: 1, open: 1, town: 1, work: 1, while: 1, sight: 1, speed: 1, worth: 1, spare: 1, tale: 1, might: 1, fit: 1, stir: 1, truly: 1, indeed: 1, likely: 1, alike: 1, everyday: 1, nearby: 1, main: 1, hidden: 1, bunch: 1, field: 1, thought: 1, deed: 1, craft: 1, strength: 1, learning: 1, outcome: 1, output: 1, steward: 1, fellow: 1, tide: 1, hap: 1, back: 1, lovely: 1, breath: 1, stream: 1, shift: 1, setup: 1, someone: 1, gathering: 1, business: 1, steer: 1, log: 1, witness: 1, bide: 1, owing: 1, weighty: 1, fore: 1, sundry: 0 };
    Object.keys(ET.ANGLISH_PICK).forEach(function (e) { var w = ET.ANGLISH_PICK[e]; if (w.indexOf(' ') < 0 && !COMMONPICK[w] && !ANG_REV[w]) ANG_REV[w] = e; });
    Object.keys(A).forEach(function (e) { A[e][1].concat(A[e][2]).forEach(function (w) { if (w.indexOf(' ') < 0 && !(ET.D.cmu && ET.D.cmu[w]) && !ANG_REV[w]) ANG_REV[w] = e; }); });
    ANG_REV.folk = 'people'; ANG_REV.kin = 'family'; ANG_REV.lore = 'science'; ANG_REV.watchmen = 'police'; ANG_REV.leadership = 'government'; ANG_REV.fairness = 'justice';
  }
  var PH = [[/\bmade known\b/gi, 'announced'], [/\bmake known\b/gi, 'announce'], [/\bcalled for\b/gi, 'demanded'], [/\bcall for\b/gi, 'demand'], [/\bmake clear\b/gi, 'explain'], [/\bbring about\b/gi, 'cause'], [/\btake in\b/gi, 'include']];
  PH.forEach(function (p) { text = String(text).replace(p[0], function (m) { return ET.caseLike(m, p[1]); }); });
  var how = [], out = ET.tokens(text).map(function (t) {
    if (!ET.isWord(t.t)) return t.t + t.sp;
    var w = t.t.toLowerCase(), e = ANG_REV[w], f = 'base';
    if (!e) { var an = ET.analyze(w); for (var i = 0; i < an.length && !e; i++) if (ANG_REV[an[i].lemma]) { e = ANG_REV[an[i].lemma]; f = an[i].f; } }
    if (!e) return t.t + t.sp;
    var r = f === 'base' ? e : ET.inflect(e, f === '3sg' && /^(people|police)$/.test(e) ? 'base' : f);
    how.push([t.t, r, 'Anglish wordbook']); return ET.caseLike(t.t, r) + t.sp;
  }).join('');
  return { text: out, changes: how };
};
ET.toBasic = function (text) {
  var how = [], out = ET.tokens(text).map(function (t) {
    if (!ET.isWord(t.t)) return t.t + t.sp;
    var w = t.t.toLowerCase(), an = ET.analyze(w), hit = null;
    for (var i = 0; i < an.length && !hit; i++) { var sw = ET.BASIC_SWAP[an[i].lemma]; if (sw && sw !== an[i].lemma) hit = { s: sw, f: an[i].f }; }
    if (!hit) return t.t + t.sp;
    var parts = hit.s.split(' '); if (hit.f !== 'base' && /^(past|pp|ing|3sg)$/.test(hit.f)) parts[0] = ET.inflect(parts[0], hit.f); else if (hit.f === 'pl') parts[parts.length - 1] = ET.inflect(parts[parts.length - 1], 'pl');
    var r = parts.join(' '); how.push([t.t, r, 'Basic English way to say it']); return ET.caseLike(t.t, r) + t.sp;
  }).join('');
  return { text: out, changes: how };
};
var SSB_BACK = null;
ET.unrespell = function (text) {
  if (!SSB_BACK) { SSB_BACK = {}; Object.keys(ET.SSB_FROM).forEach(function (k) { var v = ET.SSB_FROM[k]; if (v !== k && !SSB_BACK[v]) SSB_BACK[v] = k; }); }
  var how = [], out = ET.tokens(text).map(function (t) {
    if (!ET.isWord(t.t)) return t.t + t.sp;
    var w = t.t.toLowerCase(), r = SSB_BACK[w];
    if (!r && /or(s|ed|ing)?$/.test(w) && !ET.D.cmu[w.replace(/or(s|ed|ing)?$/, 'our$1')] === false) r = null;
    if (!r && /([a-z])or(s|ed|ing|ite|able)?$/.test(w)) { var b = w.replace(/or(s|ed|ing|ite|able)?$/, 'our$1'); if (SSB_BACK[w.replace(/(s|ed|ing|ite|able)$/, '')]) r = SSB_BACK[w.replace(/(s|ed|ing|ite|able)$/, '')] + (w.match(/(s|ed|ing|ite|able)$/) || [''])[0]; }
    if (!r && /iz(e|ed|es|ing|ation)$/.test(w)) r = w.replace(/iz(e|ed|es|ing|ation)$/, 'is$1');
    if (!r) return t.t + t.sp;
    how.push([t.t, r, 'British spelling']); return ET.caseLike(t.t, r) + t.sp;
  }).join('');
  return { text: out, changes: how };
};
function slangVar(k) { return { to: function (s) { return ET.slang(s, k, 'to'); }, from: function (s) { return ET.slang(s, k, 'from'); } }; }
function yolaFrom(text) { var Y = (L.dialects && L.dialects.Yola) || {}, how = [], out = ET.tokens(text).map(function (t) { var y = Y[t.t.toLowerCase()]; if (ET.isWord(t.t) && y) { how.push([t.t, y[0][0], y[1].replace(/^M:/, 'through Middle English ').replace(/^O:/, 'through Old English ')]); return ET.caseLike(t.t, y[0][0]) + t.sp; } return t.t + t.sp; }).join(''); return { text: out, changes: how }; }
ET.VARIETIES = {
  anglish: { name: 'Anglish', to: function (s) { var r = ET.anglish(s); return { text: r.text, changes: r.words.filter(function (w) { return w.kind === 'attested' || w.kind === 'coined'; }).map(function (w) { return [w.w, w.out, w.kind === 'coined' ? 'coined Anglish word' : 'Anglish wordbook (' + ET.ORIGIN[w.o.c].short + ' word replaced)']; }) }; }, from: ET.fromAnglish },
  scots: { name: 'Scots', to: ET.toScots, from: ET.fromScots },
  yola: { name: 'Yola', to: ET.toYola, from: yolaFrom },
  cockney: Object.assign({ name: 'Cockney rhyming slang' }, slangVar('cockney')),
  polari: Object.assign({ name: 'Polari' }, slangVar('polari')),
  cant: Object.assign({ name: 'Thieves\' cant' }, slangVar('cant')),
  flash: Object.assign({ name: 'Convict flash' }, slangVar('flash')),
  backslang: Object.assign({ name: 'Back slang' }, slangVar('backslang')),
  basic: { name: 'Basic English', to: ET.toBasic, from: function (s) { return { text: s, changes: [] }; } },
  shavian: { name: 'Shavian', to: function (s) { var r = ET.toAlphabet(s, 'shavian'); return { text: r.text, changes: r.missing.map(function (m) { return [m, m, 'not in the pronouncing dictionary']; }), alpha: true }; }, from: function (s) { var r = ET.fromAlphabet(s, 'shavian'); return { text: r.text, changes: [] }; } },
  deseret: { name: 'Deseret', to: function (s) { var r = ET.toAlphabet(s, 'deseret'); return { text: r.text, changes: r.missing.map(function (m) { return [m, m, 'not in the pronouncing dictionary']; }), alpha: true }; }, from: function (s) { var r = ET.fromAlphabet(s, 'deseret'); return { text: r.text, changes: [] }; } },
  webster: { name: 'American spelling', to: function (s) { var r = ET.respell(s, 'webster'); return { text: r.text, changes: r.changes.map(function (c) { return [c[0], c[1], 'Webster\'s spelling']; }) }; }, from: ET.unrespell },
  ssb: { name: 'Simplified spelling (1906)', to: function (s) { var r = ET.respell(s, 'ssb'); return { text: r.text, changes: r.changes.map(function (c) { return [c[0], c[1], 'Simplified Spelling Board, 1906']; }) }; }, from: ET.unrespell }
};
/* any of the four periods or the varieties to any other, going through modern English */
ET.translateAny = function (src, from, to, opt) {
  var P = { mod: 1, eme: 1, me: 1, oe: 1 };
  if (P[from] && P[to]) return ET.translate(src, from, to, opt);
  var steps = [], words = [], mod = src, first = null;
  if (P[from]) { if (from !== 'mod') { first = ET.translate(src, from, 'mod', opt); mod = first.text; steps.push('modern English'); } }
  else { var a = ET.VARIETIES[from].from(src); mod = a.text; words = words.concat(a.changes); }
  var text = mod, last = null, alpha = false;
  if (P[to]) { if (to !== 'mod') { last = ET.translate(mod, 'mod', to, opt); text = last.text; } if (!P[from]) steps.push('modern English'); }
  else { var b = ET.VARIETIES[to].to(mod); text = b.text; words = words.concat(b.changes); alpha = !!b.alpha; if (P[from] && from !== 'mod') steps.length = 1; }
  var base = last || first;
  return { text: text, from: from, to: to, variety: true, alpha: alpha, changes: words, inner: base, via: (P[from] && from !== 'mod') || (!P[from] && P[to] && to !== 'mod') || (!P[from] && !P[to]) ? mod : '' };
};

if (typeof module !== 'undefined') module.exports = ET;
})(typeof window !== 'undefined' ? window : globalThis);
