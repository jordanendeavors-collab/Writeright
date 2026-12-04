"""Build index.html from tools/index.template.html + tools/engine.js. Run: python3 -I tools/build.py"""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
tpl = (root / 'tools' / 'index.template.html').read_text(encoding='utf-8')
eng = (root / 'tools' / 'engine.js').read_text(encoding='utf-8')
assert '/*ENGINE*/' in tpl
(root / 'index.html').write_text(tpl.replace('/*ENGINE*/', eng), encoding='utf-8')
print('built index.html', len(tpl) + len(eng), 'bytes')
