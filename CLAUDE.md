# BBJ Outil Draft — instructions pour Claude

Outil de draft LoL (fearless) de l'équipe **BBJ (Blocked by Jungle)**, utilisé avec drafter.lol. Réponses **en français**, concises. Économie de crédits : ne lire que les fichiers utiles à la tâche (voir la carte du code), jamais un fichier `gen*.js` en entier (données sur une ligne de 170 Ko).

Le relais de séance (état, feuille de route) est dans le projet claude.ai « Outil de draft BBJ » : `claude/relais-outil-draft.md`. Le détail des calculs du moteur est dans `docs/CONTEXTE.md` (à ouvrir seulement si la tâche touche au moteur).

## Procédures (skills `.claude/skills/`)
| Tâche | Skill |
|---|---|
| Préparer un adversaire (multi op.gg envoyé par Bastien) | `prepa-adverse` |
| Vérifier / réparer l'import d'une série (« Fin de série ») | `import-serie` |
| Sortir une version (build, tests, changelog, push) | `sortie-version` → `tools/release.sh` |
| Mettre à jour les données après un patch LoL | `maj-patch` |

## Accès
- Dépôt `Bastien-cpo/bbj-outil-draft`, branche `main`, cloné dans `/home/claude/bbj-outil-draft`. Toujours `git pull --rebase` avant de commencer et avant de pousser : le script du PC pousse `team.json` et `db/raw/` directement sur GitHub.
- Site (GitHub Pages, favori « BBJ ➜ Drafter ») : https://bastien-cpo.github.io/bbj-outil-draft/ — lit `index.html`, `champs.webp`, `items.webp`, `team.json` à la racine. Mise en ligne 1-2 min après le push.
- PC de Bastien (« pc-bastien », Windows, Firefox) via remote-devices, **sans shell** : `C:\Users\basti\Desktop\Perso\BBJ` (`Importer les series.bat`, `bbj-importer.ps1`, `bbj-export.ps1`, `log.txt`, `parties/`, `series-importees/`) et `C:\Users\basti\Downloads` (lecture). Bastien lance lui-même les `.bat`. **Ne jamais lire ni partager `github-token.txt`.**
- op.gg : navigateur intégré du PC (`Claude_Browser`), refuser les cookies, jamais de CAPTCHA ni de mot de passe.
- L'ancienne page artifact Claude n'est plus mise à jour (décision du 12/12) : ne plus la publier.

## Règles de travail
- Commits signés Claude : `git -c user.name=Claude -c user.email=noreply@anthropic.com commit` + trailer `Co-Authored-By: Claude <noreply@anthropic.com>`. Push : `git -c push.negotiate=true push origin main`.
- Tests : `node tests/engine_fuzz.js` = 50 drafts (doit afficher « Moteur : OK »). `N=300` seulement si Bastien le demande ou avant un match officiel. Test d'interface (`tests/ui_scenarios.py`, Playwright + serveur 8765) seulement pour une version avancée.
- Chaque version : version affichée dans `src/template.html` (« vX.Y · patch 26.xx ») + entrée synthétique en tête de `CHANGELOG.md` (ne lire que les ~20 premières lignes du changelog).
- Ne jamais supprimer ni affaiblir les données de matchup solo Q/pro à cause de nos ~80 scrims (trop peu pour conclure). Signaler de soi-même les données ou barèmes bancals.
- Demander avant d'envoyer, publier hors dépôt, acheter ou supprimer.

## L'équipe
- Titulaires (prénoms dans l'outil) : **Romain** top, **Fabien** jungle, **JH** mid, **Bastien** ADC (co-manager avec JH), **Léo** support. Remplaçants : **Bounty** (coach à mi-temps, support quand Léo est absent → priorité à son confort) et **Yeyozz** (top) ; affinité d'un remplaçant ×1,6.
- Niveau ~Maître → stats sur échantillon Diamant+. Scrims ≈ 3 games ; officiels en BO3 fearless ; infos adverses = nom + op.gg. Éliminés le 26/11 (EQX), l'outil continue d'évoluer avec chaque série.
- Parthénon = site d'équipe géré par Pascal (archive jusqu'au 17/11) ; depuis, nos games viennent de « Fin de série » (PC de Bastien). Les coéquipiers n'installent que le favori.
- Le top a un pool peu adapté au counterpick ; le pick 5 rouge n'est pas toujours le top ; à notre niveau les matchups de lane comptent plus que chez les pros. Flex à signaler discrètement (Viktor/Syndra entre Bastien et JH, Ambessa, Mundo…).

