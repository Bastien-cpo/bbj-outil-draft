---
name: prepa-adverse
description: Préparer un adversaire BBJ quand Bastien envoie un multi op.gg (ou des pseudos) — complément API Riot lancé en parallèle, relevé op.gg, team.json, push.
---

# Préparation adverse (multi op.gg)

Le lien multi = scrim ou match confirmé, parfois 30 min avant : aller vite, **publier sans demander**. Coût cible : ~11 appels navigateur par joueur, **aucune capture d'écran** sauf blocage. Panneau navigateur de l'application Claude, refuser les cookies, jamais de CAPTCHA.

## 0. Lancer le complément API Riot (en premier, il tourne pendant op.gg)
Avec `gh workflow run riot.yml` si `gh` est connecté, sinon dans le panneau navigateur : `https://github.com/Bastien-cpo/bbj-outil-draft/actions/workflows/riot.yml` → « Run workflow » → mode `complement`, joueurs = le lien multi op.gg (ou `T:Pseudo#TAG,…`) → bouton vert. ≈ 11 min pour 5 joueurs. Il écrit le fichier `prep-api.json` (dossier `db/riot`, créé par la tâche) : « vs » des 10 champions les plus joués, forme récente (30 j), duos, parties Clash / Flex jouées ensemble. **L'API ne remplace pas op.gg** (saison, saisons passées, pic) : décision du 25/12.

## 1. Profils (1 lecture)
Ouvrir le lien multisearch, **une** lecture du texte de la page → pour chaque joueur : rôle, rang actuel, pic (saisons passées), victoires/défaites.
- Compte avec moins de ~80 games sur la saison → aller chercher ses saisons précédentes et ses comptes secondaires.
- Rôles : si le multi n'est pas dans l'ordre top→support, déduire le rôle des champions joués ; un 6e joueur possible = le signaler.

## 2. Champions (les « vs » viennent de l'API)
Par joueur, ouvrir `https://op.gg/fr/lol/summoners/euw/<Pseudo>-<TAG>/champions`, puis `tools/opgg-extract.js` dans la page avec **`K=0` directement** → « Champ games wr kda; … » (25 max). 2 appels par joueur.
- Seulement si le complément API a échoué : les « vs » op.gg comme avant (K=1 → clic réel → … → K=5 → K=0, 11 appels).

## 3. Construire la préparation
Écrire `prep.txt` à la racine (ignoré par Git) (format en tête de `tools/prep_build.py`) :
```
opponent: Nom adverse
link: <lien multisearch>
@T Pseudo#TAG | Maître 73 LP | Maître 170 LP | 384 371
note: une phrase
<ligne K=0 des champions>
vs Champ: Adv 8 63, Adv 8 25
```
Avant : `git pull --rebase` pour récupérer le fichier `prep-api.json` (dossier `db/riot`, créé par la tâche) (attendre la fin de la tâche, pastille verte ; s'il manque, publier sans et refaire cette étape quand il arrive). Puis `python3 tools/prep_build.py prep.txt` (fusionne le complément s'il a moins de 24 h et les mêmes pseudos ; il l'annonce) → met à jour `team.json["prep"]` (et sa date `at`) et signale les noms de champions inconnus du moteur (les corriger dans le fichier, relancer).

## 4. Notes (une phrase par joueur)
Main, style, faiblesse chiffrée ; jamais le pseudo d'un des nôtres. Flex au format « Karma (mid) ». Un champion sans game en solo Q ne sort quasi jamais : ni ban ni prédiction dessus.

## 5. Publier
`tools/release.sh "Préparation : <adversaire>"` (tests 50 ; `N=300` avant un match officiel). Le site est à jour en 1-2 min.

## 6. Réponse à Bastien
« C'est en ligne. » — rien d'autre, sauf une alerte bloquante en une ligne (compte introuvable, rôle incertain, 6e joueur). Bastien analyse lui-même les fiches.
