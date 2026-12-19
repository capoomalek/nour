# Génère les deux versions à partir de shell.html :
#  - index.html : version en ligne / développement (fichiers séparés, avec ?v=… pour forcer la mise à jour)
#  - Nour.html  : version autonome en un seul fichier (double-clic)
import hashlib
FILES = ['data.js','core.js','engine.js','practice.js','tajweed-ai.js','views.js','mushaf.js','hifz-plus.js','libre.js','ijaz.js']
rd = lambda f: open(f, encoding='utf-8').read()
ver = lambda f: hashlib.md5(rd(f).encode()).hexdigest()[:8]
sh, css = rd('shell.html'), rd('styles.css')
js = '\n'.join(rd(f) for f in FILES)
assert '</script' not in js
open('Nour.html', 'w', encoding='utf-8').write(sh.replace('/*@@CSS@@*/', css).replace('/*@@JS@@*/', js))
dev = sh.replace('<style>/*@@CSS@@*/</style>', f'<link rel="stylesheet" href="styles.css?v={ver("styles.css")}">')
dev = dev.replace('<script>/*@@JS@@*/</script>', '\n'.join(f'<script src="{f}?v={ver(f)}"></script>' for f in FILES))
open('index.html', 'w', encoding='utf-8').write(dev)
# le service worker change de version à chaque build → mise à jour garantie des applis installées
allv = hashlib.md5((css + js + sh).encode()).hexdigest()[:8]
sw = rd('sw.js'); import re
open('sw.js', 'w', encoding='utf-8').write(re.sub(r"const VERSION = '[^']*';", f"const VERSION = 'nour-{allv}';", sw))
print('index.html + Nour.html générés · version', allv)
