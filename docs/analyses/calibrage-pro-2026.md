# Calibrage de BBJ Outil Draft sur les games pro 2026

Analyse du 19/11/2026. Données : Leaguepedia (PicksAndBansS7 + ScoreboardGames), **1 498 games** (Worlds, MSI, EWC, LCK, LPL, LEC, LCS, LCP), patchs 26.08 à 26.20. Moteur de l'outil v10.18 rejoué **sans affinité**.

Limites : les résultats pro dépendent surtout du niveau des équipes. Les données « pro » de l'outil (présence, ordre de pick, duos) viennent en partie de ces mêmes games : leur pouvoir d'imitation est surestimé, on regarde surtout ce qui prédit la victoire.

## 1. Pouvoir de prédiction
- Équipe favorisée par l'outil : gagne **54,8 %**. Draft seule (validation croisée) : ~54 %. Niveau des équipes seul : 61,5 % ; niveau + draft : 62,1 %.
- Calibrage du % de victoire (v10.18) : prédit 40 % → réel 45,9 % ; 45 % → 42,7 % ; 50 % → 52,1 % ; 55 % → 52,6 % ; 60 % → 60,2 %. Trop large.
- Après correction (v10.19) : 45 % → 42,7 % (382 games) ; 50 % → 51 % (761) ; 55 % → 57,1 % (315). Précision inchangée (54,7 %).

## 2. Ce qui prédit la victoire dans la draft (niveau des équipes contrôlé)
| Facteur | WR de l'équipe qui a l'avantage | Coef. (std) |
|---|---|---|
| Moins de faiblesses de compo (tags de l'outil) | 56,9 % | 0,20 |
| Matchup top (données solo Q) | 57,1 % (lane favorable ≥ 2 pts) | 0,16 |
| Présence pro des picks | 53,3 % | 0,17 |
| Teamfight / engage | 53–54 % | 0,07 / 0,04 |
| Synergies | 52,2 % | 0,07 |
| Matchups mid / jungle / bot / support | 48–50 % | ≈ 0 |
| Force solo Q (méta Master+) | 50,1 % | ≈ 0 |
| Avantage 2v2 botlane (solo Q) | 49,6 % | ≈ 0 |
| Poke | 48,5 % | −0,03 |

## 3. Ordre de pick et scénarios
- Bleu 49,9 % / rouge 50,1 %.
- B1 par rôle : ADC 54,7 % (225), mid 51,5 % (429), top 49,7 %, jungle 48 % (502), support 45,6 % (171).
- B1 par champion : Cassiopeia 63 % (100), Seraphine 58,8 % (34), Ezreal 57,9 % (95), Vi 55,9 % (127), Orianna 54,3 % (127) ; Jarvan IV 43,5 % (131), Karma 42,9 % (56), Jayce 39,1 % (46), Bard 32 % (25), Syndra 28 % (25).
- Avantage du counterpick (lane pickée en dernier) : top 51,9 %, autres ≈ 50 %. Dernier pick rouge : top 52,1 % (649), mid 46,9 %, support 46,9 %.
- Champions (≥ 40 picks) : meilleurs Ashe 61 %, Leona 59,8 %, Gwen 59,6 %, Sivir 59 %, Seraphine 58,6 %, Cassiopeia 57,9 %, Trundle 57,1 %, Vi 56,2 % ; pires Azir 33,8 %, Aurora 39,2 %, Tristana 40 %, Rell 40,4 %, Jayce 41,2 %, Ziggs 41,8 %, Jhin 42,4 %, Ambessa 42,5 %, Mel 42,6 %, Renekton 42,6 %.
- Présence : Orianna 72,6 %, Nocturne 70,7 % (mais 45,6 % quand pické : surtout un ban), Cassiopeia 65,3 %, Vi 59,4 %.
- Réponses rouges au B1 : échantillons de 10 à 30 games, indicatifs seulement.

## 4. Gameplay (pour plus tard)
- Drakes : l'équipe qui en a le plus gagne 83,5 % ; âme dans 45,5 % des games → 89,4 % de victoire.
- Héraut : 64,6 %. Larves : 3/3 → 55,2 %, 2/3 → 52,3 % (impact faible).
- Niveau des équipes (WR) corrélé aux drakes (0,65), au héraut (0,62), à l'âme (0,61) ; pas aux larves (−0,02). Un peu à engage/teamfight (0,12/0,10), négativement au poke (−0,21) et aux compos trop early (−0,19).
- La draft influence peu les objectifs (≈ 0,07). Archétypes : « scaling » 44,8 %, « early » 49,1 %, mixtes 53 %.
- Meilleures équipes : Gen.G 72 %, BLG 71 %, TSW 64 %, NIP 63 %, TL 63 %, G2 63 %, T1 62 % : contrôle des drakes et compos teamfight.
- Durée médiane 31,8 min.

## Décisions avec Bastien (appliquées en v10.19)
1. % de victoire resserré (×0,6, bornes 35–65 %). ✔
2. Matchups gardés partout (à notre niveau ils comptent, cf. écarts solo Q / pro comme Ezreal) ; matchup top accentué de 35 % (score de pick et analyse finale). ✔ — Notre top a un pool peu adapté au counterpick ; le pick 5 rouge n'est pas toujours le top.
3. Part « Compo » (cohérence / faiblesses) dans le score de pick à partir du 3e pick. ✔
4. Méta : 60 % pro / 40 % solo Q (picks pros plus adaptés au jeu d'équipe, mais on reste amateurs : l'affinité garde son poids). ✔
5. Gameplay (drakes, héraut, larves) : pas pour l'instant, priorité à l'efficacité du drafting.
6. Premier pick : léger ajustement d'après les B1 pro (ramené vers 50 % selon l'échantillon) ; l'affinité des joueurs reste dominante (ex. : J4 first pick gagné en G1 mardi). ✔
