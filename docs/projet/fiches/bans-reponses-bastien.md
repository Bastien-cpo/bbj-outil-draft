# Bans : les réponses de Bastien aux 6 situations (24/12)

| # | Situation | Bastien | Outil d'alors | Calcul réglé après ses réponses |
|---|---|---|---|---|
| 1 | Top OTP atypique | Illaoi, Ahri, Lee Sin | Illaoi, Nautilus, Kai'Sa | Illaoi, Ahri, Jinx |
| 2 | Mid OTP Azir, jungle Ekko | Ekko, Azir, Draven | Draven, Azir, Rakan | Draven, Azir, Ekko |
| 3 | Pools larges | Ambessa, Taliyah, Rell | Rell, Nautilus, Jhin | Ambessa, Jhin, Rumble |
| 4 | Twitch + Lulu, OTP Shaco | Lulu, Twitch, Sylas | Twitch, Shaco, Jinx | Shaco, Twitch, Lulu |
| 5 | Phase 2 de la 1 | Ahri, Garen | Ahri, Galio | Ahri, Garen |
| 6 | Phase 2 de la 4 | Akali, Shen | Akali, Shen | Akali, Shen |

Accord avec lui, sur 16 bans : ancien outil 8 (12 dans les 6 premiers) ; nouveau calcul **avant** ses réponses 12 (14) ; après ajout du critère « polyvalent » 12 (16, mais réglé sur ces mêmes réponses). Version finale (v4.24) : 13.
Vrais bans de G1 (15) : ancien 10, nouveau 9, puis 10 en v4.24. L'équipe suivait l'ancien outil, donc ce chiffre l'avantage.

## Ses critères
- OTP : gros écart de games avec le 2e. Le winrate compte peu quand les games sont nombreuses.
- Le plus joué : 11 de ses 12 bans de phase 1 sont le n°1 du joueur.
- Champion jouable dans presque toute compo (Ahri, Lee Sin, Ambessa).
- Couper un duo ET son remplaçant (Lulu + Twitch, sinon Kog'Maw). Testé : n'améliore pas l'accord.
- Shaco : pas un personnage d'équipe, une game au pire. Aucune stat ne l'isole : Illaoi, Ekko jungle, Draven, Twitch et Garen, qu'il bannit, ne sont pas joués non plus en pro à ces postes.
- Éviter de bannir nos champions (Nocturne, Jarvan IV, Ornn). Mais 7 de ses 16 bans sont S ou A chez nous (Ahri ×2, Lee Sin, Lulu, Garen, Sylas, Akali) : éclairci le 24/12, voir `DECISIONS.md` (« Bannir un de nos champions dépend du joueur »).
- Phase 2 : ne pas bannir ce qu'on peut prendre en blind ou contrer (Ornn).

## Vérification (v4.24)
| Critère | Données | Dans le calcul |
|---|---|---|
| Jouable partout = méta | pas de lien avec notre nombre de plans (corrélation ≈ 0) | remplacé par la présence solo Q et pro |
| Shaco pas un champion d'équipe | 18 games pro sur 12 781 (Draven 96, Garen 69, Illaoi 44, Twitch 40) | gain réduit sous 60 games pro, surtout en jungle |
| Ne pas gêner un joueur au pool court | tier lists | coût du ban partagé sur ses S et A : plus cher au top et à l'ADC qu'au mid |
| Lulu avant Twitch | — | sort tout seul du calcul |

104 picks adverses en phase 2, présents dans nos 2 / 4 / 8 premiers bans : ancien 9 / 13 / 18, nouveau 7 / 16 / 22 (pas net). Poids choisis, non mesurés : `BAN_META`, `BAN_OWN`, `PRO_LOW`, `LV_K`.
