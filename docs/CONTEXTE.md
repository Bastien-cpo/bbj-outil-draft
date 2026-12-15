# BBJ Outil Draft — détail du moteur (v2.2, mis à jour le 15/12/2026)

Référence technique : fonctionnement de l'outil et des calculs. À ouvrir seulement quand la tâche touche au moteur ou à l'interface.
Accès, règles et carte du code : `CLAUDE.md`. Procédures : `.claude/skills/`. Analyses chiffrées : `docs/analyses/`. Historique des versions : `CHANGELOG.md`.

---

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
5. Resynchroniser le dépôt local (`git pull --rebase`) avant toute modification. Vérification et dépannage : skill `import-serie`.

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
- Procédure de préparation : skill `.claude/skills/prepa-adverse/`.
- Règle : un compte avec moins de 80 games environ sur la saison → aller chercher ses saisons précédentes et ses comptes secondaires.

## 7. Données et sources

- Méta, matchups (Δ2) et synergies : lolalytics Diamant+, 30 jours. Profils de dégâts : lolalytics D+ du 03/12 (`data/lola-degats-dplus-2026-12-03.txt`).
- Pro : 12 746 games pro 2025-2026 (ordre de pick, duos). Calibrage pro à refaire à la reprise de janvier 2027.
- Nos games : Parthénon (72 games jusqu'au 17/11), puis l'historique de l'outil. Dans l'historique, 5 séries au 10/12 : 17/11 PickUp, 19/11 Funky, 26/11 EQX (compétition), 30/11 PouetPouet, 03/12 « Adversaire 03/12 ».
- Pools : tiers dans `team.json` → `config.tiers` (et `TIERS_RAW` dans `data.js` pour les valeurs par défaut).
  - Exemple : Fabien a Wukong en S et Shaco en A.

## 8. Pistes ouvertes (la feuille de route à jour est dans le relais du projet)

1. **Calibrage de l'outil** : enregistrer à chaque pick le n°1 de l'outil et son score, puis comparer avec l'or à 15 min contre le vis-à-vis, la part de dégâts, le rôle tenu et le résultat. Premier essai sur 70 picks : pas de signal net.
2. **Leçons de nos scrims** (principe validé le 30/11) : garder les matchups solo Q/pro, ajouter une mémoire de nos erreurs.
   - Périmètre : top et mid d'abord ; jungle à moitié ; bot seulement par paire exacte, poids faible.
   - Adversaire pické avant nous : malus sur nos candidats déjà battus par ce champion, raison affichée (ex. « Ornn contre Olaf : 2 défaites, −1,7k et −2,3k à 15 min ») ; les matchups gagnés aussi.
   - En blind : alerte si un champion qui nous bat souvent reste disponible (Aatrox, Olaf, Gwen top, Viktor mid) + proposition de le garder pour les bans 4-5.
   - Garde-fou : malus plafonné (ne remplace jamais le matchup), pondéré par le nombre de games (2 = faible, 4+ = plein) et l'ampleur (lane −1,5k à 15 min), chiffres visibles, titulaires seulement ; mise à jour à chaque « Fin de série ».
   - Doublon : les 3 games du 17/11 sont dans l'archive Parthénon et dans l'historique → dédoublonner (signature durée + or des 5 joueurs) ; le bonus de bans « menaces scrim » (1,25) est donc un peu gonflé.
   - Constats chiffrés : `docs/analyses/scrims-parthenon-2026.md`.
3. **Builds adaptés** (v1.21-1.24 : clic sur nos champions en fin de draft, items exclusifs, anti-soin limité à 1-2 porteurs, ADC 3 premiers items offensifs) : brouillon. À reprendre : règles écrites à la main, listes de champions (soins, boucliers, mêlée…), builds de base OP.GG à relever à chaque patch, certains builds à moins de 6 items.
   - Retours coach (26/11) : habitudes adverses contre nos picks, fiches qui suivent la draft, familles de jeu (visuel des icônes à affiner).
4. **Lookahead** (réponses adverses) pour les picks 4-5.
5. Calibrage sur les games pro dès la reprise de janvier 2027.
