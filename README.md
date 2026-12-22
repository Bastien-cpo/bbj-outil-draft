# BBJ Outil Draft

**Guides :** [Guide de l'outil](guides/GUIDE.md) · [Installer le favori Drafter](guides/FAVORI.md)

Outil d'aide à la draft League of Legends (fearless) pour l'équipe BBJ : bans et picks suggérés, préparation contre un adversaire (op.gg), analyse de fin de draft, historique des scrims, synchro en direct avec Drafter.

- Site : https://bastien-cpo.github.io/bbj-outil-draft/ (`index.html`, `champs.webp`, `items.webp`, `team.json` à la racine).
- Code : `src/` (JavaScript sans serveur) assemblé par `python3 build.py` en un seul `index.html`.
- Sortie de version : `tools/release.sh "message"` (build + tests + contrôles + commit + push).
- Versions : [CHANGELOG.md](CHANGELOG.md).

**Reprise du développement (Claude ou humain)** : [CLAUDE.md](CLAUDE.md) (accès, règles, carte du code), procédures dans `.claude/skills/`, méthode et structure dans [docs/METHODE.md](docs/METHODE.md), calcul des notes dans [docs/CONTEXTE.md](docs/CONTEXTE.md).
