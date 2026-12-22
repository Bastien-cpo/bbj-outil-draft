---
name: sortie-version
description: Sortir une nouvelle version de l'outil de draft BBJ — numéro de version, entrée de changelog, build, tests 50, commit et push en une commande.
---

# Sortie de version

1. **Numéro** : dans `src/template.html`, ligne `BBJ OUTIL DRAFT <small>vX.Y · patch 26.xx</small>` (`grep -n "<small>v" src/template.html`). Petite correction → +0.1 ; refonte visible par l'équipe → version majeure.
2. **Changelog** : insérer en tête de `CHANGELOG.md` (juste après le paragraphe d'introduction, avant la 1re ligne `## `) :
   ```
   ## vX.Y (JJ/MM)
   - Ce qui change pour l'équipe, une ligne par changement, chiffres à l'appui. « À revoir » si le choix est discutable.
   ```
   Ne lire que les ~20 premières lignes du fichier.
3. **Publier** : `tools/release.sh "vX.Y : résumé court"`
   - fait : `git pull --rebase`, `python3 build.py` (→ `index.html`), `node tests/engine_fuzz.js` (50 drafts), `node tests/controle.js` (fichiers du site, docs, versions : bloque), `node tests/notes.js` (notes qui ont bougé), commit signé Claude, push.
   - Des notes ont bougé : les montrer à Bastien AVANT de publier. Voulu → `node tests/notes.js --maj`, puis relancer.
   - `N=300 tools/release.sh …` avant un match officiel ou sur demande ; `NOPUSH=1` pour un commit local.
   - Si les tests échouent, rien n'est commité : corriger, relancer.
4. **Test d'interface** (lancé par `release.sh`) dès que `src/ui.js`, `src/template.html` ou `relay/` change : `python3 tests/ui_scenarios.py` (20 s, il lance son propre serveur ; vérifie aussi le favori Drafter).
5. **Compte rendu** à Bastien : 2-3 lignes, ce qui change pour l'équipe ; le site est à jour en 1-2 min (il le vérifie sur son 2e écran).
