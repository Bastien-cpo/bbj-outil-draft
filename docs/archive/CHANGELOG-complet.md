# Historique des versions — BBJ Outil Draft

Chaque version résume ce qui a été ajouté ou changé concrètement. Les points marqués « à revoir » sont des choix discutables à rediscuter en équipe.

## v2.2 (10/12)
- docs/CONTEXTE.md : synthèse complète (règles, calculs, préparation, backlog) pour reprendre dans une nouvelle conversation ; guides mis à jour (3 onglets, favori dans le Tuto).
- Outils de préparation économes : tools/opgg-extract.js (25 champions + vs des 5 premiers en ~11 appels par joueur) et tools/prep_build.py (texte compact → team.json + base).

## v2.1 (05/12)
- Drafter lié : outil en lecture seule (plus de clic sur champions, cases, Adversaire auto masqué).
- Rôle adverse : Xerath compté mid (pas support), Sivir plus jamais « flex » (présence par rôle réelle + games du joueur + rôles déjà pris).
- Wukong passe S chez Fabien.
- Onglet Réglages supprimé : sources des stats et favori Drafter déplacés dans le Tuto.
- Import des séries : correspondance des parties via le détail des 10 joueurs ; série du 03/12 importée.
- Préparation devient l'avant-match : tableau du plan de bans avec le pourquoi, cartes des joueurs adverses (12 champions max, ≥ 5 games). Retirés : bans probables contre nous, demande d'analyse op.gg.
- Fiches : pool limité aux 12 champions les plus joués (≥ 5 games), complété au fil des picks/bans/fearless.
- Pools alignés avec l'outil (Shaco A, Wukong S).
- Bans : enchanteurs ×0,55 (choix d'équipe : on a les réponses), champion jamais vu en pro ×0,92.
- Fiches : tous les champions joués en solo Q (moins de 5 games grisés), plus de « À laisser ».
- Prédiction (donc bans et Adversaire auto) : joueur scouté sans aucune game sur le champion → ×0,25 ; 1 à 4 games → ×0,6.
- Drafter : le numéro de game de Drafter fait foi (game N = N-1 games dans la série) ; doublons de game supprimés (fenêtre rouverte entre deux games).
- Bans 4-5 alignés sur les picks probables (poids de la probabilité relative) : 3,4 sur 6 en commun en moyenne sur l'historique.
- Onglet Pools retiré du haut : bouton « Nos pools » dans Préparation.

## 2.0 — 03/12/2026
- Bandeau double flex synthétique : « Akali : mid 36 games, top 22 games », % de chances d'après leurs games. Version 2.0 : tout le travail du 02-03/12 (stats Diamant+, profils de dégâts mesurés, réponses habituelles, bans hiérarchisés et croisés, flex, adversaire auto, fiches, petits écrans).

## 1.95 — 03/12/2026
- Double flex : bandeau « Rôles probables » avec les games et winrates des deux joueurs sur les deux champions et la probabilité de l'attribution ; attribution certaine (plus d'échange) quand un joueur a une écrasante majorité de games (≥ 80 %) ; matchup pondéré par cette probabilité (70 %) + pire cas (30 %).

## 1.94 — 03/12/2026
- Double flex attribué par les games (Akali mid / Yone top) : ils peuvent encore échanger. Le matchup de notre pick est évalué contre les deux (65 % pire cas, 35 % moyenne). Arguments « Bat les deux : Yone 51,6 % · Akali 51,8 % » (mot-clé Counter ×2) ou alerte « Échange possible : … ».

## 1.93 — 03/12/2026
- Flex : seuil à 5 games pour les petits comptes (< 300 games) ; deux flex qui se partagent les mêmes rôles (Akali + Yone mid/top) sont attribués au joueur qui joue le plus chacun, bandeaux retirés.

## 1.92 — 03/12/2026
- Flex : le 2e joueur doit avoir ≥ 10 games du champion ET le champion doit être réellement joué à son rôle (rôle officiel ou ≥ 3 % de présence Diamant+) — jamais Thresh « ADC ».

## 1.91 — 03/12/2026
- Flex adverse : se résout tout seul quand ses autres rôles sont pris (Akali mid/top puis Olaf top → Akali mid, bandeau retiré) ; prédiction des rôles restants en tenant compte du rôle présélectionné ; flex seulement si le 2e joueur le joue vraiment à son rôle (≥ 10 games au rôle du champion, ou ≥ 25 games).

## 1.90 — 03/12/2026
- Bans 4-5 alignés sur la prédiction affichée sous leurs joueurs : 1er pick probable à un rôle +0,3, 2e +0,15 (« Son pick le plus probable à ce rôle »).

## 1.89 — 03/12/2026
- Bans 4-5 : un pick qui rendrait leur compo à plus de 75 % physique ou magique (projection : leurs picks + lui + conforts encore dispos des autres rôles ouverts) est jugé peu probable (×0,45), argument « Peu probable : compo presque toute physique ».

