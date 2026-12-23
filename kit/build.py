#!/usr/bin/env python3
"""Build the house kit into each app: python3 kit/build.py [app ...]
Puts kit/house.css, kit/house.js and kit/x-<app>.js between the KIT markers at the end of amath/<app>/index.html."""
import sys, re, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Figtree:wght@400;500;600;700;800&family=STIX+Two+Text:ital,wght@0,400;0,600;1,400;1,600&display=swap">'
def build(app):
    x = R / 'kit' / f'x-{app}.js'; p = R / 'amath' / app / 'index.html'; s = p.read_text()
    s = re.sub(r'\n?<!-- KIT -->.*?<!-- /KIT -->', '', s, flags=re.S)
    css = (R / 'kit/house.css').read_text(); own = R / 'kit' / f'x-{app}.css'
    if own.exists(): css += own.read_text()
    kit = f'\n<!-- KIT -->\n{FONTS}\n<style>\n{css}</style>\n<script>\n{(R/"kit/house.js").read_text()}{x.read_text()}</script>\n<!-- /KIT -->'
    i = s.rfind('</body>'); i = len(s.rstrip()) if i < 0 else i
    p.write_text(s[:i] + kit + '\n' + s[i:].lstrip('\n')); print('built', app)
for a in sys.argv[1:] or sorted(f.stem[2:] for f in (R / 'kit').glob('x-*.js')): build(a)
