# Score v4.8 : réponse adverse (T12) et audit du score (T36), 23/12/2026, commit 5c859ab

## Réponse adverse (`laneRisk`, moteur d'équipe seulement)
- Critère Blind : la part « peu de counters en général » devient « peu de counters que ce joueur peut encore sortir ». 75 % réponse probable, 25 % pire cas plausible.
- Probabilité : picks probables (pool, sinon méta), plancher par popularité (plein à 15 %), évite les lanes perdantes (racine carrée, meilleur réglage sur 103 réponses réelles).
- Si une phase de bans suit : les 2 pires counters comptent moitié.
- Le −8 fixe du top devient, pour tous les rôles, un malus de 0 à 8 selon l'écart de risque avec nos autres rôles ouverts, réduit si un flex adverse peut déjà être sur la lane.
- La réponse hors lane existait déjà (`crossRisk`, sans les champions partis, mais sans le pool adverse).
- 52 drafts : en bleu, leur top est leur tout dernier pick 17 fois sur 29. Leur top pris après le nôtre aux derniers picks : 12 matchups connus, +1,5 point en moyenne pour eux, 2 perdants.

## Audit : poids réel de chaque critère
Écart moyen entre candidats d'un même rôle, en points, picks 1 à 5 (v4.7) : affinité 8,3 à 7,2 · méta 4,6 à 2,0 · timing 5,3 puis ≈ 0 · 1er pick pro 3,6 puis 0 · blind 3,6 à 1,2 · synergie 0 puis ≈ 4 · matchup 0,7 à 3,9 · compo ≈ 3,8 aux picks 4-5 · plan ≈ 1,3 · dégâts 2 à 2,6 · réponse au plan 0,1.
Les 5 points validés : retirer « Réponse » au plan ; lisser le bonus d'arguments ; ordre de pick pro compté 3 fois au 1er pick (timing, blind, 1er pick pro ; corrélation 0,64) ; plafonner « 1er pick de confiance » ; matchup connu ×1,3.

## Autres changements (moteur d'équipe seulement)
- `Réponse` au plan réservée à `SIMW`.
- Bonus d'arguments en pente autour des anciens seuils : lane ±0,15, synergie ±0,12, cohérence ±0,1, counters ±1.
- Blind sans la position pro aux premiers picks. Retirer aussi le champion de Timing allait trop loin (42 premiers conseils changés).
- `TEAM_FP` ×8 au lieu de ×16. Matchup connu ×1,3.
- Présence pro par rôle : (picks + bans) × part des picks pro au poste, table `PRO_ROLE_RAW` tirée des 12 781 games. Poppy : top 21 %, jungle 35 %, support 44 %.
- Duo « avéré solo Q » : plus de +3 en plus de la synergie, c'était la même statistique.
- Anti-dash : 4 × dashs − 2 (au lieu de 2 × dashs − 3), sinon Poppy perdait la mention « Exceptionnel » validée.
- `blindRel` : moyenne séparée pour l'adversaire auto (elle dépendait de l'ordre des calculs) ; 1 pick sur 70 change.
- Nos postes comptent (`OUR_ROLE`, `proPart`) : part au poste = max(part pro, mélange avec nos games, poids games / (games + 5)). Trundle top 12 games sur 14 : 7 % → 65 %. Sion jungle 1 → 47, Kog'Maw support 0 → 38, Swain support 4 → 35, Tristana ADC 69 → 87.

Bilan : 29 premiers conseils changés sur 210, bans inchangés. À surveiller en vraie draft : premiers picks, Poppy, Trundle, Zilean.
