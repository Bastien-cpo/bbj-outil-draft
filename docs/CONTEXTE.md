# Moteur et interface : comment l'outil calcule (vérifié pour la v4.59)

Chaque chiffre de cette page a été relu dans `src/` le 22/12/2026. `tools/release.sh` refuse une version qui change `src/engine.js` sans mettre cette page à jour.
Méthode de travail et structure du dépôt : `docs/METHODE.md`. Équipe et philosophie : `docs/EQUIPE.md`. Analyses chiffrées : `docs/analyses/`. Ancienne version de cette page : `docs/archive/CONTEXTE-v2.2.md`.

## 1. Onglets
- **Draft** : la draft en direct, avec bans, picks, prédiction adverse, analyse finale et builds.
- **Préparation** : adversaire, lineup, plan de bans, cartes de leurs joueurs, saisie manuelle, bouton « Nos pools » (tiers et fiches).
- **Historique** (`src/histo.js`) : bilan de l'équipe, champions par poste, séries (archive Parthénon comprise), bilan de la prépa (`prepReview`), puis revue et analyse de chaque game.
- **Tuto** (bouton en haut) : installation, lecture des notes, favori Drafter.

## 2. Drafter et fin de série
Le favori charge `relay/overlay.js` depuis le site. **Ne jamais déplacer ce fichier** : l'adresse est enregistrée dans le navigateur de chaque joueur.
Il lit la page Drafter toutes les 0,5 s et envoie l'état à `applyDrafter` (`src/ui.js`).
Ouvert en cours de série, l'outil signale les games manquantes (`missingGames`) et demande les champions déjà joués. Si les cases de Drafter sont introuvables (`ok:false`), la dernière draft reste affichée.
Les 5 meilleurs conseils par rôle affichés à chacun de nos picks sont gardés avec la game (`log`) : la revue compare à ce que l'équipe a vu.
Après import, `fixRoles` (`src/ui.js`) remplace les rôles de la draft par ceux du client LoL, plus fiables.

### Drafter
- Le favori « BBJ ➜ Drafter » ouvre le site GitHub, qui suit la room.
- **Drafter lié** (dernier signal il y a moins de 90 s) : l'outil est en **lecture seule**. Aucune action choose, confirm, sim, undo, clearslot, editslot ni duo ; Adversaire auto et « Partie suivante » masqués. Le côté et le résultat restent cliquables.
- **Côté** (`sideFromDrafter`) : un clic Blue / Red retient les deux noms affichés (`live.sideNames`) et suit leurs changements de côté ; sinon BBJ reconnu ; sinon l'outil demande. Noms vides, identiques ou génériques (« Blue », « Team 1 ») : redemandé à chaque game.
- **« Passer en manuel »** (`live.byHand`), dans le bandeau quand Drafter ne répond plus ou que sa draft est illisible : Drafter n'écrit plus rien jusqu'à « Reprendre Drafter ».
- **Deux fenêtres** : celle qui reçoit Drafter garde la main, sinon la plus récente. L'autre prévient et n'enregistre plus (`retireWindow`).
- **Le numéro de game de Drafter fait foi** : en game N, la série contient exactement N−1 games. Les doublons (fenêtre rouverte) sont supprimés et on ne revient jamais à une game précédente.
- 5 games au maximum : une game 6 est ignorée.
- Le côté vient du nom d'équipe (BBJ ou « Blocked by Jungle »), sinon d'un choix manuel Blue/Red.
- Un champion survolé sur Drafter est affiché en pointillés, sans être compté.
- Victoire/Défaite à saisir avant de passer à la partie suivante. Bastien la saisit à la main pendant la série.

### Fin de série et import
1. Le bouton « Fin de série », confirmé par un 2e clic, enregistre `bbj-serie-<id>.json` dans Téléchargements.
2. Bastien lance « Importer les series.bat » à la main, client LoL ouvert ; rien ne tourne en arrière-plan.
3. Le script relie chaque draft à la partie perso dont les **10 champions** sont identiques, sur les 7 derniers jours. Il charge le détail `/lol-match-history/v1/games/<id>`, car la liste ne contient que notre joueur.
4. Il publie la série et ses stats (bloc `x`, timeline v2) dans `team.json` sur GitHub, plus les fichiers bruts dans `db/raw`. Le marqueur `"history":{"series":[` est cherché en tolérant les espaces.
5. Resynchroniser le dépôt local (`git pull --rebase`) avant toute modification. Vérification et dépannage : skill `import-serie`.

## 3. La note d'un pick (`scorePick`)

La note est une moyenne pondérée de critères notés de 0 à 1 (0,5 = neutre), puis étirée sur 100, puis corrigée par des bonus et malus.

### Critères et poids
Base : affinité, force et matchup à 25 chacun, synergie à 15.

