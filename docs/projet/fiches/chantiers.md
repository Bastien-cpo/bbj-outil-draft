# Points bancals à vérifier (T47)

## Choisis par Claude, non mesurés
- Baisse du ban quand on a une réponse (90 % au top et au mid, 50 % ailleurs), +50 % quand notre réponse est bannie, un tiers de plus avec un champion anti-AP ou anti-AD.
- Poids du niveau du joueur dans les bans (`LV_K`) : vérifié sur un seul adversaire.
- `PRO_LOW`, `BAN_META`, `BAN_OWN`.

## Limites connues
- 13 de leurs 26 vrais derniers picks seulement sont dans la liste de bans (9 avant). La moitié reste imprévue.
- « On le bat » ne passe jamais dans les 2 premiers bans : un ban presque inutile peut donc être 2e. À juger sur des cas réels.
- La règle « on a une réponse » ne joue pas sur les bans 1-3. À discuter.
- 30/11 G1 : premier ban Vex → Camille avec la v4.33, pas examiné.
- Effet d'une compo trop AD : 1,5 point (±1,9), peu sûr.
- Engage, Teamfight, Poke et Protection viennent de notes remplies à la main.
- Listes tenues à la main : dashs, sans dash, anti-AP, anti-AD.
- `TEAM_DUO_RAW` est figée : nos nouveaux duos n'y entrent pas, et elle n'a pas de date, donc pas de pondération par patch. `PATCH_LOG` ne compte pas les objets.
- Notes du top : 81 en médiane quand leur top est connu, contre 82 pour l'ADC, sur 8 et 5 drafts seulement.
- `NOTE_REF` est mesuré : à remesurer si les poids changent.
- Jayce mid (7 % de ses games) passe sous le seuil de 10 % des postes. Un seuil à 5 % le garderait et exclurait toujours Lucian mid (4 %).
- Notes de début de partie jamais corrigées : Shaco et Vi (notés 3, 50,7 et 48,6 % avant 25 min), Vel'Koz et Ziggs (notés 1, 57,9 et 56,3 %). Sans effet sur le score depuis la v4.46.
- L'analyse de fin de draft et les compos types comptaient les faiblesses à l'unité (24/12) : à vérifier dans le code.
- Un micro-patch entre deux patchs peut rendre nos données fausses (Sion jungle, 16/12).

## Données automatiques
- API Riot : mode `complement` (prépa, avec op.gg) et `nous` (notre solo Q, PR chaque lundi). La clé est un secret GitHub, limite 20/s et 100/2 min.
- PR #1 : historique coupé le 07/07 (Bastien), 31/07 (Romain), 04/08 (JH), 05/08 (Léo), 08/03 (Yeyozz) ; Fabien seul complet. Plafond de 2 000 parties jamais atteint. Un changement de Riot ID garde l'identifiant : piste transfert de région ou autres comptes, non tranchée.
- À la saison 2027, changer `depuis` dans `tools/riot-comptes.json`.
- Games pro automatiques (Oracle's Elixir ou Leaguepedia), avec le patch de chaque game : chaque semaine en janvier-février, puis à chaque patch.

## Pièges appris en route
- Une donnée jusque-là absente qui devient proche de 50 % : chercher les tests `!= null` et `> 50` qui la prennent pour un vrai avantage.
- Mesurer les synergies avec les duos pro de l'outil : même source, résultat faux. Les retirer d'abord.
- Une fonction du même nom qu'une autre l'écrase sans erreur : contrôle dans `tests/controle.js`.
- Contre un adversaire auto, aucun flex n'apparaît : il fixe le rôle de ses picks. Pour tester les flex, saisir les picks à la main ou passer par Drafter.
- Archive : `scripts/archive_drafts.py` est à relancer après `build_archive.py`.
