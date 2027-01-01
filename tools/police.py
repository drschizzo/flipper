"""La police de la maison, tirée des tracés de src/view/lettres.js : deux graisses, en WOFF2.   python3 tools/police.py
Il faut fontTools et brotli. Chaque trait devient des formes pleines qui se recouvrent : c'est permis, et sans calcul d'union."""
import json, math, subprocess, unicodedata
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib.tables import _g_l_y_f as GL

ROOT = Path(__file__).resolve().parent.parent
A = json.loads(subprocess.check_output(['node', '-e', "import('./src/view/lettres.js').then(({ALPHABET:a})=>console.log(JSON.stringify(a)))"], cwd=ROOT))
CAP, EM = 720, 1000
G, MARKS, GAP = A['G'], A['MARKS'], A['GAP']
G[';'] = [0.24, [[0.01, 0.66], [0.23, 0.66]], [[0.14, 0.13], [0.06, -0.14]]]
G['—'] = [0.9, [[0.06, 0.5], [0.84, 0.5]]]

def solid(pen, pts):
    """Un contour fermé, toujours tourné dans le même sens."""
    area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))
    if area > 0: pts = pts[::-1]
    q = [(round(x * CAP), round(y * CAP)) for x, y in pts]
    pen.moveTo(q[0]); [pen.lineTo(p) for p in q[1:]]; pen.closePath()

def arc(pen, a, b, r, t0, t1, w):
    if t1 < t0: t0, t1 = t1, t0
    t1 = min(t1, t0 + 2 * math.pi)
    # Par quarts au plus : un anneau entier se recouvrirait lui-même.
    parts = max(1, math.ceil((t1 - t0) / (math.pi / 2)))
    for k in range(parts):
        u0, u1 = t0 + (t1 - t0) * k / parts, t0 + (t1 - t0) * (k + 1) / parts
        over = 0.01 if k < parts - 1 else 0
        n = 10; ts = [u0 + (u1 + over - u0) * i / n for i in range(n + 1)]
        solid(pen, [(a + (r + w / 2) * math.cos(t), b + (r + w / 2) * math.sin(t)) for t in ts] + [(a + max(0, r - w / 2) * math.cos(t), b + max(0, r - w / 2) * math.sin(t)) for t in reversed(ts)])

def stroke(pen, path, w, dx):
    at, joints = None, []
    def seg(p, q):
        d = math.hypot(q[0] - p[0], q[1] - p[1])
        if d < 1e-3: return
        nx, ny = -(q[1] - p[1]) / d * w / 2, (q[0] - p[0]) / d * w / 2
        solid(pen, [(p[0] + nx, p[1] + ny), (q[0] + nx, q[1] + ny), (q[0] - nx, q[1] - ny), (p[0] - nx, p[1] - ny)])
        joints.append(q)
    for q in path:
        if q[0] == 'A':
            _, a, b, r, t0, t1 = q; a += dx
            start, end = (a + r * math.cos(t0), b + r * math.sin(t0)), (a + r * math.cos(t1), b + r * math.sin(t1))
            if at: seg(at, start); joints.append(start)
            arc(pen, a, b, r, t0, t1, w); joints.append(end); at = end
        else:
            p = (q[0] + dx, q[1])
            if at: seg(at, p)
            at = p
    # Coudes ronds partout, sauf au bout du trait, coupé net.
    for x, y in joints:
        if at and math.hypot(x - at[0], y - at[1]) < 1e-3: continue
        solid(pen, [(x + w / 2 * math.cos(t * math.pi / 12), y + w / 2 * math.sin(t * math.pi / 12)) for t in range(24)])

def font(style, weight, w, out):
    chars = {**{c: (v[0], v[1:], []) for c, v in G.items()}, **{c: (G[v[0]][0], G[v[0]][1:], v[1:]) for c, v in MARKS.items() if v[0] in G}}
    chars["'"] = chars['’']; chars['\u00a0'] = chars['\u202f'] = chars[' ']
    glyphs, widths, cmap, order = {}, {}, {}, ['.notdef']
    glyphs['.notdef'] = TTGlyphPen(None).glyph(); widths['.notdef'] = (500, 0)
    for c, (wide, paths, marks) in chars.items():
        name = f'u{ord(c):04X}'; pen = TTGlyphPen(None)
        for p in paths: stroke(pen, p, w, GAP / 2)
        for p in marks: stroke(pen, p, w * 0.75, GAP / 2)
        g = pen.glyph()
        if g.numberOfContours > 0: g.flags[0] |= GL.flagOverlapSimple
        glyphs[name] = g; order.append(name); cmap[ord(c)] = name
        widths[name] = (round((wide + GAP) * CAP), 0)
        low = c.lower()
        if len(low) == 1 and low != c and low not in chars: cmap[ord(low)] = name
    fb = FontBuilder(EM, isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics({n: (a, getattr(glyphs[n], 'xMin', 0) if glyphs[n].numberOfContours else 0) for n, (a, _) in widths.items()})
    fb.setupHorizontalHeader(ascent=960, descent=-240); fb.setupNameTable({'familyName': 'Salon', 'styleName': style})
    fb.setupOS2(sTypoAscender=960, sTypoDescender=-240, sTypoLineGap=0, usWinAscent=1000, usWinDescent=260, usWeightClass=weight, sCapHeight=CAP, sxHeight=CAP, achVendID='SALO')
    fb.setupPost(); fb.font.flavor = 'woff2'; fb.save(out); print(out.name, out.stat().st_size, 'octets,', len(order), 'signes')

(ROOT / 'public/police').mkdir(exist_ok=True)
font('Regular', 500, 0.155, ROOT / 'public/police/salon-500.woff2')
font('Bold', 700, 0.22, ROOT / 'public/police/salon-700.woff2')
