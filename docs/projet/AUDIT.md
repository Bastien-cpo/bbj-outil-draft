# Audit à l'œil neuf (T56)

Demandé par Bastien le 26/12/2026, à court d'idées avant la compétition. À lancer après l'examen de passage. Méthode proposée par Claude, validée par Bastien le 26/12.

## But
Trouver quoi améliorer avant la compétition, jugé sur la réussite visée : l'équipe utilise l'outil, lui fait confiance et drafte mieux. Pas une nouvelle retouche générale des notes.

## Le problème
Le même modèle, avec nos documents, répétera nos raisons. Sans aucun contexte, il proposera ce qui a déjà été refusé. Donc deux temps : juger d'abord, lire nos raisons ensuite.

## Déroulé
1. **Mallette neutre**, préparée par un fil du projet principal et rendue comme dossier : la page construite avec ses fichiers, le code de `src/`, les données, des captures des 3 onglets, et une page de contexte (qui l'utilise, quand, but, contraintes, règles du fearless). **Sans** `docs/`, `CHANGELOG.md`, `CLAUDE.md`, tests ni avis de Bastien ou de Claude. Les commentaires du code qui justifient un choix : les retirer de la copie.
2. **Quatre regards séparés**, dans un **projet Claude Code à part, « Audit BBJ »** : la mallette en fichiers, **aucun dépôt** (sinon chaque fil charge `CLAUDE.md`), messages avec les autres projets coupés. Un fil par regard, sans se lire entre eux, 2 à la fois :
   - *Coéquipier* qui ouvre l'outil pour la première fois : que comprend-il en 10 secondes, à quoi ne croit-il pas ?
   - *Coach de draft* : sur 6 vraies drafts, il donne ses picks et ses bans AVANT de voir ceux de l'outil, puis compare.
   - *Statisticien* : les notes sont-elles justifiées par les données, qu'est-ce qui est compté deux fois ou inventé ?
   - *Jour de match* : qu'est-ce qui peut casser, manquer ou ralentir pendant une série ?
   Chacun : 5 forces, 8 constats au plus, avec une preuve et le moyen de le vérifier. « Hypothèse » s'il n'y a pas de preuve.
3. **Confrontation** dans le projet principal, qui reçoit les 4 rapports et relit alors `DECISIONS.md` et les fiches. Chaque constat est vérifié, puis classé : nouveau · connu · déjà refusé (avec la raison, et si elle tient encore) · faux.
4. **Regard d'un autre modèle** : la même mallette à ChatGPT, peut-être lundi 28/12 (Bastien). Un constat trouvé des deux côtés passe devant. Deux audits ont déjà été faits sur les v3.10 et v3.17 (`fiches/audit-chatgpt.md`) ; l'outil a été largement refait depuis.
5. **Une seule liste** à Bastien : 10 propositions au plus, avec bénéfice, effort et preuve. Il en choisit un lot, qui va dans `TACHES.md`.

## Limites
- Un audit dit si l'outil est clair, cohérent et solide. Il ne prouve pas qu'il fait gagner : seules les vraies séries le diront.
- Le vrai œil extérieur reste celui des coéquipiers (retour de fin de série).
- Quatre fils consomment beaucoup : une seule fois avant la compétition.
