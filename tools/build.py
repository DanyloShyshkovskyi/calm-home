"""Builds dist/calm-home.js from the Calm Home kit (tokens + bundle) and src/card.js."""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent if pathlib.Path(__file__).parent.name == 'tools' else pathlib.Path(__file__).resolve().parent
KIT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else (ROOT / 'src/kit' if (ROOT / 'src/kit').exists() else pathlib.Path('/home/user/ds/project'))
import os; os.chdir(ROOT)
VERSION = open('VERSION').read().strip()
tokens = (KIT / 'tokens.css').read_text()
tok_vars = tokens[:tokens.index('\n.', tokens.index('--font-sans'))]          # variables only, no utility classes
css = (KIT / 'components/bundle.css').read_text()
css = re.sub(r'^body \{[^}]*\}\n', '', css, flags=re.M)
js = (KIT / 'components/bundle.js').read_text()
# public build: neutral sample names in the kit's demo data
for a, b in [("'Maria'", "'Sam'"), ("'Maria out'", "'Sam out'"), ("Daniel Room", "Living room"), ("Mira\\u2019s feeder", "Pet feeder"),
             ("name: 'Daniel', ini: 'D'", "name: 'Alex', ini: 'A'"), ("name: 'Maria', ini: 'M'", "name: 'Sam', ini: 'S'"), ("id: 'daniel'", "id: 'alex'"), ("id: 'maria'", "id: 'sam'")]:
    js = js.replace(a, b)
js = re.sub(r'/\*.*?\*/', lambda m: '' if ('Daniel' in m.group(0) or 'Mira' in m.group(0) or 'Maria' in m.group(0)) else m.group(0), js, flags=re.S)
shadow = tok_vars.replace(':root, [data-theme="light"]', ':host, [data-theme="light"]') + '\n' + css
glob = tok_vars.replace(':root, [data-theme="light"]', '.lx-sheet, .lx-sheet[data-theme="light"]').replace('[data-theme="dark"] {', '.lx-sheet[data-theme="dark"] {') + '\n' + css
card = open('src/card.js').read().replace('__VERSION__', VERSION).replace('__CSS_SHADOW__', json.dumps(shadow)).replace('__CSS_GLOBAL__', json.dumps(glob))
out = '/*! Calm Home ' + VERSION + ' | MIT | https://github.com/DanyloShyshkovskyi/calm-home */\n' + js + '\n' + card
pathlib.Path('dist').mkdir(exist_ok=True)
open('dist/calm-home.js', 'w').write(out)
if len(sys.argv) > 2:  # also export the scrubbed kit sources
    o = pathlib.Path(sys.argv[2]); (o / 'components').mkdir(parents=True, exist_ok=True)
    (o / 'tokens.css').write_text(tokens); (o / 'components/bundle.css').write_text((KIT / 'components/bundle.css').read_text()); (o / 'components/bundle.js').write_text(js)
left = [w for w in ('Daniel', 'Maria', 'Mira') if w in out]
print('dist/calm-home.js', len(out) // 1024, 'KB', 'names left:', left)
