# « 1er pick » prouvé en pro, blind et confiance (24/12/2026, en ligne en v4.25, 2207b11)

## Retour de Bastien
Blitzcrank, Braum, Rammus, Kog'Maw et Smolder affichés « 1er pick » : faux selon lui. Sion, Jarvan IV, Orianna, Cassiopeia : pourquoi pas.

## Cause
Depuis la v3.5, un champion avec moins de 25 games pro (1re division, `PRO_SLOT`) était complété par sa force en solo Q (0,2 + 0,6 × méta). Au-dessus de 0,6, la mention « 1er pick prouvé en pro » s'affichait quand même. 15 mentions sur 23 étaient fausses au 1er pick bleu du 24/12.

## Mesures (12 781 games pro 2026, 8 202 avec l'ordre des picks)
- B1 / picks bleus : Blitzcrank 0/40, Braum 0/210, Kog'Maw 1/38, Smolder 7/72, Rammus 9 games en tout, Sion jungle 27 games.
- Vrais 1ers picks depuis octobre (715 games) : Vi 59, Lee Sin 59, Nocturne 51, Jarvan IV 48, Cassiopeia 45, Qiyana 45, Ryze 33, Orianna 32, Syndra 31, Rumble 27, Lulu 18, Ezreal 17.
- La méta tourne vite : Varus 284 B1 dans l'année, 8 depuis août ; Karma 290 → 24 ; Azir 128 → 8. Les mois récents prédisent mieux les B1 suivants (log-vraisemblance par game : demi-vie 30 j −4,18 ; année entière −4,47).
- Ouvrir avec un 1er pick habituel ne gagne presque pas plus (50 % et + de B1 : 54,5 ±1,9 ; moyenne bleue 53,1).

## Code (`src/engine.js`)
1. Table `PRO_FP_RAW`, par champion et par rôle, demi-vie 30 jours, tirée de `archive/sources/pro-games-2026.txt.gz` : games, présence %, B1 et picks bleus pondérés, R1-R2 et picks rouges pondérés, fois pris en B1 ou R1-R2. Champions à 5 games ou plus.
2. `proFirst(c,role,side)` remplace le calcul de `fpv` : bleu e=(b1+1)/(bl+10)/0,5 ; rouge e=(r12+2)/(rr+10)/0,7 ; v = 0,55 e + 0,3 min(1, présence/18) + 0,15 (0,5+4(wr−0,5)) + 0,05, wr de `B1_PRO` lissé sur 100 games. connu = games/(games+25). Note = connu × v + (1−connu) × min(0,5 ; 0,2+0,6 × méta).
3. Mention seulement si au moins 30 fois en B1/R1-R2 et part B1 ≥ 20 % (ou ≥ 12 % avec R1-R2 ≥ 50 %) ; en rouge R1-R2 ≥ 45 %.
4. `timingScore`, 1ers picks seulement : v = k v + (1−k) min(v ; 0,5), k = games/(games+25). Avant, un champion absent du pro prenait le timing moyen de son rôle (Rammus autant que Jarvan IV).

