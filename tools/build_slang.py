"""English Through Time Studio 1.1.1 - by Larry Dalton
Slang word lists from public-domain glossaries (Project Gutenberg texts, mirrored by GITenberg on GitHub), in sources/slang:
  hotten-42108.txt         J. C. Hotten, The Slang Dictionary (1874): Glossaries of the Rhyming Slang and the Back Slang
  vaux-73187.txt           J. H. Vaux, A Vocabulary of the Flash Language (written 1812, in his Memoirs, 1819)
  canting-crew-75897.txt   B. E., A New Dictionary of the Canting Crew (c. 1698): entries marked c. (cant)
  grose-5402.txt           F. Grose, 1811 Dictionary of the Vulgar Tongue: entries marked Cant
Only entries with a short plain gloss (one to three words) are kept, so each can be used as a word-for-word swap.
Writes src/app/data/slang.json: {list: [[english, slang, source], ...]}."""
import re, json, os
S = os.path.join(os.path.dirname(__file__), '..', 'sources', 'slang'); APP = os.path.join(os.path.dirname(__file__), '..', 'src', 'app')
FUNC = set('a an the and or but if of to in on at by for with from up down out over under into as so than then that this these those there here where when what which who i me my we us our you your he him his she her it its they them their be am is are was were been have has had do does did not no go goes went come came get got make made put take took one two'.split())
BAD = re.compile(r'\b(see|same|ditto|also|cant|slang|vulgar|term|name|cited|word|one who|that|which|whose|used)\b', re.I)
def gloss(d):
    d = re.sub(r'[_~*]', '', d).strip()
    d = re.split(r'[.;:—(\[]|,\s*(?:or|also|and)\b|--', d)[0].strip().strip(',').strip()
    d = re.sub(r'^(a|an|the|to)\s+', '', d, flags=re.I).strip().lower()
    if d.startswith('or ') or d.startswith('and '): return None
    ws = d.split()
    if all(w in FUNC for w in ws) or ws[0] in ('to', 'go', 'went', 'come', 'get', 'make', 'put', 'be') or len(d) < 3: return None
    if not d or BAD.search(d) or not re.fullmatch(r"[a-z' -]+", d) or len(d.split()) > 3: return None
    return d
def clean(t):
    t = re.sub(r'[_~*]', '', t).strip().strip(',').strip()
    if not t or len(t.split()) > 5 or not re.fullmatch(r"[A-Za-z’' ,.-]+", t): return None
    return t.replace('’', "'")
out = {'cockney': [], 'flash': [], 'cant': [], 'backslang': []}
# rhyming slang
txt = open(os.path.join(S, 'hotten-42108.txt'), encoding='utf-8').read()
part = txt[txt.index('GLOSSARY OF THE RHYMING SLANG.\n'):]
part = part[:part.index('\n\n\n\n') if '\n\n\n\n' in part[40:] else len(part)]
for m in re.finditer(r'~([^~]+)~,\s*([^\n]+(?:\n[^\n~]+)*)', part):
    s, g = clean(m.group(1)), gloss(m.group(2))
    if s and g: out['cockney'].append([g, s.lower() if not re.match(r'[A-Z][a-z]+ [A-Z]', s) else s, 'Hotten 1874'])
# back slang (Hotten 1874)
part = txt[txt.index('GLOSSARY OF THE BACK SLANG.\n'):txt.index('THE RHYMING SLANG.\n')]
for m in re.finditer(r'~([^~]+)~,\s*([^\n]+(?:\n[^\n~]+)*)', part):
    s2 = clean(m.group(1)); g = gloss(re.sub(r'^“[^”]*”,?\s*', '', m.group(2).replace('“', '').replace('”', '')))
    if s2 and g: out['backslang'].append([g, s2.lower(), 'Hotten 1874'])
# flash
txt = open(os.path.join(S, 'vaux-73187.txt'), encoding='utf-8').read()
part = txt[txt.index('A VOCABULARY OF THE FLASH LANGUAGE.'):]
end = re.search(r'\n\s*FINIS|\n\s*THE END|\*\*\* END', part); part = part[:end.start()] if end else part
for blk in part.split('\n\n'):
    b = ' '.join(blk.split())
    m = re.match(r"([A-Z][A-Z’' -]+[A-Z])(?:,| or [A-Z’' -]+,)\s+(.+)", b)
    if not m: continue
    s, g = clean(m.group(1)), gloss(m.group(2))
    if s and g: out['flash'].append([g, s.lower(), 'Vaux 1812'])
# cant: B.E. then Grose
txt = open(os.path.join(S, 'canting-crew-75897.txt'), encoding='utf-8').read()
for blk in txt.split('\n\n'):
    b = ' '.join(blk.split())
    for m in re.finditer(r"_([^_]{2,40})_,\s*c\.\s+([^_]+?)(?=\s_[A-Z]|$)", b):
        s, g = clean(m.group(1)), gloss(m.group(2))
        if s and g: out['cant'].append([g, s.lower().replace('-', ' '), 'B. E. c. 1698'])
txt = open(os.path.join(S, 'grose-5402.txt'), encoding='utf-8').read()
for blk in txt.split('\n\n'):
    b = ' '.join(blk.split())
    m = re.match(r"([A-Z][A-Z’' -]+[A-Z])\.\s+(.+?)\s+Cant\.?$", b, re.I)
    if not m: continue
    s, g = clean(m.group(1)), gloss(m.group(2))
    if s and g: out['cant'].append([g, s.lower(), 'Grose 1811'])
for k in out:
    seen = set(); keep = []
    for e in out[k]:
        key = (e[0], e[1])
        if key in seen or e[0] == e[1].lower(): continue
        seen.add(key); keep.append(e)
    out[k] = keep
json.dump(out, open(os.path.join(APP, 'data', 'slang.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
for k, v in out.items(): print(k, len(v), v[:25])
