"""English Through Time Studio 1.1 - by Larry Dalton
Anglish wordbook from the Anglish Moot's English Wordbook (anglish.fandom.com, CC BY-SA), as scraped by
github.com/trosel/English-to-Anglish-Dictionary (dictionary.json in sources/). Writes src/app/data/anglish.json:
{english: [class, [attested words], [coined words]]}."""
import json, os, re, sys
from wordfreq import zipf_frequency
SRC = sys.argv[1] if len(sys.argv) > 1 else 'sources/anglish-dictionary.json'
APP = os.path.join(os.path.dirname(__file__), '..', 'src', 'app')
d = json.load(open(SRC, encoding='utf-8'))
def split(s):
    s = re.sub(r'\([^)]*\)|\[[^\]]*\]', '', s or '')
    out = []
    for p in re.split(r'[,;/]', s):
        p = p.strip().strip('.').strip()
        if not p or p == '-' or len(p) > 30 or not re.fullmatch(r"[A-Za-z' -]+", p): continue
        if p.lower() not in out: out.append(p.lower())
    return out[:6]
out = {}
for k, v in d.items():
    key = k.strip().lower()
    if not re.fullmatch(r"[a-z' -]+", key): continue
    a, u = split(v.get('attested')), split(v.get('unattested'))
    if not a and not u: continue
    a = [x for x in a if x != key]; u = [x for x in u if x != key]
    if not a and not u: continue
    out[key] = [v.get('class', ''), a, u]
json.dump(out, open(os.path.join(APP, 'data', 'anglish.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), sum(1 for v in out.values() if v[1]), [ (k, out[k]) for k in ['science', 'government', 'vocabulary', 'telephone', 'people', 'very', 'because', 'beautiful', 'animal'] if k in out])
