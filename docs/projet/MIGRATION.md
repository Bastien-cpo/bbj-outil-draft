# Migration depuis Claude.ai : ce qui reste à faire

Supprimer ce fichier quand tout est coché.

## Fait le 26/12/2026, depuis Claude.ai
- 70 des 74 documents du projet lus, plus la mémoire de Claude. Les 4 autres ne contiennent que du code remplacé ou publié (v4.22-code, v4.24-code, labo-code, labo-bans-2-code).
- Décisions, philosophie, tâches, façon de travailler et fiches d'étude recopiées dans `docs/projet/`. Les textes ont été réécrits à la main par Claude : en cas de doute sur un chiffre, l'original est dans le projet Claude.ai.
- Les anciennes conversations sont supprimées : ce qui n'a été noté nulle part est perdu.

## 1. Vérifier les accès, sans rien publier
### Fil en ligne
- [ ] `git`, `node`, `python3`, `playwright` et un navigateur présents (`CHROME=chemin` si ce n'est pas `/usr/bin/google-chrome`).
- [ ] Sur une branche : `NOPUSH=1 tools/release.sh "Essai"`, puis `python3 tests/ui_scenarios.py`. Tout OK, `index.html` inchangé.
- [ ] Envoyer une branche et ouvrir une pull request d'essai, puis la fermer. Dire si un fil peut passer sur `main` lui-même ou si Bastien doit cliquer.
- [ ] Lire `CLAUDE.local.md` dans les fichiers du projet. Les skills du dépôt sont bien proposées.
### Fil sur le PC de Bastien
- [ ] Lire la fin de `log.txt` dans `C:\Users\basti\Desktop\Perso\BBJ` (jamais `github-token.txt`).
- [ ] Ouvrir op.gg dans un navigateur. Sinon, dire comment faire la prépa.
- [ ] `git --version`, `node --version`, `python --version` ; proposer d'installer ce qui manque.

## 2. Fermer
- [x] Réponses de Bastien aux dernières questions intégrées (26/12).
- [ ] Examen de passage donné par Bastien, réussi.
- [ ] Rappel du patch 27.1 (12/01, 19h07) : il renvoie vers le projet Claude.ai, en créer un nouveau et supprimer l'ancien.
- [ ] Une prépa ou une petite version faite de bout en bout ici.
- [ ] Ensuite seulement : l'audit, `AUDIT.md`.
