import json, subprocess, sys
P = json.load(open('pieces.json'))
W_FILL = ('#ffffff', '#d9dccd'); B_FILL = ('#55524d', '#1d1c1a')
FACTOR = {'k': 1.0, 'q': 1.0, 'r': 0.86, 'b': 0.92, 'n': 0.93, 'p': 0.74}
def piece_svg(t, color, S=256, pad=26):
    g = P['f' + t]; x0, y0, x1, y1 = g['b']
    gw, gh = x1 - x0, y1 - y0
    sc = FACTOR[t] * (S - 2 * pad) / max(gh, gw * 1.0)
    ox = (S - gw * sc) / 2 - x0 * sc
    oy = S - pad - 6 + y0 * sc          # base do glifo na linha de base
    top, bot = (W_FILL if color == 'w' else B_FILL)
    edge = '#1b1a18' if color == 'w' else '#0b0b0a'
    sw = 46 if color == 'w' else 40   # espessura do contorno (unidades de fonte)
    hi = '' if color == 'w' else f'<path transform="translate({ox},{oy}) scale({sc},{-sc})" d="{g["d"]}" fill="none" stroke="#8d8a83" stroke-width="10" opacity="0.55"/>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{bot}"/><stop offset="1" stop-color="{top}"/></linearGradient>
<filter id="s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity="0.35"/></filter></defs>
<g filter="url(#s)"><path transform="translate({ox},{oy}) scale({sc},{-sc})" d="{g["d"]}" fill="{edge}" stroke="{edge}" stroke-width="{sw}" stroke-linejoin="round"/></g>
<path transform="translate({ox},{oy}) scale({sc},{-sc})" d="{g["d"]}" fill="url(#g)"/>
{hi}</svg>'''
if __name__ == '__main__':
    import os
    os.makedirs('pieces', exist_ok=True)
    for c in 'wb':
        for t in 'kqrbnp':
            open(f'pieces/{c}{t}.svg', 'w').write(piece_svg(t, c))
            subprocess.run(['node', 'shot.js', f'pieces/{c}{t}.svg', f'pieces/{c}{t}.png', '256', 't'], check=True)
