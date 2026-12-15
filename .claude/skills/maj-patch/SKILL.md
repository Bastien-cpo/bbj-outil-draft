---
name: maj-patch
description: Mettre à jour les données de l'outil de draft BBJ après un patch LoL (méta solo Q, matchups, synergies, effet du patch, builds, titre).
---

# Mise à jour après un patch

À faire 4-5 jours après la sortie d'un patch (assez de games). Étape 2 de la feuille de route : à automatiser dans `tools/maj_patch.py` + tâche planifiée ; en attendant, procédure manuelle ci-dessous. **Ne jamais lire un fichier `gen*.js` en entier** : remplacer les blocs par script.

## Où vivent les données (et leur source)
| Donnée | Fichier / constante | Source |
|---|---|---|
| Titre du patch affiché | `src/template.html` (« · patch 26.xx ») | — |
| Patch en cours, buffs/nerfs | `src/data.js` `PATCH_NEXT` | patch notes |
| Effet réel des patchs depuis le pro | `src/data.js` `PATCHES_SINCE_PRO`, `SINCE_PRO_WR_RAW` | WR solo Q avant/après (lolalytics D+) |
| Méta solo Q (WR, pick, ban par rôle) | `src/meta.js` `OPGG_META_RAW` | lolalytics Diamant+, 30 jours |
| Matchups Δ2 | `src/gen4.js` `LOLA_RAW` | lolalytics Diamant+ |
| Synergies | `src/gen3.js` `SYN_DP_RAW` ; duos bot `src/genbot.js` | lolalytics D+ (Normalised Synergy Delta) |
| Profils de dégâts | `src/gen3.js` `DMG_RAW` | lolalytics D+ (dernier relevé 03/12) |
| Builds de base | `src/builds.js` `BUILD_BASE`, `BUILD_PATCH` | OP.GG |
| Solo Q de nos joueurs | `src/meta.js` `OUR_SOLOQ` | op.gg (tous leurs comptes) |

État au 15/12 : gen4/gen2 26.22, gen.js 26.21, méta/builds 26.23, titre « 26.23 » ; patch 26.24 appliqué via `PATCH_NEXT` depuis le 09/12.

## Procédure
1. Patch notes : remplir `PATCH_NEXT` (v, date, buff, nerf).
2. Relever les sources (navigateur intégré, lecture de texte), écrire un manifeste en tête de chaque bloc remplacé : source, rang, patch, date.
3. Remplacer les blocs par script Python (format identique à l'existant, vérifier avec `head -c 300`).
4. Ne jamais affaiblir les matchups ; signaler à Bastien les écarts suspects (champion qui bouge de plus de 3 pts, échantillon faible).
5. Mettre à jour le titre du patch, entrée de changelog, `tools/release.sh "Patch 26.xx : données"`.
