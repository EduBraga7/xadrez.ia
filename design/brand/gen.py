import subprocess, math
KN = open('knight_black.txt').read().split('\n')[0]
GREEN, GREEN2, INK, PAPER = '#81b64c', '#b6e07a', '#1c1b19', '#f2f2f0'

def star(cx, cy, r, fill):
    """Estrela de 4 pontas (brilho de IA), com lados côncavos."""
    k = r * 0.22
    d = (f"M{cx},{cy-r} Q{cx+k},{cy-k} {cx+r},{cy} Q{cx+k},{cy+k} {cx},{cy+r} "
         f"Q{cx-k},{cy+k} {cx-r},{cy} Q{cx-k},{cy-k} {cx},{cy-r}Z")
    return f'<path d="{d}" fill="{fill}"/>'

DEFS = f'''
<defs>
  <linearGradient id="kn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd3c2"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
  <linearGradient id="st" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{GREEN2}"/><stop offset="1" stop-color="{GREEN}"/></linearGradient>
  <radialGradient id="glow" cx="0.5" cy="0.42" r="0.62"><stop offset="0" stop-color="#4f8a35" stop-opacity="0.75"/><stop offset="0.55" stop-color="#2d4a24" stop-opacity="0.35"/><stop offset="1" stop-color="#1c1b19" stop-opacity="0"/></radialGradient>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262522"/><stop offset="1" stop-color="#141311"/></linearGradient>
  <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#000" flood-opacity="0.45"/></filter>
  <filter id="gl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14"/></filter>
</defs>'''

def checker(S, rows=2, opacity=0.07):
    n = 8; c = S / n; out = []
    for r in range(rows):
        for i in range(n):
            if (i + r) % 2 == 0:
                out.append(f'<rect x="{i*c}" y="{S-(r+1)*c}" width="{c}" height="{c}" fill="#fff" opacity="{opacity*(1-r*0.45)}"/>')
    return ''.join(out)

def background(S, rounded=0):
    rx = S * rounded
    return (f'<rect width="{S}" height="{S}" rx="{rx}" fill="url(#bg)"/>'
            f'<rect width="{S}" height="{S}" rx="{rx}" fill="url(#glow)"/>'
            f'<clipPath id="cp"><rect width="{S}" height="{S}" rx="{rx}"/></clipPath><g clip-path="url(#cp)">{checker(S)}</g>')

def mark(S, h, mono=False, shadow=True, dx=0, dy=0):
    """Cavalo + brilhos, centralizados em (S/2+dx, S/2+dy), com o cavalo medindo h de altura."""
    sc = h / 1496
    kw = 1172 * sc
    # cavalo desenhado com o centro do corpo em (cx, cy)
    cx, cy = S / 2 + dx - 0.04 * S * (h / S), S / 2 + dy + 0.04 * S * (h / S)
    ox, oy = cx - (332 + 586) * sc, cy + 748 * sc
    fill = '#fff' if mono else 'url(#kn)'
    sfill = '#fff' if mono else 'url(#st)'
    g = f'<g {"filter=\"url(#sh)\"" if (shadow and not mono) else ""}><path transform="translate({ox},{oy}) scale({sc},{-sc})" d="{KN}" fill="{fill}"/></g>'
    # brilhos no alto, à direita da cabeça
    sx, sy, r = cx + kw * 0.30, cy - h * 0.43, h * 0.155
    glow = '' if mono else f'<g filter="url(#gl)" opacity="0.8">{star(sx, sy, r*1.05, GREEN)}</g>'
    g += glow + star(sx, sy, r, sfill) + star(sx + r * 1.15, sy + r * 1.25, r * 0.42, sfill)
    return g

def svg(S, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}">{DEFS}{body}</svg>'

def render(name, S, body, transparent):
    open(f'{name}.svg', 'w').write(svg(S, body))
    subprocess.run(['node', 'shot.js', f'{name}.svg', f'{name}.png', str(S)] + (['t'] if transparent else []), check=True)

S = 1024
render('icon', S, background(S) + mark(S, 660, dx=24), False)
render('adaptive-bg', S, background(S), False)
render('adaptive-fg', S, mark(S, 470, dx=16), True)
render('adaptive-mono', S, mark(S, 470, mono=True, dx=16), True)
render('splash', S, mark(S, 760, dx=28), True)
render('tile', 288, background(288, 0.225) + mark(288, 185, dx=7), True)
render('mark', 256, mark(256, 190, dx=6), True)