| Critère | Poids | Quand | Calcul |
|---|---|---|---|
| Affinité | 25 (remplaçant ×1,6) | toujours, sauf hors pool | `affinity` : pente continue. Zone du tier (S 0,80-1 · A 0,64-0,90 · B 0,42-0,74 · C 0,22-0,52 · D 0,05-0,30), zones indicatives (elles se chevauchent, et bonus et malus peuvent en faire sortir), position selon l'expérience (games en équipe ×4 + solo Q) et les résultats |
| Méta | 25 (B1 ×1,25 · picks 1-2 ×1,1 · puis ×0,9, ×0,7, ×0,6) | toujours | `force` : pro 58 % + solo Q 42 % ; 45 / 55 si le champion a été buffé ou nerfé depuis les Worlds, ou si son winrate a bougé de 1,5 pt (`proWeight`). Dans nos conseils (v4.25), la part pro est multipliée par `proKnown` = games / (games + 100) à ce poste, le reste passe à la solo Q : pas joué en pro = ni bonus ni malus |
| Synergie | 15 (picks 1-3 ×1,2 · duo bot ×1,2) ; adversaire auto : 25 (v4.9) | dès notre 1er pick | `synergy`, pondérée par rôles (`synRoleW`) : AS 1,5 · JS 1 · JM 1 · AJ 0,8 · MS 0,8 · JT 0,6 · autres 0,2 |
| Matchup | 25 × (top, mid, support 1,35 · ADC, jungle 1,2) | laner adverse connu | `matchup` : 0,5 + (WR − 50) / 12 ; bot croisée (`botCross`) ×0,7 |
| Blind | même poids | laner inconnu et encore à venir | `blindInfo`, lu par rapport à la moyenne du rôle (`blindRel`) |
| Timing | 25 × (1 · 0,7 · 0,4 · 0,15 · 0) selon le pick | début de draft | `timingScore` : ordre pro ; plancher 0,75 (S) et 0,5 (A). Aux premiers picks, un champion peu vu en pro ne profite plus du timing de son rôle : ramené vers 0,5 au plus, selon games / (games + 25) (v4.25) |
| 1er pick pro | 25 × 0,85 (B1) ou 0,65 (R1-R2) | premier pick | `proFirst`, table `PRO_FP_RAW` (12 781 games, les récentes comptent plus, par poste ; `tools/premiers-picks.js`) : 55 % part en B1 (ou R1-R2 en rouge), 30 % présence, 15 % winrate ; ramené vers 0,5 selon `proKnown` ; ×0,2 si le laner est connu. Mention « 1er pick » : pris au moins 30 fois en B1 ou R1-R2, et assez souvent |
| Compo | 25 × 0,7 puis × 1 | dès le 3e pick | faiblesses de `compTags` ; les forces ne comptent plus (v4.17, aucun effet sur 12 781 games pro) ; au 3e pick, même valeur pour tous ; les manques ne pénalisent qu'à partir du 4e, progressivement (`lack`, v4.16), avec un poids par manque (`LACK_W`, v4.23 : engage 1,5, réception, early et scaling 0 (v4.46), teamfight et dégâts 1) : une demi-faiblesse au seuil, un point de profil en coûte une demie au plus. L'étiquette affichée garde le seuil |
| Plan | 25 × 0,25 (adversaire auto 0,5) | dès le 3e pick | apporte un plan absent, un outil manquant ; malus mono-plan sauf dive et poke équipés (`COMMIT_PLANS`) |
| Réponse | adversaire auto seulement (25 × 0,35 × confiance), retiré de nos conseils en v4.8 | dès leur 2e pick | `exploitOf` : bat ou perd contre leur plan |
| Dégâts | 25 × 0,7 puis × 1,1 | dès le 4e pick | part magique de la compo projetée : rien entre 35 et 60 %, puis malus progressif, maximum à 22 et 73 % (v4.26). Neutre, il compte quand même dans le poids total |

### Counters entre rôles (v3.14)
Alerte « Craint X » seulement à −2 points ou pire au total (v4.26) ; la note les compte toujours. Cercle rouge sur leurs picks probables : duel à 52 % ou plus contre notre pick du même poste, déjà fait (v4.51).
`crossEdge` additionne les écarts d'un champion face aux adversaires des **autres** rôles (`CROSS_RAW`, `src/genbot.js`), somme bornée à ±4 points de winrate. La note reçoit 2,5 × cette somme. Un adversaire flex compte pour la moyenne de ses rôles possibles (10 % ou plus). ADC contre support n'y est pas : `botCross` s'en charge déjà.
Même donnée dans les picks probables (0,04 par point), les bans 4-5 (danger 0,08 par point) et la fin de draft.
Pas de malus général « immobile » : Vi ou Camille ne punissent pas les immobiles, le duel mesuré le sait.

