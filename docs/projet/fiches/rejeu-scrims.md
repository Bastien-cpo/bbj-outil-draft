# T5 : nos drafts rejouées avec la v4.8 (23/12/2026), puis v4.9 (50b117a)

Script : `tools/rejeu.js`.

## Ce que contient la v4.9 (moteur d'équipe)
- Synergie × 0,6 (critère et bonus d'argument).
- `B1_PRO` sur 8 202 games, avantage bleu retiré. Seul point qui touche aussi l'adversaire auto (1 choix sur 70).
- `PATCH_LOG` + `resW` (remplace l'ancienneté par date) : 12 patchs relevés sur les notes officielles, 26.13 à 26.24. Victoire avant un nerf ou défaite avant un buff = compte moins (moitié pour 3 points nets) ; refonte = moitié ; ancienneté seule = moitié en un an. L'expérience du joueur reste entière. Objets non comptés. Contrôle sur 26.21 à 26.24 : winrate solo Q environ −0,7 après un nerf, +0,1 sans changement, +1,1 après un buff.
- `lessonPen` : Ornn contre Olaf −2,9, Garen contre Gwen −2,5, Corki contre Ashe −0,7.
- `j4Pen` : Jarvan IV −4 par carry adverse inconnu, 0 dès qu'un carry sans dash est montré.
- Alerte « Top en blind : X encore possible » dès le 3e pick : counter à 54 % ou plus, ou 52,5 % s'il est un pick probable de leur joueur. 14 % des tops proposés avant leur top.
- Premier pick : ligne ADC avant la jungle, notes inchangées.
- Bonus d'habitude retirés : « souvent banni contre nous » dans `TEAM_FP` (seul Lee Sin en profitait, +6,3) et la part de popularité dans `TEAM_VS`. Lee Sin : 7 V sur 13 chez nous, or à 15 min neutre ; premier pick bleu pro 53,4 % sur 206 games contre 53,1 % en moyenne. Donc un choix correct, sans preuve qu'il soit meilleur.

Effet : en 1er pick, Jarvan IV passe de 34 à 13 fois en tête sur 50, Lee Sin de 6 à 19. Jinx perd 4 points au premier pick le 19/11 (80 → 76), à cause de son nerf du 26.21 (−1,6 point de winrate solo Q). Top 3 : 44 → 46 %.
Jungle en 1er pick 3 fois sur 22 avant octobre, 13 sur 28 depuis, mais 9 V sur 13 ; la baisse ne vient donc pas de la jungle.

## Méthode et limites
50 games avec ordre et bans (30 V, 20 D), 250 picks. À chacun de nos picks, l'outil donne son avis sans connaître la suite ; la game jugée est retirée de l'historique.
Données du patch 26.24 et tier lists d'aujourd'hui appliquées à des games depuis juin ; rôles adverses donnés ; stats Parthénon des fiches non retirées. Bans non jugés : pas de fiche adverse à l'époque. 50 games ne suffisent plus pour départager deux réglages.

## Résultats
- Notre pick est dans le top 3 de l'outil à son rôle 44 % du temps, top 5 : 64 %. Top 54, ADC 54, mid 42, support 40, jungle 28.
- 3 picks ou plus dans le top 3 : 14 V sur 20 ; sinon 16 sur 30. Écart trop petit pour conclure.
- Notre 1er pick par rôle : ADC 11 V sur 12, jungle 11/16, mid 7/17, support 1/3, top 0/2. Trouvé après coup sur 5 rôles, donc fragile. Pros, 8 202 games avec ordre connu : ADC 54,2 %, mid 53,3, jungle 53,0, support 54,4, top 51,0 (côté bleu : 53,3).
- Sous-notés malgré de bons résultats : Wukong (S, 6-2, rangs 4 à 18), Lulu 7-3, Milio 3-1, Jinx 6-1. La synergie est la première cause pour Wukong, Lulu et Milio ; méta et 1er pick pro pour Jinx.
- Matchup prévu contre or à 15 min (corrélation, duels avec données) : top 0,32, ADC 0,26, jungle 0,20, mid 0,17, support 0.
- Un point de synergie pesait presque autant qu'un point de lane, alors que l'étude pro donne 0,36 ±0,63 contre 0,60 ±0,21 : d'où le × 0,6.

## Bien notés par l'outil, presque jamais pris
Fois dans le top 3 du rôle qu'on était en train de pick, sur 50 games, et fois pris : Ezreal 34 / 3, Orianna 29 / 4, Ryze 27 / 1, Jhin 24 / 3, Cassiopeia 17 / 1, Annie 15 / 1, Poppy top 14 / 0, Zaahen 14 / 2, Vi 14 / 1, Braum 12 / 1, Karma 9 / 0, Xin Zhao 9 / 0, Ambessa top 8 / 0, Nami 8 / 0. Notes de décembre appliquées à des games depuis juin.

Question ouverte : pourquoi Jarvan IV est-il si peu pris en 1er pick quand il est ouvert (2 fois en 1er pick, 3 games en tout, 3 V) ?
