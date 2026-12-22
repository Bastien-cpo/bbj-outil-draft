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

## Limites
Matchups de solo Q de décembre appliqués à toute l'année. Niveau des équipes non compris. Poids choisis et vérifiés sur les mêmes games : à refaire sur celles de 2027.
