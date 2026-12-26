# Les deux audits de ChatGPT (22/12/2026)

Prompts réutilisables pour un nouvel audit : archive Claude.ai, `fiches/audit-chatgpt-prompts.md`. Le rapport complet est chez Bastien. Méthode : chaque constat est vérifié dans le code avant toute modification.

## 1er audit (v3.10), 31 constats
Corrigés en v3.10 à v3.18 : C1 outil ouvert en cours de série · C3 rôles inversés · C4 deux pourcentages pour la même partie · C5 champions d'un autre rôle comptés comme menaces · C8 import sans clé annoncé réussi · C10 témoin de synchro toujours vert · C11 données personnelles dans `db/raw` · C12 test d'interface absent de `release.sh` · F4 bans justifiés par nos champions interdits · F5 1 à 4 games comptées comme 0 · F6 notes de 93+ créées par nos bonus · F12 champion verrouillé compté comme « non banni » · V5 contraste.
Encore vrais ou à garder en tête :
- **F1** la revue connaît déjà le résultat de la partie revue : les conseils affichés pendant la draft sont enregistrés (`log`).
- **F2** le % ne prédit pas nos victoires (corrélation 0,00 sur 80 games).
- **F11** mesuré et estimé pas assez distingués : lanes estimées top 5/16, jungle 6/16, mid 9/16.
- **C2** 4 lectures vides effacent la draft, elle revient à la lecture suivante ; seules les corrections manuelles (flex) étaient perdues. Corrigé ensuite.
- **C7** une nouvelle publication remplaçait l'historique local.
- **D1** garder un contrôle humain sur les bans importants.
Refusé : **C9** confusion entre deux parties aux mêmes 10 champions, impossible en fearless.
Principes repris : un bonus ne crée jamais seul une note exceptionnelle et ne baisse jamais une note ; séparer la force tactique du confort ; tous les dashs ne se bloquent pas (Poppy) ; un seul réglage à la fois.
Tiers : S référence · A maîtrisé, parfois situationnel · B déjà pratiqué · C connu, peu pratiqué · D presque aucune expérience.

## 2e audit (v3.17), les chiffres
Ses calculs refaits à l'identique : 1 616 games asymétriques (4,6 max), duels entre rôles +0,47 ±0,24 sur l'année, +0,66 ±0,37 de juillet à décembre.
Test hors période, appris de janvier à juin, jugé sur 5 428 games de juillet à décembre : lanes +1,35 ±0,49, counters entre rôles +1,01 ±0,61, plans −0,03 ±0,37, synergies +0,18 ±0,97. Annoncé 58 % ou plus : 63 % (116 games). 54-58 : 60 % (776). 42 % ou moins : 41 % (71). Limites : poids choisis en ayant vu toute l'année ; matchups de décembre.

| ID | Suite |
|---|---|
| N1 asymétrie des duels, N5 bonus inutiles, N6 flex, N7 risque de réponse, N11 textes faux | corrigés en v3.18 |
| N12 niveau des équipes | étude refaite avec 749 équipes, poids confirmés |
| N2 % non validé hors période | vraie preuve : games de 2027 |
| N4 poids des picks non déduits de l'étude | vrai, connu ; pas de solution sans données de décision |
| N8 informations futures | archiver chaque relevé par date |
| N9 zones de tiers non strictes | voulu par Bastien |
| N10 anti-dash et 95 | gardé, décision de Bastien |

Refusé : dix variantes à tester une par une (impossible à départager avec nos données) ; modes A/B/C en scrim, formulaires, validation des tiers par les joueurs.
