# BBJ Outil Draft — instructions pour Claude

Outil de draft LoL (fearless) de l'équipe **BBJ (Blocked by Jungle)**, utilisé avec drafter.lol. Réponses **en français**, concises. Économie de crédits : ne lire que les fichiers utiles à la tâche (voir la carte du code), jamais un fichier `gen*.js` en entier (données sur une ligne de 170 Ko).

Projet développé dans **Claude Code**, sur le PC Windows de Bastien ; l'ancien projet claude.ai est une archive.

## Par où commencer
| Besoin | Fichier |
|---|---|
| Pourquoi l'outil existe, ce qui serait une réussite | `docs/projet/VISION.md` |
| Travailler avec Bastien : lots, validation, conversations en parallèle, charte visuelle, pièges | `docs/projet/TRAVAIL.md`, **à lire avant toute tâche** |
| Quoi faire, dans quel ordre, qui est dessus | `docs/projet/TACHES.md` |
| Décisions passées et leurs raisons (long : y chercher un mot) | `docs/projet/DECISIONS.md` |
| Avant de toucher au score, puis structure et tests | `docs/projet/PHILOSOPHIE.md`, `docs/CONTEXTE.md`, `docs/METHODE.md` |

Demande sans tâche précise : dire l'état en quelques lignes et proposer le prochain lot. **Chaque décision de Bastien s'écrit dans `DECISIONS.md` dans le même tour.** Ce dépôt est public : aucun secret, aucun jugement sur une personne ; ce qui est privé va dans `CLAUDE.local.md` (jamais envoyé sur GitHub).

## Procédures (skills `.claude/skills/`)
| Tâche | Skill |
|---|---|
| Préparer un adversaire (multi op.gg envoyé par Bastien) | `prepa-adverse` |
| Vérifier / réparer l'import d'une série (« Fin de série ») | `import-serie` |
| Sortir une version (build, tests, changelog, push) | `sortie-version` → `tools/release.sh` |
| Mettre à jour les données après un patch LoL | `maj-patch` |
| Coder · relire avant publication · préciser une idée floue | `ponytail` · `ponytail-review` · `grill-me` |
| Finir un lot ou une séance | `relais` |

## Accès
- Dépôt `Bastien-cpo/bbj-outil-draft`, branche `main`. Toujours `git pull --rebase` avant de commencer et avant de pousser : le script du PC pousse `team.json` et `db/raw/` directement sur GitHub.
- Site (GitHub Pages, favori « BBJ ➜ Drafter ») : https://bastien-cpo.github.io/bbj-outil-draft/ — lit `index.html`, `champs.webp`, `items.webp`, `team.json` à la racine.
- Dossier d'import, hors dépôt : `C:\Users\basti\Desktop\Perso\BBJ` (`Importer les series.bat`, `bbj-importer.ps1`, `bbj-export.ps1`, `log.txt`, `parties/`, `series-importees/`). Lecture libre ; demander avant d'y écrire ou d'y lancer un script. **Ne jamais lire ni partager `github-token.txt`.** Navigateur de Bastien : Firefox.
- op.gg et lolalytics : panneau navigateur de l'application Claude ; refuser les cookies, jamais de CAPTCHA ni de mot de passe.
- Outils : Git (avec Git Bash, pour `tools/release.sh`), Node, Python avec `playwright` et `Pillow`.

