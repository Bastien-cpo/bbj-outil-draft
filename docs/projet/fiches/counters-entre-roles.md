# Counters entre rôles et mobilité (mesuré le 22/12/2026, en ligne en v3.14)

Source : lolalytics, solo Q Diamant+, 30 jours, `ep=counter&lane=X&vslane=Y`. Chiffre = écart au winrate attendu (Δ2), en points.

## L'idée de Bastien est confirmée
Écart « ADC sans dash ni vitesse » moins « ADC à dash » ; entre parenthèses « ADC à vitesse seule » moins « ADC à dash » ; puis marge.
- Olaf top : +2,6 (+1,4) ±0,5 → 1er des tops. La vitesse aide un peu contre lui.
- Jarvan IV jungle : +1,5 (+1,2) ±0,3. La vitesse n'aide presque pas : c'est la nuance Karma de Bastien.
- Autres qui punissent l'immobile : Pyke +2,2, Rell +1,7, Rakan +1,4, Braum +1,2 (support) ; Sejuani +2,0, Sion +1,6 (jungle).
- L'inverse : Vi −0,7, Skarner −1,7, Lillia −1,6 (jungle). Vi bat les ADC à dash : Vayne +3,9, Tristana +2,3, Lucian +2,0. Camille top : aucun effet (−0,1).
- Janna −1,2 et Poppy −1,1 en support : elles gênent plutôt les ADC à dash.

Exemples Jarvan IV : Sivir +2,3, Jinx +2,0, Jhin +1,5 ; Corki −2,3, Ezreal −1,6, Zeri −1,2. Mids : Malzahar +2,4, Anivia +1,8, Ahri −1,5.
Exemples Olaf top : Jinx +3,4, Ashe +3,3, Lux +3,1 ; Corki −2,5, LeBlanc −3,3, Zoe −3,3, Ahri −2,1.
Anti-dash en solo Q : contre un champion à dash, Poppy +1,2 ±0,5 (support), +1,0 ±0,6 (top) ; Janna +0,4 ±0,3.

## Conclusion
Pas de malus général « immobile » : il se tromperait sur Vi, Skarner ou Camille. Prendre l'écart mesuré champion contre champion, réduit quand il y a peu de games ; mobilité et portée servent à expliquer et à combler les trous.
Volume : 6 339 paires à 1 500 games ou plus, dont 1 002 à 2 points ou plus. Avec 4 familles de lanes testées, quelques écarts isolés sont du hasard ; Jarvan IV et Olaf avaient été annoncés avant la mesure.

## Deux globaux ensemble : pas confirmé
Shen + Twisted Fate −1,8 / −2,2, Shen + Galio −1,9 / −2,5, Nocturne + Twisted Fate −1,4 / −1,6. Positifs : Nocturne + Gangplank +1,5 / +2,2, Nocturne + Taliyah +2,3 / +2,6. Pas d'effet « global » en soi. Limite : solo Q sans vocal, une équipe peut mieux s'en servir.

## Portée
Portées disponibles pour les 173 champions (données Riot 16.24, `championFull.json`, miroir GitHub InFinity54/LoL_DDragon). Celles des sorts sont à relire : ult globaux à 25000, zones, transformations. Courte portée sans engage, mesuré ensuite sur les games pro : pas confirmé, simple information.

## Groupes ADC utilisés
Sans rien : Jinx, Ashe, Varus, Jhin, Aphelios, Kog'Maw. Vitesse : Miss Fortune, Senna, Twitch, Sivir, Draven, Kai'Sa, Yunara. Dash : Caitlyn, Ezreal, Lucian, Tristana, Vayne, Kalista, Zeri, Corki, Samira, Nilah, Xayah, Smolder, Ziggs.

## Branché en v3.14
- 21 132 duels de 300 games ou plus relevés (`archive/sources/lola-16.24-croise-30j.txt.gz`), 10 153 gardés après réduction n/(n+1700). Environ un tiers de l'écart brut est réel, le reste est du hasard : d'où la réduction.
- Note : 2,5 points par point de winrate, ±10. Bans 4-5, picks probables et fin de draft aussi. Moteur d'équipe et adversaire auto.
- Relevé suivant : `tools/lola-collect.js` prend aussi ces duels, `tools/croise.py` les convertit.