### Échelle (v3.15, nos conseils)
- La note est d'abord un nombre libre `x` : 55 (neutre) + écart × 170, + jusqu'à 3 par vrai argument, progressif (lane, synergie, counters ; 9 au plus), + counters entre rôles, + risque de réponse, + bonus et malus du tableau ci-dessous. Le classement suit `x`.
- `noteOf` l'affiche. Picks 1 à 3 : exacte jusqu'à 80, puis de plus en plus serrée vers 94. Picks 4 et 5 (v4.18) : deux repères mesurés sur 52 drafts (`NOTE_REF`), le meilleur conseil habituel vaut 88 et le milieu de nos pools 55, 94 au plus ; l'ordre ne change pas.
- **Lane perdante** (v4.18) : si le vis-à-vis est connu et que le duel est sous 50 %, la note s'arrête à 89 (`loseMax`). Seule exception : l'anti-dash contre 3 dashs avec un duel au-dessus de 49 %. Même plafond quand les counters entre rôles atteignent −2 au total (v4.33).
- **Mention « Exceptionnel »** (`excWhy`, v3.38) : elle dépend de cette draft, jamais des autres scores, et ne change pas la note. Il faut `x` ≥ 80 (une note ≥ 88 aux picks 4 et 5), au moins un pick à nous, aucune alerte de counter ou de synergie, et un déclencheur : anti-dash contre 3 champions à dash ; sinon, avec un pick qui va avec les nôtres (synergie ≥ 0,6, ou compo sans faiblesse aux picks 4-5), 2 de leurs picks battus hors de sa lane (somme ≥ 2,5) ou une lane à 54 % et plus. Seul l'anti-dash ajoute des points après l'échelle : 2 par dash, 98 au plus.
- **Risque de réponse** (`crossRisk`) : champions courants des autres rôles, encore disponibles, qui gênent ce pick, comparé à la moyenne du rôle pour les mêmes rôles adverses ouverts. 6 points par point de winrate, × part des picks adverses à venir.
- **Alertes** : tirées des champions déjà pickés ou bannis. Aux picks 4-5, deux alertes au plus, faiblesses générales comprises.
- **Anti-dash** (Poppy, Janna) : + 10 contre 3 champions à dash, + 14 contre 4, + 18 contre 5 (v4.8 : sa note vient de son kit, plus de ses bans pro). Règle de Bastien, sens confirmé en solo Q Diamant+ (30 jours, 16.24) : contre un champion à dash, Poppy fait +1,2 ±0,5 point de mieux en support et +1,0 ±0,6 en top que contre les autres ; Janna +0,4 ±0,3. Le montant du bonus reste un choix.
- La méta pèse moins au fil de la draft : × 0,9 au 3e pick, × 0,7 au 4e, × 0,6 au 5e.
- **Adversaire auto** : échelle d'avant (v3.8), × 170, plafond de 92, 93-100 si 3 critères réunis. Ni risque de réponse, ni anti-dash.

### Bonus et malus (compris dans `x`)
| Règle | Effet sur `x` | |
|---|---|---|
| Premier pick de confiance (`TEAM_FP` : S ou A qui gagne chez nous ; être souvent pris ou banni ne compte plus, v4.9) | jusqu'à +3 (v4.25, avant +8) : winrate lissé et nombre de games, × ce que le joueur a fait lui-même (`champInd` : or à 15 min double, participation, morts, part des dégâts, contre sa moyenne au poste). Il faut plus de victoires que de défaites | Sur nos 85 games, le winrate d'un champion n'annonce pas la victoire suivante (−0,10 ±0,11) |
| Notre réponse gagnante à leur laner (`TEAM_VS`, dès 2 games) | jusqu'à +7, seulement au-dessus de 50 % de victoires lissé (v4.9 : la répétition ne rapporte plus rien) | |
| Anti-AP / anti-AD contre une compo mono-dégâts | 0 à +6, progressif : de 50 à 60 % d'AP, de 56 à 72 % d'AD (v4.18) | |
| Lane plus exposée que nos autres rôles ouverts, dès le 3e pick, s'il nous reste un tour de pick (v4.8, tous les rôles) | 0 à −8 | 4 × écart de `laneRisk` ; réduit si un flex adverse est peut-être déjà sur la lane. Adversaire auto : −8 au top seulement |
| Duel exact perdu à chaque fois chez nous (`lessonPen`, v4.9) : 2 games ou plus, titulaire, lane à −500 or ou pire à 15 min | jusqu'à −5 | moitié en jungle et en bot ; dépend de l'ampleur, du nombre de games et de leur ancienneté |
| Jarvan IV avant leurs carries (`j4Pen`, v4.9) | −4 par carry adverse inconnu (mid, ADC) | 0 dès qu'un carry sans dash est montré (sauf Taliyah, son E punit les dashs). Choix, pas une mesure |
| Partenaire indispensable indisponible (`depPartners`) | −8 | |

`TEAM_FP` et `TEAM_VS` se calculent sur l'historique et l'archive Parthénon, chargée au démarrage (`loadArchive`), à chaque affichage.

**Tests des coéquipiers** (`testW`, v4.25) : une game pèse de 0,25 à 1 pour juger un champion, selon la part des quatre autres picks en tier S ou A. Mesuré : 35 V / 49 avec 0 ou 1 pick hors S et A, 16 V / 36 avec 2 ou plus. Concerne l'affinité (résultats) et `TEAM_FP`.

