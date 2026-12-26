# Jauges de compo sous les picks, early et late (25/12/2026, v4.43 à v4.46)

Question de Bastien : comment sont-elles calculées, pourquoi Engage, Teamfight, Poke et Protection, et sont-ce les bonnes ?

## Calcul de l'époque
Chaque champion a une note de 0 à 3 par famille, remplie à la main (`CHAMPS`). Moyenne de la compo, puis rang parmi les 25 562 compos pro de 2026. Barre à 24 % = « plus que 24 % des compos pro » : donc 76 % en ont plus.

## Mesuré
- Rang affiché contre vrai rang : 3 points d'écart au plus sur les 4 jauges. Le calcul était juste.
- À 3 picks, la barre est à 15 à 22 points de sa valeur finale (moyenne) : trop tôt.
- Effet sur la victoire, par écart type, force des champions et côté retirés : engage −0,0 ; teamfight −0,4 ; poke −0,3 ; protection +0,1 ; early +0,3 ; scaling −0,2 ; late mesuré −0,2. Marges ±0,6 : aucun effet net.
- Part d'AP entre 60 et 70 % : −2,8 (±2,2). Seul écart net du lot, sur plusieurs essais, donc à prendre avec prudence.
- Engage et teamfight se répètent en partie (corrélation 0,53).
- Poke et protection : 109 et 110 champions sur 173 ont 0. Mesure très grossière.
- Rappel (`manques-compo.md`) : manque d'engage −2,9 (±3,1), réception +0,1.

Une compo n'a pas besoin des 4. Une barre basse n'est pas un défaut, mais se lit comme tel. Le choix des 4 familles venait de Claude (v4.31), sans preuve.
Décision (Bastien, v4.44) : mots-clés centrés à la place des 4 barres, sans étiquette « Fort ».

## Early / Late, vérifié
- Par champion et par poste : winrate à 35 min et plus, moins winrate avant 25 min (lolalytics, Diamant+, 30 jours, relevé du 23/12). Moyenne de la compo, puis rang parmi les compos pro 2026. Late 77 = plus late que 77 % des compos pro, pas « 77 % de chances en late ».
- Rang affiché contre vrai rang : 1 point d'écart. Mais la barre ne descendait jamais sous 26 % de large, donc sa longueur était fausse aux extrêmes.
- À 3 picks : 15 points d'écart moyen avec la compo finale, 22 % changent de côté. À 4 picks : 10 points, 14 %. Si la lecture est nette (30 et moins, 70 et plus, environ 60 % des cas) : 11 % à 3 picks, 3 % à 4 picks.
- Contre-intuitif : Kai'Sa −2, Pantheon jungle +5,7, Orianna +3,9, Nautilus +3,6. La mesure compare des parties courtes et longues, pas la puissance du champion.

Décidé par Bastien (v4.45) : barre retirée, mot « Early » / « Late » seulement si c'est marquant (rang 85 et plus, 15 et moins : 31 % des compos, 0,2 % changent de côté à 4 picks). Alerte de dégâts à 65 % d'un type, compo complète (11 % des compos pro en AD, 2 % en AP ; à 4 picks, 79 % des alertes disparaîtraient).

## Faut-il refaire le critère plutôt que le retirer ? (demande de Bastien)
Points de victoire au-delà de la force des champions et du côté, games pro 2026 (20 674 compos mesurées des deux côtés) :

| Version | Résultat |
|---|---|
| Valeurs à la main, scaling limité | +0,2 (±1,4) ; très limité −1,9 (±4,3) |
| Winrates par durée, 15 % les plus early | +1,5 (±1,8) |
| 15 % les plus late | −0,6 (±1,8) |
| 2 % les plus early / les plus late | +1,8 / +0,5 (±4,8) |
| Aucun champion late et 3 early ou plus | +2,1 (±3,1) |
| Écart avec eux : 5 % bien plus early / bien plus late | +2,6 / −2,6 (±3,0) |

Nos 85 games : tiers le plus early 21-7, milieu 12-16, le plus late 18-11 (trop peu pour conclure).
Conclusion : aucune version utile, extrêmes compris. Le winrate de chaque champion compte déjà ses parties courtes et longues. Retiré en v4.46 (moteur d'équipe, adversaire auto, analyse finale). « Early » / « Late » gardés comme information, sans rouge.
Limites : compos pro, donc rarement absurdes ; à revoir si nos propres games montrent l'inverse.

## Le défaut qui a tout déclenché
Orianna, Nautilus, Kai'Sa, Pantheon, dernier pick top contre Ambessa : Trundle 67, « Compo : scaling limité ».
- Le manque venait des notes à la main : 2 + 1 + 3 + 0 + 1 = 7 pour un seuil à 7,28. L'affichage Early / Late vient des winrates par durée, qui disent l'inverse (compo avec Trundle : +1,6, au-dessus de la moyenne pro de 1,3). Deux sources qui se contredisent.
- Sans ce critère : Trundle 67 → 73, Darius 66 → 71, Garen 65 → 70, Poppy 53 → 58 ; Zaahen, Malphite, Ornn 1 point au plus. Trundle reste 1er.
- Parmi les compos pro jugées « scaling limité », 23 % sont dans la moitié « late » d'après les winrates.
- Effet du retrait de scaling : 26 lignes de picks sur 210, 1er conseil changé 2 fois (Kai'Sa → Sivir, Zeri → Ezreal), 9 points au plus. Avec early en plus : 36 lignes, 3 premiers conseils. Engage et teamfight gardés.
