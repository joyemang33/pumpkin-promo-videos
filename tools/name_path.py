"""The outline of a name (default "Pumpkin") in Instrument Sans Medium, as one SVG path in font units (y down, baseline at 0),
with the font's pair kerning and a letter-spacing of -0.01 em, as the FrontierCS lockup sets its name.
Usage: python wordmark_path.py InstrumentSans-Medium.ttf"""
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

font = TTFont(sys.argv[1]); text = sys.argv[2] if len(sys.argv) > 2 else "Pumpkin"; upm = font["head"].unitsPerEm
cmap = font.getBestCmap(); gs = font.getGlyphSet(); names = [cmap[ord(c)] for c in text]

def kern(a, b):
    total = 0
    gpos = font["GPOS"].table
    feats = [f for f in gpos.FeatureList.FeatureRecord if f.FeatureTag == "kern"]
    seen = set()
    for f in feats:
        for li in f.Feature.LookupListIndex:
            if li in seen: continue
            seen.add(li)
            lk = gpos.LookupList.Lookup[li]
            for st in lk.SubTable:
                if st.LookupType == 9: st = st.ExtSubTable
                if st.LookupType != 2: continue
                cov = st.Coverage.glyphs
                if a not in cov: continue
                if st.Format == 1:
                    for pv in st.PairSet[cov.index(a)].PairValueRecord:
                        if pv.SecondGlyph == b and pv.Value1: total += pv.Value1.XAdvance or 0; break
                    else: continue
                    break
                else:
                    c1 = st.ClassDef1.classDefs.get(a, 0); c2 = st.ClassDef2.classDefs.get(b, 0)
                    v = st.Class1Record[c1].Class2Record[c2].Value1
                    if v and v.XAdvance: total += v.XAdvance; break
    return total

x = 0; pen = SVGPathPen(gs, ntos=lambda v: ("%.1f" % v).rstrip("0").rstrip("."))
ls = -0.01 * upm; kerns = []
for i, n in enumerate(names):
    gs[n].draw(TransformPen(pen, (1, 0, 0, -1, x, 0)))
    adv = font["hmtx"][n][0]; k = kern(n, names[i + 1]) if i + 1 < len(names) else 0
    kerns.append(k); x += adv + k + ls
os2 = font["OS/2"]
print("upm", upm, "advance", x, "kerns", kerns, "cap", os2.sCapHeight, "xh", os2.sxHeight, "desc", font["hhea"].descent, file=sys.stderr)
print(pen.getCommands())
