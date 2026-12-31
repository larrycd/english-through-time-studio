"""English Through Time Studio 1.1 - by Larry Dalton
Builds src/app/data/origins.json from etymology-db (Wiktionary-derived, CC BY-SA; github.com/droher/etymology-db,
release 2023-12, etymology.csv.gz in sources/) for the English words in CMUdict."""
import csv, gzip, json, sys, os, re, collections
from wordfreq import zipf_frequency
SRC = sys.argv[1] if len(sys.argv) > 1 else 'sources/etymology.csv.gz'
APP = os.path.join(os.path.dirname(__file__), '..', 'src', 'app')
PARENT = {'inherited_from': 0, 'borrowed_from': 1, 'learned_borrowing_from': 1, 'semi_learned_borrowing_from': 1, 'unadapted_borrowing_from': 1,
          'orthographic_borrowing_from': 1, 'derived_from': 2, 'calque_of': 3, 'back-formation_from': 4, 'clipping_of': 4, 'abbreviation_of': 5}
PARTS = {'has_prefix', 'has_suffix', 'has_affix', 'compound_of', 'has_confix', 'has_root', 'blend_of'}
name = {}; par = collections.defaultdict(list); parts = collections.defaultdict(list); byterm = collections.defaultdict(list); kids = collections.defaultdict(list)
with gzip.open(SRC, 'rt', encoding='utf-8') as f:
    r = csv.reader(f); next(r)
    for row in r:
        tid, lang, term, rel, rid, rlang, rterm, pos = row[0], row[1], row[2], row[3], row[4], row[5], row[6], row[7]
        name[tid] = (lang, term)
        if rid: name.setdefault(rid, (rlang, rterm))
        if lang == 'English': byterm[term].append(tid)
        if rel in PARENT and rid:
            par[tid].append((PARENT[rel], len(par[tid]), rel, rid)); kids[rid].append((tid, rel))
        elif rel in PARTS and rid:
            parts[tid].append((int(pos or 0), rid))
for k in parts: parts[k].sort()
NATIVE = {'Old English', 'Proto-West Germanic', 'Proto-Germanic', 'Proto-Indo-European', 'Middle English', 'English'}
def cls(lang):
    if lang in ('Old English', 'Proto-West Germanic', 'Proto-Germanic', 'Proto-Indo-European'): return 'G'
    if lang in ('Old Norse', 'Old Danish', 'Old Swedish', 'Norn', 'Old Norwegian', 'Old East Norse', 'Old West Norse') or 'Norse' in lang: return 'N'
    if 'French' in lang or lang in ('Anglo-Norman', 'Old Northern French', 'Picard', 'Norman', 'Old Occitan'): return 'F'
    if 'Latin' in lang: return 'L'
    if 'Greek' in lang: return 'K'
    if lang in ('Middle Dutch', 'Dutch', 'Middle Low German', 'Low German', 'Old Dutch', 'Flemish', 'Afrikaans'): return 'D'
    if lang in ('German', 'Middle High German', 'Old High German', 'Yiddish', 'Swedish', 'Danish', 'Norwegian', 'Icelandic', 'Old Frisian', 'West Frisian', 'Gothic', 'Scots'): return 'H'
    return 'O'
def chain(tid, depth=0, seen=None):
    # Wiktionary lists the ancestry on the word itself, in order (Middle English, Old English, Proto-Germanic...).
    # A later Middle English entry, or a language already seen, starts another etymology (another sense): stop there.
    out = []; langs = set(); cur = tid; seen = set()
    while cur in par and cur not in seen and len(out) < 10:
        seen.add(cur); nxt = None
        for p in par[cur]:
            l = name[p[3]][0]
            if l in langs or (out and l in ('English', 'Middle English')): break
            langs.add(l); out.append((p[2], p[3])); nxt = p[3]
        if nxt is None or nxt == cur: break
        cur = nxt
    return out
