"""
見出しの「切り文字」を作る。Zen Kaku Gothic New Black（OFL）の曲線を、はさみで切ったような短い直線に置きかえ、
1文字ずつ少しだけ傾ける。同じ字は、いつも同じ形になる。

    python3 tools/cut-font.py /path/to/ZenKakuGothicNew-Black.ttf

使う字は、app/ の中の見出し（tools/cut-chars.txt）＋かな・英数字。足りない字は端末の太いゴシックで出る。
OFL の決まりで、元の書体の名前は使わない（TJ Kirigami）。
"""
import math, random, sys
from pathlib import Path
from fontTools import subset
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen

ROOT = Path(__file__).resolve().parent.parent
f = Path(ROOT / "tools/cut-chars.txt")
chars = set(f.read_text(encoding="utf-8")) if f.exists() else set()
chars |= {chr(c) for c in range(0x20, 0x7F)} | {chr(c) for c in range(0x3041, 0x3097)} | {chr(c) for c in range(0x30A1, 0x30FB)} | set("ー、。「」『』（）！？・…〜：，．０１２３４５６７８９")
chars -= set("\n\r\t")
o = subset.Options(); o.flavor = "woff2"; o.layout_features = ["palt", "kern"]; o.name_IDs = ["*"]; o.notdef_outline = True; o.hinting = False; o.glyph_names = False
font = subset.load_font(sys.argv[1], o); s = subset.Subsetter(o); s.populate(text="".join(chars)); s.subset(font)
gs, glyf, hmtx, em = font.getGlyphSet(), font["glyf"], font["hmtx"], font["head"].unitsPerEm

def quad(a, b, c, t): return tuple((1 - t) ** 2 * a[i] + 2 * t * (1 - t) * b[i] + t * t * c[i] for i in (0, 1))
def simplify(p, eps):
    """とじた線の点を減らす（ダグラス・ポイカー）。残った点が、はさみの切り返し"""
    def rdp(q):
        if len(q) < 3: return q
        (x0, y0), (x1, y1) = q[0], q[-1]; L = math.hypot(x1 - x0, y1 - y0) or 1
        d = [abs((x1 - x0) * (y0 - y) - (x0 - x) * (y1 - y0)) / L if L > 1 else math.hypot(x - x0, y - y0) for x, y in q[1:-1]]
        m = max(d); i = d.index(m) + 1
        return rdp(q[: i + 1])[:-1] + rdp(q[i:]) if m > eps else [q[0], q[-1]]
    k = max(range(len(p)), key=lambda i: math.hypot(p[i][0] - p[0][0], p[i][1] - p[0][1]))
    return rdp(p[: k + 1])[:-1] + rdp(p[k:] + [p[0]])[:-1]

n = 0
for name in font.getGlyphOrder():
    g = glyf[name]
    if g.numberOfContours == 0: continue
    pen = DecomposingRecordingPen(gs); gs[name].draw(pen); cs, cur = [], []
    for op, a in pen.value:
        if op == "moveTo": cur = [a[0]]
        elif op == "lineTo": cur.append(a[0])
        elif op == "qCurveTo":
            pts = list(a)
            if pts[-1] is None: pts = pts[:-1]; pts.append(pts[0])
            off, end = pts[:-1], pts[-1]; p0 = cur[-1]
            for i, c in enumerate(off):
                e = end if i == len(off) - 1 else ((c[0] + off[i + 1][0]) / 2, (c[1] + off[i + 1][1]) / 2)
                cur += [quad(p0, c, e, t / 6) for t in range(1, 7)]; p0 = e
            if not off: cur.append(end)
        elif op in ("closePath", "endPath"):
            if len(cur) > 2 and math.hypot(cur[0][0] - cur[-1][0], cur[0][1] - cur[-1][1]) < 1: cur.pop()
            if len(cur) > 2: cs.append(cur)
    r = random.Random(name + "tj"); allp = [q for c in cs for q in c]; cx = (min(p[0] for p in allp) + max(p[0] for p in allp)) / 2; cy = (min(p[1] for p in allp) + max(p[1] for p in allp)) / 2
    big = max(max(p[0] for p in allp) - min(p[0] for p in allp), max(p[1] for p in allp) - min(p[1] for p in allp)) > em * .3
    rot = math.radians(r.uniform(-2.6, 2.6)) if big else 0; dy = r.uniform(-.012, .012) * em if big else 0; co, si = math.cos(rot), math.sin(rot); tp = TTGlyphPen(None)
    for c in cs:
        q = simplify(c, em * .0125); 
        if len(q) < 3: q = c
        q = [(x + r.uniform(-1, 1) * em * .004, y + r.uniform(-1, 1) * em * .004) for x, y in q]
        q = [(cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co + dy) for x, y in q]
        tp.moveTo(tuple(map(round, q[0]))); [tp.lineTo(tuple(map(round, p))) for p in q[1:]]; tp.closePath()
    ng = tp.glyph(); aw, _ = hmtx[name]; glyf[name] = ng; ng.recalcBounds(glyf); hmtx[name] = (aw, ng.xMin); n += 1
for rec in font["name"].names:
    if rec.nameID in (1, 3, 4, 16): rec.string = "TJ Kirigami"
    if rec.nameID == 6: rec.string = "TJKirigami-Black"
out = ROOT / "public/fonts/tj-kirigami-v3.woff2"; subset.save_font(font, str(out), o); print(out.name, out.stat().st_size // 1024, "KB", n, "字")