## 1.88 — 03/12/2026
- Bans 4-5 avec profils : son pool est recalculé sur ce qui reste disponible à son rôle (s'ils ont banni son main, le suivant devient son pick probable), winrate pris en compte ; un champion de son pool qui contre notre laner déjà pické passe devant (« Son pick probable contre votre X ») ; synergie jungle-top ne compte plus comme duo de lane.

## 1.87 — 03/12/2026
- Bilan sous les picks allégé : plus de ligne Profils ; Dégâts seulement si déséquilibrés (moins de 30 % d'un type).

## 1.86 — 03/12/2026
- Bilan sous les picks en texte (remplace les icônes) : Forces, Profils, manques, répartition des dégâts (avec la réponse en items côté adverse).

## 1.85 — 03/12/2026
- Fiche adverse : une fois notre laner pické, chaque champion de son pool affiche le winrate de notre pick contre lui (vert / rouge).

## 1.84 — 03/12/2026
- Adversaire auto avec profils : pick limité à ses 8 champions les plus joués au rôle, pondéré par volume et winrate (poids du pool ×1,7).

## 1.83 — 03/12/2026
- Idées de paires R1-R2 : toujours 5 au maximum (plus de 6e paire qui déborde pendant la sélection d'un ban).

## 1.82 — 03/12/2026
- Paires R1-R2 : échelle ramenée à 100 au maximum (meilleure paire = 100 au plus), ordre conservé.

## 1.81 — 03/12/2026
- Paires R1-R2 : score calculé sur les scores bruts des deux champions (plus de plafond à 97) + synergie, duo pro, déjà joué ensemble ; sans plafond à 100, vrai ordre.

## 1.80 — 03/12/2026
- Fiches : matchups classés en suivant son pool par popularité, 1 à 3 par champion adverse ; « contrent nos meilleurs » sur nos S d'abord, puis A.
- Bans : « Contrable par nous : X, Y » (nos S en priorité) ; libellé « Bans » agrandi en doré ; logo BBJ dans le bandeau quand c'est à nous.

## 1.79 — 03/12/2026
- Survol des bans de préparation : titre doré « Ban n°X : rôle », plus de ligne pseudo, plus d'argument en double.

## 1.78 — 03/12/2026
- Bans de préparation : « Confort de deux joueurs » (champion dans le top 3 de deux adversaires) pèse beaucoup plus ; « Bat nos conforts » seulement à 15 games et 58 % ; arguments raccourcis.
- Fiches : nos réponses incluent tout champion déjà joué chez nous (scrim/compétition), nos S/A et nos counters solo Q ; classées par popularité puis écart.

## 1.77 — 03/12/2026
- Bans de préparation : score sans plafond (vrai ordre), « Bat nos conforts » (ses résultats contre nos S/A), flex « top + mid ».
- Fiches : ligne Flex séparée « Champion (rôle) », winrates centrés, 3 colonnes sur téléphone.
- Petits écrans : rappel compact de la draft (picks et bans des deux équipes) collé en haut des suggestions.

## 1.76 — 03/12/2026
- Fiches adverses : images sans noms, jusqu'à 10 matchups, une ligne de stats (rang, pic solo Q, games, WR), notes synthétiques avec flex « Champion rôle ».
- Bans de préparation : croisement des profils, un champion joué par deux de leurs joueurs (ex. Vladimir top + mid) monte, argument « Flex ».

## 1.75 — 03/12/2026
- Drafter : une game 6 ouverte sur Drafter après la game 5 est ignorée.

## 1.74 — 03/12/2026
- Série limitée à 5 games : plus de bouton « Partie suivante » après la game 5 (Fin de série seulement).

## 1.73 — 03/12/2026
- Bans 4-5 : la phrase de stratégie (cadre bleu) n'apparaît que si au moins un ban proposé porte l'anneau bleu ; l'anneau est mis sur tous les bans affichés qui servent la stratégie.

## 1.72 — 03/12/2026
- Mention « Duo » sous les bulles : seulement les duos pro avérés avec un partenaire S/A/B encore disponible (plus de duos solo Q improbables) — cohérent avec la ligne Duos.

## 1.71 — 03/12/2026
- Nos réponses habituelles : pour chaque laner adverse connu, bonus (jusqu'à +7) aux champions qu'on a déjà joués contre lui en scrim/compétition, selon le nombre de games et le winrate lissé. Mot-clé « Habitude ».
- « 1er pick pro » réduit à 20 % (au lieu de supprimé) quand le laner adverse est connu.

## 1.70 — 03/12/2026
- « 1er pick pro » ne compte plus quand le laner adverse est déjà connu (réponse, pas premier pick) : ex. R2 support contre une Lulu B1.

## 1.69 — 03/12/2026
- Part « Dégâts » : projection de la compo complète (rôles restants = profil moyen des conforts S/A du joueur) ; récompense tout pick qui rapproche de l'équilibre, neutre (et sans effet) si la compo reste équilibrée.

## 1.68 — 03/12/2026
- Nouvelle part « Dégâts » dans le score à partir de notre 4e pick (poids 0,7, puis 1,1 au 5e) : récompense le pick qui rééquilibre physique/magique (profils mesurés), pénalise celui qui déséquilibre. Mot-clé « Dégâts ».

## 1.67 — 03/12/2026
- Profils de dégâts mesurés : lolalytics Diamant+ (287 champion/rôle), dégâts moyens infligés aux champions par type (physique/magique/brut), toutes builds confondues. Poids = dégâts totaux / médiane (~23 300). Remplace la table manuelle (enfermement, bilan de compo). Données brutes dans data/.

## 1.66 — 03/12/2026
- Profil de dégâts de compo : table de dégâts réels pondérée (tanks et enchanteurs comptent peu) au lieu du type du champion ; alerte « presque tous magiques/physiques » seulement sur une compo complète. Corki surtout physique/brut, Nunu jungle tank.

## 1.65 — 03/12/2026
- Affinité : plancher selon la tier list (S 0,90 · A 0,78 · B 0,55) — un confort S/A n'est plus traité comme peu joué.

## 1.64 — 03/12/2026
- Top avant notre dernier pick (pick 3-4) : −8 et alerte « à garder pour le dernier pick », sauf top sûr en blind.

## 1.63 — 03/12/2026
- Duos : affichés tant qu'il nous reste un autre pick avant la prochaine phase de bans (B1, B2, R1, R2…), pas sur notre dernier pick de la phase ; tiers S/A/B.

## 1.62 — 03/12/2026
- Score inchangé (retour au calcul 1.60) ; seul l'affichage met le counter avant la synergie.
- Duos affichés seulement quand on a 2 picks à la suite (R1-R2, B2-B3, B4-B5) et avec nos champions S/A.

## 1.61 — 03/12/2026
- Laner adverse connu : counter ≈ 70 %, synergie ≈ 30 % (score) ; le counter passe en premier argument et en mot-clé. Sans laner connu, la synergie reste mise en avant.

## 1.60 — 03/12/2026
- Adversaire auto : avant son dernier pick, évite les picks contrables (blind risqué, picks tardifs en pro), garde le top pour la fin, et évite ce que nos picks visibles contrent (ex. Jax face au Garen de Romain).

## 1.59 — 03/12/2026
- Pick de confiance : « souvent banni contre nous » ne compte que si on le prend ≥ 30 % des games où il est ouvert, sans perdre. Mot-clé « Confiance » (valable bleu et rouge) au lieu de « Notre B1 ».

## 1.58 — 03/12/2026
- Scores des 2 premiers picks (sans laner adverse connu) : échelle étirée, les bons picks ressortent à 80-90 au lieu de 65-75.

## 1.57 — 03/12/2026
- Bans 4-5 : pondérés par la popularité du champion à ce rôle (pro + Diamant+) ; duo très fort (Xayah-Rakan) prioritaire même si c'est un de nos conforts ; ADC AP moins probable quand ils ont déjà un carry AP (double AP enfermant).

## 1.56 — 03/12/2026
- Botlane : 796 duos ADC+support Diamant+ (≥ 1000 games, y compris les petits écarts) en complément des synergies ; survol avec les games pro du duo et leur winrate.

## 1.55 — 03/12/2026
- Synergies pondérées par rôles : ADC+support ×1,5 ; jungle+mid/support ×1 ; jungle+ADC, mid+support ×0,8 ; jungle+top ×0,6 ; autres paires (ADC+top…) ×0,2 et plus affichées. Poids des synergies dans les chances de victoire réduit.

## 1.54 — 03/12/2026
- Survol ADC/support : synergie avec notre partenaire de botlane (ou « neutre ») et duel face à leur laner, toujours affichés.

## 1.53 — 03/12/2026
- Bandeau fearless (champions grisés sous les bans) retiré.
- Duos dépendants (Kalista ↔ Yuumi/Renata, Yunara ↔ Braum/Nautilus, Xayah ↔ Rakan) : −8 au score si le partenaire est indisponible, ban peu utile chez eux.

## 1.52 — 03/12/2026
- Bans 4-5 en bleu : plus de « Blindable » (le rouge contre-pick en dernier) ; à la place, ce qui contre le pool de notre joueur au rôle.
- Adversaire auto : attend le choix du côté avant de bannir.

## 1.51 — 02/12/2026
- Bans 4-5 : un confort de notre ADC/support qui colle mal avec notre partenaire déjà pické (ex. Ashe + Nautilus, −3,8 %) n'est plus protégé ; un duo fort chez eux réduit aussi cette protection.

## 1.50 — 02/12/2026
- Bans 4-5 sans adversaire scouté : présence pro au rôle prise en compte (plus de Yasuo ADC) ; duos de lane avec leurs picks (ADC + support, jungle + lane) dès +1,5 % ; « synergie à casser » pondérée par la présence pro.

## 1.49 — 02/12/2026
- Pick 3 : plus d'alerte ni de pénalité de compo (réception, scaling…) ; seulement ce que le pick comble. Les manques comptent à partir du pick 4.

## 1.48 — 02/12/2026
- **Nos premiers picks de confiance** (B1, R1-R2) : léger bonus (+4 au plus, sans passer devant un pick réellement meilleur) et mot-clé « Notre B1 » pour :
  - les mains S de nos joueurs qui gagnent chez nous (≥ 6 games en scrim/compétition, ≥ 55 % de victoires) — ex. Viktor 8 V / 10, Tristana 11 V / 13, Jarvan IV 7 V / 8 ;
  - les champions S presque toujours bannis contre nous (ex. Nocturne, banni 11 fois) : à prendre s'il est ouvert.

## 1.47 — 02/12/2026
- Premiers picks : la force solo Q (winrate Diamant+) retrouve un poids renforcé, plus modéré qu'avant (×1,25 en B1, ×1,1 en R1-R2, au lieu de ×1,5 / ×1,25 avant la 1.46) : un champion faible en solo Q (ex. Orianna mid) est un peu moins poussé.

## 1.46 — 02/12/2026
- **Premiers picks repensés « prouvé en pro »** (B1 côté bleu ; R1-R2 côté rouge avec un poids réduit, puisqu'on répond déjà à leur B1) : nouvelle composante qui mesure si les pros sortent ce champion tôt à ce rôle (position de pick moyenne), s'il est très présent (picks + bans), s'il gagne (winrate pro, et en B1 quand l'échantillon suffit), pondérée par le nombre de games.
  - La force solo Q (méta) n'a plus de poids renforcé sur les premiers picks (×1,5 → ×1).
  - Mot-clé « 1er pick » réservé aux champions prouvés en pro ET non risqués en blind. Ex. B1 : Orianna 95, Jarvan IV, Vi, Ezreal 93, Cassiopeia 91.
- **Paires R1-R2 de confiance** : seulement deux champions où nos joueurs sont à l'aise (tiers S/A/B), sauf paire vraiment exceptionnelle (≥ 92). Ex. Jarvan IV + Orianna 100.
- Scores au-dessus de 88 compressés en douceur (plus d'ex æquo à 96).

## 1.45 — 02/12/2026
- Survol d'un pick adverse : un matchup sans écart net affiche « ≈ 50 %, matchup équilibré » (plus de « pas assez de données ») ; la ligne synergie est retirée.

## 1.44 — 02/12/2026
- **Victoire / Défaite obligatoire** avant « Partie suivante ».
- **Meilleure suggestion du moment mise en valeur** : son score passe en vert lumineux, quel que soit le rôle.
- **Plus de « Méta » dans les mots-clés et le survol** (la force du champion compte toujours dans le score, mais n'est plus un argument affiché) : le mot-clé suivant (Blind, 1er pick, Counter…) prend sa place.
- **Survol d'un pick adverse** : son matchup contre notre laner (« vs Viktor : 51,2 % pour Galio (bon/mauvais pick) »), ou s'il est pické avant notre laner, s'il est sûr ou risqué en blind ; sa meilleure synergie chez eux.
- **Bans sans adversaire scouté : raisonnement « équipe pro »** : un champion n'est envisagé à un rôle que s'il y a déjà été joué en pro (≥ 2 games) ou s'il y est très présent en Diamant+ (≥ 10 %). Fini Hecarim ou Karthus contre Vi.
- **Fearless : on ne se banne plus nos conforts** : un champion de nos tiers S/A pour un de nos rôles encore ouverts est fortement déclassé des bans 4-5 (« Confort de notre top : on préfère le garder »).
- Le bandeau « notre compo manque de … » ne s'affiche que si au moins un pick proposé le comble.
- Adversaire auto : un champion réaliste à plusieurs de ses rôles ouverts (Sylas, Poppy, Seraphine…) est posé sans rôle fixé, comme un vrai flex.

## 1.43 — 02/12/2026
- **Adversaire auto réaliste** : sans pool scouté, il ne pick que des champions vraiment joués à ce rôle (présence Diamant+ ≥ 3 % à ce rôle) ET déjà vus en pro à ce rôle (ou très joués, ≥ 8 %). Ex. Wukong reste possible en jungle, plus au top ; Zac top exclu. Avec un pool scouté, ses picks atypiques restent possibles.
- Bans : un champion du pool adverse joué à un rôle inhabituel est signalé « pick atypique en … » dans le survol.

## 1.42 — 02/12/2026
- **Barème des scores recalé** sur les vraies suggestions de nos drafts (le passage aux stats Δ2 avait tassé les scores) : neutre = 55, meilleur pick habituel ≈ 89 (90+ dans environ la moitié des situations), 5e suggestion ≈ 69.
  - Bonus d'arguments : +3 par vrai argument de draft cumulé (vrai counter de sa lane, vraie synergie, punit leur compo, comble un manque), jusqu'à +9.
  - Seuil « gros counter » des scores 96-100 recalé sur le Δ2 (≈ +2,5 pts au lieu de 54 % brut).
- **Hors pool** : jugé sur la draft uniquement, sans affinité, pour qu'un vrai pick exceptionnel ressorte avec un score qui le montre.

## 1.41 — 02/12/2026
- **Rôles réalistes dans les prédictions adverses** (bans 4-5, picks prédits, adversaire auto) : un champion n'est envisagé à un rôle que s'il est dans le pool du joueur à ce rôle, ou vraiment joué à ce rôle en Diamant+ (rôle principal, ou présence nette ≥ 5 %). Plus de Zac top/support proposé quand leur jungle est déjà pickée.

## 1.40 — 02/12/2026
- **Lecture des bans adverses corrigée (« Préparé »).** Un seul ban atypique (ex. Mordekaiser) faisait passer tous les champions qu'il contre en « pick préparé » et remplissait les bans 4-5.
  - Un ban sur un champion que nous jouons (tiers S/A/B, ou ≥ 10 games en solo Q chez un de nos joueurs à ce rôle) nous vise : il n'est plus lu comme une préparation.
  - Il faut un vrai counter (≥ 54 % au lieu de 52 %), un champion de leur pool ou vraiment joué en méta, et le bonus est plafonné.
  - Les bans 4-5 remontent à nouveau les counters de nos picks (ex. supports contre notre Nautilus) et ce qui complète ou renforce leur compo.

## 1.39 — 02/12/2026
- **Picks de l'adversaire auto réécrits** : l'adversaire drafte avec le même moteur que nous, vu de son côté (matchups contre nos picks, synergies avec ses picks, équilibre de compo, blind, méta Diamant+, ordre de pick pro), sur son pool scouté s'il existe, sinon sur les champions réellement joués (méta ou pro). Fini les compos Shaco + Yasuo ADC + Katarina.

## 1.38 — 02/12/2026
- **Adversaire auto = une équipe extérieure qui sait drafter** : il ne voit que nos comptes solo Q (plus nos scrims, le Parthénon ni nos tiers internes), plus la méta Diamant+, les drafts pro, les counters et les synergies.
  - Bans 1-3 : nos champions les plus joués en solo Q, pondérés par la méta et la présence pro.
  - Bans 4-5 : nos picks probables dans nos rôles ouverts, vus de l'extérieur (solo Q, méta, pro, counter de leurs picks déjà faits).
  - Légère variation (meilleur choix environ 2 fois sur 3) pour simuler les erreurs et les pools différents.

## 1.37 — 02/12/2026
- **Adversaire auto plus fort et déterministe** : il prend toujours son meilleur choix (plus de hasard).
  - Bans 1-3 : ce que l'adversaire voit de nous : nos picks récents en scrim (historique), nos games Parthénon par joueur, notre solo Q, nos tiers S/A, présence pro.
  - Bans 4-5 : nos picks probables dans les rôles encore ouverts (suggestion de l'outil + ce qu'on joue vraiment).
- Testé sur la série du 30/11 rejouée (pool scouté de PouetPouet) : sur 15 picks adverses réels, Mel, Nautilus, Kennen, Xerath et Rumble étaient dans le top 3 de l'outil ; bans 1-3 : Corki trouvé.

## 1.36 — 02/12/2026
- **Adversaire auto** (bouton à côté de « Nouvelle série ») : l'outil joue les bans et picks adverses à leur tour.
  - Bans 1-3 : nos conforts (tiers S/A), pondérés par leur force en méta, leur présence pro et les bans déjà subis dans nos séries.
  - Bans 4-5 : ce que l'outil nous conseillerait de picker ensuite.
  - Picks : prédiction adverse (pool scouté s'il y en a un, sinon méta solo Q Diamant+ et pro ; first pick selon les habitudes pro), avec un peu de hasard parmi les 3 meilleurs choix pour varier les tests.
  - ↶ Retour met la simulation en pause jusqu'à ta prochaine action, pour pouvoir corriger un pick.
- **Patch 26.24 préparé** : buffs Akshan, Kennen, Neeko, Nocturne, Rumble, Ryze, Vayne, Ziggs ; nerfs Briar, Darius, Ekko, Kai'Sa, Leona, Shaco, Wukong, Xayah (Ivern : ajustement neutre). Appliqué automatiquement à partir du 09/12.

## 1.35 — 02/12/2026
- **Fin de série = profils adverses retirés** (outil et artifact). Une préparation dont la série est déjà dans l'historique avec ses stats n'est plus jamais rechargée depuis team.json.
- **Bans : OTP / Main / Confort** calculés sur le pool du joueur : OTP = au moins 30 % de ses parties et 60 games sur le champion ; Main = au moins 12 % ou 40 games ; sinon Confort. Le survol donne le joueur, le volume et sa part de parties.
- **Suggestions épurées** : plus de nom de champion sous l'icône (l'image suffit), plus de pseudo à côté du rôle ; mots-clés avec majuscule (Blind, Counter, Comble, Synergie, Duo, Punit, Méta, Anti-AP, Enferme, Préparé, Complète…) ; arguments du survol raccourcis (« Blind : aucun gros counter », « Punit : pas d'engage », « Enferme en AP (+ Camille) : top sans option AD, ≈ 1,3 source AD restante → RM »).
- Corrigé : la ligne « Idées de first pick » montrait une bulle coupée en plus quand on sélectionnait un ban (5 idées affichées au maximum).
- Corrigé : le bandeau « flex » ne cache plus de nom (les noms sont retirés).

## 1.34 — 02/12/2026
- **Badge blind recalé sur les matchups Δ2.** Avant, 161 champions joués sur 215 étaient « sûrs en blind » (75 %) : le badge ne voulait plus rien dire. Il compare maintenant les vrais counters (écart > 1 pt, pondéré par leur fréquence) : 29 « sûr en blind » (13 %) et 45 « risqué » (20 %) sur 220. Ex. sûrs : Orianna, Ezreal, Lulu, Lee Sin, Vi ; risqués : Gwen, Yone, Galio, Kassadin.
- **Enfermement plus strict** : affiché seulement si, après le(s) ban(s), toute leur compo n'a presque plus de grosse source de l'autre type (≤ 1,3 en espérance : ex. ADC AP + mid AP connus, top privé de ses options AD, seule la jungle reste AD). Tanks et enchanteurs ne comptent pas comme sources. Le texte rappelle de punir aux items (RM ou armure). Sur nos drafts réels contre l'adversaire du 30/11 : ~15 % des bans 4.
- **Familles revues** (compléter / renforcer / punir) : Gragas, K'Sante, Nunu en engage ; Nami en réception ; Sivir en teamfight ; Akshan, Malzahar, Nunu en pick ; Ekko, Nilah en dive ; Illaoi, Mordekaiser, Singed, Teemo en split. Gnar compte comme vraie source de dégâts.

## 1.33 — 02/12/2026
- **Enfermement de compo (bans 4-5).**
  - Profil de dégâts de chaque champion (part magique, part brute, poids offensif ; variantes par rôle), contrôlé sur nos parties exportées et corrigé là où le réel différait (supports et tanks qui font aussi des dégâts physiques, Corki, Yunara, Sion…).
  - À partir de la prédiction des picks adverses (pool scouté de chaque joueur), l'outil calcule pour chaque ban s'il force un joueur sur un seul type de dégâts. Avec 2 bans restants, il cherche la paire (ex. Gnar + Camille pour enfermer leur top en AP). Le ban n'est valorisé que si toute leur compo bascule alors vers ce type (≈ 2,5 grosses sources ou plus).
  - Mot-clé « enferme » et explication au survol ; le ban suivant qui termine l'enfermement est remonté (« suite du ban de … »). Sans pool adverse scouté, rien n'est affiché.
- **Picks :** leur compo à 58 % de dégâts magiques ou plus (≥ 3 picks connus) → +4 et argument « Contre leur compo AP » pour Galio et Kassadin ; à 64 % physiques ou plus → Malphite, Rammus, Jax.

## 1.32 — 02/12/2026
- **Stats solo Q en Diamant+ (lolalytics, 30 derniers jours), une seule source pour tout.**
  - Matchups : « Δ2 » de lolalytics (écart propre au matchup, force générale des deux champions retirée) au lieu du winrate brut, 294 pages champion × lane (dont ADC contre supports), 9 616 matchups. Les deux sens sont fusionnés et les petits échantillons ramenés vers 50 % comme avant. Fini le mélange Maître+ / Émeraude+.
  - Synergies : toutes les paires de rôles (plus seulement bot et top-mid), « Normalised Synergy Delta » Diamant+, ramenées vers 0 selon l'échantillon, gardées dès 300 games et 1 pt d'écart (9 346 paires). Remplace lolstats Maître+ (bot), metabot Émeraude+ (top-mid) et la table Émeraude+.
  - Méta : winrate, pick et ban Diamant+ du patch en cours, winrate recentré sur la moyenne du rang (52,3 % en Diamant+ → 50 %).
  - « Duo avéré solo Q » : seulement entre rôles qui jouent ensemble tôt (bot, jungle + lane), ≥ 600 games et ≥ +2,5 pts.

## 1.31 — 02/12/2026
- **Suggestions lisibles en un coup d'œil.**
  - Sous chaque pick et chaque ban : un mot-clé, l'argument qui le distingue des autres de la ligne (counter, blind sûr, comble, synergie, duo, punit, méta, génie / préparé, complète, main, one-trick, nous bat…).
  - Au survol : le score avec un verdict (Pick idéal, Excellent, Très bon, Correct, À éviter), puis **3 arguments au plus**, classés par ce qui pèse vraiment dans le score, et **une alerte** au plus. L'affinité compte toujours dans le calcul mais n'est plus un argument (elle n'apparaît qu'en alerte : « Peu joué par … »).
  - Bans : le joueur visé et son historique sur le champion (« Good guy Zola (Top) · 98 games dessus, 54 % »), puis les raisons principales, sans la liste complète.
- **« Pourquoi pas ? »** : à notre pick, survoler n'importe quel champion de la grille donne son score, son rang parmi les suggestions du rôle (ou « derrière les N suggestions », « hors de son pool ») et ce qui le freine. Utile quand l'équipe propose un champion absent des suggestions.

## 1.30 — 02/12/2026
- **Plus rien ne tourne en arrière-plan** : la veille (1.29) est remplacée par **« Importer les series.bat »**, à lancer à la main après « Fin de série » (client LoL ouvert). Une seule passe : même rapprochement draft ↔ partie par les 10 champions, publication sur GitHub, résultat affiché dans la fenêtre.
- « Desinstaller la veille.bat » retire la veille si elle avait été installée.

## 1.29 — 01/12/2026
- **Fin de série automatique.** Le bouton enregistre la série dans Téléchargements (`bbj-serie-….json`) au lieu d'ouvrir un lien que le navigateur pouvait bloquer.
  - Nouvelle **veille** sur le PC de Bastien (`scripts/bbj-veille.ps1`, lancée au démarrage de Windows par « Installer la veille Fin de serie.bat ») : elle repère le fichier, relie chaque draft à la partie perso dont **les 10 champions sont exactement ceux de la draft**, puis publie série + stats sur GitHub. Les autres parties personnalisées de l'historique sont ignorées.
  - Client LoL fermé ou partie pas encore dans l'historique : nouvel essai toutes les 30 s (jusqu'à 7 jours). Notification Windows quand c'est publié ; détail dans `log.txt`.
- « Partie suivante » en trop : une game identique à la précédente n'est plus archivée ni exportée.
- Série du 30/11 vs PouetPouet reconstruite depuis Drafter (3 games) et importée par la veille.

## 1.28 — 30/11/2026
- Draft terminée : bouton **↶ Retour** à côté de « Partie suivante » pour revenir étape par étape et modifier la draft (pratique pour les tests).
- « Nouvelle série » demande confirmation (Oui / Non) et **garde la préparation adverse** : seule la série en cours est archivée. Pour vider la prépa, bouton dédié dans Préparation.
- Historique : bouton **Supprimer** (avec confirmation) sur une série sans stats importées, pour retirer une draft de test ou une erreur.
- Artifact : si les profils adverses ont été vidés alors qu'une préparation plus récente est publiée (team.json), elle est rechargée automatiquement (comme déjà sur le site GitHub).
- Préparation « Adversaire 30/11 » restaurée, fausse série de test retirée de l'historique.

## 1.27 — 30/11/2026
- Script « Fin de série » : envoie toutes les données utiles à l'analyse du gameplay.
  - Par joueur (bloc `x`) : niveau, 7 items, sorts, rune principale et secondaire, dégâts subis et atténués, soins, boucliers sur alliés, temps de contrôle, wards posées/détruites, pinks, dégâts aux objectifs et aux tours, first blood, temps mort, multi-kill.
  - Timeline v2 : niveau et position de chaque joueur à chaque minute (déplacements, jungle, regroupements).
  - Fichiers bruts du client (partie + timeline) sauvegardés compressés dans `db/raw/` sur GitHub à chaque série : plus rien ne reste uniquement sur le PC.
  - Aucun changement côté draft : ces champs sont stockés, pas encore lus par le calcul.
- À faire sur le PC de Bastien : remplacer `bbj-export.ps1` dans `Desktop\Perso\BBJ` par la nouvelle version.

## 1.26 — 30/11/2026
- Base de parties : dossier `db/` (voir `db/README.md`) qui range tout l'historique au même format.
- Historique : **Archive Parthénon**, 72 games (25 soirées, 11/06 → 17/11) reconstruites depuis l'export complet : compos des deux équipes, stats des 10 joueurs, courbe d'or minute par minute, objectifs et revue de partie (phases, lanes, objectifs). Bouton « Afficher l'archive » en bas de l'Historique.
  - Lecture seule ; fichier chargé seulement à l'ouverture de l'Historique (400 Ko, 130 Ko compressé), jamais copié dans le navigateur ni dans team.json : démarrage et sauvegarde inchangés.
  - Pas d'ordre de draft ni de bans (le Parthénon ne les enregistre pas) : exclue du « Bilan des drafts », pas de revue de draft.
  - Pas de double compte : ces games sont déjà dans la base des fiches.
- Script `scripts/build_archive.py` pour reconstruire l'archive à partir d'un nouvel export.

## 1.25 — 30/11/2026
- Export complet du Parthénon (74 games BBJ du 11/06 au 26/11, avec les timelines minute par minute) : fichier `assets/bbj-parthenon-export-2026-11-30.json` (76 Ko, référence, non chargé par l'outil). Mêmes games que la base actuelle (72 jusqu'au 17/11) + les 2 games contre EQX, déjà dans l'historique : la base des fiches ne change donc pas (pas de double compte).
- Ce qui est nouveau, tiré des timelines :
  - Historique : carte « Ce qui fait gagner BBJ » (or à 10 et 15 min, premiers objectifs, côté, 3e game). Devant de 1 000 or à 15 min : 29/34 ; derrière : 4/20.
  - Bans (phase 1, suggestions pro / méta) : bonus pour les champions adverses qui nous ont souvent battus en scrim (3 games ou plus, 34 % de victoires ou moins pour nous : Viktor, Aatrox, Olaf, Gwen, Nautilus…), avec la raison affichée.
  - Détail d'un pick : or d'équipe moyen à 15 min quand on a joué ce champion à ce rôle (3 games ou plus).
- Poids : +4,5 Ko sur la page (0,7 %), aucune boucle ajoutée au calcul (simples tableaux lus une fois au chargement).
- À revoir : rôles déduits automatiquement (Smite + positions entre 3 et 8 min) ; échantillons petits (3 à 10 games par champion).

## 1.24 — 28/11/2026
- Builds, corrections après relecture de Bastien :
  - items qui ne se cumulent pas (Data Dragon 16.23.1) : un seul item par groupe. Groupes : pénétration d'armure en % (Dominik, Mortal Reminder, Serylda's), pénétration magique en % (Void Staff, Cryptbloom), Hydre, Spellblade, Lifeline, Annul, Immolate, Quicksilver, items de Larme, Thornmail/Bramble Vest. Un item adapté retire l'item incompatible du build (ex. Jinx : Mortal Reminder remplace Dominik) ;
  - anti-soin : 1 porteur (anti-soin utile) ou 2 (obligatoire) par équipe, en priorité ceux qui l'ont déjà dans leur core, puis un physique et un tank ou mage. Les autres joueurs n'en reçoivent plus, même si leur build OP.GG en contient en fin de partie ;
  - items hors profil retirés : pas d'items critiques (IE…) pour un champion dont le core ne joue pas critique (Vi), pas d'items AP pour un champion AD ;
  - plus jamais proposés par défaut : Mejai's Soulstealer (snowball) et Protoplasm Harness (situationnel, acheté tôt quand il l'est) ;
  - pénétration après les dégâts : Void Staff en 4e item contre 3 tanks (5e contre 2) pour un mage, Dominik en 3e (4e contre 2 tanks) pour un ADC, Serylda's en 4e pour la létalité.

## 1.23 — 28/11/2026
- Séries de démonstration : une série marquée « démo » s'affiche dans l'historique (builds consultables) mais est exclue du bilan des drafts, des bans probables et de l'export « Fin de série ». L'artifact contient une série « Démo builds » de 10 drafts d'exemple, à retirer une fois les builds relus.
- Bottes des tanks et bruisers : Plated Steelcaps aussi contre une compo presque entièrement physique (peu d'AP), même sans carries à l'auto-attaque. Mercury's Treads n'est plus déclenché par les champions de dive, seulement par l'engage et les suppressions (ex. Cho'Gath et Wukong contre Riven, Briar, Talon, Draven, Blitzcrank : Steelcaps).

## 1.22 — 28/11/2026
- Builds adaptés : nouvel affichage. À la fin de la draft (et dans l'historique), un clic sur un de nos champions (badge « BUILD ») ouvre son build en **icônes**, dans l'ordre, avec les bottes. Les items adaptés à la draft sont surlignés et expliqués dans un encadré ; le build habituel n'a pas d'explication. Composants à acheter tôt et items « si la partie dure » indiqués à part. Noms d'items en français (nom anglais au survol). Nos picks se corrigent via « Corriger ce pick » dans leur build.
- Icônes : les 120 items concernés, depuis Data Dragon 16.23.1, regroupés dans un seul fichier items.webp (77 Ko).
- Règles revues avec Bastien :
  - un ADC garde ses 3 premiers items offensifs : seuls des items de dégâts peuvent y entrer (Runaan's à la place de Phantom Dancer, Dominik contre les tanks). Le défensif passe en 5e item (Ange gardien, Shieldbow), ce qui correspond aussi aux données OP.GG où il n'apparaît qu'en 5e ou 6e item. L'anti-soin d'un ADC passe en 4e item (5e s'il est seulement utile), Executioner's Calling restant acheté tôt ;
  - Ashe n'est plus comptée comme carry à coups critiques : ses critiques ne font pas de dégâts en plus (passif vérifié sur les données officielles), donc Randuin's ne sert presque à rien contre elle. Randuin's n'est conseillé que contre 2 vrais carries critiques ; contre des carries à l'auto-attaque sans critiques, c'est Frozen Heart ;
  - un mage ne prend son défensif en 2e item que contre 2 assassins, sinon en 3e.

## 1.21 — 28/11/2026
- Nouveau : **builds adaptés à la draft** dans l'analyse de fin de draft (et dans l'historique). Pour nos 5 champions, l'ordre des 6 items et les bottes :
  - base : le build le plus joué du patch 16.23 sur OP.GG (Émeraude+), relevé pour les 106 champions/rôles de nos pools (S à B). Un champion sans build de base reçoit seulement les ajustements ;
  - ajustements selon leur compo, avec la raison affichée et la place réelle de l'item :
    - soins (Vladimir, Mundo, Warwick, Aatrox, Soraka, Yuumi, Sylas, Swain…) : anti-soin obligatoire chez 2 joueurs (un physique, un tank ou mage), composant dès le 1er retour, ou utile chez 1 joueur ;
    - 2 tanks ou plus : pénétration en 3e item, en 2e item contre 3 tanks ;
    - 3 corps à corps ou plus : Runaan's Hurricane à la place de l'item de vitesse d'attaque (Phantom Dancer, Navori, Rapid Firecannon) pour les ADC qui l'utilisent ;
    - lien avec les familles de jeu : contre une compo engage / dive / assassins, nos carries avancent leur défensif (Guardian Angel ou Shieldbow pour l'ADC, Zhonya ou Banshee pour le mage, Mikael's ou Locket pour l'enchanteur, Knight's Vow pour le support tank) ;
    - 2 carries critiques ou à l'auto-attaque : Randuin's ou Frozen Heart chez nos tanks, Death's Dance chez les bruisers ;
    - dégâts magiques (3 sources ou plus), boucliers (Serpent's Fang), suppressions (Mercurial Scimitar) ;
    - bottes des tanks, bruisers et supports tank : Plated Steelcaps contre une compo physique à l'auto-attaque, Mercury's Treads contre une compo magique ou pleine de contrôles ;
  - 3 changements au plus par champion, les plus importants gardent leur place.
- Exemple sur nos games : G2 contre EQX (Ashe contre Alistar, Pantheon, Galio, Renekton), l'outil aurait conseillé Runaan's en 2e item à la place de Phantom Dancer.
- À revoir : les règles sont écrites à la main et les listes de champions (soins, boucliers, corps à corps…) sont à corriger avec vos retours.

## 1.20 — 27/11/2026
- Allègement et rapidité (aucun changement de calcul ni d'affichage) :
  - recherche de champion instantanée : chaque lettre masque ou affiche les champions déjà dans la grille au lieu de tout redessiner (2 ms par lettre au lieu de 50 à 110 ms) ;
  - clic sur un champion, une bulle, un duo ou un filtre de rôle : seules la sélection, la barre « Confirmer » et les cases de la draft sont mises à jour (moins de 10 ms) ;
  - les suggestions (picks, duos, bans, stratégie de bans) sont gardées en mémoire tant que la draft, la série, la préparation et les réglages ne changent pas ;
  - survol d'un champion par l'adversaire sur Drafter : seules les cases de la draft sont redessinées. Avant, tout l'écran l'était et la recherche en cours perdait le focus ; le focus et le curseur sont maintenant toujours conservés ;
  - sauvegarde locale regroupée (300 ms après le dernier changement, et immédiate à la fermeture de la page) au lieu d'une réécriture complète à chaque clic ;
  - Historique : les revues de draft de chaque game sont calculées en tâche de fond après le chargement puis conservées sur l'appareil. Avec 48 games (volume attendu du Parthénon), l'onglet s'ouvre en 4 ms au lieu de 0,7 s (2,7 s sur un appareil lent).

## 1.19 — 27/11/2026
- La correction du score pro ne compte plus les buffs et nerfs : elle mesure l'effet réel des patchs. Pour chaque champion et chaque rôle, l'outil compare son winrate solo Q (LoLalytics Maître+, écart au winrate moyen) entre le patch des Worlds (26.20) et le 26.23, pondéré par le nombre de games. Exemples : Viktor mid −0,9 pt (nerf puis buff, toujours plus faible qu'aux Worlds), Ezreal ADC +1,2, Orianna mid +1,7, Syndra mid −1,8. Les buffs/nerfs ne servent que pour un champion sans assez de données. Le détail du pick indique « plus fort / plus faible qu'aux Worlds ».

## 1.18 — 27/11/2026
- Le pro redevient la référence majoritaire de la force d'un pick : 65 % pro / 35 % solo Q du patch actuel. Le jeu en équipe (bans, ordre de pick, blind, counters, synergies, duos) reste entièrement basé sur le pro.
- Le score pro est corrigé par les patch notes sortis depuis les Worlds (patch 26.20) : 26.21, 26.22 et 26.23. Chaque buff ou nerf compte, et ils se cumulent ou s'annulent (ex. Azir ▲▲, Viktor ▲▼ = 0). La raison apparaît dans le détail du pick (« buffé depuis les Worlds »).

## 1.17 — 27/11/2026
- Force d'un pick : 50 % pro / 50 % solo Q. Le pro reste la référence du jeu en équipe (draft, ordre de pick, blind, counters) ; la solo Q du patch actuel corrige seulement l'écart de patch depuis les Worlds.

## 1.16 — 27/11/2026
- Méta : stats solo Q OP.GG du patch 26.23 (Maître+ et Émeraude+, 5 rôles), relevées le 27/11, à la place de celles du 26.22. Les buffs et nerfs du 26.23 (Annie, Azir, Bard, Ezreal, Galio, Gnar, Mel, Vel'Koz, Vi ▲ ; LeBlanc, Master Yi, Syndra ▼) sont maintenant dans les chiffres réels : leur anticipation est retirée.
- Patch suivant : 26.24 le 09/12 (le 26.23 dure trois semaines) ; au PBE pour l'instant, seul Akshan est buffé (rien de définitif).
- Force d'un pick : 60 % solo Q du patch actuel / 40 % pro (avant 40 / 60), car les games pro (Worlds = dernière compétition de 2026) vieillissent jusqu'à la reprise de janvier. Les patch notes deviennent la principale source de mise à jour d'ici là.

## 1.15 — 27/11/2026
- Artefact Claude : il embarque désormais l'historique publié (team.json). Quand cet historique est plus récent que celui de la base de l'artefact, il le remplace (games d'hier, stats, timelines) et retire la série de simulation « 27/11 EQX ».

## 1.14 — 27/11/2026
- Analyse de la game (Historique, en ouvrant une game), à partir de la timeline du client LoL :
  - verdict prudent « draft ou gameplay ? » qui croise la draft estimée et le résultat ;
  - courbe de l'écart d'or minute par minute, avec les objectifs (nous en haut, eux en bas) ;
  - phases early (0-15), mid (15-25) et late : or gagné, kills et objectifs ;
  - lanes à 10 et 15 min : écart d'or, de CS et d'XP ;
  - first blood, première tour et ordre des objectifs ;
  - lecture automatique : plan early respecté ou raté selon les compos, lanes prévues gagnantes perdues (exécution) ou prévues perdantes et perdues (draft), avance non convertie, joueurs morts 2 fois ou plus avant 15 min.
- Revue de draft et bilan : les lanes sont jugées sur l'or à 15 min quand la timeline existe (plus juste que l'or en fin de game).
- Timelines ajoutées pour les séries PickUp (17/11) et Funky (19/11) ; les stats de PickUp, qui manquaient, sont recréées depuis les fichiers du client.
- Script « Fin de série » : exporte désormais une timeline compacte (environ 4 Ko par game) avec les stats.
- Timelines des deux games contre EQX ajoutées ; rôles de la game 1 corrigés dans l'historique.
- Correctif Drafter : après la draft, si personne n'échange les rôles, les icônes de lane suivent seulement l'ordre des cases (Top, Jungle, Mid…). L'outil n'accepte maintenant une lane que si elle est plausible pour le champion (rôle habituel, ou dans le pool du joueur à ce rôle). En game 1 contre EQX, Orianna était passée top et Leona mid.
- Nos flex : les deux joueurs au moins en B et l'un des deux en S/A (Viktor et Syndra JH/Bastien, Dr. Mundo, Sion, Sylas, Swain). Viktor ajouté en B dans la tier list de Bastien.

## 1.13 — 27/11/2026
- Revue de draft (Historique, en ouvrant une game) : draft estimée par l'outil et résultat ; pour chacun de nos picks, sa place dans les conseils de l'outil à ce moment-là (1er, 3e, hors des conseils…) et le conseil n°1 ; lanes prévues (%) face à l'or en fin de game ; alertes « pické avant son counter : lane contrée » et « pické tôt puis joué hors de son rôle : flex ».
- Bilan des drafts (en haut de l'Historique) : l'outil voit-il juste (victoires selon la draft estimée, lanes prévues gagnantes ou perdantes face à l'or réel) ; suivons-nous ses conseils (part de nos picks dans son top 3, victoires quand on les suit ou non) ; résumé par série.
- Nos flex, discrets : petite étiquette grise « flex » sur une suggestion jouée en S/A par deux de nos joueurs (ex. Dr. Mundo top/jungle), seulement pour nos 2-3 premiers picks.
- Préparation : « Bans probables contre nous », d'après les bans subis dans l'historique (l'adversaire préparé compte double).

## 1.12 — 26/11/2026
- Historique : stats de chaque game en miroir. Au centre, le rôle avec nos champions et les leurs ; de chaque côté, la même stat (or, puis CS, puis KDA, puis dégâts). La meilleure valeur de chaque paire est en vert, la moins bonne en rouge. Les objectifs (tours, drakes, barons, héraut, larves) suivent le même principe. Sur téléphone, les dégâts sont masqués pour garder le tableau lisible.
- Série du 26/11 contre EQX classée en « Compétition ».

## 1.11 — 26/11/2026
- Flex adverses plus lisibles : l'alerte orange « ⚠ Viktor : flex possible ADC / Mid » s'affiche aussi pendant nos bans (bans 4-5 compris), pas seulement pendant nos picks. Sur la carte du pick adverse, une ligne « ADC ou Mid ? » remplace le badge tronqué. Vérifié en rejouant la vraie game 2 contre EQX (26/11) jusqu'aux bans 4-5.

## 1.10 — 26/11/2026
- Flex adverses : le rôle d'un pick adverse tient compte de tous les joueurs qui l'ont dans leur pool, même hors de son rôle habituel. Exemple : Viktor first pick par EQX, avec 40 games pour Maliketh (ADC) et 24 pour Para (mid). Si deux joueurs le jouent vraiment, le pick est marqué « Flex ? ADC/Mid », nos suggestions ne supposent plus un rôle, et un bandeau orange prévient : « Viktor peut être un flex… évitez de le counterpick dans un rôle précis tant que son rôle n'est pas confirmé ».
- Bans 1-3 dès la game 2 : une ligne « Game N · nos bans 1-3 » rappelle nos trois premiers bans de la game précédente, à part des autres suggestions (clic = ban).

## 1.9 — 26/11/2026
- Drafter, passage à la game suivante : quand Drafter ouvre la game 2 sans lien avec la page de la game 1, recliquer le favori sur la nouvelle page ouvrait une deuxième fenêtre de l'outil, et l'ancienne restait bloquée sur la game 1. Désormais, la fenêtre qui suit la game la plus récente garde la synchro, les autres se ferment toutes seules (ou affichent « Cette fenêtre n'est plus reliée à Drafter »). La nouvelle fenêtre reprend la série : la game 1 passe en fearless, la game 2 se remplit en direct. Reproduit puis vérifié sur une copie locale de Drafter (lien normal et ouverture sans lien).

## 1.8 — 26/11/2026
- Correctif : si les profils adverses ont disparu en local (série remise à zéro, nouveau navigateur…), l'outil recharge automatiquement la préparation publiée au prochain chargement (Ctrl+F5).
- Drafter : un champion survolé mais pas encore validé (ban ou pick, chez nous comme chez eux) s'affiche en transparence avec un contour en pointillés dans sa case (« survolé sur Drafter »). Il n'est jamais compté dans la draft ni dans les calculs tant qu'il n'est pas validé. Avant, il n'apparaissait pas du tout.

## 1.7 — 26/11/2026
- Nouvelle famille « Early game » ⚡ (Renekton, Lee Sin, Draven, LeBlanc, Elise, Lucian…).
- Tempo des compos (dès 3 picks), sous chaque équipe : « Leur compo mise tout sur l'early, sans scaling : même menés, chaque minute joue pour nous » (et l'inverse pour une compo de scaling, ou pour la nôtre). Une compo adverse sans scaling met en avant nos champions de scaling (« Exploite leur compo sans scaling »), une compo lente fait ressortir nos champions d'early.
- Hors pool : s'ils sont vraiment excellents dans la draft (à 8 points ou moins du 5e choix), ils passent en 6e-7e position. Sinon, ils restent rangés plus loin.

## 1.6 — 26/11/2026
- Champions « hors pool » : ils ne sont plus forcés en 4e-5e position. Ils se rangent selon leur score, après les champions habituels du joueur, au plus loin en 8e-9e position pour rester visibles sur PC. Le bandeau et l'anneau bleu suffisent à les repérer, et le choix revient au joueur.

## 1.5 — 26/11/2026
- Nos picks 4-5 : dès 3 picks chez nous, bandeau « Notre compo manque d'engage / de réception : les champions en bleu la combleraient » au-dessus des suggestions. Anneau bleu sur les 4 premiers champions de chaque rôle qui comblent ce manque, et 2 champions hors du pool du joueur mais forts dans la draft actuelle, placés en 4e-5e position avec l'étiquette « hors pool », pour en discuter avec le joueur.

## 1.4 — 26/11/2026
- Bans 4-5 : le poids des critères de famille (compléter / casser la synergie) dépend de la taille du pool du joueur adverse à ce rôle (champions à 10 games ou plus encore disponibles) : pool large → logique de compo à plein ; pool réduit (≤ 3) → effet réduit à 30 %, ses conforts et ses counters gardent la main (mention « Pool réduit » dans la raison).
- Texte de la stratégie : « aucun champion disponible chez nous pour punir leur compo » (au lieu de « outil »).
- Raisons des bans dédoublonnées.
- Préparation EQX : rang actuel et pic d'elo de chaque joueur dans les fiches.

## 1.3 — 26/11/2026 · stratégie des bans 4-5
- Bans 4-5 : l'outil choisit une stratégie selon nos propres outils. Si on a encore (S/A, disponibles, à nos rôles restants) de quoi punir leur compo et qu'ils peuvent combler leur trou → « Les priver d'engage / de réception » (bans des champions qui le combleraient). S'ils ne peuvent plus le combler, ou si on n'a pas de quoi les punir → « Casser leur synergie » (bans des champions qui renforcent leur famille dominante). La stratégie s'affiche au-dessus des bans ; les bans qui la servent ont un anneau bleu.
- Nos picks : critère « Exploite leur compo » (dès 3 picks adverses) pour les champions qui punissent leur trou ou leur famille dominante (dive/catch contre zéro réception, poke contre zéro engage, réception contre du tout-engage…). Anneau vert sur au plus 3 champions par ligne, parmi les mieux notés.

## 1.2 — 26/11/2026
- Icônes de famille : placées à côté du menu de rôle (qui passe en plus petit) et renvoyées à la ligne s'il manque de place ; plus aucune superposition, vérifié en 390, 768, 1024, 1280 et 1920 px (contrôle ajouté aux tests).
- Préparation : les profils adverses n'affichent plus que l'icône du champion, ses games et son winrate (le nom reste au survol).

## 1.1 — 26/11/2026 · retours du coach
- Prédiction adverse : ce que leur joueur prend d'habitude en solo Q contre NOTRE champion de lane (détail « vs » d'op.gg) remonte dans ses picks probables et dans les bans 4-5 (ex. Thresh locké → Milio, Karma, Lulu, Rakan pour leur support).
- Fiches adverses vivantes : tout champion indisponible (pické, banni, déjà joué en fearless) disparaît de la fiche, counters compris ; quand notre rôle est locké, la fiche compare à notre pick et affiche « Ce qu'il joue d'habitude contre X ». Corrigé : la ligne Flex citait le joueur lui-même.
- Familles de jeu : icônes à côté de chaque pick (Engage ⚔, Pick/Catch 🎯, Réception 🛡, Poke ☄, Dive ⤵, Teamfight ✸, Split ↯, Scaling ⏳) et bilan sous chaque compo (familles présentes, engage ou réception manquants en rouge). Visuel provisoire.
- Bans 4-5 : priorité aux champions qui combleraient le trou de leur compo (« Compléterait leur compo : Réception qui leur manque »), puis à ceux qui renforceraient une famille déjà marquée.
- Tests : dossier tests/ (tests/run.sh) lancé avant chaque version — 300 drafts aléatoires sur le moteur, puis drafts complètes bleu/rouge sur ordinateur et mobile avec ouverture de chaque fiche adverse à chaque étape.

## 1.0 — 21/11/2026 · première version officielle partagée à l'équipe
- Numérotation remise à zéro : cette version (anciennement v12.26) devient la 1.0. Les entrées ci-dessous (v11 à v12.26) retracent le développement avant la sortie.
- Guide de l'outil réécrit pour les joueurs de l'équipe ; « Fin de série » et l'envoi des stats restent gérés par Bastien.
- Correctif (même version) : un champion S ou A de la tier list n'est plus enterré par le critère Timing (« rarement pické aussi tôt en pro ») ; il garde au moins 0,75 (S) ou 0,5 (A) sur ce critère. Ex. Corki revient dans le top 3 ADC en début de draft.

## v12.26
- L'outil s'ouvre toujours sur l'onglet Draft.
- Une draft en cours depuis plus de 6 h est effacée à l'ouverture (l'outil repart propre) ; un rechargement en pleine draft la garde.
- Guide de l'outil réécrit pour un nouvel utilisateur, avec une partie « Gérer l'outil pendant une série » (favori Drafter, Fin de série, préparation d'un PC).

## v12.25
- Analyse de draft : les 4 matchups (top, jungle, mid, botlane) toujours affichés, même proches de 50 % ; sans duel mesuré, estimation par l'écart de winrate des champions, marquée « ≈ » (et comptée moins fort dans l'estimation de victoire).
- Plan de jeu : uniquement les conseils marqués (lane à 55 % ou plus / 45 % ou moins, net écart de profil entre les compos) ; plus aucune phrase générique.
- Bans conseillés : seule l'étiquette « Contrable par nous » reste (nos counters au survol) ; icônes « Counter » et phrase « On peut le laisser » retirées.

## v12.24 — passe de test
- Scores des paires et duos plafonnés à 100 (on voyait 102-106).
- Analyse finale : « undefined 48.5 % » remplacé par « Botlane 48.5 % ».
- Analyse finale : les anti-synergies (valeurs négatives) ne sont plus listées comme « Synergies ».
- Bans : quand ils bannissent un de nos conforts S/A qui contre un de leurs champions, le signal « préparé par leurs bans » est affaibli (ils visent surtout notre joueur) ; il n'apparaît plus qu'au-delà d'un seuil.
- Sélecteur Blue/Red : plus de côté surligné tant que le côté n'a pas été choisi.
- Mobile : bulles de prédiction adverses qui dépassaient la colonne, page qui débordait à droite, onglets joueurs du Pool coupés (Yeyozz, Bounty) → corrigés.
- Réglages : texte « Sources » mis à jour (duos pro 2025-2026, Parthénon + Fin de série, solo Q multi-comptes).
- Icône d'onglet ajoutée (erreur 404 favicon).

## v12.23
- Fiches adverses recentrées sur le joueur : retirés « Hors de son op.gg », « Pool large » et « Style ». Gardé : one-trick, pool resserré, nouveau « Pool réduit » (4 champions ou moins à 10 games).
- Flex clarifié : « Viktor — il le joue, et Para aussi (mid) ».
- « À laisser » seulement en vraie sous-performance : ≥ 25 games, ≤ 43 % de victoires et KDA < 2,2.
- Prédiction : un champion hors de leur pool compte très peu en début de draft, un peu plus en fin de draft (picks 4-5), surtout s'il punit notre compo.
- Préparation EQX : notes raccourcies (picks récents sans stats, plus de titulaire/remplaçant).

## v12.22
- Préparation : raisons des bans conseillés resserrées, chacune appuyée par une stat (games, winrate, KDA, part de ses parties) ; plus de « joueur n°X sur 5 ».
- Bug visuel corrigé : le champ du joueur 5 ne dépasse plus du cadre.
- Textes d'aide superflus retirés (bans conseillés, analyse op.gg, Pool, choix du côté, historique vide) pour alléger l'outil.

## v12.21
- Solo Q à jour (op.gg du 21/11) pour Fabien (BBJ Billy), JH (BBJ Shadouxe) et Bastien (Shigeo) : tous les champions joués au moins 3 fois, plus seulement les 10 premiers.
- Pool : un champion n'apparaît plus « hors tier » à cause des games d'un autre joueur (ex. Bard chez Léo, joué une fois par Fabien au support). Seules ses propres games en équipe à ce rôle ou ≥ 20 games en solo Q l'y font entrer. Ligne renommée « Hors tier ».

## v12.20
- Fayk et Billy affichés sous leurs prénoms : Romain et Fabien (tiers, lineups, historique et préparation migrés automatiquement).
- Solo Q cumulée sur tous les comptes : Romain (BBJ Faykedit + la kipa a yahu + I must improve), Léo (BBJ Shogui + BlessedByVictini, qui manquait).
- Onglet Pool : cases équipe / solo Q plus petites, note de performance retirée des icônes (visible dans la fiche).

## v12.19
- Note de performance : le winrate (lissé) devient le facteur majeur (50 %) ; KDA, part des dégâts, or à 15 min et écart de CS avec le vis-à-vis comptent 12,5 % chacun (comparés à la moyenne du joueur à ce rôle). Écart de CS ajouté à la base Parthénon et lu dans les exports.
- Onglet Pool : chaque champion affiche le même format, games en équipe (scrims + compétition, mis en avant) et solo Q à côté, même à 0 ; pastille de note de performance en coin quand il y a des games en équipe.

## v12.18
- Fiches du Pool : les séries exportées avec « Fin de série » (historique de l'outil, stats du client) s'ajoutent automatiquement à la base Parthénon (jusqu'au 17/11). Plus besoin de repasser par le Parthénon.
- Score de performance revu : 50 = niveau habituel du joueur à ce rôle (comparé à sa propre moyenne, plus à toute la partie). 45 % winrate lissé, 20 % KDA, 15 % part des dégâts, 20 % or à 15 min (remplacé par le winrate quand l'export n'a pas l'or à 15 min). Les petits échantillons sont ramenés vers 50.

## v12.17
- Yeyozz (remplaçant top) : tier list tirée de son op.gg 2026 + 2025 (S : Jax, Darius, Aatrox ; A : Zaahen, Ambessa, K'Sante, Olaf ; B : Mordekaiser, Renekton, Yone, Dr. Mundo ; C : Sett, Urgot, Nasus, Camille).
- Onglet Pool : cliquer un champion ouvre une mini fiche sur nos parties en scrim/compétition uniquement (games, V-D, winrate, KDA, part des dégâts, or à 15 min, score de performance /100). Les boutons de tier restent dans la fiche.
- Score de performance : 35 % winrate lissé, 25 % KDA et 20 % part des dégâts (comparés à la moyenne du rôle), 20 % écart d'or à 15 min.

## v12.16
- Bans : la préparation suit leurs bans. S'ils bannissent l'un de nos counters d'un de leurs conforts (ex. Kassadin de JH → Cassiopeia de Para), ce confort remonte avec « ⚠ Ils ont banni X, notre counter : pick probable ».

## v12.15
- Bans 1-3 : notre équipe compte aussi. Si le joueur concerné a un counter qu'il maîtrise (et encore disponible en fearless), le confort adverse descend (jusqu'à −30 %, moins si c'est leur meilleur joueur) et reste affiché avec « On peut le laisser : … le contre ».

## v12.14
- Bans 1 à 3 : uniquement l'affinité des adversaires (volume, part de leurs games, winrate, KDA), sans méta ; les suggestions pro/méta passent après. En fearless, les champions déjà joués sortent et les conforts restants prennent le relais à chaque game.
- Bans 4 et 5 : inchangés (adaptés aux picks, counters, blindables).

## v12.13
- Plan de bans : réflexion globale, plus de quota d'un ban par joueur (un joueur au-dessus du lot avec deux gros conforts peut prendre deux bans).
- Score de ban centré sur le confort du compte : volume de games, part de ses parties, winrate et KDA ; la force sur le patch ne compte que s'il joue le champion (ex. EQX : Ahri, Jhin, Olaf, Rell devant ; Leona, 4e champion de Sakuya, redescend).

## v12.12
- Nouveau joueur remplaçant : Bounty (coach, support). Tier list tirée de son op.gg 2026 (S : Soraka, Leona, Taric, Milio).
- Remplaçant dans la lineup (Bounty ou Yeyozz) : son affinité pèse 1,6× dans le score, pour prioriser son confort.
- Préparation : EQX (Azzgard, FKR1, Para, Maliketh, Sakuya), lineup avec Bounty au support.

## v12.11
- Affinité : les 72 scrims du Parthénon (+ 19/11) sont comptés par joueur et par rôle ; leurs résultats donnent un bonus/malus lissé d'au plus ±15 % (ex. Syndra chez JH, 2 V sur 7, baisse ; peu de games = presque neutre). Les tier lists de l'outil restent la référence, pas celles du Parthénon.
- Synergie : les duos déjà joués par l'équipe (≥ 3 games) comptent dans le score, sans affichage (Yunara + Lulu 0/3 en malus ; Jinx + Milio, Tristana + Nautilus en bonus).

## v12.10
- Tuto : titre « Bienvenue dans l'outil draft de BBJ », phrase d'intro retirée ; il ne s'ouvre plus tout seul, seulement avec le bouton Tuto.

## v12.9
- Bouton « Tuto » (icône livre) en haut de l'outil : le tuto intégré, ouvert automatiquement à la première ouverture.

## v12.8
- Poids du score de pick : affinité 25, méta 25, synergie 25, matchup/blind 25 (le top garde +35 %).
- Matchup/blind = une seule unité : laner adverse connu → 100 % counter ; pas encore connu → 100 % blindabilité (first pick bleu = blind pur).

## v12.7
- « Fin de série » envoie aussi la série au script du PC, qui l'ajoute avec les stats du client à team.json sur GitHub : toute l'équipe la voit sans passer par Claude (clé GitHub à poser une fois dans Documents\BBJ\github-token.txt).

## v12.6
- Fin de draft : boutons « Partie suivante » et « Fin de série ».
- « Fin de série » archive la série et lance le script du PC (lien bbj-export://, à installer une fois) : il exporte les parties du client LoL et renvoie leurs stats à l'outil, qui les range dans la série (résultats compris).

## v12.5
- Relais Drafter : quand Drafter ouvre la game suivante dans une nouvelle fenêtre (lien « Partie N »), le relais l'ouvre lui-même, s'y réinstalle et garde la même fenêtre d'outil : plus besoin de recliquer le favori. L'ancienne fenêtre se tait.
- L'outil ignore une game précédente de la même room (deux fenêtres Drafter ouvertes).

## v12.4
- Historique : la vue d'une game affiche ses stats importées du client (KDA, or, CS, dégâts, vision par rôle, objectifs, durée) et le vrai nom de l'adversaire de la série.
- « Retour » disponible aussi une fois la draft finie ; il efface aussi une correction manuelle.
- Revue de bugs : 550 drafts aléatoires sur le moteur + parcours complet de l'interface et du relais Drafter, sans erreur.

## v12.3
- Duos nommés : une paire choisie exprès ensemble en pro (co-occurrence ≥ 2, même rotation) garde l'étiquette « duo » même si elle performe mal (Yunara + Lulu, Lucian + Milio…). 28 duos.
- Le bonus de duo suit sa performance : bonus jusqu'à +3 pour un duo gagnant, malus jusqu'à −2,5 pour un duo perdant ensemble.

## v12.2
- Duos pro recalculés sur 12 746 games 2025-2026 (ligues majeures + LCK CL, EMEA Masters, LFL…), récentes pondérées plus fort, refontes exclues (Mel avant 26.22, Nami avant 26.11, Shyvana, Gwen, Bel'Veth…).
- Un duo pro = ≥ 20 games effectives, jamais perdant ensemble, et soit choisi exprès ensemble (co-occurrence ≥ 2, même rotation de draft), soit nettement gagnant (+4 pts sur ≥ 35 games). 19 duos retenus.
- Le gain de victoire pro ensemble devient une source de synergie (positive ou négative).

## v12.1
- Correctif urgent : la v12.0 bloquait les suggestions côté rouge en picks 1-2 (erreur dans le calcul des duos).

## v12.0
- Duos : jamais avec une anti-synergie mesurée ; jouer souvent ensemble en pro ne suffit plus (il faut une synergie mesurée ou un bon winrate ensemble). Fini Lulu + Lee Sin, Olaf + Lee Sin, Lulu + Ahri.
- Alerte « support exposé » retirée (affichage épuré).
- Picks adverses prédits : cercle rouge autour de ceux qui sont très dangereux pour notre compo (gros counter de notre lane, ou grappin/anti-dash qui punit notre compo).

## v11.9
- Correctif : un champion présélectionné pour l'adversaire ne décale plus les prédictions des cases suivantes (plus de rôle en double).

## v11.8
- Côté rouge : les cases R1 et R2 fusionnent pendant les bans 1 ; paires verticales (un champion au-dessus de l'autre), au moins 5 affichées.

## v11.7
- Idées de picks sur une seule ligne, dans l'ordre strict du score (plus de limite de 2 par rôle).
- Côté rouge : paires R1-R2 en bulles partagées (deux champions + score commun), autant que la largeur le permet.

## v11.6
- Idées de first pick (bleu) / paires R1-R2 (rouge) affichées en bulles dans nos premières cases, par score.
- Lecture des bans adverses : bannir les counters d'un champion = ils le préparent ; un champion qu'ils bannissaient dans une game précédente et laissent ouvert = pick prévu (first pick s'ils passent bleus). Les bans visant nos conforts comptent peu.
- Bans de phase 2 : « Pick préparé par leurs bans » remonte en priorité.

## v11.5
- Phase de bans 1 : idées de first pick (bleu) ou de duo R1-R2 (rouge), selon le score de l'outil, mises à jour à chaque ban.
- Picks adverses prédits : 60 % leur pool solo Q, 40 % réflexion (counter de nos picks, synergie avec leurs picks, méta, mécaniques qui nous punissent). Recalculés à chaque pick et ban, des deux côtés.

## v11.4
- Drafter : un champion montré mais pas encore confirmé n'est plus compté (l'outil attend la confirmation).
- Corrections manuelles d'un pick/ban (raté ou erroné) gardées : Drafter ne les écrase plus, et elles partent dans l'historique.
- Pick raté cliquable pour le corriger.

## v11.3
- Analyse de fin de draft : côté rouge, BBJ et notre % de victoire passent à droite, l'adversaire à gauche (cartes et lanes aussi).

## v11.2
- Alerte « support exposé au contre » (et « bot exposé » tant que leur support n'est pas choisi), avec les contres probables.
- Grappins contre bot peu mobile, anti-dash contre compo à dashs : pris en compte dans les alertes et les bans de phase 2.
- Fiches : « Hors de son op.gg, peut sortir » (champions très présents en pro ou en solo Q).
- Historique : stats des parties importées du client LoL.

## v11.1 — 20/11/2026
- Bug G3 du 19/11 corrigé : Drafter affiche les icônes de lane dès la G2/G3 ; l'outil ne les lit plus qu'une fois les 10 picks faits (sinon chaque champion prenait la lane de sa case et les rôles devenaient « ? »).
- Historique : scrim contre Funky (19/11) ajouté depuis Drafter (L, L, W).

## v11.0 — 19/11/2026 — version semi-finale (partage à l'équipe)
- Draft automatisée avec Drafter (favori « BBJ ➜ Drafter » en fenêtre à part), fiches adverses, bans/picks calibrés sur les games pro 2026, patch 26.23.
- Préparation du soir : Funkγ Swanny confirmé top, pool top complété avec ses saisons 2024-2025 (main top avant).

## v10.22 — 19/11/2026
- Fiches : « Flex » seulement si le champion est dans le pool affiché de deux de leurs joueurs, chacun à son rôle (ex. « Karma (aussi ChromosomeXX en support) »).

## v10.21 — 19/11/2026
- Échelle finale : ≤ 92 score normal (90+ = très bon pick) ; 93–98 = les 3 critères réunis (counter de lane ≥ ~54 %, synergie + cohérence de compo, confiance du joueur), plus haut quand ils sont maximisés ; 98–100 = « pick de génie » : 3 critères + casse la compo adverse (exploite leur faiblesse : réception, engage, teamfight, early ; ou écrase sa lane).
- Unslott (mid adverse) : vrai niveau Master (compte perdu, Diamant 3 affiché) → Master estimé, remonte dans le classement et les bans ; note dans sa fiche.

## v10.20 — 19/11/2026
- Échelle des scores élargie : 90+ = très bon pick ; 94+ seulement avec gros counter + synergie/compo + confiance du joueur ; 98–100 = « pick de génie » (tous les critères au maximum).
- Préparation de l'adversaire du 19/11 (Bibbyy, BDG Invisi, Unslott, Funky Reky, Funkγ Swanny) dans l'outil et la fenêtre Drafter.

## v10.19 — 19/11/2026 — calibrage pro 2026
- Calibrage sur 1 498 games pro 2026 (détail : projet « calibrage-pro-2026 ») : % de victoire resserré (×0,6, 35–65 %) ; matchup top +35 % (score de pick et analyse finale) ; nouvelle part « Compo » (cohérence / faiblesses) à partir du 3e pick ; méta = 60 % pro / 40 % solo Q ; léger ajustement du premier pick bleu selon les B1 pro (Cassiopeia, Vi, Ezreal, Orianna + ; Jarvan IV, Jayce, Karma, Syndra, Bard −).

## v10.18 — 19/11/2026 — patch 26.23
- Notes officielles 26.23 : buffs Annie, Azir, Bard, Ezreal, Galio, Gnar, Mel, Vel'Koz, Vi (+0,07 force méta, +0,6 % WR dans les matchups) ; nerfs LeBlanc, Master Yi, Syndra (-0,09, -0,8 %). Données de jeu encore en 26.22 (patch sorti la veille), à remplacer quand il y aura assez de games.

## v10.17 — 19/11/2026
- Répétition générale sur une vraie room Drafter (2 games, fearless) : côté choisi d'un clic, ban et pick ratés, échange, bans phase 2, confirmation des rôles, passage en G2 avec fearless et bans recalculés : OK.
- Drafter recharge sa page à chaque nouvelle game : bandeau « reclique le favori » dans l'outil ; une nouvelle room enregistre la série précédente dans l'Historique (préparation gardée).

## v10.16 — 19/11/2026
- Drafter « Confirmer les rôles » : l'outil lit la lane de chaque case, garde l'ordre de pick et prend les rôles exacts des deux équipes.
- Nom de l'adversaire de la préparation jamais écrasé par Drafter ; diagnostic `bbj-ping` pour les tests.

## v10.15 — 19/11/2026
- Drafter : une nouvelle room repart d'une série vide ; une room vide efface la draft restée en mémoire après ~2 s.
- Fearless G2/G3 : bans de préparation recalculés sur les pools adverses sans les champions déjà joués (conforts restants en cible) ; fiche : ligne « Fearless : déjà joués … · il lui reste … », champions brûlés barrés et en fin de pool, counters/réponses limités aux champions encore disponibles.

## v10.14 — 19/11/2026
- Bans « pro / méta » (seuls sans préparation, 2 sur 10 avec) : 45 % présence pro (picks + bans, sans racine), 25 % force solo Q, 30 % danger pour nos S/A (counters) ; malus si le champion est dans nos tiers S/A ; côté rouge +25 % blindable.

## v10.13 — 19/11/2026
- Pick adverse : rôle le plus probable du champion, départagé par le joueur adverse qui le joue le plus à son rôle ; badge « Flex ? » retiré de la draft.
- Fiches : « contre » simplifié, ligne « Joue aussi » retirée.

## v10.12 — 19/11/2026
- Matchups refaits et recroisés : lolalytics patch 16.22 Maître+ et Émeraude+, les deux sens de chaque matchup fusionnés, petits échantillons ramenés vers 50 % ; 3 240 matchups de lane + 561 croisés bot. Anciennes données lolstats retirées. Vérifs ponctuelles op.gg / u.gg.
- Fiches : leurs counters affichés « leur champion contre notre champion » ; icône support = bouclier.

## v10.11 — 19/11/2026
- Fiches : « Pool large : N champions joués », ligne dégâts retirée, mentions « notre winrate » retirées ; nouvelles lignes « Flex ? » (champions de son pool surtout joués à un autre rôle) et « Joue aussi <rôle> ».
- Draft : un pick adverse joué par plusieurs de leurs joueurs à des rôles différents (ou à un rôle inhabituel) reçoit le rôle du joueur le plus probable et un badge « Flex ? » (détail au survol).
- Icônes : herbe haute pour la jungle, ward pour le support.

## v10.10 — 19/11/2026
- Bans : classement 1 à 5 des joueurs adverses pris en compte (bonus dégressif du n°1 au n°4, malus au n°5).
- Fiches : place #1–#5 en haut à gauche, sans #tag ni KDA ni ligne de classement ; pool réparti sur 1 ou 2 lignes équilibrées ; winrates toujours du point de vue de notre champion ; phrase de pool clarifiée ; « À laisser » = champion souvent joué mais perdant ; nos champions proposés seulement si joués en scrim/compétition ou très méta.
- Pools : score d'affinité masqué.

## v10.9 — 19/11/2026
- Joueur le plus fort en face (fiche + bans) : 1) LP actuels et pic (> 100 pts d'écart), 2) sinon WR élevé en peu de games, 3) sinon pool le plus méta + KDA. Fiche : rang, pic, games, WR, KDA, classement des 5.
- Étoile de la grille plus petite, sans lettre (couleur = tier).

## v10.8 — 19/11/2026
- Grille des champions, à notre tour de pick : étoile S/A/B sur nos champions des tier lists ; avec un filtre de rôle, nos S puis A puis B en tête (indisponibles en fin de liste).

## v10.7 — 19/11/2026
- Fiches des joueurs adverses : 5 icônes de rôle sous les bans adverses → profil (forme du pool, style, dégâts, champion fiable), champion pool (grisé si indisponible), ses counters à nos S/A et nos réponses.
- Bouton « Drafter » et ouverture par lien retirés (le favori fait tout) ; le favori s'installe depuis Réglages.

## v10.6 — 19/11/2026
- Au début de chaque game, l'outil demande d'un clic si BBJ est Blue ou Red (tout s'adapte à ce choix). Automatique si Drafter affiche BBJ / Blocked by Jungle. Devinette par les pools retirée.

## v10.5 — 19/11/2026
- Bans et picks ratés détectés automatiquement (ban barré vide / pick « None » sur Drafter) : case ∅, l'outil passe tout de suite à l'étape suivante, et la case se remplit dès que l'échange est accepté sur Drafter. Bouton « Ban raté » retiré.

## v10.4 — 18/11/2026
- Bans ratés : le favori lit les emplacements fixes de Drafter ; un ban vide alors que la draft a continué devient « ∅ » et l'outil passe à l'étape suivante. Bouton « ∅ Ban raté » en saisie manuelle.

## v10.3 — 18/11/2026
- Le favori ouvre l'outil dans **une fenêtre à part** (2e écran) au lieu d'un panneau qui cachait un côté de Drafter ; petit badge de statut en bas à gauche de Drafter.
- Notre côté : choix manuel Blue/Red gardé pour la game > nom d'équipe > picks qui collent à nos pools (S/A) ; alerte « Quel est notre côté ? » si doute.

## v10.2 — 18/11/2026
- La synchro par onglets ne passe pas depuis claude.ai (lien entre fenêtres coupé). Nouveau favori : **l'outil s'ouvre en panneau dans la page Drafter** (`relay/overlay.js`), hébergé sur GitHub Pages, et reçoit la draft en direct.
- Version GitHub Pages : lit `team.json` (copie des tier lists, line-up, préparation, historique) mise à jour par Claude ; mode `?embed=1` compact.

## v10.1 — 18/11/2026
- Fin de série : « Nouvelle série » vide la préparation de l'adversaire (op.gg, bans de préparation) ; son op.gg est gardé dans l'Historique. Bouton « Effacer la préparation » dans Préparation.
- Statut Drafter en haut de l'outil : « Drafter connecté · draft remplie automatiquement » (vert) ou « déconnecté · saisie manuelle ».

## v10 — 18/11/2026
- **Drafter en direct** : favori « BBJ ➜ Drafter » (relais, `relay/relay.js`) qui lit picks et bans sur la page Drafter toutes les 0,5 s et les envoie à l'outil ouvert dans le même navigateur. Côté Blue/Red détecté via le nom d'équipe, adversaire repris, rôles devinés (tier lists), passage auto à la game suivante avec le fearless.
- Table des clés numériques Riot (bans Drafter).
- Outil renommé « BBJ Outil Draft » (ex-BBJ Draft Lab).

## v9.5
- Tier list ramenée à 20 % de l'affinité (était 35 % en v9.4, 15 % avant) ; champion absent de la tier list : −10 %.
- Critère Timing basé d'abord sur la position de pick du champion lui-même en pro (Orianna 78 → 92 au first pick Blue).
- Cases vides adverses : pool restant du joueur (op.gg) au lieu des prédictions de picks (jugées incorrectes en scrim).

## v9.4
- Tier lists du 17/11 de tous les joueurs comme référence ; Darius de Billy (joué top) et Malzahar de JH retirés.

## v9.3
- Historique : Blue/Red, type de série Scrim/Compétition, nom d'adversaire modifiable.

## v9.2
- Onglet **Historique** (séries archivées par « Nouvelle série »), boutons Victoire/Défaite par game. Première série : Scrim vs PickUp 2-1 (17/11).

## v9.1
- Double-clic qui confirme un champion (bug corrigé) ; tier lists Fayk et Léo à jour.

## v9 — données réelles
- Matchups solo Q **lolalytics Maître+ patch 26.22**, tous rôles (~3 700) + 861 matchups croisés bot (ADC vs support) ; anciennes données lolstats seulement en complément.
- **857 drafts pro 2026** (gol.gg : Worlds, ligues d'été, EWC) : ordre de pick par rôle (J → ADC → Sup → Mid → Top aux Worlds), position de pick par champion, 421 duos pro réels (≥ 8 games).

## v8.x
- Lignes de suggestions remplies sur toute la largeur, top à taille normale, survol limité à la bulle.
- Duos pro à confirmer pick par pick ; bonus de synergie quand un partenaire de duo est pické.
- Blind/counter recalculé : solidité face aux counters courants + position de pick pro relative au rôle + force méta.
- Notes selon le côté et le moment de la draft (first pick, picks 1-2 Red, exposition au dernier pick, dernier pick = counter) ; nouvelle échelle d'affichage (90+ = excellent).
- Rôle déjà pické en face = prioritaire ; botlane croisée ; prévisualisation de leurs picks (retirée en v9.5) ; bans de phase 2 = probabilité × danger, alertes « casserait votre compo ».
- Kog'Maw : les games solo Q ne comptent qu'au rôle réellement joué.

## v7
- 4 critères : affinité (games solo Q + scrims), méta (pro + solo Q), synergie, matchup/blind.
- Écran de draft sur une page : indicateur de tour, suggestions seulement à notre tour, Confirmer sous la grille.
- Analyse de fin de draft (chances de victoire, forces/faiblesses, plan de jeu) ; duos avérés ; synergies top-mid.

## v1 à v6
- Base de l'outil : règles de draft fearless BO3, line-up modifiable, pools et tier lists, préparation via multi-op.gg (analyse quotidienne planifiée), 7 bans prioritaires argumentés, counters par rôle, icônes des champions, base de données partagée de l'équipe.
