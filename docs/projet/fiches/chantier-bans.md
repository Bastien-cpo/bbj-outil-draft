# Bans : histoire du calcul (T37, 24/12/2026)

But, demandé par Bastien : un ordre de priorité objectif, argumenté. La phase 2 d'abord (là où l'outil aide le plus), la phase 1 ensuite (moins de discussion en début de série, plus de temps pour le plan de jeu). En ligne depuis la v4.24 (`banValue`), affiné en v4.26 et v4.33. Réponses de Bastien : `bans-reponses-bastien.md`.

## Anciennes règles et leurs défauts
- Phase 1 (`banPlan`) : maîtrise du champion par leur joueur (volume × (55 % fixe + 30 % winrate + 15 % KDA) × part de ses games). Bonus : one-trick, bat nos conforts, meilleur joueur, joué par deux joueurs, ils ont banni notre counter. Malus : counter maîtrisé chez nous, enchanteurs.
- Phase 2 (`recommendBans`) : probabilité × (0,4 + danger) × (0,35 + 0,65 × probabilité relative), danger = une dizaine de bonus réglés à la main.
- La probabilité comptait deux fois. Les bonus n'avaient pas d'unité commune et n'avaient jamais été mesurés. Ce que le joueur prendrait à la place n'était pas compté. Flex : les rôles possibles comptaient à plein, même pris à 76 %.

## Calcul en points de victoire
- Gain = chance qu'il prenne le champion × (menace − menace de ce qu'il prendrait sinon) × chance que le poste soit encore ouvert. Coût si c'est notre meilleur pick.
- Poids tirés de 12 781 games pro, niveau des équipes retiré : duel 0,8, duel entre postes 0,45, synergie bot et jungle avec mid ou support 0,5.
- Maîtrise : un champion joué moins de 20 fois environ coûte 6 points de winrate (iTero, plus d'un million de games, tous niveaux), compté à moitié : choix.
- Un ban de phase 2 vaut 0,3 à 0,7 point de victoire au mieux.
- Le malus « leur compo serait toute AD ou AP » (×0,45) faisait passer Sett (334 games) au 8e rang en G2, alors qu'il a été pris.

## Mesuré sur les profils adverses
- **OTP, Bastien a raison.** Écart de winrate d'un champion avec les autres picks du même joueur, 23 profils : plus de 35 % de ses games +4,4 (±3,1) ; 20-35 % +2,7 (±2,7) ; moins de 10 % −1,8 (±1,5).
- **Mais un main ouvert n'est pas toujours pris** : 2 fois sur 10. Très peu de cas, et le joueur du profil n'était peut-être pas celui qui jouait.
- Picks adverses : 13 sur 59 hors des 25 champions les plus joués.
- Chance d'être pris selon les games : la racine carrée des games colle le mieux (exposant 0,5).
- « Rare en solo Q » traduit l'indice de frustration de Bastien, son poids n'est pas mesuré.
- Mesure pro, points de victoire par point de duel : top 1,19 ±0,53, support 1,31 ±0,58, ADC 0,54 ±0,67, jungle 0,41 ±0,61, mid 0,35 ±0,54. Refaite ensuite avec la force des équipes : top 1,09 ±0,50, support 1,11 ±0,55, ADC 0,87 ±0,64, mid 0,37 ±0,51, jungle 0,33 ±0,58. Les marges se recouvrent : on ne peut pas dire qu'un duel ADC compte moins à écart égal ; en revanche ces duels s'écartent moins de 50 %.

## v4.33 : effet mesuré contre la v4.32
24 listes de picks sur 210, 24 listes de bans sur 70, 5 choix de l'adversaire auto sur 70. Premier ban identique dans 15 games sur 16.
