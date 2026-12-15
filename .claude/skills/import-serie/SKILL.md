---
name: import-serie
description: Vérifier ou dépanner l'import d'une série BBJ (« Fin de série » → « Importer les series.bat ») dans team.json et db/raw.
---

# Import d'une série

## Ce que fait Bastien (rien à faire côté Claude si tout va bien)
1. Client LoL ouvert → bouton « Fin de série » sur le site (Firefox) → `bbj-serie-<id>.json` dans Téléchargements.
2. Double-clic sur `Importer les series.bat` (`C:\Users\basti\Desktop\Perso\BBJ`). Le script relie chaque draft à la partie perso dont les **10 champions** sont identiques (7 derniers jours), charge `/lol-match-history/v1/games/<id>`, pousse la série + stats (bloc `x`, timeline v2) dans `team.json` et les bruts dans `db/raw/` sur GitHub, puis déplace le fichier dans `series-importees/`.

## Vérifier qu'une série est importée
Dans le dépôt, **pas** dans Téléchargements (le fichier en est déplacé après import) :
```
git pull --rebase -q origin main
git log --oneline -8 | grep -i "Historique : serie vs\|Brut"
python3 -c "import json;[print(s['date'],s.get('opponent'),len(s['games']),[g.get('result') for g in s['games']],all('stats' in g for g in s['games'])) for s in json.load(open('team.json'))['history']['series'][:3]]"
```
Une game sans `stats` = partie non trouvée dans l'historique du client.

## En cas d'échec
1. Lire `log.txt` sur le PC (remote-devices : demander l'accès au dossier BBJ si besoin, `device_stage_files` puis lire la fin du fichier). **Ne jamais ouvrir `github-token.txt`.**
2. Causes connues :
   - « pas encore importee » : parties pas encore dans l'historique du client → relancer plus tard, client ouvert.
   - fichier de plus de 7 jours → déplacé en `expire-*` dans `series-importees/` : l'importer à la main en relançant `bbj-export.ps1 -Fichier <chemin>` (Bastien le lance).
   - 10 champions différents (remplaçant, erreur de saisie dans la draft) → corriger la série dans le JSON puis relancer.
   - Victoire/Défaite oubliée → la corriger dans `team.json` (`history.series[i].games[j].result`) et `tools/release.sh "Historique : correction résultat"`.
3. Les copies de référence des scripts sont dans `scripts/` ; toute modification doit être recopiée par Bastien sur son PC.

## Format
Voir `db/README.md` (format d'une série, événements de timeline, seuil de bascule vers une archive à ~150 games).
