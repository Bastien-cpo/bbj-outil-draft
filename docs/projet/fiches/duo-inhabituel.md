# « Duo inhabituel » (26/12) : supprimé en v4.50, avec l'accord de Bastien

Rétrospective : bonne intention (Xayah et Rakan vont ensemble), mauvaise mesure (fréquence du duo, pas ses victoires). Une version corrigée ferait doublon : `synVal` couvre 86 à 100 % des games de ces champions avec un autre partenaire (Rakan : +0,9 avec Xayah, −0,9 en moyenne avec les autres).

Question de Bastien : Lulu avec Corki affiche « Duo inhabituel : Lulu se joue surtout avec Yunara ». Vrai en pro seulement ; il la joue souvent avec Jinx.

## Ce que faisait la règle (`fixedDuos`, v3.6)
Elle comptait à quelle fréquence un duo bot est pick ensemble en pro, pas s'il gagne. Autre partenaire en place : −7 (lien fort) ou −3 (lien léger). Partenaire indisponible : −8. Partenaire pas encore pris : −2. La synergie du duo est déjà comptée à part, donc c'est un doublon.

## Mesures
- Solo Q Diamant+ : Lulu avec Yunara 29 % de ses games, +0,4 ; Jinx 11 %, −0,4 ; Tristana +1 ; Corki −1,5.
- Chez nous avec Lulu : Jinx 3 V sur 4, Tristana 3 sur 3, Yunara 0 sur 4, Sivir 1 sur 1.
- 12 781 games pro, écart avec le winrate attendu (côté et force des champions) :
  - liens forts (−7) : avec le partenaire −0,5 (±1,0, 9 950 équipes) ; avec un autre 0,0 (±1,4, 5 025).
  - liens légers (−3) : avec +2,4 (±1,8, 2 970) ; avec un autre −0,3 (±1,0, 9 317).
  - Lulu : avec Yunara −0,8 (±2,6), autre +0,6 (±3,6). Yunara sans Lulu : +3,1 (±2,8).
  - Seuls cas défavorables, non significatifs : Rakan sans Xayah −1,9 (±3,2), Xayah sans Rakan −3,8 (±5,1), Renata Glasc sans Kalista −8,7 (±9,5, 106 games).
- Limite : le niveau des équipes n'est pas retiré.

## Effet de la suppression
- Nos picks : 71 lignes sur 210 bougent, le 1er conseil change 10 fois. Bans : 0. Adversaire auto : 5 sur 70.
- `depPartners` (dépendance mesurée sur les synergies) reste ; il ne concerne que Katarina ADC.
