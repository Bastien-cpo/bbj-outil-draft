# Comment on travaille sur l'outil

But : avancer vite sans casser ce qui marche, et retrouver n'importe quelle règle en une minute.

## 1. Où est quoi

| Je cherche | Je regarde |
|---|---|
| Où on en est, la prochaine étape | `docs/projet/TACHES.md` |
| Le but de l'outil, sa philosophie, les décisions | `docs/projet/` |
| Une règle de travail, un accès | `CLAUDE.md` |
| Comment une note est calculée | `docs/CONTEXTE.md` |
| Notre équipe, notre philosophie de draft | `docs/EQUIPE.md` |
| Une preuve chiffrée | `docs/analyses/` |
| Ce qui a changé dans une version | `CHANGELOG.md` |
| Une procédure (prépa, patch, import, version) | `.claude/skills/` |
| Le guide des joueurs | `guides/GUIDE.md` |

Une information n'a qu'une seule place. Ailleurs, on met un lien.

## 2. Comment le site est construit

```
src/data, meta, gen*  →  données (jamais lues en entier)
src/fams.js           →  profils des plans de jeu
src/engine.js         →  calculs purs, aucun affichage
src/builds.js         →  builds de fin de draft
src/ui.js             →  affichage, clics, Drafter, adversaire auto
src/template.html     →  page et styles
        │  python3 build.py
        ▼
index.html            →  le site, généré : ne jamais l'éditer
```

Fichiers lus en direct par le site, à ne pas déplacer : `index.html`, `champs.webp`, `items.webp`, `splash/` (un splash art centré par champion, et ses vignettes dans `splash/mini/`, créées par `tools/vignettes.py`), `team.json`, `relay/overlay.js`, `db/archive-parthenon.json`.

Trajet d'une draft : page Drafter → `relay/overlay.js` → `applyDrafter` → `recommendPicks` ou `recommendBans` → affichage.
Trajet d'une série : « Fin de série » → fichier téléchargé → script du PC → `team.json` et `db/raw/` → site.

## 3. D'une idée à une version

1. **Clarifier.** Idée floue : skill `grill-me`, 3 questions au plus. Il en sort une règle et 2 ou 3 drafts d'exemple.
2. **Situer.** Moteur d'équipe, adversaire auto ou les deux ? En cas de doute, demander. Un réglage réservé à l'adversaire va derrière `SIMW`.
3. **Coder.** Skill `ponytail` : le plus petit changement complet, en réutilisant ce qui existe.
4. **Vérifier.** Voir le tableau ci-dessous.
5. **Montrer.** Les notes qui bougent sont montrées à Bastien avant d'être acceptées.
6. **Publier.** `tools/release.sh "vX.Y : résumé"`.
7. **Noter.** Décision et raison dans `docs/projet/DECISIONS.md`, dans le même tour.

## 4. Les tests

| Commande | Ce qu'elle garantit | Quand |
|---|---|---|
| `node tests/engine_fuzz.js` | le moteur ne plante pas, rien d'indisponible n'est proposé | toujours (automatique) |
| `node tests/notes.js` | la liste des notes qui ont bougé, séparées en picks, bans et adversaire auto | toujours (automatique) |
| `node tests/controle.js` | fichiers du site présents, docs et versions à jour | toujours (automatique) |
| `node tests/cas.js` | les bugs déjà rencontrés ne reviennent pas | toujours (automatique) |
| `python3 tests/ui_scenarios.py` | affichage sur ordinateur et mobile, liaison Drafter | automatique si `src/` ou `relay/` change |
| `python3 tests/releve.py` | le contrôle d'un relevé attrape les pannes connues | après avoir modifié `tools/verif_releve.py` |

`tests/harnais.js` charge le vrai code du site avec le profil de l'équipe. Tout nouveau test passe par lui.

`tests/notes.js` ne dit pas si une note est bonne. Il dit laquelle a changé : c'est Bastien qui juge.

## 5. Règles de qualité du code

- Une règle de draft = un seul endroit dans le code, avec en commentaire son pourquoi et la version.
- Un commentaire faux est pire que pas de commentaire : on le corrige avec le code.
- On supprime le code qui ne sert plus. Git garde l'historique.
- Pas de réglage ni d'option « au cas où ».
- `src/engine.js` ne touche jamais à l'affichage.
- Une erreur qui s'est produite une fois devient un cas dans `tests/cas.js` (calcul) ou un contrôle dans `tests/controle.js` (fichiers, docs).