**Anciens résultats** (`resW`, `PATCH_LOG`, v4.9) : le poids d'une de nos games dépend de ce que les patchs ont changé depuis, d'après les notes officielles (26.13 à 26.24, + buff, - nerf, 1 petit, 2 net, `~` refonte, `:J` un seul poste). Victoire avant un nerf ou défaite avant un buff : moitié moins pour 3 points de changement net ; le reste compte en entier. Refonte : divisé par 2. En duel, on prend l'écart entre les deux champions. Ancienneté seule : moitié en un an. Concerne l'affinité (résultats seulement, l'expérience reste entière), `TEAM_FP`, `TEAM_VS` et `lessonPen` ; pas `TEAM_DUO`, sans date. Contrôle sur les patchs 26.21 à 26.24 : winrate solo Q −0,7 pour un changement net de −1 ou −2, +0,1 sans changement, +1,1 pour +1 ou +2. Les objets n'y sont pas. Taille des changements et vitesse de baisse : jugement.

Une game présente dans l'archive et dans l'historique (17/11) ne compte qu'une fois.

Mots affichés : ≥ 85 « Excellent », ≥ 75 « Très bon », ≥ 62 « Correct », sinon « À éviter ».

### Autour de la note
- `flexIdeas` (v3.17) : aux picks 4-5, déplace un champion déjà pris vers un rôle ouvert et cherche le meilleur pick pour sa lane. Proposé si la somme des deux `x` gagne au moins 6 points (`FLEX_MIN`) et si la fin de draft (`analyzeFinal`, compos du moment) ne baisse pas (v3.18). Aucun bonus de « surprise » : jouer un rôle inhabituel ne gagne pas plus chez les pros.
- `recommendPicks` : pool du joueur sans les tiers D ; dès 3 picks, 2 champions hors pool au plus s'ils comblent un manque. Hors pool sans affinité ; s'il n'a jamais été joué en pro à ce rôle (< 10 games), sa méta (solo Q seul) est tirée à moitié vers le neutre (v4.35).
- Étiquette « Counter » (v4.35) : seulement s'il bat son vis-à-vis direct quand celui-ci est connu ; sinon le duel croisé peut la donner. Le calcul garde tous les duels.
- Côté rouge, 4e pick (`lastPick`) : le poste à prendre s'affiche en première ligne (« À prendre »), celui à garder en dernière (« À garder ») ; aucune note ne change.
- Premier pick : la ligne ADC s'affiche avant la jungle (`rolePriority`, v4.9), sans effet sur les notes.
- Top en blind (v4.9), dès le 3e pick : alerte si un counter à 54 % ou plus est encore possible, ou à 52,5 % s'il est un pick probable de leur joueur.
- Picks simultanés (`pickGroup`) : B2-B3, B4-B5, R1-R2 ont les mêmes bonus de timing.
- `compoCard` (ui.js) : profil sous chaque compo dès 3 picks, affichage seul. Mots-clés = plan de `planRead` s'il est net puis forces de `compTags`, manques réels en rouge. Early / Late = moyenne de `lateGain`, en rang parmi 25 562 compos pro (`PRO_LATE`), affiché seulement à 85 et plus ou 15 et moins ; alerte de dégâts à 65 % et 5 picks, AD / AP = `teamDmg` hors dégâts bruts.
- `pickIdeas` : idées pendant les bans 1-3 (first pick en bleu, paires en rouge).

### Détail des briques
- **Méta solo Q** (`metaInfo`) : 60 % winrate, 40 % présence ; ×0,7 si le rôle n'est pas le sien.
- **Pro** (`proScore`) : présence au rôle surtout (picks et bans × part de ses picks pro à ce poste, `PRO_ROLE_RAW`, relevée par nos propres games au poste, poids games / (games + 5), `OUR_ROLE` ; adversaire auto : présence totale), un peu de winrate, corrigé par l'évolution solo Q depuis les Worlds (`sinceDelta`, ±0,12 au plus).
- **Blind** : 53 % absence de counters, 47 % part des games pro où il est pris avant son vis-à-vis (15 % → 0, 85 % → 1, confiance games / (games + 100) ; 0 aux premiers picks, où « 1er pick pro » la compte déjà). Plus de méta depuis la v4.25 : à poste égal, la force en solo Q est liée au blind pro à −0,50. Absence de counters générale : moitié counters de plus d'un point pondérés par leur popularité, moitié écart entre le pire et le meilleur duel, force du champion retirée ; un duel sans donnée compte comme neutre. Dans nos conseils, l'absence de counters vient de `laneRisk` (v4.8) : 75 % réponse probable + 25 % pire cas, sur les champions encore disponibles, selon le pool du joueur adverse (sinon la méta), avec un plancher pour les champions populaires (plein à 15 %) ; ils évitent les lanes perdantes ; les 2 pires counters comptent moitié si une phase de bans suit. Le badge garde le calcul général. Badge « sûr » ≥ 0,63 et pas contredit par les pros, « risqué » ≤ 0,37.
- **Rôle adverse incertain** : chaque adversaire à 15 % ou plus sur cette lane compte à hauteur de sa probabilité, 30 % pire cas + 70 % espérance (v3.31).

## 4. Plans de jeu (familles, `src/fams.js`)
6 plans : Engage, Pick, Dive, Poke, Front-to-back, Split. 3 outils : frontline, réception, initiation. Poids de 0 à 3.
- Lecture d'une compo (`planRead`) : dès 2 picks, affichée si la confiance est ≥ 0,45 ; les carries pèsent plus.
- Relations mesurées en pro (`PLAN_EDGE`) : engage bat poke (fort), pick bat front-to-back (moyen), engage bat front-to-back (léger). Le reste est neutre.
- Mélanger les plans : 53 % contre 47 % en 1re division sur 2 678 games, mais l'écart disparaît sur 12 781 games une fois la force des champions retirée. Poids réduits en v3.17. Seuls dive et poke s'assument.
- Les relations ci-dessus ne se confirment pas non plus sur 12 781 games : poids faible.
- Outils exigés (`familyGaps`) : F2B = frontline 2 + réception 2 · engage = initiation 3 · poke = réception 2 · dive = 2 plongeurs · pick = initiation 2.

Règles de classement de Bastien :
- Classer par la nature du champion, pas par une situation de partie.
- Engage : un champion de teamfight sans engage (Brand) ne dépasse pas 1.
- Pick : un ulti global (Nocturne, Pantheon) vaut 3.
- Dive : 3 = atteint la backline ET la tue ; sinon 2 (Olaf, Katarina, Kayn).
- Front-to-back : la compo tue d'abord la frontline. Ni carry sans dégâts contre les tanks (Ashe), ni flanker (Twitch).
- Split : les vrais split-pushers sont à 3. Provisoire : Brand poke 2, Udyr dive 2.

## 5. Prédiction adverse et bans
- **Rôles des picks** (`solveRoles`, `roleWeight` dans `src/engine.js` ; `resolveFlex` dans `src/ui.js`, v3.31) : toutes les répartitions sur les 5 postes sont comparées. Poids d'un poste = 10 × part des games du champion à ce poste (moitié solo Q, moitié pros) + games du joueur adverse, ramenées à 300. Sous 90 % de certitude : flex, avec ses pourcentages ; au 5e pick, toujours tranché. Rôle choisi à la main ou confirmé par Drafter : `lock`. Un matchup contre un rôle incertain est pondéré par sa probabilité (70 % moyenne, 30 % pire cas), le reste compte comme un blind.
- **Prédiction** (`enemyCandidates`) : 60 % pool, 40 % contexte, plus la lecture de leurs bans, leurs habitudes contre notre laner et les counters directs. Joueur scouté : 0 game ×0,25, 1 à 4 games ×0,6. Dès qu'il a un champion à son rôle, ses champions d'un autre rôle ne comptent plus. Compo à plus de 75 % d'un seul type de dégâts ×0,45.
- Un champion déjà joué ou banni ne justifie jamais un ban.
- **Bans 1-3** (`banPlan`) : confort du compte (volume, winrate, KDA, part de ses games). Montent : one-trick, bat nos conforts (≥ 15 games et ≥ 58 %), flex de deux joueurs, meilleur joueur, préparé par leurs bans. Descendent : contrable par nous.
- **Bans 4-5** : voir « Bans, v4.33 » plus bas.
- **Postes d'un ban** (`realRoles`, v3.29) : 10 % de ses games ou plus au poste, en solo Q ou chez les pros. Au survol, `banHits` montre qui il contre chez nous (nos picks, sinon nos S/A disponibles) aux postes encore ouverts en face ; sans effet sur la note aux bans 4-5.
- **Mono-plan** (v3.29) : alerte et malus à partir du 4e pick (1 792 compos pro alertées au 3e pick : +1,7 % ±2,3 contre l'attendu, aucun effet négatif).
- **Choix d'équipe** (`banMod`) : enchanteurs ×0,55 en ban, champion jamais vu en pro ×0,92.

## 6. Adversaire auto et analyse finale
**Bans 4-5** (v4.33) : une seule ligne de priorité, leurs picks probables (`inPool`) : 5 par rôle ouvert s'il en reste 2, 4 s'il en reste 3 (un flex non tranché garde ses rôles ouverts). Or sur les 2 premiers numéros.

**Flex de l'adversaire auto** (`simFlexCost`, v4.20) : prendre un rôle qui dévoile son flex coûte jusqu'à 8 (doute perdu) + 12 (rôle peu joué par leur joueur), coût plein à 50 % de winrate dans le duel, nul à 52 %.

**Adversaire auto** (`simEnemyChoice`, `src/ui.js`) : il utilise `scorePick` de son côté, avec `SIMW` actif (poids pro 50 / 50, échelle ×170, sans `proKnown` sur la Méta, sans nos bonus `TEAM_FP` et `TEAM_VS`). Tout changement de `scorePick` le touche donc aussi, sauf s'il est placé derrière `SIMW`.
- Sans famille : meilleurs picks du moteur. Bonus léger vers le plan de ses pools (`simPoolPlan`) ou de ses 2 premiers picks.
- Famille cochée : champions du plan seulement (`simFamSet`), note 3 puis 2 ; rôle libre s'il y en a moins de 3 ou si le meilleur perd sa lane. Split = top seulement.
- Règle de lane (`simRule`) : counter jusqu'à +6, moyen −4, perdant −6 à −15.
- Niveaux (`SIM_LVL`) : Réaliste, Fort (lit notre plan aux bans 4-5), Extrême. Goûts par tirage (`simTaste`) : ±7, ±4, ±3.
- Ses bans ont leur propre formule : il ne voit que notre solo Q.

**Plan de jeu de fin de draft** (`gamePlan`, `carriesOf`, `src/compos.js`, v4.47) : affichage seul. Lane favorable à 51,5 % ou plus, difficile à 48,5 % ou moins, mesurée ou estimée. **Carries** : les 2 plus gros `dmgOf().w` (0,9 ou plus), ni support ni tank (`TK`) ; compo « Protéger » : l'ADC d'abord. Sur 85 games (170 équipes), le 1er en dégâts est dans la liste 79 % du temps, 84 % à 30 min et plus (ancienne règle : 66 et 66 ; ADC + mid : 71 et 75). Moment = `lateGain` à ±2,5 points, sinon rien ; un bonus de poste pour l'ADC n'améliore rien. Le carry à protéger ou à viser est un champion à distance, sinon l'ADC (Zed ou Akali vont au contact). **Côté** : le bot, sauf top à 52 % ou plus avec un bot sous 50 %. Sur 85 games : botlane devant à 15 min = 41 victoires sur 57, derrière = 9 sur 28 ; top devant 28 sur 41, derrière 22 sur 44. Côté conseillé devant 59 fois sur 85 (top conseillé 7 fois, devant 6) ; « toujours bot » : 57. **Consignes** : mesure ou règle de Bastien seulement, une phase sans rien disparaît. **Proximité du jungler** (`tools/proximite.py`, 13 games avec positions, minutes 3 à 14, moins de 2 500 unités) : ADC 17 %, support seul 9 %, mid 23 %, top 8 % ; junglers adverses 11, 13, 21, 8. Trop peu pour une règle. Piège : `tl.g` suit l'ordre de `tl.p`, pas l'ordre des rôles, apparier par championId. **Durée** (`src/duree.js`, `lateGain`) : WR à 35 min et plus moins WR avant 25 min, lolalytics Diamant+ 30 jours. `lateRead` compare la moyenne des deux compos et se tait sous 2,5 points. **Split** (`splitOf`) : top ou mid dont le split est le plan principal ; il commande les consignes des 3 phases (larves prioritaires en early, Héraut en simple plus en mid ; aucune autre famille n'a d'objectif attitré ; à leur split-pusher répond un joueur avec TP, le top puis le mid ; règles de jeu de Bastien, pas des mesures : sur lolalytics, prendre le Héraut n'aide pas plus un split-pusher qu'un autre top). `CHAMPS.scaling` et `CHAMPS.early` restent à la main et servent encore au moteur.

**Analyse finale** (`analyzeFinal`) : chances = 50 + 0,6 × total, bornées entre 35 et 65 %. Facteurs : méta ×20, synergies ±5, lanes ±12, counters entre rôles ±9 (vus des deux camps puis moyennés), cohérence (écart des faiblesses ×1,5, mêmes poids que `LACK_W` ; les forces ne comptent plus depuis la v4.22), plans ±2,4. Ces points passent ensuite par le × 0,6 : un counter entre rôles d'un point vaut 0,9 × 0,6 = 0,54 % de victoire. Poids réglés en v3.17 sur 12 781 games pro (`docs/analyses/pro-2026-criteres.md`). Les dégâts sont affichés sans compter. L'expérience des joueurs (×14) est donnée à côté, hors du pourcentage ; seul `flexIdeas` la compte encore, pour ne pas changer ses conseils. Affichée comme un duel : pourcentage des deux équipes, puis chaque critère en points (`duelHtml`). Chez les pros, 58 % ou plus annoncé donne 60 % de victoires, 42 % ou moins donne 39 %. Sur nos 85 games, l'échantillon est trop petit pour le voir. Le niveau des joueurs et le gameplay n'y sont pas.

## 7. Fiches adverses et préparation

- **Compos types** (`src/compos.js`, liste `COMPOS`) : un plan et un noyau de synergies par compo, puis des remplaçants qui gardent ce plan. `node tools/compos.js` les vérifie : nos games d'abord (résultats et habitude, par champion et par duo), puis synergie solo Q, un peu de présence pro, plan tenu, faiblesses, remplaçants classés. À relancer après un patch ou un changement de tiers.
- **Bandeau de compos** en draft (`compoIdeas`) : une aide à part, `src/engine.js` ne l'utilise jamais, un test le vérifie. Il part de nos compos gagnées qui contiennent tous nos picks (v3.29) ; s'il n'y en a plus, le bandeau disparaît, et toujours dès notre 3e pick (v4.24). Un champion banni, pris, grillé en fearless ou hors des tiers S-A-B du joueur est remplacé par le mieux assorti aux quatre autres ; nos picks déjà faits sont gardés. 7 compos au plus, la plus forte d'abord ; un champion revient 3 fois au plus, et deux compos ont au moins 2 champions différents.
- **Synergie des remplaçants** (`compoVal`) : synergie solo Q de chaque duo selon les rôles, nos résultats ensemble et l'habitude, aisance de chaque joueur, moins 3 par faiblesse de compo, 2 par outil manquant et 4 si les dégâts sont d'un seul type. 95 = notre meilleure compo gagnée. Barème choisi, pas mesuré.
- **Ordre des picks** (`tools/compos.js`) : toutes les répartitions en 1-2-2 (bleu) et 2-1-1-1 (rouge), notées sur 4 points. Risque de perdre le champion avant ce tour, d'après nos 54 drafts complètes ; réponses adverses possibles après ce tour ; carry montré tôt ; duo pris le même tour. Puis choix de Bastien : top en counter-pick. Les poids sont un jugement, pas une mesure.
- **Bans** : ils visent l'adversaire (`banPlan`). Une compo n'en change qu'un, contre un champion qui détruit son carry : Jarvan IV si on joue Jinx, à la place du 3e ban prévu (`compoSwap`). Aucun effet sur les notes.
- **Plan de game** (onglet Préparation, `gamePlans`, v3.35) : part des 3 compos types et change un champion à la fois tant que la somme monte. Somme = `compoVal` + 2 × ce que valent nos 5 contre leurs pools sans les bans choisis (`champVs` : duel de lane + counters entre rôles) + profit de leurs manques (`teamWeak`) + ordre des picks selon le côté (`planOrder`) + 1,5 par titulaire gardé ; −8 si le plan de jeu change. Champions possibles : tiers S-A-B joués 3 fois en équipe, ou prévus par la compo. Poids choisis, pas mesurés.
- **Surprises** (`surprisePicks`, v3.36) : dans nos tier lists (S à C) ou joué en équipe, moins de 20 games et de 5 % en solo Q, et bat un champion que l'adversaire direct joue et qu'on laisse ouvert.
- **Fiabilité des duels** : un duel est ramené vers 50 % par n/(n+K), K selon le poste (`K_DUEL`, synergies `K_SYN`, v4.58, `fiches/lissage-2026-12-26.md`) ; la Préparation (`laneFit`) trie sur cette même valeur.
- Limite : chez les pros, la synergie seule n'annonce pas la victoire (`docs/analyses/pro-2026-criteres.md`). Ces compos servent à avoir un plan clair et répété.

- **Fiche (modal, clic sur un joueur adverse)** :
  - rang, pic, games, WR ;
  - **tous les champions joués en solo Q** (25 relevés), triés par games ; ceux sous 5 games sont **grisés** ;
  - ce qui est banni, pické ou grillé en fearless disparaît et la liste se complète ;
  - rien n'est exclu pour de mauvaises stats (ex. une Kai'Sa à 41 % a été MVP) ;
  - menaces sur nos S puis A, nos réponses (counters joués chez nous, nos S/A, solo Q) ;
  - une fois notre laner pické : WR de notre pick contre chaque champion de son pool, et ce qu'il joue d'habitude contre lui.
- Procédure de préparation : skill `.claude/skills/prepa-adverse/`.
- Règle : un compte avec moins de 80 games environ sur la saison → aller chercher ses saisons précédentes et ses comptes secondaires.

## 8. Données
Volumes : relevé du 15/12 pour la méta, du 26/12 pour les duels, synergies et counters entre postes ; la date et le patch sont en tête de chaque bloc dans `src/`.

| Donnée | Fichier | Source |
|---|---|---|
| Méta et évolution depuis les Worlds | `src/meta.js`, `src/data.js` | lolalytics Diamant+, patch seul |
| Matchups (17 382 lignes, sans écart minimum depuis la v4.18) | `src/gen4.js` | lolalytics Émeraude+, 30 jours, écart propre au matchup |
| Counters entre rôles (26 527 duels, sans écart minimum) | `src/genbot.js` | lolalytics Émeraude+, 30 jours, `tools/croise.py` |
| Synergies (34 590, sans écart minimum depuis la v4.19) et duos bot (1 389) | `src/gen3.js`, `src/genbot.js` | lolalytics Émeraude+, 30 jours. `synVal` y ajoute les duos pro, chaque source pesant selon ses games ; combos connus (`TEAM_SYN`) seulement sous 1 000 games mesurées (v4.33) |
| Profils de dégâts | `src/gen3.js` | lolalytics Diamant+, 03/12 |
| Pro : présence, ordre de pick, duos | `src/gen2.js`, `src/gen4.js` | 2025-2026, arrêté aux Worlds |
| Builds de base | `src/builds.js` | OP.GG 16.23 (= 26.23) |
| Nos games | `team.json`, `db/` | client LoL, Parthénon |

## 9. Idées déjà conçues, pas encore codées
1. **Leçons de nos scrims** (principe validé le 30/11) : garder les matchups solo Q/pro, ajouter une mémoire de nos erreurs.
   - Périmètre : top et mid d'abord ; jungle à moitié ; bot seulement par paire exacte, poids faible.
   - Adversaire pické avant nous : malus sur nos candidats déjà battus par ce champion, raison affichée (ex. « Ornn contre Olaf : 2 défaites, −1,7k et −2,3k à 15 min ») ; les matchups gagnés aussi.
   - En blind : alerte si un champion qui nous bat souvent reste disponible (Aatrox, Olaf, Gwen top, Viktor mid) + proposition de le garder pour les bans 4-5.
   - Garde-fou : malus plafonné (ne remplace jamais le matchup), pondéré par le nombre de games (2 = faible, 4+ = plein) et l'ampleur (lane −1,5k à 15 min), chiffres visibles, titulaires seulement ; mise à jour à chaque « Fin de série ».
   - Doublon du 17/11 (archive et historique) : réglé en v3.15 (`archOnly`) ; reste le bonus de bans « menaces scrim » (1,25) est donc un peu gonflé.
   - Constats chiffrés : `docs/analyses/scrims-parthenon-2026.md`.
2. **Builds adaptés** (v1.21-1.24 : clic sur nos champions en fin de draft, items exclusifs, anti-soin limité à 1-2 porteurs, ADC 3 premiers items offensifs) : brouillon. À reprendre : règles écrites à la main, listes de champions (soins, boucliers, mêlée…), builds de base OP.GG à relever à chaque patch, certains builds à moins de 6 items.
   - Retours coach (26/11) : habitudes adverses contre nos picks, fiches qui suivent la draft, familles de jeu (visuel des icônes à affiner).

**Interface, v4.22** : `lastPick` compare, au 4e pick rouge, le duel moyen si on se montre et si on répond, pour chaque poste restant. `lanesNow` affiche les duels connus aux picks 4-5. `banFacts` donne les raisons d'un ban dans la Préparation. `seenBefore` reconnaît un joueur par l'empreinte de son pseudo. Aucun des quatre ne change une note.

**Bans, v4.24** (`banValue`, appelé par `recommendBans` ; `bansMeta` = ancien calcul, gardé pour les 3 premiers bans sans fiche adverse et pour les raisons de compo). Gain = chance que le champion sorte × (menace − menace de ce qu'il jouerait à la place). Menace : duel 0,8 par point, duel entre postes 0,45, synergie 0,5, maîtrise du joueur selon la part de ses games, force du moment 0,5, présence solo Q et pro (`BAN_META`). Niveau du joueur visé (v4.26, `LV_K` 2,5) : gain × 2,5 à 400 LP au-dessus de la moyenne de leur équipe, ÷ 2,5 à 400 LP en dessous, malus effacé pour un OTP (50 % de ses games) ; environ 30 % de la décision. Coût : `BAN_OWN` 1,5 partagé sur les champions S et A de notre joueur avant nos picks, puis l'écart avec notre 2e choix. `PRO_LOW` : moins de 60 games pro, gain réduit, surtout en jungle. Mesuré : 13 bans sur 16 d'un exercice, 10 sur 15 de nos vrais premiers bans (ancien : 8 et 10). `BAN_META`, `BAN_OWN` et `PRO_LOW` sont des choix, pas des mesures. `PROTECT` : étiquette seule.

**Bans, v4.33** (`banValue`, à partir de nos 3 picks). 1) Réponse : `ans` = nos S-tiers disponibles qui battent le champion (pleins à 51,3 %), divisés par les bans qu'il leur reste plus un ; gain × (1 − 0,9 `ans`) au top et au mid, 0,5 ailleurs ; « On le bat » dès 0,8, jamais dans les 2 premiers tant qu'un autre ban rapporte. Notre réponse bannie : jusqu'à +50 %. 2) Enfermement (`dmgShare`) : part d'AP finale en prenant, à leurs autres postes ouverts, le plus équilibrant de leurs 6 picks probables ; 0 point jusqu'à 7,5 points d'écart autour de 47,5 %, 3 points à 22,5, × 4/3 si un de nos postes ouverts a un champion `ANTI_AP` ou `ANTI_AD` ; retire de l'intérêt au champion concerné, n'en donne pas aux autres. Mesuré sur 12 781 games pro : −2,8 (±2,1) au-dessus de 60 % d'AP, −1,5 (±1,9) de 25 à 35 %. Les dosages de 1) et le × 4/3 sont des choix.

**Synergie, v4.33** : un duo pro déjà mesuré dans `synVal` n'a plus de bonus (`duoAdj`), adversaire auto compris ; `teamDuoAdj` × 0,5 pour nous.
