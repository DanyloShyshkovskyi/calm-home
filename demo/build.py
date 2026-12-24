"""Builds docs/index.html, the live demo: the demo page with the simulator and dist/calm-home.js inlined into one file."""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
page = (ROOT / 'demo/index.src.html').read_text()
sim = (ROOT / 'demo/sim.js').read_text()
calm = (ROOT / 'dist/calm-home.js').read_text()
for js in (sim, calm):
    assert '</script' not in js.lower()
out = page.replace('<script>/*SIM*/</script>', '<script>\n' + sim + '\n</script>', 1).replace('<script>/*CALM*/</script>', '<script>\n' + calm + '\n</script>', 1)
(ROOT / 'docs/index.html').write_text(out)
print('docs/index.html', len(out) // 1024, 'KB')
