---
name: maj-patch
description: Mettre à jour les données de l'outil de draft BBJ après un patch LoL (méta solo Q, matchups, synergies, effet du patch, builds, titre).
---

# Mise à jour après un patch (« Relais BBJ maj patch »)

À faire 4-5 jours après la sortie d'un patch. Coût cible : ~6 appels navigateur, aucune capture d'écran, aucune donnée brute dans la conversation. **Ne jamais lire un fichier `gen*.js` en entier.**

## Choix validés (15/12)
- Méta (WR recentré, pick, ban) et évolution depuis les Worlds : **patch en cours seul** (le nouveau patch est la référence).
- Matchups (Δ2), synergies et counters entre postes : **Émeraude+** (décision du 26/12 ; méta et winrates restent en Diamant+), **30 derniers jours** (dont le patch en cours). Le Δ2 retire la force générale du champion, donc l'effet du patch ; le patch seul diviserait le volume par 2 (règle : ne jamais affaiblir les matchups).
- Seuils : méta pick ≥ 0,3 % ; matchups ≥ 100 games, même proches de 50 %, non lissés ; synergies × n/(n+300), ≥ 300 games, même neutres ; counters entre postes ≥ 300 games, même neutres ; duos bot ≥ 1 000 games. Tous en tête de `tools/maj_patch.py`.

## Procédure
1. `git pull --rebase`. Patch notes : noter tous les buffs/nerfs de la Faille, leur taille (1 petit, 2 net, `~` refonte) et le poste visé s'il est seul touché.
2. Panneau navigateur de l'application Claude : ouvrir `https://lolalytics.com/lol/aatrox/build/?tier=diamond_plus`.
3. Dans `tools/lola-collect.js`, mettre à jour `PATCH` (numérotation lolalytics : 16.xx en 2026, vérifier le titre de la page) et, si nouveaux champions, `SLUG` (numéro Riot → nom lolalytics). Exécuter le fichier **sans les lignes de commentaire** dans cette page (≈ 1 130 requêtes, 3-5 min). Il renvoie le nombre d'échecs (doit être 0) et déclenche le téléchargement de `lola-emeraude-<patch>-30j.txt` (~2 Mo).
4. Demander à Bastien de cliquer sur Enregistrer (Téléchargements), puis utiliser le fichier dans `C:\Users\basti\Downloads`. Ne jamais l'afficher dans la conversation.
5. `gzip -c <fichier> > archive/sources/lola-emeraude-<patch>-30j.txt.gz` puis `python3 tools/maj_patch.py <fichier> 26.xx AAAA-MM-JJ` → remplace méta, matchups, synergies, duos bot, évolution depuis les Worlds (manifeste en tête de chaque bloc) et affiche les volumes avant/après. Volumes attendus : ~17 000 matchups, ~34 500 synergies, ~1 400 duos bot, ~26 500 counters entre postes ; signaler les écarts de méta > 3 pts.
   **Le script contrôle d'abord le relevé (`tools/verif_releve.py`) et n'écrit rien s'il voit une anomalie** : relevé incomplet, mauvais niveau, valeur impossible, volume à ±20 %, duel contradictoire vu des deux côtés, champion anormal, mouvement trop grand pour être du hasard, lissage à revoir. Relire chaque duel cité sur lolalytics. Erreur de relevé : le refaire. Vrai changement (refonte, buff, début de saison) : l'expliquer à Bastien, puis relancer avec `FORCE=1`. Ne jamais élargir un seuil pour faire passer un relevé.
6. `src/data.js` : ajouter le patch à la fin de `PATCH_LOG` (sert à nos anciens résultats et au score pro), vider `PATCH_NEXT` (buff/nerf "") — sinon le patch est compté deux fois. `src/ui.js` (carte Sources, `grep -n "Sources</h3>"`) : patch et date. `src/template.html` : « vX.Y · patch 26.xx ».
7. Non relevés automatiquement : profils de dégâts `DMG_RAW` (relevé du 03/12, stables) et builds `BUILD_BASE` (OP.GG 26.23, refonte = étape 7). Les refaire seulement si Bastien le demande.
   Winrates selon la durée (`src/duree.js`) : tous les 2 patchs, même page, exécuter `tools/duree-collect.js`, coller le résultat dans `DUREE_RAW` et changer la date.
8. Entrée de changelog, volumes et date dans `docs/CONTEXTE.md` §8, `node tools/compare.js <ancienne version>` pour montrer à Bastien ce qui bouge, puis après son accord `node tests/notes.js --maj` (les notes bougent forcément), `tools/release.sh "Patch 26.xx : données"`.
9. Rappel : créer une tâche planifiée ponctuelle (un simple rappel, aucune mise à jour automatique) 5 jours après la date prévue du patch suivant (calendrier Riot), qui vérifie la date réelle et dit à Bastien d'écrire « Relais BBJ maj patch ».
