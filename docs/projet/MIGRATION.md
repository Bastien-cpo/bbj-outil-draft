# Migration depuis Claude.ai : ce qui reste à faire

Supprimer ce fichier quand tout est coché.

## Fait le 26/12/2026, depuis Claude.ai
- 70 des 74 documents du projet lus, plus la mémoire de Claude. Les 4 autres ne contiennent que du code remplacé ou publié (v4.22-code, v4.24-code, labo-code, labo-bans-2-code).
- Décisions, philosophie, tâches, façon de travailler et fiches d'étude recopiées dans `docs/projet/`. Les textes ont été réécrits à la main par Claude : en cas de doute sur un chiffre, l'original est dans le projet Claude.ai.
- Les anciennes conversations sont supprimées : ce qui n'a été noté nulle part est perdu.

## 1. Vérifier le PC
- [ ] `git --version`, `node --version`, `python --version`, `python -c "import playwright, PIL"` ; proposer d'installer ce qui manque.
- [ ] Sur une branche, dans Git Bash : `NOPUSH=1 tools/release.sh "Essai"`. Moteur, cas, contrôles OK ; `index.html` ne doit pas changer.
- [ ] `python tests/ui_scenarios.py` puis `python tools/captures.py 1914 966 draft` (navigateur : Edge).
- [ ] Accès : lire `log.txt` du dossier d'import, ouvrir op.gg dans le panneau navigateur, envoyer une branche sur GitHub.

## 2. Fermer
- [ ] Placer `CLAUDE.local.md`, donné par Bastien, à la racine. Vérifier que Git l'ignore.
- [x] Réponses de Bastien aux dernières questions intégrées (26/12).
- [ ] Examen de passage donné par Bastien, réussi.
- [ ] Rappel du patch 27.1 (12/01, 19h07) : il renvoie vers le projet Claude.ai, en créer un nouveau et supprimer l'ancien.
- [ ] Une prépa ou une petite version faite de bout en bout ici.
- [ ] Ensuite seulement : l'audit, `AUDIT.md`.
