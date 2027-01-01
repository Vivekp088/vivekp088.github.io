"""Rebuild the static desktop from ordered source lists. No build service required."""
import sys, re, hashlib, subprocess
from pathlib import Path
root = Path(__file__).resolve().parent.parent
index = root / 'index.html'
html = index.read_text(encoding="utf-8")
def update(path, data):
    if path.exists() and path.read_text(encoding="utf-8") == data:
        return
    if '--check' in sys.argv:
        sys.exit('Rebuild with python tools/build_shell.py for '+path.name)
    path.write_text(data, encoding="utf-8", newline="\n")
def source(file):
    css = (root / file).read_text(encoding="utf-8")
    # Exclude standalone-only rules from the desktop concatenation. Preserve
    # nested blocks and mixed selector lists, and fail open if markup changes.
    if file in ("v3/way.css", "v3/folio.css"):
        standalone = ("body.workspace6", ".workspace6", ".vp-filter", ".vp-profile-actions")
        def keep(line):
            selector, _, _ = line.partition("{")
            return not (re.fullmatch(r"[^{}]+\{[^{}]*\}", line.strip())
                        and "," not in selector and selector.strip().startswith(standalone)
                        and all(key not in html for key in ("workspace6","vp-filter","vp-profile-actions")))
        css = "\n".join(line for line in css.splitlines() if keep(line))
    return css

for ext in ('css','js'):
    name = 'core.' + ext
    files = (root / 'tools' / (name + '.txt')).read_text(encoding="utf-8").splitlines()
    sep = '\n;\n' if ext == 'js' else '\n'
    data = sep.join('/* '+file+' */\n'+source(file) for file in files)
    data = subprocess.check_output(["node", str(root / "tools/shell/minify.cjs"), ext], input=data.encode()).decode()
    update(root / 'v3' / name, data)
    version = hashlib.sha256(data.encode()).hexdigest()[:12]
    html = re.sub('/v3/'+re.escape(name)+r'(?:\?v=\w+)?', '/v3/'+name+'?v='+version, html)
update(index,html)
