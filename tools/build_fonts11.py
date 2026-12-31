#!/usr/bin/env python3
"""English Through Time Studio 1.1.1 - by Larry Dalton.
Shavian and Deseret writing faces: Noto Sans Shavian / Deseret (sources/fonts), with digits, punctuation and the
Shavian namer dot copied in from the studio's Cardo face (src/app/fonts/ETCA.ttf). Writes ETSH.ttf and ETDE.ttf and
adds them to glyphs.json, leaving the five period faces as they are."""
import os, json, sys
sys.path.insert(0, os.path.dirname(__file__))
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
FD = os.path.join(os.path.dirname(__file__), '..', 'sources', 'fonts')
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'app', 'fonts')
DATA = os.path.join(os.path.dirname(__file__), '..', 'src', 'app', 'data')
DONOR = os.path.join(OUT, 'ETCA.ttf')
EXTRA = set(range(0x21, 0x41)) | set(range(0x5B, 0x61)) | set(range(0x7B, 0x7F)) | {0xB7, 0x2018, 0x2019, 0x201C, 0x201D, 0x2013, 0x2014}
FACES = {'sh': ('NotoSansShavian-Regular.ttf', 'Noto Sans Shavian', set(range(0x10450, 0x10480))), 'de': ('NotoSansDeseret-Regular.ttf', 'Noto Sans Deseret', set(range(0x10400, 0x10450)))}
def fill(t, d, codes):
    tc, dc = t.getBestCmap(), d.getBestCmap(); gs = d.getGlyphSet(); k = t['head'].unitsPerEm / d['head'].unitsPerEm
    order = list(t.getGlyphOrder())
    for cp in sorted(codes):
        if cp in tc or cp not in dc: continue
        g = 'u%04X' % cp; rp = DecomposingRecordingPen(gs); gs[dc[cp]].draw(rp)
        pen = TTGlyphPen(None); rp.replay(TransformPen(pen, (k, 0, 0, k, 0, 0)))
        t['glyf'][g] = pen.glyph(); t['hmtx'][g] = (round(d['hmtx'][dc[cp]][0] * k), 0)
        if g not in order: order.append(g)
        for tb in t['cmap'].tables:
            if tb.isUnicode() and tb.format in (4, 12): tb.cmap[cp] = g
    t.setGlyphOrder(order); t['glyf'].glyphOrder = order; t['maxp'].numGlyphs = len(order)
    if 'post' in t: t['post'].formatType = 2.0; t['post'].extraNames = []; t['post'].mapping = {}
glyphs = json.load(open(os.path.join(DATA, 'glyphs.json'), encoding='utf8'))
for key, (fn, name, codes) in FACES.items():
    dst = os.path.join(OUT, 'ET%s.ttf' % key.upper())
    o = subset.Options(); o.notdef_outline = True; o.glyph_names = True; o.name_IDs = ['*']
    f = TTFont(os.path.join(FD, fn)); s = subset.Subsetter(o); s.populate(unicodes=sorted(codes | {0x20})); s.subset(f)
    if not any(tb.format == 12 for tb in f['cmap'].tables):
        pass
    fill(f, TTFont(DONOR), EXTRA); f.save(dst)
    t = TTFont(dst); cmap = t.getBestCmap(); order = t.getGlyphOrder(); gid = {g: i for i, g in enumerate(order)}; rev = {}
    for cp in sorted(cmap):
        g = cmap[cp]
        if gid[g] not in rev and cp != 0xA0: rev[gid[g]] = [chr(cp), t['hmtx'][g][0]]
    glyphs[key] = {'upm': t['head'].unitsPerEm, 'name': name, 'asc': t['hhea'].ascent, 'desc': t['hhea'].descent, 'glyphs': rev}
    print(key, os.path.getsize(dst), len(rev), ''.join(sorted(c for c, _ in rev.values() if ord(c) < 0x3000)))
json.dump(glyphs, open(os.path.join(DATA, 'glyphs.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
