"""English Through Time Studio 1.1 - by Larry Dalton
Scots and Yola words matched to modern English through their shared Middle English (or Old English) ancestor,
from etymology-db (Wiktionary, CC BY-SA). Writes src/app/data/dialects.json."""
import csv, gzip, json, sys, os, re, collections
SRC = sys.argv[1] if len(sys.argv) > 1 else 'sources/etymology.csv.gz'
APP = os.path.join(os.path.dirname(__file__), '..', 'src', 'app')
first = {}   # (lang, term) -> (rlang, rterm) first inherited ancestor (ME preferred, else OE)
cmu = set(l.split('\t')[0] for l in open(os.path.join(APP, 'data', 'cmu.tsv'), encoding='utf-8'))
with gzip.open(SRC, 'rt', encoding='utf-8') as f:
    r = csv.reader(f); next(r)
    for row in r:
        lang, term, rel, rlang, rterm = row[1], row[2], row[3], row[5], row[6]
        if lang not in ('English', 'Scots', 'Yola') or rel not in ('inherited_from', 'derived_from'): continue
        if rlang not in ('Middle English', 'Old English'): continue
        k = (lang, term)
        if k in first and first[k][0] == 'Middle English': continue
        if k in first and rlang == 'Old English': continue
        first[k] = (rlang, rterm)
eng = collections.defaultdict(list)
for (lang, term), anc in first.items():
    if lang == 'English' and term in cmu and re.fullmatch(r"[a-z]+", term): eng[anc].append(term)
out = {}
for lang in ('Scots', 'Yola'):
    pairs = {}
    for (l, term), anc in first.items():
        if l != lang or not re.fullmatch(r"[a-zA-Z'āēīōūàèéìòù-]+", term) or term[0].isupper(): continue
        es = sorted(eng.get(anc, []), key=len)[:3]
        if es and es[0] != term or (es and lang == 'Yola'):
            pairs[term] = [es, anc[0][0] + ':' + anc[1]]
    out[lang] = pairs
    print(lang, len(pairs), list(pairs.items())[:12])
json.dump(out, open(os.path.join(APP, 'data', 'dialects.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
