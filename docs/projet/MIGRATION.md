# Migration depuis Claude.ai : ce qui reste à faire

Supprimer ce fichier quand tout est coché.

## Fait le 26/12/2026, depuis Claude.ai
- 70 des 74 documents du projet lus, plus la mémoire de Claude. Les 4 autres ne contiennent que du code remplacé ou publié (v4.22-code, v4.24-code, labo-code, labo-bans-2-code).
- Décisions, philosophie, tâches, façon de travailler et fiches d'étude recopiées dans `docs/projet/`. Les textes ont été réécrits à la main par Claude : en cas de doute sur un chiffre, l'original est dans le projet Claude.ai.
- Les anciennes conversations sont supprimées : ce qui n'a été noté nulle part est perdu.

## 1. Vérifier les accès, sans rien publier
### Fil en ligne
- [x] `git`, `node`, `python3` et le navigateur (`/usr/bin/google-chrome`) présents. **`playwright` et `Pillow` pour Python manquent** : à installer dans chaque fil, `python3 -m venv /tmp/venv && /tmp/venv/bin/pip install playwright Pillow`, puis `PATH=/tmp/venv/bin:$PATH` devant les commandes.
- [x] Sur une branche : `NOPUSH=1 tools/release.sh "Essai"`, puis `python3 tests/ui_scenarios.py`. Tout OK, `index.html` inchangé (26/12, 50 drafts, 0 note, ban ou choix adverse changé).
- [x] Envoyer une branche et ouvrir une pull request d'essai, puis la fermer (n° 2). `main` n'est pas protégée et le compte a les droits, mais l'envoi sur `main` n'a pas été essayé : à confirmer à la première version, après l'accord de Bastien.
- [x] Lire `CLAUDE.local.md` dans les fichiers du projet. Les 8 skills du dépôt sont bien proposées.
- Réseau d'un fil en ligne : `drafter.lol` et `bastien-cpo.github.io` sont bloqués. Le favori est testé sur une fausse page Drafter, pas sur une vraie room ; le site publié ne se vérifie pas d'ici.
### Fil sur le PC de Bastien
- [x] `log.txt` lu : séries des 01/12, 05/12 et 11/12 importées. Celle du 25/12 contre « Adversaire » était une simulation (Bastien, 26/12) : jamais publiée, fichier mis à la corbeille.
- [x] op.gg s'ouvre dans le panneau navigateur : page multi (5 joueurs) et page champions. Le relevé `tools/opgg-extract.js` ne ramenait plus rien (op.gg écrit « 2,77 » et non « 2.77 ») : corrigé, 25 champions relevés sur une page.
- [x] Git 2.56.1, Node 26.15, Python 3.12.10 ; `playwright` et `Pillow` installés. Copie de l'outil : `C:\Users\basti\Desktop\Perso\bbj-outil-draft`. Tests moteur et affichage OK. GitHub est connecté dans le panneau navigateur (bouton « Run workflow » visible).
- [x] Favori dans une vraie room Drafter : les bans et picks arrivent dans l'outil en même temps (Bastien, 26/12). Première ouverture lente, une bonne dizaine de secondes : cause non trouvée, à revoir si cela se répète.
- Pas testé : collecte Riot (elle écrit sur `main`), prépa complète, vrai import de série, lolalytics.

## 2. Fermer
- [x] Réponses de Bastien aux dernières questions intégrées (26/12).
- [ ] Examen de passage donné par Bastien, réussi.
- [ ] Rappel du patch 27.1 (12/01, 19h07) : nouveau rappel créé dans ce projet le 26/12. Reste à supprimer l'ancien, « Rappel BBJ : mise à jour patch 27.1 », créé le 15/12, qui renvoie vers le projet Claude.ai.
- [ ] Une prépa ou une petite version faite de bout en bout ici.
- [ ] Ensuite seulement : l'audit, `AUDIT.md`.