## Erreurs du même type trouvées ensuite
5. « Sûr en blind » (`blindInfo`, équipe et adversaire auto) :
   - la méta solo Q comptait 25 % du blind, déjà comptée dans Méta ; un champion peu vu en 1re division avait une position neutre ; un duel sans donnée valait « pas de counter » (Kog'Maw support : 1 duel connu).
   - Nouveau : `BL_WS` 0,53 × sûreté + `BL_WP` 0,47 × part des games pro où le champion est pris avant son vis-à-vis (deux colonnes ajoutées à `PRO_FP_RAW` : games avec ordre connu, % en blind ; 15 % → 0, 85 % → 1, confiance n/(n+25)). Sûreté ramenée vers 0,5 selon la part des duels connus.
   - Tours : B1 0, R1-R2 1, B2-B3 2, R3 3, R4 4, B4-B5 5, R5 6. Exemples : Orianna 82 %, Ryze 78, Jarvan IV 73, Karma 70, Ezreal 66, Lulu 65, Braum 23, Kog'Maw 20, Blitzcrank 5.
   - Preuves : corrélation part B1 / part blind 0,71 (120 champions, 100 games ou plus) ; stable d'un semestre à l'autre (0,72). Classés sur janvier-juin et jugés sur juillet-décembre, écart de victoire en blind puis en réponse : rarement blind −0,4 / +1,2 ; souvent blind +0,8 / −0,7.
   - Mentions retirées : Blitzcrank, Braum, Rammus, Sion et Darius jungle, Rek'Sai, Kog'Maw, Draven, Smolder, Twitch, Taric, Galio...
6. « Main qui gagne chez nous » (Confiance) s'affichait pour Braum à 2 V sur 4 : il faut maintenant plus de victoires que de défaites (`refreshTeamFP`, `src/ui.js`).

## Retours de Bastien et réglages suivants
7. Champion absent du pro = ni bonus ni malus. `proKnown` = games/(games+100) au poste (toutes ligues), utilisé par `proFirst` (sinon 0,5), `timingScore`, le blind (n/(n+100)) et surtout `force` : la part pro de la Méta (58 %) est multipliée par `proKnown`, le reste va à la solo Q. Avant, Darius top perdait environ 8 points sur la Méta seule. Méta : équipe seulement. Le 100 est un choix, pas une mesure.
8. Counters sur l'échelle propre du champion (idée de Bastien). Les duels étaient déjà en Δ2 (force du champion retirée). Mesure sur 118 champions, à poste égal, lien avec la part de blind en pro : counters relatifs +0,40, écart pire-meilleur duel +0,41, les deux ensemble +0,44 ; tout ramené à 50 % brut −0,29 ; méta solo Q −0,50. Sûreté = moitié counters pondérés, moitié écart ((14 − écart)/8). Mention « Sûr en blind » interdite si les pros le prennent peu en blind (pos < 0,45).
9. Confiance. Mesuré sur nos 85 games, chaque game jugée sans elle-même (325 cas, marge ±0,11) : winrate du champion −0,10, or à 15 min −0,03, indice individuel +0,05 : rien n'annonce la victoire suivante. Tier list : +0,14 ±0,10. Mais 0 ou 1 coéquipier hors tier S/A : 35 V / 49 ; 2 et plus : 16 V / 36 (tiers d'aujourd'hui, donc un peu circulaire).
   Codé : résultats pondérés par la part de coéquipiers en S/A (`testW`, 0,25 à 1, aussi dans l'affinité) ; bonus = résultats × indice individuel (`champInd` : or à 15 min double, participation, morts, part des dégâts, contre sa propre moyenne) ; 3 points au plus au lieu de 8. Restent Viktor, Tristana, Jinx.
10. Timing : k = games/(games+25) au lieu de +100. La correction visait les champions absents du pro et rabotait aussi Jinx (420 games) et Tristana. Jinx 79 → 72 au total : bonus de victoires −3,9, 1er pick pro −1,6, timing −1, blind −0,8, méta +1,4, puis l'arrondi. Chez nous : 3 fois B1 dans les drafts où l'ordre est connu, 3 victoires.

Effet total v4.24 → v4.25 : 209 listes sur 210, 30 premiers conseils, 27 listes de bans, 10 choix de l'adversaire auto. À surveiller : Zilean 1er pick bleu 76 → 81 (solo Q forte, plus de malus pro).
Bleu, 1er pick, effet des points 1 à 4 : Rammus 83 → 67, Sion jungle 82 → 67, Blitzcrank 71 → 61, Braum 68 → 59, Nunu 82 → 69, Shaco 78 → 63, Wukong 76 → 82, Lulu 83 → 85, Ornn top 72 → 79, Darius top 80 → 74.
