# Fin de draft : pourcentage et plan de jeu

Bastien, 22/12 : il aime le % comme indicateur de bonne ou mauvaise draft. Le gameplay compte et une bonne draft ne garantit pas la victoire. Choix, publié en v3.13 : garder un pourcentage des deux côtés, car une draft se juge contre celle d'en face. Séparer draft et gameplay dans l'Historique : jugé compliqué et subjectif, ne pas développer.

## Nos 88 games (22/12, moteur v3.11, sans la prépa adverse)
- % de fin de draft et victoire : corrélation 0,03. Avec l'or à 15 min : 0,14. Or à 15 min et victoire : 0,62.
- 47 % et moins : 14 V sur 24. De 48 à 52 % : 24 V sur 41. 53 % et plus : 15 V sur 23.
- Lanes annoncées gagnantes : devant à 15 min 31 fois sur 52. Annoncées perdantes : derrière 29 fois sur 53.
- Devant d'au moins 1000 or à 15 min : 36 V sur 41. Derrière d'autant : 4 V sur 25.
- Limite : 72 games viennent de l'archive (picks sans ordre ni bans). Trop peu pour régler des poids, assez pour ne pas parler de chances de victoire.

## Plan de jeu (`gamePlan`, v4.2 à v4.48)
- Late mesuré (avant 25 min → après 35 min) : Ornn 45,6 → 57,9 %, Orianna 48,6 → 52,5, Tristana 51,7 → 54,6, Viktor 49,7 → 51,5, Ezreal 50,2 → 46,4, Lee Sin 53,1 → 49,3.
- Quand notre compo vieillit moins bien (plus d'1 point) : 10 victoires sur 11 avant 30 min, 7 sur 13 après (petit échantillon).
- La règle « split = larves » vient de Bastien. Sur lolalytics, le Héraut n'aide pas plus un split-pusher qu'un autre top.
- Carries = 2 plus gros dégâts mesurés, ni support ni tank : le 1er en dégâts est dans la liste 79 % du temps (84 % à 30 min et plus), contre 66 % avant. Un bonus de poste pour l'ADC n'apporte rien.
- 85 games avec or par minute. Botlane devant à 15 min : 41 victoires sur 57 ; derrière : 9 sur 28. Top devant : 28 sur 41 ; derrière : 22 sur 44.
- Côté à jouer = bot, sauf top à 52 % ou plus avec un bot sous 50 % : côté devant 59 fois sur 85, « toujours bot » 57. L'exception du top n'est sortie que 7 fois : non prouvée.
- Proximité du jungler, 13 games avec positions, minutes 3 à 14 : nous ADC 17 %, mid 23 %, top 8 % ; adversaires 11, 21, 8. Mise de côté par Bastien (`tools/proximite.py`).