def origin(tid, depth=0):
    ch = chain(tid)
    for rel, rid in ch:
        lang = name[rid][0]
        if lang in ('English', 'Middle English'):
            continue
        c = cls(lang)
        if c == 'G' and rel != 'inherited_from' and lang == 'Proto-Indo-European':
            continue
        return c, lang, ch
    # no foreign step: Middle English with inherited chain ending in ME means unknown; use parts
    if ch and name[ch[-1][1]][0] == 'Middle English' and depth < 2:
        o = origin(ch[-1][1], depth + 1)
        if o[0] != '?': return o[0], o[1], ch + o[2]
    if depth < 2 and tid in parts:
        # judge a compound or derived word by its stems, not by affixes such as -al or -tion (whose own entries can mislead)
        stems = [rid for _, rid in parts[tid][:4] if name[rid][0] in ('English', 'Middle English', 'Old English') and not name[rid][1].startswith('-') and not name[rid][1].endswith('-') and len(name[rid][1].strip('-')) > 3]
        cs = [origin(rid, depth + 1) for rid in stems]
        cs = [c for c in cs if c[0] != '?']
        if cs:
            kinds = sorted(set(c[0] for c in cs))
            if len(kinds) == 1: return kinds[0], cs[0][1] + ' (parts)', ch
            return 'M', ', '.join(sorted(set(c[1] for c in cs))), ch
    return '?', '', ch
words = set()
for l in open(os.path.join(APP, 'data', 'cmu.tsv'), encoding='utf-8'):
    w = l.split('\t')[0]
    if re.fullmatch(r"[a-z]+", w): words.add(w)
LCODE = {}
def lc(l):
    if l not in LCODE: LCODE[l] = len(LCODE)
    return LCODE[l]
REL = {'inherited_from': 'i', 'borrowed_from': 'b', 'learned_borrowing_from': 'b', 'semi_learned_borrowing_from': 'b', 'unadapted_borrowing_from': 'b', 'orthographic_borrowing_from': 'b', 'derived_from': 'd', 'calque_of': 'c', 'back-formation_from': 'f', 'clipping_of': 'f', 'abbreviation_of': 'f'}
out = {}; pie = collections.defaultdict(set); stats = collections.Counter()
for w in sorted(words):
    ids = byterm.get(w)
    if not ids: continue
    best = None
    for tid in ids:
        o = origin(tid)
        if o[0] != '?': best = (tid, o); break
    if not best: continue
    tid, (c, lang, ch) = best
    stats[c] += 1
    out[w] = [c, lc(lang)] + [[REL[rel], lc(name[rid][0]), name[rid][1]] for rel, rid in ch]
    for rel, rid in ch:
        if name[rid][0] == 'Proto-Indo-European': pie[rid].add(w)
# PIE families: English words and Latin/Greek/Sanskrit cognates
fam = {}
for rid, ws in pie.items():
    if len(ws) < 2: continue
    cog = collections.defaultdict(list)
    def walk(x, d):
        for k, rel in kids.get(x, []):
            l = name[k][0]
            if l in ('Latin', 'Ancient Greek', 'Sanskrit') and len(cog[l]) < 3 and rel in ('inherited_from', 'derived_from'): cog[l].append(name[k][1])
            if d < 1 and l in ('Proto-Italic', 'Proto-Hellenic', 'Proto-Indo-Iranian', 'Proto-Indo-Aryan'): walk(k, d + 1)
    walk(rid, 0)
    ranked = sorted(ws, key=lambda s: -zipf_frequency(s, 'en'))
    ranked = [x for x in ranked if zipf_frequency(x, 'en') >= 3.0 and (len(x) >= 4 or zipf_frequency(x, 'en') >= 4.5)][:30]
    if len(ranked) >= 2: fam[name[rid][1]] = [ranked, {k: v for k, v in cog.items()}]
json.dump({'langs': list(LCODE.keys()), 'w': out, 'pie': fam, 'source': 'etymology-db 2023-12 (Wiktionary, CC BY-SA)'}, open(os.path.join(APP, 'data', 'origins.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), stats.most_common(), len(fam))
