# BBJ Outil Draft — contexte de reprise (v2.2, 10/12/2026)

À lire en premier dans toute nouvelle conversation : ce fichier remplace la relecture des anciennes conversations.
Le détail version par version est dans CHANGELOG.md (v11 → v2.2). Copie identique dans le projet claude.ai « Projets perso » : `claude/bbj-outil-draft-contexte.md`.

---

## 1. Accès et fichiers

- **Dépôt** : GitHub `Bastien-cpo/bbj-outil-draft`, branche `main`. Cloner dans `/home/claude/bbj-outil-draft`.
- **Site public** : https://bastien-cpo.github.io/bbj-outil-draft/. C'est la fenêtre ouverte par le favori Drafter ; elle lit `team.json`.
- **Artifact claude.ai** : slug `815ef5ae-5a01-492f-b169-424df25e1aea` (https://claude.ai/artifact/GyZpopvPMFSgBS3Bc7nPgu).
  - Fichiers publiés : `index.html` et `team.json`.
  - Toujours prendre la version live (`get_artifact`) avant `publish_files`.
  - Base de l'artifact : docs `team/config` (tiers, poids), `team/history`, `team/live`, `team/prep`, tous au format `{at, v}`.
  - L'artifact adopte l'historique et la préparation de `team.json` quand ils sont plus récents que ceux de la base.
- **Sources** : `src/` contient `data.js`, `meta.js`, `gen*.js`, `engine.js` (moteur), `ui.js` (interface), `template.html` (CSS et version), `builds.js`.
  - Build : `python3 build.py` produit `dist/index.html`. Le copier ensuite vers `index.html` et vers `/home/claude/pub/index.html` (dossier de publication de l'artifact).
- **Tests** : `tests/run.sh`, qui demande d'avoir lancé `python3 -m http.server 8765` dans le dépôt. Il doit afficher « Moteur : OK (300 drafts) » et « UI : OK ».
- **Outils** :
  - `tools/opgg-extract.js` et `tools/prep_build.py` : préparation adverse (section 6).
  - `scripts/` : scripts du PC de Bastien (export et import des séries).
  - `scripts/build_archive.py` : archive Parthénon.
- **Données brutes** : `db/` (voir `db/README.md`) :
  - `db/raw/` : parties brutes du client LoL ;
  - `db/archive-parthenon.json` : 72 games, du 11/06 au 17/11.
- **PC de Bastien** (Windows, accessible par le pont remote-devices) : `C:\Users\basti\Desktop\Perso\BBJ`.
  - On y trouve « Importer les series.bat », `bbj-importer.ps1`, `bbj-export.ps1` et `log.txt`.
  - Le bouton « Fin de série » dépose `bbj-serie-*.json` dans Téléchargements.
  - **Ne jamais lire ni partager `github-token.txt`.**

## 2. Règles de travail (demandées par Bastien)

- Réponses en **français**, concises. Utiliser les prénoms : Romain (top), Fabien (jungle), JH (mid), Bastien (ADC), Léo (support). Remplaçants : Bounty (coach, support) et Yeyozz (top) ; l'affinité d'un remplaçant compte ×1,6.
- **Phase de développement** : publier sur l'artifact (`index.html`) et commiter en local. **Ni tests ni push**, sauf demande.
- **Avant un match** (quand Bastien envoie les op.gg adverses) : préparation, tests complets, puis push GitHub.
- **Commits** : `git -c user.name=Claude -c user.email=noreply@anthropic.com commit`, avec les trailers `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` et `Claude-Session: …`.
- **Push** : `git -c push.negotiate=true push`. Toujours faire un `git fetch` avant, car le script du PC pousse `team.json` et `db/raw` directement sur GitHub.
- **Versions** : la version s'affiche dans `src/template.html` (« vX.Y · patch »). Chaque version a son entrée dans `CHANGELOG.md`, insérée en ligne 5 (la plus récente en haut).
- **Sécurité** : jamais de mot de passe ni de token, pas de CAPTCHA. Refuser les bannières de cookies. Demander avant d'envoyer, publier, acheter ou supprimer.
- **Stats** : échantillon Diamant+ (le niveau de l'équipe est Maître). Ne jamais supprimer ni affaiblir les matchups solo Q/pro à cause de nos ~80 scrims, trop peu nombreux pour conclure.
- Bastien veut qu'on lui signale de nous-mêmes les barèmes bancals.

## 3. L'outil aujourd'hui (v2.2)

### Onglets
- **Draft** : la draft en direct.
- **Préparation** (« Avant-match ») :
  - adversaire, notre lineup, lien vers leurs op.gg ;
  - **plan de bans** en tableau (#, champion, joueur et rôle, ses games et son WR, étiquettes, pourquoi) ;
  - **cartes « Leurs joueurs »** : rôle, rang, pic, note, ses 12 champions les plus joués à 5 games ou plus, avec une barre de volume et le WR en couleur ;
  - saisie manuelle des profils, repliée ;
  - bouton **« Nos pools »**, qui ouvre la vue Pools (tiers et fiches de nos stats), avec un seul bouton « ← Préparation » en haut.
- **Historique** : séries, revue de draft, analyse de game (timeline), bilan des drafts et archive Parthénon.
- Retirés : onglets Pools et Réglages, bans probables contre nous, demande d'analyse op.gg.
- Le Tuto (bouton en haut) contient l'installation, les sources des stats et le **favori Drafter**.
- Poids du score figés : affinité, force, synergie et matchup à 25 chacun. Les tiers D ne sont jamais proposés.

### Drafter
- Le favori « BBJ ➜ Drafter » ouvre le site GitHub, qui suit la room.
- **Drafter lié** (dernier signal il y a moins de 90 s) : l'outil est en **lecture seule**. Aucune action choose, confirm, sim, undo, clearslot, editslot, duo ni side ; Adversaire auto masqué. La saisie du résultat reste possible.
- **Le numéro de game de Drafter fait foi** : en game N, la série contient exactement N−1 games. Les doublons (fenêtre rouverte) sont supprimés et on ne revient jamais à une game précédente.
- 5 games au maximum : une game 6 est ignorée.
- Le côté vient du nom d'équipe (BBJ ou « Blocked by Jungle »), sinon d'un choix manuel Blue/Red.
- Un champion survolé sur Drafter est affiché en pointillés, sans être compté.
- Victoire/Défaite à saisir avant de passer à la partie suivante. Bastien la saisit à la main pendant la série.

### Fin de série et import
1. Le bouton « Fin de série » enregistre `bbj-serie-<id>.json` dans Téléchargements.
2. Bastien lance « Importer les series.bat » à la main, client LoL ouvert ; rien ne tourne en arrière-plan.
3. Le script relie chaque draft à la partie perso dont les **10 champions** sont identiques, sur les 7 derniers jours. Il charge le détail `/lol-match-history/v1/games/<id>`, car la liste ne contient que notre joueur.
4. Il publie la série et ses stats (bloc `x`, timeline v2) dans `team.json` sur GitHub, plus les fichiers bruts dans `db/raw`. Le marqueur `"history":{"series":[` est cherché en tolérant les espaces.
5. Il faut ensuite resynchroniser le dépôt local (`git fetch`) et republier `team.json` sur l'artifact pour que l'historique y apparaisse.

## 4. Moteur : picks (scorePick, recommendPicks)

- **Parties du score** : Affinité, Méta/force, Matchup, Synergie, plus les bonus (Exploite leur compo, Comble, Dégâts, Habitude…).
- **Barème** : 55 = neutre, meilleur pick ≈ 89, 5e suggestion ≈ 69.
  - Au-dessus de 88, compression douce.
  - +3 par vrai argument (jusqu'à +9).
  - 98-100 : gros counter, plus synergie, plus casse leur compo.
- **Affinité** : tier list, nos games en équipe (Parthénon et historique) et solo Q.
  - Plancher par tier : S 0,90 · A 0,78 · B 0,55.
  - Un champion hors pool est jugé sur la draft seulement ; il passe au mieux en 6e-7e s'il est excellent.
- **Force** : 65 % pro, 35 % solo Q.
  - Le pro est corrigé par l'effet réel des patchs depuis les Worlds, en comparant le WR solo Q avant/après plutôt qu'en comptant les buffs et nerfs.
  - Patch 26.24 appliqué depuis le 09/12.
- **Premiers picks** (B1, R1-R2) :
  - composante « prouvé en pro » (pické tôt en pro et sûr en blind) ; force solo Q ×1,25 en B1 et ×1,1 en R1-R2 ;
  - « 1er pick pro » réduit à 20 % quand le laner adverse est déjà connu ;
  - mot-clé « Confiance » : main S qui gagne chez nous, ou champion souvent banni contre nous et pris au moins 30 % des games où il est ouvert ;
  - échelle étirée pour les 2 premiers picks.
- **Matchup** :
  - Δ2 lolalytics Diamant+ (9 616 matchups).
  - Quand le laner adverse est connu, le counter est affiché avant la synergie, mais le score est inchangé.
  - Un flex double est évalué contre les deux possibilités : 0,3 × pire cas + 0,7 × espérance.
- **Synergie** :
  - Normalised Synergy Delta Diamant+, pondéré par paire de rôles : AS 1,5 · JS 1 · JM 1 · AJ 0,8 · MS 0,8 · JT 0,6 · autres 0,2.
  - 796 duos bot Diamant+ et les duos pro.
  - Duos dépendants (Xayah ↔ Rakan) : −8 si le partenaire est indisponible.
- **Compo** :
  - aucune alerte ni pénalité au pick 3 ; les manques comptent à partir du pick 4 (anneau bleu sur ce qui comble) ;
  - part « Dégâts » à partir de notre 4e pick (poids 0,7, puis 1,1 au 5e), sur les profils de dégâts **mesurés** lolalytics D+, compo complète projetée ;
  - un top pické avant notre dernier pick prend −8, sauf s'il est sûr en blind.
- **Habitude** : bonus jusqu'à +7 aux champions déjà joués chez nous contre leur laner connu.
- **Familles** : Engage, Pick, Réception, Poke, Dive, Teamfight, Split, Scaling, Early. Le bilan sous les compos est en texte ; les dégâts n'y apparaissent que si un type est sous 30 %.
- **Duos et paires** :
  - duos affichés tant qu'il nous reste un pick avant la phase de bans suivante (tiers S/A/B) ;
  - mention « Duo » seulement pour les duos pro avérés ;
  - paires R1-R2 : 5 au maximum, ramenées à 100.
- **Nos flex** : petite étiquette grise, seulement sur nos 2-3 premiers picks.

## 5. Moteur : adversaire (prédiction, bans, Adversaire auto)

- **Rôle adverse** (`enemyRole` dans ui.js) :
  - présence au rôle **réelle** : `m.off ? 0 : pres`, au moins 3 %, ou au moins 5 games pro ;
  - bonus si notre propre rôle est déjà pris (pick en réponse), plus les games du joueur scouté ;
  - le flex n'est retenu que si le 2e joueur a au moins 10 games (5 si le compte a moins de 300 games) et au moins la moitié des games du 1er.
  - Exemples : Xerath → mid, Sivir → ADC (jamais flex), Thresh → support.
- **Double flex** : attribution par les games (`permutations`). Bandeau « Rôles probables : … — 58 % de chances (d'après leurs games), échange possible » et « Akali : mid 36 games, top 22 games ». Le flex se résout tout seul quand ses autres rôles sont pris.
- **Prédiction** (`enemyCandidates`, `predictEnemy`) :
  - pool scouté, plus ce qu'il joue contre NOTRE laner (« vs »), méta, pro ;
  - **joueur scouté : 0 game sur le champion → ×0,25 ; 1 à 4 games → ×0,6** ;
  - compo prévue à plus de 75 % d'un seul type de dégâts → ×0,45 ;
  - sans scouting : champion vu en pro au rôle (au moins 2 games) ou présent à au moins 10 % en Diamant+.
- **Bans 1-3, plan de préparation** (`banPlan`) :
  - confort du compte : volume, part de ses parties, WR, KDA ; One-trick, Main, Confort ;
  - « Bat nos conforts » (au moins 15 games et 58 % contre nos S/A) ;
  - « Confort de deux joueurs » (dans le top 3 de deux joueurs) ;
  - bonus au meilleur joueur ; « Contrable par nous : X, Y » réduit le ban ;
  - « Préparé par leurs bans » : ils ont banni notre counter ;
  - sans plafond, pour garder un vrai ordre.
- **Bans 4-5** (`recommendBans`) :
  - pondérés par la **probabilité relative du pick** (0,35 + 0,65 × s/smax), pour rester cohérents avec les picks probables : 3,4 champions en commun sur 6 en moyenne dans l'historique ;
  - +0,3 pour le 1er pick probable d'un rôle, +0,15 pour le 2e ;
  - counters de nos picks, duos ou synergies à casser, enfermement mono-dégâts (uniquement avec un adversaire scouté) ;
  - en bleu, pas de « Blindable » (le rouge contre-pick le top) ;
  - **on ne se banne pas nos conforts S/A**, sauf duo adverse très fort ;
  - ADC AP moins probable s'ils ont déjà un carry AP (×0,5).
- **Choix d'équipe** :
  - enchanteurs ×0,55 sur les **bans seulement** (Janna, Karma, Nami, Lulu, Milio, Seraphine, Sona, Soraka, Yuumi, Renata, Senna, Zilean, Taric, Bard, Ivern) ;
  - champion jamais vu en pro ×0,92.
  - Philosophie : **enfermer l'adversaire dans des picks qui n'aident pas sa compo** (ex. un support enchanteur à côté de Kai'Sa), plutôt que viser son confort à tout prix. Ne pas bannir un champion que le joueur ne joue pas en solo Q.
- **Adversaire auto** (bouton à côté de « Nouvelle série », masqué si Drafter est lié) :
  - drafte avec le même moteur vu de son côté, en ne voyant que notre solo Q ;
  - avec profils : picks limités à ses 8 champions les plus joués au rôle ;
  - attend le choix du côté, garde le top pour la fin, évite les picks contrables.

## 6. Fiches adverses et préparation

- **Fiche (modal, clic sur un joueur adverse)** :
  - rang, pic, games, WR ;
  - **tous les champions joués en solo Q** (25 relevés), triés par games ; ceux sous 5 games sont **grisés** ;
  - ce qui est banni, pické ou grillé en fearless disparaît et la liste se complète ;
  - rien n'est exclu pour de mauvaises stats (ex. une Kai'Sa à 41 % a été MVP) ;
  - menaces sur nos S puis A, nos réponses (counters joués chez nous, nos S/A, solo Q) ;
  - une fois notre laner pické : WR de notre pick contre chaque champion de son pool, et ce qu'il joue d'habitude contre lui.
- **Procédure de préparation (économe)**, pour chaque joueur du multi op.gg :
  1. Ouvrir dans le navigateur intégré `https://op.gg/fr/lol/summoners/euw/<Pseudo>-<TAG>/champions`.
  2. Exécuter `tools/opgg-extract.js` avec `javascript_tool`, `K=1` et `FW` = largeur du « coordinate frame » des captures (800 en général). Le script refuse les cookies et renvoie [x, y] : faire un **clic réel** dessus.
  3. Recommencer pour K=2 à 5, puis lancer K=0, qui renvoie 25 champions et les « vs » des 5 premiers (environ 11 appels par joueur, sans capture d'écran).
  4. Lire le rang et le pic sur la page profil, en une seule lecture de texte.
  5. Écrire `/tmp/prep.txt` (format décrit en tête de `tools/prep_build.py`), puis lancer `python3 tools/prep_build.py /tmp/prep.txt`. Le script met à jour `team.json` et produit `/tmp/prep_db.json`, et signale les noms inconnus du moteur.
  6. Faire `db_write team/prep` (lire la version d'abord), puis build, publication de `index.html` et `team.json`, tests et push.
  7. Notes : une phrase par joueur (style, main, faiblesse chiffrée), sans pseudo des nôtres. Format des flex : « Karma (mid) ».
- Règle : un compte avec moins de 80 games environ sur la saison → aller chercher ses saisons précédentes et ses comptes secondaires.

## 7. Données et sources

- Méta, matchups (Δ2) et synergies : lolalytics Diamant+, 30 jours. Profils de dégâts : lolalytics D+ du 03/12 (`data/lola-degats-dplus-2026-12-03.txt`).
- Pro : 12 746 games pro 2025-2026 (ordre de pick, duos). Calibrage pro à refaire à la reprise de janvier 2027.
- Nos games : Parthénon (72 games jusqu'au 17/11), puis l'historique de l'outil. Dans l'historique, 5 séries au 10/12 : 17/11 PickUp, 19/11 Funky, 26/11 EQX (compétition), 30/11 PouetPouet, 03/12 « Adversaire 03/12 ».
- Pools : tiers dans `team/config` (base de l'artifact) et `team.json.config`, à garder identiques.
  - Exemple : Fabien a Wukong en S et Shaco en A.

## 8. Pistes ouvertes (backlog)

1. **Calibrage de l'outil** : enregistrer à chaque pick le n°1 de l'outil et son score, puis comparer avec l'or à 15 min contre le vis-à-vis, la part de dégâts, le rôle tenu et le résultat. Premier essai sur 70 picks : pas de signal net.
2. **Leçons de nos scrims** : malus plafonné quand l'adversaire a déjà pické un champion contre lequel on a perdu nettement (top et mid d'abord). Doublon des 3 games du 17/11 (archive Parthénon et historique) à dédoublonner.
3. **Builds adaptés** (v1.21-1.24) : travail en cours, règles écrites à la main, builds de base à relever à chaque patch.
4. **Lookahead** (réponses adverses) pour les picks 4-5.
5. Calibrage sur les games pro dès la reprise de janvier 2027.
