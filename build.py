import sys
sh=open('shell.html').read()
css=open('styles.css').read()
js='\n'.join(open(f).read() for f in ['data.js','core.js','engine.js','practice.js','views.js'])
assert '</script' not in js
out=sh.replace('/*@@CSS@@*/',css).replace('/*@@JS@@*/',js)
open('index.html','w').write(out); print(len(out))
