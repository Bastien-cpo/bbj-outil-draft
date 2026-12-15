---
name: prepa-adverse
description: Préparer un adversaire BBJ quand Bastien envoie un multi op.gg (ou des pseudos) — relevé solo Q, « vs » des 5 mains, team.json, push.
---

# Préparation adverse (multi op.gg)

Le lien multi = scrim ou match confirmé, parfois 30 min avant : aller vite, **publier sans demander**. Coût cible : ~11 appels navigateur par joueur, **aucune capture d'écran** sauf blocage. Navigateur intégré du PC de Bastien (`Claude_Browser`), refuser les cookies, jamais de CAPTCHA.

## 1. Profils (1 lecture)
Ouvrir le lien multisearch, **une** lecture de texte (`get_page_text`) → pour chaque joueur : rôle, rang actuel, pic (saisons passées), victoires/défaites.
- Compte avec moins de ~80 games sur la saison → aller chercher ses saisons précédentes et ses comptes secondaires.
- Rôles : si le multi n'est pas dans l'ordre top→support, déduire le rôle des champions joués ; un 6e joueur possible = le signaler.

## 2. Champions + « vs » des 5 mains (décision du 15/12 : 5 mains, toujours)
Par joueur, ouvrir `https://op.gg/fr/lol/summoners/euw/<Pseudo>-<TAG>/champions`, puis `tools/opgg-extract.js` via `javascript_tool` (remplacer la 1re ligne) :
1. `K=1, FW=<largeur du coordinate frame, 800 en général>` → renvoie [x, y] → **clic réel** dessus (`computer left_click`).
2. Recommencer K=2 … K=5 (un champion se déplie à la fois).
3. `K=0` → texte final : « Champ games wr kda; … » (25 max) + lignes « vs Champ: Adv games wr, … ».
→ 11 appels par joueur. Copier la sortie telle quelle dans le fichier de l'étape 3.

## 3. Construire la préparation
Écrire `/tmp/prep.txt` (format en tête de `tools/prep_build.py`) :
```
opponent: Nom adverse
link: <lien multisearch>
@T Pseudo#TAG | Maître 73 LP | Maître 170 LP | 384 371
note: une phrase
<ligne K=0 des champions>
vs Champ: Adv 8 63, Adv 8 25
```
Puis `python3 tools/prep_build.py /tmp/prep.txt` → met à jour `team.json["prep"]` (et sa date `at`) et signale les noms de champions inconnus du moteur (les corriger dans le fichier, relancer). Ignorer `/tmp/prep_db.json` (ancienne page artifact, abandonnée).

## 4. Notes (une phrase par joueur)
Main, style, faiblesse chiffrée ; jamais le pseudo d'un des nôtres. Flex au format « Karma (mid) ». Un champion sans game en solo Q ne sort quasi jamais : ni ban ni prédiction dessus.

## 5. Publier
`tools/release.sh "Préparation : <adversaire>"` (tests 50 ; `N=300` avant un match officiel). Le site est à jour en 1-2 min.

## 6. Réponse à Bastien
« C'est en ligne. » — rien d'autre, sauf une alerte bloquante en une ligne (compte introuvable, rôle incertain, 6e joueur). Bastien analyse lui-même les fiches.
