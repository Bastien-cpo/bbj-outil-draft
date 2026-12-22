# Familles v2 : calibrage sur les games pro 2026 (15/12/2026)

> Dépassé en partie : l'avantage des compos mélangées ne tient pas une fois la force des champions retirée. Voir `pro-2026-criteres.md`.

Source : Leaguepedia (API cargo, `ScoreboardGames`), 2 678 games 2026 de 1re division : LCK, LPL, LEC, LCS, LCP, CBLOL (saisons + playoffs), First Stand, MSI, EWC, Worlds (hors LCK CL, LCK AS, LPLOL, qualifs en ligne). Chaque game = 2 compos (5 356 compos). Profils : `src/fams.js` du 15/12 (avec Sett sans F2B). Script : `tools/pro-calib.js` (à lancer dans le navigateur intégré sur lol.fandom.com après la collecte `window.G`, ~3 min avec la limite de débit).

## 1. Les pros composent-ils par famille ?
Co-présence de deux plans (notés ≥ 2) dans une même compo, comparée à des compos tirées au hasard **à rôles égaux** (lift 1 = hasard) :
- Tous les couples entre 0,95 et 1,05, sauf **poke + poke 1,12** (on empile un peu le poke) et **split + split 0,65** (on évite deux split-pushers).
- Part du plan principal : 37,9 % (réel) contre 37,3 % (hasard) ; nombre de plans présents : 4,31 dans les deux cas.
→ À rôle égal, les pros ne regroupent pas les champions par plan : ils prennent un peu de chaque. Ce n'est pas une preuve que nos familles sont mal dessinées (les écarts du §2 montrent qu'elles mesurent quelque chose), mais la compo pro « type » n'est pas mono-plan.

## 2. Mono-plan ou mélange ? (winrate)
| Part du plan principal | Compos | WR |
|---|---|---|
| < 30 % | 1 042 | 53,1 % |
| 30-36 % | 1 523 | 50,5 % |
| 36-42 % | 1 303 | 48,1 % |
| 42-50 % | 936 | 50,3 % |
| ≥ 50 % | 552 | 46,7 % |

Face à l'adversaire : compo nettement moins concentrée (écart ≥ 8 pts) **52,9 %**, égale 50 %, plus concentrée **47,1 %** (1 320 compos de chaque côté).
Plans présents : 3 plans 47,3 % · 4 plans 48,8 % · 5 plans 52,4 % · 6 plans 51,9 %.
→ **Le mélange gagne** : environ 6 pts d'écart entre les extrêmes. C'est le signal le plus net de l'étude.

Outils (frontline t ≥ 2, réception r ≥ 2, initiation i ≥ 3) : TRI 50,4 % (2 427), réception + initiation sans frontline 56,0 % (794), frontline + initiation sans réception 45,7 % (722), réception seule 45,4 % (654). Outil manquant au plan principal : 0 manque 50,3 %, 1 manque 47,6 % (699) → effet faible.

## 3. Relations entre plans (plans nets des deux côtés, ≥ 30 games)
engage > poke 72 % (36) · pick > front-to-back 61 % (56) · engage > front-to-back 54 % (117) · poke > F2B 53 % (74) · dive > F2B 53 % (70) · engage > dive 53 % (49) · pick = poke 50 % (30).
Le triangle théorique des guides, appliqué tel quel : 49,2 % quand il donne l'avantage, 50,8 % quand il le donne à l'adversaire → **aucune valeur prédictive**. « Le F2B bat l'engage » est contredit (46 %).
WR par plan principal : pick 52,5 % · dive 51,8 % · engage 50,7 % · F2B 48,6 % · poke 47,5 % · split 54,7 % (64 compos seulement).

## 4. Dégâts (indice `DMG_RAW` par rôle)
Quantiles pro : p10 4,10 · p25 4,21 · médiane 4,33 · p75 4,48 · p90 4,62. WR : < p10 49,9 % · p10-25 51,6 % · p25-75 49,8 % · p75-90 51,5 % · > p90 46,9 %. Écart avec l'adversaire : beaucoup moins de dégâts 54 %, beaucoup plus 46 %.
→ **Aucun bénéfice à avoir plus de dégâts** (plutôt l'inverse : une compo à dégâts maximum sacrifie l'utilitaire). L'indice mesure la part de dégâts moyenne en solo Q (Lulu 0,29 tire une compo vers le bas sans la rendre faible). Malus « low dmg » retiré ; les menaces adverses restent affichées.

## Ce qui entre dans le moteur (v2.6)
- Critère « Plan » : bonus au pick qui **ajoute un plan absent**, malus « Mono-plan » si la compo passe à ≥ 50 % sur un plan, petit bonus si le pick apporte l'outil manquant au plan principal.
- Critère « Réponse » : matrice mesurée (engage > poke, pick > F2B, engage > F2B), poids réduit (0,35 × synergie × confiance).
- Fin de draft « Plans de jeu » ±6 : écart de concentration avec l'adversaire d'abord, relations mesurées ensuite, outils manquants.
- Dégâts : plus de points ni de malus, seulement leurs 2 menaces (AD/AP).
Limites : plans lus avec nos profils (subjectifs) ; échantillon pro ≠ notre niveau ; un même effet peut venir de la méta (ex. F2B = beaucoup d'ADC hypercarry nerfés). À refaire à la reprise pro de janvier 2027.
