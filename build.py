# Génère les deux versions à partir de shell.html :
#  - index.html : version de développement / en ligne (charge les fichiers séparés)
#  - Nour.html  : version autonome en un seul fichier (double-clic)
FILES = ['data.js','core.js','engine.js','practice.js','views.js']
sh = open('shell.html', encoding='utf-8').read()
css = open('styles.css', encoding='utf-8').read()
js = '\n'.join(open(f, encoding='utf-8').read() for f in FILES)
assert '</script' not in js
open('Nour.html', 'w', encoding='utf-8').write(sh.replace('/*@@CSS@@*/', css).replace('/*@@JS@@*/', js))
dev = sh.replace('<style>/*@@CSS@@*/</style>', '<link rel="stylesheet" href="styles.css">').replace('<script>/*@@JS@@*/</script>', '\n'.join(f'<script src="{f}"></script>' for f in FILES))
open('index.html', 'w', encoding='utf-8').write(dev)
print('index.html + Nour.html générés')
