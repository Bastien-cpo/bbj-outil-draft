# Assemble src/ en un seul index.html à la racine (le site GitHub Pages) et met à jour les images si elles ont changé.
import shutil, filecmp
t = open('src/template.html', encoding='utf-8').read()
for k, f in [('DATA','data.js'),('META','meta.js'),('GEN','gen.js'),('GEN2','gen2.js'),('GEN3','gen3.js'),('GEN4','gen4.js'),('GENBOT','genbot.js'),('FAMS','fams.js'),('COMPOS','compos.js'),('ENGINE','engine.js'),('DUREE','duree.js'),('BUILDS','builds.js'),('HISTO','histo.js'),('UI','ui.js')]:
    t = t.replace('/*'+k+'*/', open('src/'+f, encoding='utf-8').read())
open('index.html', 'w', encoding='utf-8', newline='\n').write(t)
for a, b in [('assets/bbj-sprite56.webp','champs.webp'), ('assets/bbj-items.webp','items.webp')]:
    if not filecmp.cmp(a, b, shallow=False): shutil.copy(a, b)
print(f"index.html : {len(t)//1024} Ko")
