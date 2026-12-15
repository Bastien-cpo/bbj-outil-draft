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
   - fait : `git pull --rebase`, `python3 build.py` (→ `index.html`), `node tests/engine_fuzz.js` (50 drafts), contrôle que le changelog a l'entrée de la version, commit signé Claude, push.
   - `N=300 tools/release.sh …` avant un match officiel ou sur demande ; `NOPUSH=1` pour un commit local.
   - Si les tests échouent, rien n'est commité : corriger, relancer.
4. **Test d'interface** seulement pour une version avancée : `python3 -m http.server 8765 &` puis `python3 tests/ui_scenarios.py` (Playwright).
5. **Compte rendu** à Bastien : 2-3 lignes, ce qui change pour l'équipe ; le site est à jour en 1-2 min (il le vérifie sur son 2e écran).
