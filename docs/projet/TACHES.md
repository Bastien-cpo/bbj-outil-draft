# Tâches, par ordre de priorité

Repris de l'ancien projet le 26/12/2026, sans les tâches finies. Statuts : à faire · en cours (branche) · attente (de quoi) · fait. « Fait » = le critère a été vérifié sur le résultat réel.

État : v4.56 en ligne, patch 26.24. Draft, Préparation et Historique validés. Dernière série importée : 11/12.

## 1. À faire maintenant, par priorité
C'est la seule liste qui répond à « qu'est-ce qu'on fait maintenant ? ». Rien qui attende une date ou une série.

| N° | Tâche | Fini quand | Statut |
|---|---|---|---|
| T56 | Lot choisi après l'audit : jour de match, puis pourcentage, côté à jouer, textes trompeurs. Aucune note ni aucun ban ne bouge | validé une fois par Bastien, en ligne | en cours (`claude/project-thread-6vjhgu`) |
| T39 | Lissage des duels et synergies selon le poste (`fiches/labo-2026-12-24.md` ; code de l'essai perdu). Fil à part, après T56 ; voir « T39 » plus bas | vu par Bastien puis son accord | à faire |
| T53 | Bans de l'adversaire auto : pondérer les vrais bans contre nous ; bannir le champion d'un de ses joueurs seulement si le nôtre est nettement meilleur | règle validée, en ligne | à faire |
| T57 | Ban d'Olaf top quand on joue Jinx : surtout en 2e phase, selon le moment où il peut encore être pris et nos réponses au top. Jarvan IV reste le ban de 1re phase | mesuré, notes montrées, en ligne | à faire |
| T58 | Historique : remettre « Champions qu'on bat » à côté de « Ils nous battent », sans alourdir. Sympa, peu stratégique | en ligne | à faire |
| T47 | Points bancals des bans et des notes (liste : `fiches/chantiers.md`) | chacun mesuré, corrigé ou accepté | à faire |
| T49 | API Riot utile : op.gg jusqu'au 21/11 + parties API ensuite ; nos duels et duos solo Q en infobulle. PR #1 non fusionnée : historique coupé en juillet-août pour 5 joueurs sur 6 | fusion sans perte de games, notes montrées | à faire |
| T59 | Karma : mesurer avec quels ADC elle marche mal, avant toute règle | chiffres montrés à Bastien | à faire |
| T44 | Nettoyer les anciennes simulations dans le navigateur de Bastien, avec son accord | plus aucune simulation dans son historique | à faire |
| T13 | Petits points : duels jungle souvent estimés, Brand et Udyr provisoires, Karma-Caitlyn hors liste | chaque point vérifié | à faire |
| T54 | Page d'une game ouverte (Historique) encore à l'ancien style | pas demandé, à proposer | à faire |

### T39 : ce que Bastien veut voir avant de décider (26/12)
- 10 exemples de vraies drafts où le n° 1 change : ancien et nouveau n° 1, leurs notes, la raison en une phrase.
- Combien de premiers conseils changent par poste, et de combien de points.
- La balance équipe / pros / solo Q avant et après.
- L'avis de Claude sur les cas où l'ancien conseil paraît meilleur.

## 2. Calendrier
Ne pas le proposer comme travail du jour ; le rappeler quand la date approche ou que l'événement arrive.

| Quand | Quoi |
|---|---|
| Vers le 12/01/2027 | T10 : patch 27.1, 4-5 jours après sa sortie (skill `maj-patch`) |
| Semaine du 18/01, à confirmer | Début de l'OUAT, un match par semaine, plus des scrims chaque semaine |
| Reprise pro de janvier | T11 : recalibrer le poids du pro, enregistrer le patch de chaque game |
| Quand Bastien envoie un multi op.gg | Prépa tout de suite, avant tout le reste |

### À la prochaine prépa
- T52 : poste réel des champions adverses (`pos` du complément API, `sureRole`). Les picks probables comptent encore les games d'un autre poste.

### À la prochaine vraie série
- T50 : import en un clic (« Fin de série » → `bbj-import://`), `log.txt` sans erreur. `bbj-export.ps1` du 26/12 n'a jamais été exécuté ; retour possible : `bbj-export avant 26-12.ps1`.
- T45 : minuteur dans une vraie room Drafter, affichage dans Firefox.
- T51 : rang et KDA gardés avec la série (`scouting.rk`).
- T19 : aucun pseudo dans `db/raw` (13 fichiers vérifiés le 26/12).
- T37 : comparer bans proposés et bans réels.
- T55 : résultats des compos à travailler (`fiches/preparation.md`), puis tests à revoir au patch 27.1.
- T60 : retour de chaque joueur en quelques mots, demandé par Bastien : ce qui a paru faux, ce qui a manqué, ce qui était bien. Claude les classe dans `TACHES.md`, sans nom.

## 3. En attente d'autre chose
| N° | Tâche | Attend |
|---|---|---|
| T8 | Refonte des builds ; garder les builds vraiment joués aiderait | le contenu de Bastien |
| T14 | Alléger `team.json` : à 1 Mo l'import casse (158 Ko le 26/12) | 800 Ko |
| T9 | Gestion d'équipe, sans doute un projet à part | Bastien |

## Questions ouvertes
- Q2 : la méta pro pèse-t-elle encore trop pour les ADC peu joués en pro ? Allégée depuis, à rejuger.
- Q3 : retours de Bastien sur les autres familles de l'adversaire auto.
- Q4 : quels éléments du moteur d'équipe Bastien veut-il remettre en cause ?
- Q20 : la synergie solo Q est bruitée sous environ 5 000 games, son lissage n/(n+300) est faible ; `TEAM_DUO_RAW` est figée.
- Compo « Protéger Jinx » : K'Sante ou Darius en premier choix au top ? Bastien avait dit K'Sante le 23/12, le code met Darius devant. À lui montrer à l'écran, il ne voit pas de quoi il s'agit.

## Branches
`chasse-bugs`, `doublon-engage`, `duo-inhabituel`, `prep-t46` : contenu publié, à supprimer avec l'accord de Bastien. `riot-20261225-1220` : PR #1, à garder pour T49.
