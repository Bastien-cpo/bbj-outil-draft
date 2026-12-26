# Compos types, bandeau et compos à travailler (22-23/12/2026)

Demande de Bastien : savoir à l'avance quoi jouer, d'après ce qui nous réussit, puis adapter aux bans. Meilleure compo en G1. La Préparation ne montre plus qu'un seul plan, pour la prochaine game ; ce qui suit explique d'où viennent les compos (`src/compos.js`, `tools/compos.js`).

## Mesuré sur nos 85 games (30 séries)
- Bleu 29-23, rouge 22-11 (écart non significatif). G1 17-13, G2 17-13, G3 17-5.
- 60 dernières games : aucun champion inédit pour son joueur 23-7 (77 %), au moins un inédit 14-15 (48 %). Test exact p = 0,03, plusieurs critères essayés : solide mais pas prouvé. Vrai en bleu (15-5 contre 8-7) et en rouge (8-2 contre 7-8). G3 sans inédit 9-0.
- « Valeurs sûres » (2+ games, 60 % et plus AVANT la game) : 3 ou plus 16-7, moins de 3 22-15. Sens attendu, trop peu pour conclure.
- 0 faiblesse de compo 31-15, 2 faiblesses 7-8. Tristana ou Jinx 18-4, autres ADC 33-30. Engage + teamfight 19-10.
- Syndra 2-6, Sivir 2-5, Yunara 0-3, Ashe 2-4 : à éviter en compétition, peu de games.
- L'ordre de draft et les bans sont connus sur 50 games avec résultat : `archive/sources/bbj-drafts-2026.json` contient 44 drafts Drafter (40 retrouvées dans la base, 4 de mai sans résultat). Bilan des 50 : 30-20.
- Ouvertures, bleu : Jinx 3-0, Tristana 2-0, Wukong 2-1, Lee Sin 1-2. Picks 2-3 bleus : Lulu 4-0, Viktor 3-0, Corki 2-3. Deux premiers picks rouges : Tristana 4-0, Vi 3-1.
- Parmi nos 3 premiers picks : Tristana 8-1, Jinx 6-1, Wukong 5-1, Lulu 5-2, Viktor 4-1, Jarvan IV 3-0 ; Lee Sin 3-5, Syndra 2-4, Akali 0-3.
- 85 games, 85 compos différentes. Au mieux 4 champions communs, une seule fois : Vi, Orianna, Corki, Swain (17/09 et 22/09).
- Ordre et bans de l'archive : NE PAS les ajouter aux notes (double compte de notre historique, décision du 23/12). Le champ `draft` de l'archive sert à l'affichage et au rejeu, les notes lisent `actions`.

## Côté chez les pros 2026
Bleu 53,3 % ±0,9, équipes proches 51,5 ±1,4. Garder ou changer de côté après une défaite : aucun effet.

## Compos types (3e version, 23/12)
1re version (winrates seuls) et 2e (synergies solo Q et pro surtout) refusées par Bastien. Méthode : plan de jeu, puis NOS games et habitudes, puis solo Q, un peu de pro.
- G1 Protéger Jinx (choix de Bastien, Lulu comprise) : Darius (K'Sante en remplaçant), Wukong, Viktor, Jinx, Lulu. 2 champions ou plus réunis chez nous : 12-1. Wukong + Lulu 3-0 chez nous, mais −0,8 en solo Q. Bleu : Lulu → Wukong + Viktor → Jinx + top. Rouge : Wukong + Lulu → Viktor → Jinx → top. Seul ban changé par une compo : Jarvan IV, à la place du moins utile des 3 premiers.
- G2 Engage : Trundle, Jarvan IV, Anivia, Tristana, Nautilus. 7-2 ; gagné le 10/08 et le 19/11 avec 4 des 5. Bleu : Jarvan IV → Anivia + Nautilus → Tristana + top. Rouge : Jarvan IV + Nautilus → Tristana → Anivia → top.
- G3 Teamfight : Ornn, Lee Sin, Sylas, Ezreal, Leona. 5-2. Bleu : Lee Sin → Ezreal + Leona → Ornn + Sylas. Rouge : Ezreal + Leona → Lee Sin → Ornn → Sylas.
Bilans flatteurs : les compos ont été choisies en regardant ces mêmes games. Chez les pros, la synergie seule n'annonce pas la victoire.

## Bandeau de compos en draft (`compoIdeas`, validé par Bastien)
Compos parties de nos 51 victoires, 7 au plus, la plus forte d'abord, un champion 3 fois au plus. Réparées selon bans, picks et fearless. Score `compoVal`, séparé des notes. Il ignore l'adversaire et disparaît dès notre 3e pick.
- Doublon mesuré sur nos 16 drafts (1re compo contre 1er score du même rôle) : 19 % avant nos picks, 22 % après 1, 15 % après 2, 38 % après 3.
- Victoires contenant nos picks, sur nos 16 drafts complètes : après 2 picks, 9 drafts en ont encore ; après 3, 2 ; après 4, aucune.
- En game 3, le bandeau complète avec 2 ou 3 champions jamais joués ensemble, sans le signaler (option non faite : pointillés).
- Olaf top punit Jinx plus que Jarvan IV dans les données (2,4 contre 1,7) : signalé à Bastien, sans réponse.

## Compos à travailler en scrim (T31, v4.12, validées par Bastien)
Bouton en haut de la Préparation, fermé par défaut. Aucune note, aucun ban touché.
- 1re version (Zaahen, Xin Zhao, Ryze, Ashe, Seraphine) refusée : 5 tests à la fois, trop de pro, Xin Zhao + Ryze à 47 % sur 342 games pro.
- Méthode : 2 ou 3 tests, le reste solide (S ou A, 5 games et 60 % ou plus en équipe) avec des duos déjà gagnants chez nous. Test = 5 games au plus en équipe et 50,7 % ou plus en solo Q du patch, ou bien présent en solo Q et en pro. Ambessa : exception, choix de Bastien (48,1 % en solo Q).
- Top et jungle : Malphite et Nocturne testent ; Annie, Tristana, Lulu solides (duos 6-0). Nocturne + Lulu 58 % (124 games pro), Nocturne + Annie 58 % (65).
- Mid et ADC : Twisted Fate et Zeri testent ; Trundle, Jarvan IV, Nautilus solides (duos 5-0). Aucune preuve pro ; peu de protection.
- Top, jungle et support : Ambessa, Rammus, Seraphine testent ; Annie, Tristana solides (2-0). Ambessa + Seraphine 60 % (124), Annie + Seraphine 57 % (77). Ambessa + Tristana 44 % (36).
- Remplaçants des champions souvent bannis : Nocturne → Sion, Tristana → Jinx, Twisted Fate → Swain.
- Limites : bases sur 1 à 3 games par duo ; niveau des équipes pro non retiré. À revoir au patch 27.1, avec les résultats en scrim (aucun encore).

## Pistes gardées
Usure fearless des adversaires, résumé de 3 lignes, picks peu joués mais forts bien visibles (à essayer en scrim d'abord).
