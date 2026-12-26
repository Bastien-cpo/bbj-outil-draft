# Migration depuis Claude.ai : ce qui reste à faire

Supprimer ce fichier quand tout est coché.

## 1. Récupérer les documents exacts
Source : l'export de données Claude.ai, dézippé par Bastien dans `import-claude-ai/` à la racine (ignoré par Git : il contient **toutes** ses conversations, y compris personnelles).
- [ ] Regarder la structure avec un script, sans afficher de contenu. Ne garder que ce qui concerne le projet « Outil de draft BBJ ». **Ne jamais lire, résumer ni copier le reste.**
- [ ] Les documents y sont-ils ? À chercher comme documents du projet, sinon dans les conversations (appels `project_write`, réponses `project_read`). Prendre la dernière version, avec les modifications partielles.
- [ ] Copier par script, sans réécrire ni résumer. Comparer à la liste ci-dessous et signaler chaque absent à Bastien : le projet Claude.ai reste consultable.

| Document Claude.ai (`claude/…`) | Destination |
|---|---|
| `decisions.md` | `docs/projet/DECISIONS.md`, partie « Avant le 26/12/2026 » |
| `philosophie.md` | déjà repris : comparer avec `PHILOSOPHIE.md` |
| `fiches/consignes.md`, `relais-outil-draft.md`, `etat.json` | déjà repris dans `TRAVAIL.md` et `TACHES.md` : vérifier qu'il n'y manque rien |
| `fiches/` : chantiers, feuille-de-route, versions-moteur, notes-exceptionnelles, counters-entre-roles, retours-coach, fin-de-draft, preparation, reponse-adverse, score-v4.8, rejeu-scrims, audit-visuel, audit-chatgpt-prompts, audit-chatgpt-tri, audit-chatgpt-2-tri, chantier-bans, chantier-bans-2, bans-reponses-bastien, adversaires-profils, labo-2026-12-24, labo-2026-12-24-suite, familles-donnees, familles-stats, familles-reception, manques-compo, premier-pick-pro, refonte-draft-visuelle, veille-champ-select, jauges-compo, duo-inhabituel, captures | `docs/projet/fiches/` |
| `fiches/` : v4.21-prete, v4.22-prete, v4.22-code, v4.24-prete, v4.24-code, v4.26-prete, v4.33-code, labo-code, labo-bans-2-code | `docs/projet/archive/` (code déjà publié) |
| `journal/` : 2026-12-22 · 23, 23-2 à 23-6 · 24, 24-2 à 24-4 · 25, 25-2 à 25-4 · 26 | `docs/projet/archive/journal/` |
| `archives/` : relais-2026-12-15 · 22 · 23, 23-2 à 23-4 · 24, 24-2 · 25, 25-2 à 25-4 · 26 | `docs/projet/archive/relais/` |

Total : 74 documents. Avant d'envoyer sur GitHub : montrer à Bastien les passages qui jugent une personne ou qui donneraient un avantage à un adversaire ; ils vont dans `CLAUDE.local.md`.

## 2. Retrouver ce qui n'a jamais été écrit
- [ ] Dans les conversations BBJ seulement : règles, préférences, idées, refus et raisons donnés par Bastien, absents de `docs/projet/`. Citer la date. Lui présenter la liste **en une fois** ; ajouter ce qu'il valide.

## 3. Vérifier le PC
- [ ] `git --version`, `node --version`, `python --version`, `python -c "import playwright, PIL"` ; proposer d'installer ce qui manque.
- [ ] `NOPUSH=1 tools/release.sh "Essai"` dans Git Bash sur une branche : tests moteur, cas, contrôles et affichage OK. `index.html` ne doit pas changer.
- [ ] Le script d'affichage `captures.md` : le mettre dans `tools/`, adapté à Windows.
- [ ] Accès : lire `log.txt` du dossier d'import, ouvrir op.gg dans le panneau navigateur, envoyer une branche sur GitHub.

## 4. Fermer
- [ ] Examen de passage donné par Bastien, réussi.
- [ ] Rappel du patch 27.1 (12/01, 19h07) : il renvoie encore vers le projet Claude.ai, en créer un nouveau et supprimer l'ancien.
- [ ] Une prépa ou une petite version faite de bout en bout ici.
