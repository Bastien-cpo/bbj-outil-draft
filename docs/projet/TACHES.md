# Tâches, par ordre de priorité

Repris de l'ancien projet le 26/12/2026, sans les tâches finies. Ordre à confirmer par Bastien. Statuts : à faire · en cours (branche) · attente (de quoi) · fait. « Fait » = le critère a été vérifié sur le résultat réel.

État : v4.56 en ligne, patch 26.24. Draft, Préparation et Historique validés. Dernière série importée : 11/12.

## 1. À vérifier à la prochaine vraie série
| N° | Tâche | Fini quand | Statut |
|---|---|---|---|
| T50 | Import en un clic (« Fin de série » → `bbj-import://`). `bbj-export.ps1` du 26/12 jamais exécuté ; retour possible : `bbj-export avant 26-12.ps1` | une vraie série importée sans lancer le .bat, `log.txt` sans erreur | attente (série) |
| T45 | Chasse aux bugs : reste la vraie room Drafter (minuteur) et Firefox | minuteur et affichage vus dans les deux | attente (série) |
| T51 | Rang et KDA gardés avec la série (`scouting.rk`) | visibles après une « Fin de série » | attente (série) |
| T52 | Poste réel des champions adverses (`pos` du complément API, `sureRole`). Les picks probables comptent encore les games d'un autre poste | vérifié à la prochaine prépa | attente (prépa) |
| T19 | Aucun pseudo dans `db/raw` au prochain import (13 fichiers actuels vérifiés le 26/12) | contrôle refait après import | attente (série) |

## 2. Daté
| N° | Tâche | Fini quand | Statut |
|---|---|---|---|
| T10 | Patch 27.1, vers le 12/01 (skill `maj-patch`) | données en ligne, rappel suivant créé | à faire |
| T11 | Recalibrer le poids du pro à la reprise de janvier 2027 | poids revus sur les nouvelles games, patch de chaque game enregistré | à faire |

## 3. À discuter puis coder
| N° | Tâche | Fini quand | Statut |
|---|---|---|---|
| T53 | Bans de l'adversaire auto : pondérer les vrais bans contre nous ; bannir le champion d'un de ses joueurs seulement si le nôtre est nettement meilleur | règle validée, en ligne | à faire |
| T37 | Bans : juger la v4.24+ sur les prochaines séries, comparer bans proposés et bans réels | méthode validée par Bastien | attente (séries) |
| T47 | Points bancals des bans et des notes (liste : `fiches/chantiers.md`) | chacun mesuré, corrigé ou accepté | à faire |
| T49 | API Riot utile : op.gg jusqu'au 21/11 + parties API ensuite ; nos duels et duos solo Q en infobulle. PR #1 non fusionnée : historique coupé en juillet-août pour 5 joueurs sur 6 | fusion sans perte de games, notes montrées | à faire |
| T44 | Nettoyer les anciennes simulations dans le navigateur de Bastien, avec son accord | plus aucune simulation dans son historique | à faire |
| T55 | Résultats des 3 compos à travailler en scrim, puis tests à revoir au patch 27.1 (`fiches/preparation.md`) | jugées sur de vraies games | attente (scrims) |
| T54 | Page d'une game ouverte (Historique) encore à l'ancien style | pas demandé, à proposer | à faire |

## 4. Plus tard
| N° | Tâche | Statut |
|---|---|---|
| T39 | Lissage des duels et synergies selon le poste (`fiches/labo-2026-12-24.md` ; code de l'essai perdu) | attente |
| T8 | Refonte des builds, quand Bastien apporte le contenu ; garder les builds vraiment joués aiderait | attente |
| T13 | Petits points : duels jungle souvent estimés, Brand et Udyr provisoires, seuils des duos fixes, Karma-Caitlyn hors liste | à faire |
| T14 | Alléger `team.json` avant 800 Ko (158 Ko le 26/12) : à 1 Mo l'import casse | attente |
| T9 | Gestion d'équipe, sans doute un projet à part | attente |

## Questions ouvertes
- Q1 : Karma marche mal avec certains ADC : faut-il une règle « sécuriser l'ADC avant » ?
- Q2 : la méta pro pèse-t-elle encore trop pour les ADC peu joués en pro ? Allégée depuis, à rejuger.
- Q3 : retours de Bastien sur les autres familles de l'adversaire auto.
- Q4 : quels éléments du moteur d'équipe Bastien veut-il remettre en cause ?
- Q20 : la synergie solo Q est bruitée sous environ 5 000 games, son lissage n/(n+300) est faible ; `TEAM_DUO_RAW` est figée.
- Nouveau : comment obtenir les retours des coéquipiers, puisque la réussite se juge à leur confiance ?

## Branches
`chasse-bugs`, `doublon-engage`, `duo-inhabituel`, `prep-t46` : contenu publié, à supprimer avec l'accord de Bastien. `riot-20261225-1220` : PR #1, à garder pour T49.
