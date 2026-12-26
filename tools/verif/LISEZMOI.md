# Vérification des duels et synergies (26/12) : scripts de passation
- `bruit.py` : écart réel contre hasard par poste, symétrie des deux sens (lit le relevé Diamant+ ; changer le nom du fichier pour l'Émeraude+). Lancer depuis la racine.
- `exemples.js` : 10 n° 1 qui changent, à partir de `node tools/compare.js <ancienne version> /tmp/v/d.json`.
- Reconstruire `src/` à partir du relevé (méta et évolution gardées en Diamant+) :
  `(zcat archive/sources/lola-16.24-30j.txt.gz | grep -E '^(AVG|LIST)\|'; zcat archive/sources/lola-emeraude-16.24-30j.txt.gz) > /tmp/hyb.txt && python3 tools/maj_patch.py /tmp/hyb.txt 26.24 2026-12-26 && git checkout src/meta.js src/data.js`
