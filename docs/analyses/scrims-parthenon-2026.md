# BBJ · Analyse des scrims (export Parthénon, 30/11/2026)

Source : scrims_export.csv (345 parties, toutes les équipes OLP). 74 parties BBJ, du 11/06 au 26/11/2026 (= les 72 déjà dans l'outil + 2 vs EQX). Rôles déduits (smite + positions 3–8 min). Adversaires sans nom dans l'export. Intégré dans l'outil : v1.25 (stats), v1.26 (archive dans l'Historique), v1.27 (script Fin de série enrichi, bruts dans db/raw).

## Bilan
- 44-30 (59 %). Bleu 25-20 (56 %), rouge 19-10 (66 %).
- Par mois : juin 5-9, juillet 9-3, août 8-5, sept. 6-3, oct. 11-4, nov. 5-6.
- 26 sessions : 11 × 2-1, 4 × 3-0, 3 × 2-0, 3 × 1-2, 3 × 0-2, 1 × 0-6 (27/06). Game 3 de série : 15-4 (79 %).
- Durée moyenne 30,6 min ; 35 min et plus : 6-8.

## Early game = victoire
- Or d'équipe à 15 min : +730 en moyenne.
- Devant de 1k+ à 15 min : 29-5. Égal : 11-9. Derrière de 1k+ : 4-16.
- À 10 min, devant de 1k+ : 25-1. Derrière : 2-12 → peu de comebacks.
- Premier sang 29-9 vs 15-21 · 1er drake 29-10 vs 15-20 · 1re tour 37-12 vs 7-18 · 1er Baron 31-6 vs 10-24.

## Joueurs (titulaires)
| Joueur | Rôle | Games | WR | KDA | Morts/g | DMG % | Or vs vis-à-vis 15 min | Lane devant à 15 |
|---|---|---|---|---|---|---|---|---|
| Romain (Faykedit) | Top | 67 | 55 % | 2,2 | 4,7 | 20 % | −89 | 31/67 |
| Fabien (Billy) | Jungle | 71 | 59 % | 2,8 | 5,3 | 18 % | +24 | 32/71 |
| JH (Shadouxe) | Mid | 74 | 59 % | 4,0 | 3,5 | 23 % | −105 | 32/74 |
| Bastien (Shigeo) | ADC | 69 | 61 % | 3,5 | 4,2 | 29 % | +690 | 47/69 |
| Léo (Shogui) | Support | 57 | 67 % | 3,2 | 5,1 | 10 % | +222 | 36/57 |

## Pools (V-D)
- Top : Ornn 7-4, Trundle 6-4, Garen 6-3, Darius 6-3, Ambessa 5-3, Olaf 4-2 · Dr. Mundo 0-3, Malphite 0-2.
- Jungle : Lee Sin 7-3, Wukong 5-2, Vi 5-1, Jarvan IV 4-1, Skarner 3-2, Xin Zhao 3-1 · Sion 2-3.
- Mid : Viktor 6-2, Anivia 5-2, Orianna 4-3, Annie 4-1, Sylas 4-0, Ryze 3-1, Ahri 3-1 · Syndra 2-5.
- ADC : Corki 8-4, Tristana 7-2, Jinx 7-2, Kai'Sa 3-3, Jhin 3-2 · Yunara 0-2.
- Support : Nautilus 7-2, Lulu 4-3, Milio 4-1, Seraphine 4-0, Leona 4-0, Swain 3-1 · Zilean 0-2.

## Picks adverses qui nous ont battus (3+ games)
Aatrox top 0-3 · Nautilus sup 0-4 · Viktor mid 1-5 · Olaf top 1-4 · Gwen top 1-3.

## Philosophie de draft vs notre gameplay (80 games : 72 archive + 8 de l'outil)
1. **Le confort décide** : champion joué pour la 1re fois par le joueur 60/121 (50 %), 1-2 games avant 64 %, 3-5 → 70 %, 6+ → 69 %. Games sans aucun champion « nouveau » : 17/21 ; avec 3+ nouveaux : 7/18.
2. **La note de draft de l'outil ne prédit rien chez nous** : corrélation avec la victoire et l'or à 15 min = 0,00. Les matchups prévus ne se retrouvent dans l'or à 15 min qu'en bot (ADC : corrélation 0,30) ; top, jungle, mid, support ≈ pile ou face.
3. **Les axes théoriques comptent peu** : avoir plus d'early que l'adversaire 67 % (vs 56 %), mais ces compos ne sont pas plus devant à 15 min. Plus de scaling ne gagne pas les games longues (2/7) et ne fait pas revenir (0/5 derrière à 15 min).
4. **La cohérence compte** : 0 faiblesse 27/41 (66 %), 1 faiblesse 54 %, 2 faiblesses 43 %. Identité « Engage / teamfight » 19/26 (73 %), « Engage » seul 5/14 (36 %). Dive 2+ champions 68 % vs aucun 38 %. Trop de réception (plus que l'adversaire) 44 %.
5. Games longues (32 min+) 52 % vs courtes 62 % : l'équipe gagne en prenant l'avance et en la convertissant.

Conséquences proposées pour l'outil (à valider) : poids de l'affinité/expérience en hausse ; poids du matchup de lane en baisse hors bot (et retirer le ×1,35 du top) ; garder et renforcer la cohérence de compo ; bonus aux identités engage/teamfight et dive ; ne plus valoriser le scaling comme plan de secours. Échantillon : ±11 points de marge sur 80 games.

## Leçons par matchup (backlog du 30/11, 77 games uniques, or de lane à 15 min)
- Top : Aatrox 0-3 (−1,4k), Olaf 1-4 (Ornn perdu 2× à −1,7k / −2,3k ; Trundle gagné +2,8k), Gwen 1-3 (Garen −2k), Yone 1-2, Renekton 3-5, Mordekaiser lane −0,7k.
- Mid : Viktor 2-5 (Syndra perdue 2×, Yone −1,75k, Azir −1,4k), Yone 1-2 (−0,95k).
- Jungle : Wukong 7-4 → on gagne plutôt contre lui (malgré −400 à 15 min) ; Aatrox 0-3.