## Philosophie de draft (validée par Bastien)
- Vision : automatiser la draft (conseiller branché sur Drafter) et surtout mesurer/améliorer la qualité de nos drafts dans le temps (revue). Outil léger, rapide, sans lag ; raccourcis clavier pas prioritaires. v1.0 = première version partagée à l'équipe (21/11/2026).
- Bans 1-3 : confort adverse (selon nos counters et leurs bans) ; bans 4-5 adaptés aux picks, counters, blindables ; bans d'enchanteurs peu rentables. Idée clé : enfermer l'adversaire (ex. triple AP via les bans 4-5) puis pick anti-AP ; ne pas bannir ce qu'un joueur ne joue pas en solo Q.
- Données : jusqu'à la reprise pro (janvier 2027), patch notes = source principale ; pro = référence (blindabilité, counters, synergies), corrigée par l'effet réel des patchs (WR solo Q avant/après). Utiliser notre historique pour ne pas répéter les drafts/matchups perdus (top et mid surtout).
- Sur 80 games, la note de draft ne prédit pas nos victoires (corrélation 0,00) : confort et cohérence de compo comptent (voir `docs/analyses/`).

## Carte du code (fonction → fichier)
| Fichier | Contenu | Fonctions clés |
|---|---|---|
| `src/data.js` | champions, tier lists (`TIERS_RAW`), stats d'équipe Parthénon, `PLAYERS`, `PATCHES_SINCE_PRO`, `SINCE_PRO_WR_RAW`, `PATCH_NEXT`, duos prouvés | — |
| `src/meta.js` | méta solo Q OP.GG (`OPGG_META_RAW`), solo Q de nos joueurs (`OUR_SOLOQ`) | — |
| `src/gen.js` | `ICON_KEYS` (ordre du sprite `champs.webp`) | — |
| `src/gen2.js` | `PRO3_RAW` (présence/ordre pro) | — |
| `src/gen3.js` | `SYN_DP_RAW` (synergies), `DMG_RAW` (profils de dégâts) | — |
| `src/gen4.js` | `LOLA_RAW` (matchups Δ2 lolalytics), ordre de pick pro, `PRO_DUO_RAW`, `RIOT_KEYS_RAW` | — |
| `src/genbot.js` | `BOT_SYN_RAW` (796 duos bot) | — |
| `src/engine.js` (1 240 l.) | tout le calcul | affinité `affinity` l.176 · force `force`/`proScore` l.114-125 · synergie `synergy` l.217 · matchup `matchup` l.265 · compo `cohesion` l.302 · **`scorePick` l.339** · `recommendPicks` l.528 · `predictEnemy`/`enemyCandidates` l.605-616 · `recommendDuos`/`pickIdeas` l.690-711 · **`banPlan` l.801** · **`recommendBans` l.863** · familles `familiesOf` l.989 · analyse finale `analyzeFinal` l.1126 · revue `draftReview` l.1195 · `defaultConfig` l.138 |
| `src/builds.js` | builds adaptés (brouillon) | `draftBuilds` l.70 |
| `src/ui.js` (1 030 l.) | interface | rôle adverse **`enemyRole` l.797** · Drafter `applyDrafter` l.114 · `viewDraft` l.347 · `viewPrep` l.685 · `viewHistory` l.324 · fiche adverse `scoutModal` l.640 · Adversaire auto `simEnemyChoice` l.818 · chargement `team.json` `initSnapshot` l.1009 · code du favori `RELAY_CODE` l.94 |
| `src/template.html` | page, CSS, **numéro de version** (l.267) | — |
| `build.py` | assemble `src/` → `index.html` (racine) | — |
| `team.json` | `config` (tiers), `prep` (préparation adverse), `history.series` (nos séries + stats) | — |
| `tools/` | `release.sh`, `prep_build.py`, `opgg-extract.js` | — |
| `scripts/` | copies des scripts du PC (export/import des séries), `build_archive.py` | — |
| `db/` | `archive-parthenon.json` (72 games), `raw/*.json.gz` (parties brutes) — voir `db/README.md` | — |
| `docs/` | `CONTEXTE.md` (moteur), `analyses/`, `archive/` (changelog complet) | — |
| `archive/` | sources brutes déjà converties (lolalytics, metabot, gol.gg, Parthénon…), ancien `relay/` | — |

Les numéros de ligne bougent : les vérifier avec `grep -n "function nom" src/fichier.js` avant d'éditer.
