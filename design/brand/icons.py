import subprocess, os
ICONS = {
 'bulb': ['M9 18h6','M10 21h4','M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z'],
 'cap': ['M2 9l10-5 10 5-10 5z','M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5','M22 9v6'],
 'alert': ['M12 3.5l9.5 16.5h-19z','M12 10v4.5','M12 17.4v.1'],
 'undo': ['M9 14L4 9l5-5','M4 9h10a6 6 0 0 1 0 12h-3'],
 'flip': ['M20 12a8 8 0 1 1-2.6-5.9','M20 4v5h-5'],
 'plus': ['M12 5v14','M5 12h14'],
 'book': ['M4 19.5V5a2 2 0 0 1 2-2h14v14H6a2 2 0 0 0-2 2.5z','M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5'],
 'door': ['M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17','M3 21h18','M15 12v.1'],
 'flag': ['M5 21V4','M5 4h12l-2 4 2 4H5'],
 'target': ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z','M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z','M12 11.9v.2'],
 'folder': ['M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
 'sliders': ['M4 6h8','M18 6h2','M4 12h2','M12 12h8','M4 18h9','M19 18h1','M15 3.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z','M9 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z','M16 15.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z'],
 'users': ['M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z','M3 20a6 6 0 0 1 12 0','M17 6.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z','M17.5 14.5a5 5 0 0 1 3.5 5.5'],
 'flame': ['M12 3c.8 3.6 5.2 5.2 5.2 10a5.2 5.2 0 0 1-10.4 0c0-2 1-3.2 2.2-4.2.2 1.4.9 2.2 2 2.2C10.8 8.4 11 5.6 12 3z'],
 'bolt': ['M13 2.5L4.5 14H11l-1 7.5L19.5 10H13z'],
 'check': ['M5 12.5l4.5 4.5L19 7.5'],
 'circle': ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'],
 'star': ['M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z'],
 'compass': ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z','M16 8l-2 6-6 2 2-6z'],
 'trophy': ['M8 4h8v5a4 4 0 0 1-8 0z','M8 6H4v2a4 4 0 0 0 4 4','M16 6h4v2a4 4 0 0 1-4 4','M12 13v4','M8 21h8','M10 17h4'],
 'chevron': ['M9 5l7 7-7 7'],
 'clock': ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z','M12 7v5l3 2'],
 'share': ['M12 15V3','M8 7l4-4 4 4','M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7'],
 'trash': ['M4 7h16','M10 11v6','M14 11v6','M6 7l1 13h10l1-13','M9 7V4h6v3'],
 'first': ['M6 5v14','M18 5.5L8.5 12l9.5 6.5z'],
 'prev': ['M16.5 5.5L7.5 12l9 6.5z'],
 'next': ['M7.5 5.5L16.5 12l-9 6.5z'],
 'last': ['M18 5v14','M6 5.5l9.5 6.5L6 18.5z'],
 'play': ['M7 4.5l12.5 7.5L7 19.5z'],
 'pause': ['M8.5 5v14','M15.5 5v14'],
 'spark': ['M12 3c.7 4.6 2.4 6.3 7 7-4.6.7-6.3 2.4-7 7-.7-4.6-2.4-6.3-7-7 4.6-.7 6.3-2.4 7-7z'],
}
os.makedirs('icons', exist_ok=True)
for name, paths in ICONS.items():
    body = ''.join(f'<path d="{d}"/>' for d in paths)
    fill = '#fff' if name in ('first', 'prev', 'next', 'last', 'play') else 'none'
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24" fill="{fill}" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{body}</svg>'
    open(f'icons/{name}.svg', 'w').write(svg)
    subprocess.run(['node', 'shot.js', f'icons/{name}.svg', f'icons/{name}.png', '96', 't'], check=True)
print(len(ICONS))
