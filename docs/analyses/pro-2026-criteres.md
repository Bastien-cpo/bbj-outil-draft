# Quels critères annoncent la victoire ? 12 781 games pro 2026 (22/12/2026)

Source : Leaguepedia, toutes ligues, du 01/01 au 20/12/2026, dont 2 768 games de 1re division. Brut : `archive/sources/pro-games-2026.txt.gz`. Script : `node tools/pro-etude.js` (hypothèses écrites avant de voir les résultats).
« Force neutralisée » = winrate comparé à ce qu'on attend des 10 champions et du côté, en excluant la game jugée. Marges à 95 %. Attention : une vingtaine de traits testés, donc un ou deux écarts isolés peuvent être du hasard.

## 1. Critères de fin de draft (points de victoire pour 1 point du critère, force neutralisée)
| Critère | Toutes ligues | 1re division | Ligues régionales |
|---|---|---|---|
| Lanes | **+1,0 ±0,3** | +0,8 ±0,7 | **+1,1 ±0,4** |
| Counters entre rôles | **+0,9 ±0,4** | +0,7 ±0,9 | **+1,0 ±0,5** |
| Synergies solo Q | +0,3 ±0,6 | +0,8 ±1,4 | +0,2 ±0,7 |
| Cohérence | +0,4 ±0,5 | **+1,9 ±1,1** | −0,1 ±0,6 |
| Plans de jeu | 0,0 ±0,2 | **+0,6 ±0,5** | −0,2 ±0,3 |

- L'outil comptait 0,6 pour tous. Depuis la v3.17 : lanes ≈ 1, counters entre rôles 0,9, plans 0,24, le reste inchangé.
- Piège évité : avec les duos pro de l'outil, les synergies semblaient peser +1,8. Ces duos viennent des mêmes games, donc la mesure tournait en rond. Sans eux, l'effet n'est plus visible.
- Le critère « Méta » contient aussi des stats pro 2026 : son poids n'a pas été touché.

## 2. Le pourcentage est-il juste ? (réglé sur les mêmes games, avantage du côté bleu retiré)
| Annoncé | Games | Victoires |
|---|---|---|
| 42 % ou moins | 164 | 39 % |
| 42 à 46 | 1 365 | 46 % |
| 46 à 50 | 4 311 | 47 % |
| 50 à 54 | 4 855 | 51 % |
| 54 à 58 | 1 825 | 57 % |
| 58 % ou plus | 261 | 60 % |

## 3. Portée et engage
- Sans portée ni engage : −1,3 ±3,8 (667 compos) ; contre portée et réception : 0,0 ±5,8 (290). **Pas confirmé.**
- C'est le manque d'engage qui compte, un peu, et surtout en 1re division : −2,5 ±1,9 par écart type. La portée ne compense pas.
- Deux champions à longue portée ou plus : −2,1 ±1,7. Empiler la portée n'aide pas.

## 4. Familles
- Moins concentrée que l'adversaire : −0,1 ±1,2 (toutes ligues), +2,3 ±2,7 (1re division). L'écart de 53 % contre 47 % trouvé le 15/12 venait surtout de la force des champions.
- À 50 % ou plus sur un plan : dive −3,7 ±6,0 · engage −1,3 ±4,5 · F2B +0,1 ±2,1 · poke −0,1 ±6,7 · pick +0,2 ±7,9. Aucune famille ne gagne ni ne perd à être empilée. `COMMIT_PLANS` inchangé.
- Relations entre plans : aucune ne sort des marges.

## 5. Autres traits
- Globaux : 2 globaux −0,1 ±2,1, 3 globaux −3,9 ±7,2. Aucun effet.
- Poppy ou Janna contre 3 dashs : −3,2 ±6,8 ; contre 4 : +4,8 ±12,8. Pas tranché.
- Jarvan IV ou Olaf en face : +1,7 ±3,5 avec 0 carry sans dash, −1,9 ±2,9 avec 2. Bon sens, pas assez de games ; la solo Q le montre nettement.
- Dégâts très déséquilibrés : −1,0 ±0,9 par écart type. Petit effet réel.
- Champion à un rôle inhabituel : pris tard +1,4 ±2,8, tôt +0,3 ±2,1. Le flex n'a pas de valeur en soi, il vaut ce que valent les lanes obtenues.

## 6. Avec le niveau des équipes (ajout du 22/12)
Niveau calculé game après game (Elo réglé sur janvier-juin, 749 équipes, toutes ligues), sans jamais utiliser la suite. Il trouve le vainqueur 62 fois sur 100 de juillet à décembre. Équipes : `archive/sources/pro-games-2026-equipes.txt.gz`.
Points de victoire pour 1 point du critère affiché par la v3.17, force des champions retirée. L'outil applique 0,6 à tous.

| Critère | Sans le niveau | Avec le niveau | Juillet-décembre, avec | Équipes proches (5 158 games) |
|---|---|---|---|---|
| Lanes | 0,72 ±0,22 | **0,60 ±0,21** | 0,71 ±0,31 | 0,75 ±0,34 |
| Counters entre rôles | 0,88 ±0,33 | **0,81 ±0,32** | 0,87 ±0,46 | 0,76 ±0,51 |
| Synergies | 0,47 ±0,65 | 0,36 ±0,63 | 0,53 ±0,98 | 0,94 ±0,99 |
| Cohérence | 0,66 ±0,74 | 0,64 ±0,70 | 0,45 ±0,97 | 0,47 ±1,08 |
| Plans de jeu | 0,16 ±0,71 | 0,15 ±0,68 | 0,75 ±1,03 | 0,52 ±1,07 |

- Les poids de la v3.17 sont confirmés, aucun changement. Une petite partie de l'effet des lanes venait des bonnes équipes, qui draftent un peu mieux.
- Équipes proches : draft annoncée à 54-58 % → 55 % de victoires (744 games) ; 58 % ou plus → 57 % (97) ; 46 % ou moins → 46 % (626).
- « Méta » n'est pas jugé ici : ses stats viennent en partie des mêmes games.

## Limites
Matchups de solo Q de décembre appliqués à toute l'année. Niveau des équipes compris seulement en partie 6. Poids choisis et vérifiés sur les mêmes games : à refaire sur celles de 2027.
