# Philosophie de l'outil : à relire avant tout changement du score

## Priorités, dans l'ordre
1. **Objectif** : dire quand un pick est vraiment bon, même contre nos habitudes. [Bastien]
2. **Adapté à nous** : parmi nos personnages, avec le confort donné par les tier lists. [Bastien]
3. **Drafter comme une bonne équipe** : les pros sont le seul repère de draft à 5 contre 5 avec bans (ordre des picks, blind, premiers picks). [Bastien]

## La balance [Bastien]
- Trop à gauche, copier les pros : on n'est pas des pros, leurs games ont plusieurs patchs de retard, leurs champions ne sont pas les nôtres.
- Trop à droite, trop personnel : l'outil ne ferait que classer nos conforts et confirmer nos biais.

## Où on en est (mesuré le 24/12, v4.25 ; v4.24 entre parenthèses)
Part de chaque source dans les écarts de note entre nos champions S, A et B d'un même poste, sur nos drafts importées.

| Moment | Équipe | Pros | Solo Q | Compo |
|---|---|---|---|---|
| 1er pick | 28 % (30) | 49 % (48) | 23 % (21) | 0 |
| Picks 2-3 | 34 % (35) | 27 % (29) | 33 % (31) | 5 % (5) |
| Picks 4-5 | 28 % (29) | 14 % (14) | 33 % (32) | 25 % (25) |

La v4.25 change qui profite du pro, pas le poids du pro.

## Repères [proposés par Claude, validés par Bastien le 24/12]
- Équipe : un tiers au plus, à tout moment de la draft.
- Pros : environ la moitié au 1er pick, puis de moins en moins ; jamais remplacés par nos habitudes pour l'ordre des picks et le blind.
- Nos résultats en scrim : un petit bonus (3 points au plus). Ils servent surtout à expliquer et à donner des idées (bandeau de compos, Historique).
- Un bonus ou un malus repose sur une statistique qu'on a vraiment.
- Chaque changement du score est présenté avec la balance avant et après. Si une demande la fait sortir des repères, Claude le dit avant de coder.
- Le ressenti sur un seul champion sert à chercher une erreur de calcul, jamais à régler sa note à la main.

## Ce que valent les sources (mesures)
- Nos games (425 picks), lien avec la victoire : tier list 0,15, présence pro 0,05, solo Q −0,03 ; marge ±0,10. Trop peu pour régler les poids dessus.
- Pros 2026 : les champions à 21-100 games au poste gagnent 49,5 % ±1,4, donc peu joué ne veut pas dire mauvais ; à 20 games ou moins, 46,3 % ±2,7.
- Limite connue : l'outil note surtout les champions de nos pools ; c'est là que le biais personnel est le plus fort, pas dans les poids.