## Règles de travail
- Commits signés Claude, comme dans `tools/release.sh`.
- Tests : `tools/release.sh` les lance tous (moteur sur 50 drafts). `N=300` seulement si Bastien le demande ou avant un match officiel. `python3 tests/ui_scenarios.py` si l'affichage ou `relay/` change.
- Des notes ont bougé : les montrer à Bastien avant de publier. Dire si le changement touche le moteur d'équipe, l'adversaire auto ou les deux.
- **Ne jamais déplacer** `relay/overlay.js` ni un fichier lu par le site : le favori de chaque joueur pointe dessus.
- Chaque version : version affichée dans `src/template.html` (« vX.Y · patch 26.xx ») + entrée synthétique en tête de `CHANGELOG.md` (n'en lire que le début).
- Ne jamais supprimer ni affaiblir les données de matchup solo Q/pro à cause de nos ~80 scrims (trop peu pour conclure). Signaler de soi-même les données ou barèmes bancals.
- Demander avant d'envoyer, publier hors dépôt, acheter ou supprimer.
- `docs/projet/MIGRATION.md` présent : la migration n'est pas finie, la terminer d'abord.

## L'équipe
Romain top, Fabien jungle, JH mid, Bastien ADC, Léo support ; remplaçant Yeyozz (top). Détail et philosophie de draft : `docs/EQUIPE.md`, à lire avant de toucher aux notes ou aux bans.

## Carte du code (fonction → fichier)
| Fichier | Contenu | Fonctions clés |
|---|---|---|
| `src/data.js` | champions, tier lists (`TIERS_RAW`), stats d'équipe Parthénon, `PLAYERS`, `PATCH_LOG`, `SINCE_PRO_WR_RAW`, `PATCH_NEXT`, duos prouvés | — |
| `src/meta.js` | méta solo Q OP.GG (`OPGG_META_RAW`), solo Q de nos joueurs (`OUR_SOLOQ`) | — |
| `src/gen.js` | `ICON_KEYS` (ordre du sprite `champs.webp`) | — |
| `src/gen2.js` | `PRO3_RAW` (présence/ordre pro) | — |
| `src/gen3.js` | `SYN_DP_RAW` (synergies), `DMG_RAW` (profils de dégâts) | — |
| `src/gen4.js` | `LOLA_RAW` (matchups Δ2 lolalytics), ordre de pick pro, `PRO_DUO_RAW`, `RIOT_KEYS_RAW` | — |
| `src/genbot.js` | `BOT_SYN_RAW` (897 duos bot), `CROSS_RAW` (counters entre rôles) | — |
| `src/engine.js` | tout le calcul | affinité `affinity` · force `force`/`proScore` · synergie `synergy` · matchup `matchup` · counters entre rôles `crossEdge` · compo `compTags` · plans `planRead` · **`scorePick`** · `recommendPicks` · `predictEnemy`/`enemyCandidates` · flex surprise `flexIdeas` · `pickIdeas` · **`banPlan`** · **`recommendBans`** · familles `familiesOf` · analyse finale `analyzeFinal` · revue `draftReview` · `defaultConfig` |
| `src/compos.js` | compos types, bandeau de compos en draft, plan de game de la Préparation | `COMPOS` · `compoIdeas` · `gamePlans` · `gamePlan` (fin de draft) · `teamWeak` · `surprisePicks` |
| `src/duree.js` | winrate selon la durée de la partie | `lateGain` |
| `src/builds.js` | builds adaptés (brouillon) | `draftBuilds` |
| `src/histo.js` | onglet Historique, bilan de la prépa après une série | `viewHistory` · `histStats` · `prepReview` · `packProf` |
| `src/ui.js` | interface | rôles des 10 picks **`resolveFlex`** (calcul `solveRoles` dans `engine.js`) · Drafter `applyDrafter` · `viewDraft` · `viewPrep` · fiche adverse `scoutModal` · Adversaire auto `simEnemyChoice` · chargement `team.json` `initSnapshot` · code du favori `RELAY_CODE` |
| `src/template.html` | page, CSS, **numéro de version** | — |
| `build.py` | assemble `src/` → `index.html` (racine) | — |
| `splash/` | splash arts 720 × 405, nom = clé de `ICON_KEYS`. Nouveau champion : l'ajouter | — |
| `team.json` | `config` (tiers), `prep` (préparation adverse), `history.series` (nos séries + stats) | — |
| `relay/overlay.js` | script du favori | — |
| `tests/` | `harnais.js` (charge le vrai code), `engine_fuzz.js`, `cas.js` (bugs déjà corrigés), `notes.js`, `controle.js`, `ui_scenarios.py` | — |
| `tools/` | `release.sh`, `secours.py` (copie hors ligne), `prep_build.py`, `opgg-extract.js`, `maj_patch.py`, `croise.py`, `lola-collect.js`, `duree-collect.js`, `compos.js` (vérifier les compos types), `pro-calib.js`, `rejeu.js`, `premiers-picks.js`, `pro-etude.js` (12 781 games pro) | — |
| `scripts/` | copies des scripts du PC (export/import des séries), `build_archive.py` | — |
| `db/` | `archive-parthenon.json` (72 games), `raw/*.json.gz` (parties brutes) — voir `db/README.md` | — |
| `docs/` | `CONTEXTE.md` (notes), `METHODE.md` (travail), `EQUIPE.md`, `analyses/`, `archive/` | — |
| `archive/` | sources brutes déjà converties | — |

## Lire le code sans gaspiller
- Trouver une fonction : `grep -n "function nom" src/engine.js src/ui.js | cut -c1-160`, puis lire seulement ses lignes.
- Toujours `| cut -c1-200` après un `grep` : une ligne de données peut faire 170 Ko. Ne jamais chercher dans `index.html`, c'est une copie générée de `src/`.
