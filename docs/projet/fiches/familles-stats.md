# Familles et réception : les statistiques à la place des notes à la main (24/12)

Les notes officielles de Riot (173 champions) et les scripts de mesure sont restés dans l'archive Claude.ai, `fiches/familles-donnees.md`. Source des notes : wiki.leagueoflegends.com.

## Réception : le point de départ
Bastien : les familles (engage, disengage, réception) ne sont pas assez bien décrites pour peser autant dans le score. **Mesuré : il avait raison pour la réception.**
- Note « réception » (0 à 3, mise à la main, une seule par champion) comparée à ce que le champion fait vraiment en solo Q contre les plongeurs (écart avec ses autres duels entre postes) : corrélation 0,09 tous postes, 0,24 pour les 41 supports. Quasi aucun lien.
- Tahm Kench et Yuumi notés 3 mais −1,0 et −0,9 contre le dive ; Rakan noté 1 mais +1,0. Bien notés : Poppy, Braum, Renata, Taric.
- 12 781 games pro : manque de réception −0,1 point de victoire (±1,6) ; manque d'engage −3,0 (±3,0). Croiser le manque de réception avec leur dive : −0,2 (±2,2).
- Remplacer la note par la réception mesurée en solo Q n'annonce pas mieux la victoire en pro : +0,06 (±0,61).
- « La réception ne compte pas » ne vaut que pour nos notes. L'effet mesuré d'un champion contre un plongeur compte déjà à part (`crossEdge`).
- Piste non faite : séparer réception en 3, protéger un allié (Lulu), repousser l'engage (Janna, Poppy), contre-engager (Braum, Rakan).

## Test des familles
Cacher un cinquième des duels solo Q, les prédire à partir des familles. Note = corrélation avec le vrai résultat (0 = hasard ; plafond à cause du bruit : 0,76 / 0,68 / 0,43).

| | Nos notes à la main | Notes et classes de Riot | Les deux |
|---|---|---|---|
| Duels au même poste (6 013) | 0,19 | 0,22 | 0,25 |
| Duels entre postes (18 384) | 0,37 | 0,38 | 0,40 |
| Synergies (18 662) | 0,11 | 0,16 | 0,19 |

- Riot fait mieux partout (écart net sur les duels et les synergies, tout juste sur les croisés). Nos notes apportent encore un peu.
- Familles trouvées par le calcul seul, sans étiquette : aussi bien que Riot sur les duels, mais mauvaises sur les synergies (0,04). Et on ne peut pas les nommer. Abandonné.
- Compléter les duels manquants avec ces modèles n'annonce pas mieux les victoires pro.

## Compo entière, 12 781 games pro
Aucune somme d'attributs (contrôle, mobilité, utilité, résistance, dégâts, portée) n'a d'effet net : tous sous 0,7 point par écart type, marges ±0,9 à ±1,2. Ce qui compte, ce sont les duels et les synergies mesurés directement.

## Exemples de Bastien
- Ezreal autonome : enchanteur contre support d'engage −0,3 (±0,3), donc presque indifférent. Confirmé.
- Mais « mobile = autonome » n'est pas une règle : corrélation −0,15 sur 23 ADC. Ashe +2,6 et Varus +1,4 avec un enchanteur ; Xayah −1,2, Miss Fortune −1,3 et Samira −3,0 : mieux avec un engage. À lire ADC par ADC.
- Compo poke sans engage : pas confirmé. Le manque d'engage n'y pèse pas moins (−1,0 ±1,5).

## Limites
Tout retirer (manques) changeait 39 lignes de picks sur 210, 13 premiers conseils, jusqu'à 15 points. Retirer seulement la réception : 18 lignes, 2 premiers conseils, 4 points au plus. L'« utilité » de Riot est large (Gangplank 2), la classe est plus sûre. Sans source : global, vision, lane-bully.
