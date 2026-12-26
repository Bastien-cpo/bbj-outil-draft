# Historique des versions — BBJ Outil Draft

Chaque version résume ce qui a été ajouté ou changé concrètement. Les points marqués « à revoir » sont des choix discutables à rediscuter en équipe.

## v4.59 (26/12)
Duels, synergies et counters entre postes passent en Émeraude+ (2,2 fois plus de parties). Méta et winrates restent en Diamant+. Les notes de picks, les bans et l'adversaire auto changent.
- Relevé contrôlé ligne par ligne. Sur 12 781 games pro, il prédit un peu mieux que le Diamant+ ; gain petit.
- Counters entre postes : les écarts sous 0,5 point comptent aussi, au lieu de zéro.
- Le n° 1 change 148 fois sur 743 conseils de nos drafts, note du n° 1 : 1 point en moyenne, 10 au plus. Bans : premier conseil changé 84 fois sur 250 ; adversaire auto : 21 choix sur 70.
- Mise à jour de patch : un relevé anormal est refusé, avec les duels à relire.
- À revoir : dans la draft du 17/11, Malphite prend 6 points d'avance sur Ornn (1 avant).

## v4.58 (26/12)
Duels et synergies peu joués : ils pèsent moins, selon le poste. Les notes de picks, les bans et l'adversaire auto changent.
- Le n° 1 change 86 fois sur 743 conseils de nos drafts ; « Synergie avec » sur le n° 1 passe de 100 à 69, « Counter » de 159 à 142.
- Bans : le premier conseil change 35 fois sur 250 ; adversaire auto : 23 choix sur 70.
- Sur les games pro, les points affichés collent mieux à la réalité ; gain sur la victoire petit.
- Conseils triés par la note affichée.
- À revoir : des tops notés à l'aveugle perdent trop (Zaahen) ; part « équipe » à 37 % aux picks 2-3 (repère : un tiers).

## v4.57 (26/12)
Première version après l'audit. Aucune note de pick, aucun ban et aucun choix de l'adversaire auto ne change.
- Drafter, côté : nom d'équipe inconnu, Blue et Red se cliquent même relié ; l'outil retient notre nom et suit les changements de côté.
- Drafter ne répond plus ou draft illisible : bouton « Passer en manuel », puis « Reprendre Drafter ».
- « Fin de série » demande un 2e clic ; « Partie suivante » disparaît quand Drafter est relié.
- Deux fenêtres ouvertes : celle qui reçoit Drafter garde la main, sinon la plus récente. L'autre prévient et n'enregistre plus.
- Saisie manuelle des profils : ce qui n'est pas compris est signalé et rien n'est perdu. Bouton « Aucun ban ».
- Pourcentage de fin de draft : la maîtrise des champions est donnée à côté, hors calcul (54,6 → 50,8 en moyenne sur 13 games). « − » quand un critère est contre nous.
- « Côté à jouer » : la raison vient des lanes de cette draft. Une seule part de parties et toujours une raison par ban. « 1 game en équipe » sous un pick peu joué.

## v4.56 (26/12)
- Import : une draft avec un pick manqué (8 ou 9 champions) ne bloque plus toute la série (script `bbj-export.ps1` à recopier sur le PC) ; les games à moins de 8 picks ne sont plus envoyées.
- Historique : un nom ou un type de série corrigé à la main n'est plus annulé par la publication suivante (dans ce navigateur).

## v4.55 (26/12)
- Historique : cadran « L'outil voit-il juste ? » retiré (à reprendre quand on aura plus de games).

## v4.54 (26/12)
- Historique refait : winrate global, Blue / Red, or moyen à 15 min ; les 3 séries les plus récentes ouvertes (une game par ligne), les autres sur une ligne par mois ; après 15 minutes, rôles à 15 min, nos champions, leurs bans et ceux qui nous battent.
- Bouton « Simulation » sur les équipes dont on a les 5 fiches.
- Retirés de l'Historique : filtres scrim / compétition et par champion, premiers objectifs, champions qu'on bat.
- Champions grillés : deux petites rangées par poste au-delà de 10, ils ne passent plus sur « Nouvelle série » (écrans de plus de 1400 px).
- Fiche du 03/12 complétée (relevé op.gg du 26/12) : 20 champions au lieu de 10 à 13 sur la plupart des postes.

## v4.53 (26/12)
- Mot « Duo » sous un champion : seulement si le partenaire est déjà pické, plus pour un duo possible au pick suivant (les paires à droite le disent). Notes inchangées.
- Draft : un peu plus d'espace entre les lignes et les colonnes (écrans de 800 px de haut et plus).

## v4.52 (26/12)
- « Contre : … » dans la barre de la Draft : s'entraîner contre une équipe déjà affrontée (5 fiches) ou contre le bot pro / solo Q. La vraie préparation est mise de côté puis rendue intacte ; l'entraînement reste hors historique.
- Les prochaines séries gardent le rang, le pic, le bilan et le KDA des joueurs adverses.
- Emblèmes de rang à la place du mot (fiche, Préparation).
- Préparation : winrate collé aux games, en vert ou rouge ; légende allégée ; winrate qui passait sous la réponse corrigé (1600 px et moins).

## v4.51 (26/12)
- Adversaire auto : il joue toujours. En fin de série, quand ses champions principaux étaient tous grillés, il ne pickait plus ; il prend maintenant le reste de son pool, puis un pick courant au poste.
- Cercle rouge « Nous contre » : seulement contre notre pick du même poste, une fois qu'il est fait. Avant, une gêne sur un autre poste suffisait.
- Survol d'un pick adverse : seulement son duel contre notre pick du même poste.
- Survol d'un pick : « Comble : peu d'engage » et « Apporte : engage » disaient la même chose, seul « Comble » reste. Aucune note ne change.

## v4.50 (26/12)
- « Duo inhabituel » supprimé, texte et malus (jusqu'à −8) : la règle regardait quels ADC et supports sont pick ensemble en pro, pas s'ils gagnent (Lulu était pénalisée sans Yunara). Sur 12 781 games pro, ces champions gagnent autant que prévu avec un autre partenaire, et la synergie mesurée compte déjà le duo.
- Effet : Seraphine, Kalista, Ashe, Lucian, Milio et Lulu remontent, souvent d'un à trois points.

## v4.49 (26/12)
- Préparation refaite dans le style de la draft : trois bans à choisir, chacun avec ses preuves (pour le bannir, pour le laisser, ce qu'il joue sinon). Un ban validé monte en haut et le candidat suivant avance ; aux 3 bans, la place va aux joueurs et à l'idée de game.
- Leurs joueurs : games, winrate et notre meilleure réponse, champion par champion. Si rien n'est net, la meilleure de nos tier lists, cerclée de violet (peu jouée chez nous).
- Fiche d'un joueur : une seule liste du plus joué au moins joué, 12 champions puis « Afficher les autres ». « Il gagne avec » et « Il perd avec » dès 15 games. Déjà affronté : date, champion, V ou D, avec un lien vers la partie.
- Poste incertain signalé : op.gg mélange les postes. À partir de la prochaine préparation, les parties de l'API Riot servent à vérifier (aucun appel en plus).
- Aucune note ne change.

## v4.48 (25/12)
- Fin de draft : le carry à protéger ou à viser est un champion à distance (Jhin), plus un assassin comme Zed.

## v4.47 (25/12)
- Fin de draft refaite dans le style de la draft : « Plan de jeu », barre d'avantage sous les noms d'équipe (détail au survol), mêmes cartes de lanes, carries en vignettes, portraits dans les consignes. Même écran dans l'Historique.
- Carries : les 2 plus gros dégâts mesurés, ni support ni tank. Le 1er en dégâts est annoncé 79 % du temps, contre 66 % avant. « Early » ou « Late » seulement si c'est net.
- Côté à jouer : le bot, sauf top nettement favorable avec un bot sous 50 %. Botlane devant à 15 min : 72 % de victoires, 32 % sinon (85 games).
- Consignes : phrases vagues retirées ; une phase sans information sûre disparaît.
- Bans, game 2 et suivantes : l'encadré à part disparaît, une étiquette « G1 » marque nos bans précédents. Notes et bans conseillés inchangés.

## v4.46 (25/12)
- Critères « early » et « late » retirés de la note, des alertes et de l'analyse finale (moteur d'équipe et adversaire auto). Ils venaient de valeurs mises à la main et contredisaient les winrates par durée : Trundle perdait 6 points pour un « scaling limité » dans une compo plutôt late.
- Cinq versions du critère essayées sur 12 781 games pro, compos extrêmes comprises : aucune n'annonce la victoire. Les mots « Early » et « Late » restent sous la compo, pour savoir quand jouer.
- Effet sur nos drafts : 36 listes de picks sur 210, 1er conseil changé 3 fois, de −2 à +9 points ; 3 listes de bans sur 70 ; 1 choix de l'adversaire auto sur 70.

## v4.45 (25/12)
- Analyse de compo : la barre Early / Late disparaît. Le mot « Early » ou « Late » s'ajoute aux mots-clés seulement si c'est marquant (les 15 % de compos pro les plus nets de chaque côté).
- Dégâts d'un seul type (65 % ou plus), compo complète : contre nous, bandeau doré « Prendre de l'armure » (ou de la résistance magique) ; chez nous, « Trop d'AD » en rouge. Notes inchangées.

## v4.44 (25/12)
- Analyse de compo : les 4 jauges (Engage, Teamfight, Poke, Protection) deviennent des mots-clés centrés, 3 au plus. Un manque s'affiche en rouge, seulement s'il est réel. Sur 25 562 compos pro, aucune des 4 jauges n'avait d'effet net sur la victoire, et une barre basse passait pour un défaut. Notes inchangées.

## v4.43 (25/12)
- Bas de l'écran : 52 px laissés libres, la barre des tâches de Windows peut remonter sans cacher la recherche ni l'analyse de compo.
- Écart entre les 5 picks et l'analyse de compo. Numéros B1 à R5 retirés. Notes inchangées.

## v4.42 (25/12)
- Duels de lane réduits d'un tiers et calés en bas, avec un espace avant eux. Les vignettes de conseils ont une hauteur maximale : au dernier pick, elles ne s'étirent plus et le vide reste vide.
- « Compo » sous un champion remplacé par la vraie raison : « Peu d'engage », « Peu d'early », « Peu de late » ou « Teamfight bas ». Notes inchangées.

## v4.41 (25/12)
- Case en cours : éclat deux fois plus lent (2,8 s) et 15 % plus grand, un peu plus lumineux.
- Cercle rouge sur leurs picks probables : légende « Nous contre » à côté du poste ; cercle vert du bandeau « Compos » : « Déjà pris ». Tous les cadres de couleur de la draft ont maintenant leur explication à l'écran. Notes inchangées.

## v4.40 (25/12)
- Minuteur : le temps restant de Drafter s'affiche dans le bandeau « BBJ PICK », en rouge à 10 secondes ou moins. Le favori se met à jour tout seul, il suffit de recliquer dessus.
- Bandeau « Grillés » : les champions déjà joués dans la série, par poste, dès la game 2.
- Case en cours : éclat de lumière à deux coins opposés, avec les postes qu'il nous reste. Numéros B1 à R5 sur les cases.
- Un pick ou un ban validé s'affiche avec une animation d'une demi-seconde. Avant, tous les splash arts réapparaissaient à chaque pick : corrigé.
- Style des diffusions esport : vignettes collées, angles droits. Notes inchangées.

## v4.39 (25/12)
- « Craint Bard » sous un top ou un jungler disparaît : la crainte d'un champion d'un autre poste reste au survol seulement. Le mot reste quand le danger vient du même poste (Poppy top : « Craint Darius »).
- Cadres de couleur expliqués au-dessus des picks : vert « Bat leur poke » (ou engage, dive…), bleu « Manque engage ». Le cadre vert n'avait jamais eu de légende.
- Bans séparés des picks : encadré rouge sombre, ligne moins haute, puis titre « Nos prochains picks » avec un trait. Notes inchangées.

## v4.38 (25/12)
- Draft refaite en plein écran : les conseils sont des vignettes splash art (12 par poste, du meilleur à gauche au moins bon à droite), avec la note et le mot-clé, sans nom. Elles grandissent quand il reste moins de postes.
- Les cases de picks des deux équipes descendent jusqu'en bas, et les duels de lane sont agrandis avec les mêmes vignettes.
- Le ⚠ sous un champion est remplacé par sa raison : « Lane perdue », « Craint Diana », « Mauvais duo », « Trop tôt »… « Peu joué » est en gris, ce n'est pas un danger.
- « Compos » et « Confirmer » sur une même ligne, au même endroit toute la draft (bans compris). « Full A » réécrit « Full AD » ou « Full AP ». Écrans de moins de 1 400 × 800 : bulles d'avant. Notes inchangées.

## v4.37 (25/12)
- « Fin de série » n'est plus bloqué après l'adversaire auto : ce bouton ne sert qu'aux vraies séries, il enregistre et lance l'import. « Nouvelle série » continue d'ignorer les simulations. Notes inchangées.

## v4.36 (25/12)
- « Fin de série » lance l'import sur le PC (lien bbj-import://, à installer une fois avec « Installer import Fin de serie.bat ») : une seule passe, rien ne tourne en arrière-plan. Sans lien installé, « Importer les series » marche toujours à la main. Notes inchangées.

## v4.35 (25/12)
- Côté rouge, 4e pick : la phrase « Garde le … pour la fin » disparaît. Le poste à prendre passe en première ligne (étiquette « À prendre »), celui à garder en dernière (« À garder ») ; le détail chiffré est dans l'infobulle de l'étiquette. Notes inchangées.
- Manques de compo : « Il manque à notre … → en bleu (hors pool compris) » devient un rond bleu « Manque dive » par manque ; l'explication passe dans l'infobulle.
- « Counter » sous un pick : seulement s'il bat son vis-à-vis direct quand celui-ci est connu. Sinon le duel croisé (ex. ADC contre leur support) peut l'afficher. Le calcul garde tous les duels.
- Hors pool jamais joué en pro à ce rôle (< 10 games) : sa méta, venue du solo Q seul, est tirée à moitié vers le neutre (ex. Katarina ADC 92 → 91).

## v4.34 (25/12)
- Simulations hors historique : une série où l'adversaire auto a joué n'est jamais archivée. « Nouvelle série » l'efface, « Fin de série » est bloqué. Elles faussaient les stats d'équipe (et donc les notes). Notes inchangées.

## v4.33 (25/12)
24 listes de picks sur 210, 24 listes de bans sur 70 et 5 choix de l'adversaire auto sur 70 changent.
- Synergies : chacune ne compte plus qu'une fois. Les duos pros recevaient un bonus en plus de leur mesure, et 21 combos écrits à la main pesaient la moitié malgré des milliers de games mesurées. Bonus des duos de l'équipe divisé par deux. Ex. Jarvan IV avec Orianna, 93 → 86. À revoir : le bonus d'équipe, sur peu de games.
- Un pick qui craint nettement leurs autres picks (2 points ou plus) s'arrête à 89. Taliyah n'est plus une proie facile pour Jarvan IV.
- Bans 4-5 : leurs picks probables, 5 par rôle, sur une seule ligne de priorité. Un champion battu par nos S-tiers n'est plus prioritaire ; il le redevient s'ils bannissent notre réponse. À revoir : les dosages, choisis et non mesurés.
- Bans 4-5 : un pick qui les enferme en AP ou en AD, même avec leur meilleur rééquilibrage, perd de l'intérêt à être banni.
- 6 picks probables par joueur adverse au lieu de 5, jamais hors de son pool.
- Cadre animé autour du tour en cours. Early / Late toujours coloré, pâle si l'écart est faible.

## v4.32 (25/12)
Affichage seul, aucune note ne change.
- Draft : traits et titres de BBJ, du centre et de l'adversaire sur la même ligne. Barre de confirmation réduite et centrée : Retour, champion choisi, Confirmer.
- Nos joueurs se choisissent dans la Préparation. Pendant la draft, seul un remplaçant s'affiche.
- Adversaire auto et Nouvelle série au centre. Options derrière un écrou : niveau et style en un clic, le menu se ferme en cliquant ailleurs.
- Tuto refait en 6 pages courtes, avec des exemples de l'écran. Corrigé : il donnait encore l'ancien poids de la synergie.

## v4.31 (24/12)
Affichage seul, aucune note ne change.
- Paires R1-R2 : nouveau calcul (nos champions S-A-B, chacun reste dans nos 5 meilleurs picks une fois l'autre pris), 3 paires sur une ligne. Elles restent visibles au moment de picker ; leurs notes n'apparaissent qu'après le first pick adverse, quand elles sont exactes. Après R1, la case suivante montre les meilleurs partenaires.
- First pick : 5 champions sur une ligne, visibles aussi au moment de picker.
- Profil de compo sous les picks, dès 3 picks : jauges Engage, Teamfight, Poke et Protection par rapport aux compos pro, partage Early / Late et AD / AP. Remplace les textes Forces, Manques, Plan et les phrases early / late.
- AD / AP vérifié sur les 26 équipes de nos games importées : 46 % d'AP prévu, 46 % réel, 6 points d'écart moyen par équipe.
- Icônes de famille retirées des picks. En-tête sur une ligne, avec le logo et nos couleurs.

## v4.30 (24/12)
- Bandeau « Duos » retiré. Sur nos 79 doubles picks, notre paire y figurait 6 fois. Suivre les notes donne déjà la meilleure paire 3 fois sur 4, et l'écart est petit sinon (1,5 point pour deux picks). Aucune note ne change : la synergie et les duos pro restent comptés dans chaque note.

## v4.29 (24/12)
- Correction : « BBJ » ne traîne plus en haut à gauche, il est revenu dans le titre à côté du logo (erreur d'affichage de la v4.27). Un test vérifie maintenant que rien ne sort de sa place sur l'écran de draft.

## v4.28 (24/12)
Affichage seul, aucune note ne change.
- Duels en draft : une barre part du milieu vers le gagnant, à la couleur de son équipe. Pleine à 5 points d'écart avec 50 %, elle grossit les petits écarts (0,6 point = un quart, 0,2 = à peine). Flèches retirées de « Gagnant » et « Perdant ».
- Carte Botlane : pas de barre pour le 2 contre 2, ses deux pourcentages ont la même taille de chaque côté du trait central.

## v4.27 (24/12)
Affichage seul, aucune note ne change.
- Duels en draft : ADC et support se rejoignent dans une carte « Botlane » dès que les 4 champions sont connus, avec le 2 contre 2 en tête et les deux duels dessous. Le titre du bloc est retiré.
- Couleurs des duels : elles disent seulement qui est qui, vert pour nous et violet pour eux, des deux côtés de la map. Qui gagne se lit au pourcentage en gros et en gras, et à « ▲ Gagnant » ou « ▼ Perdant » (pour nous) en blanc.

## v4.26 (24/12)
42 listes de picks bougent sur 210 (2,3 points en moyenne), 7 premiers conseils changent. Adversaire auto : 2 choix sur 70. Les dégâts touchent l'équipe et l'adversaire auto ; le reste, l'équipe seulement.
- Dégâts : plus aucun malus entre 35 et 60 % de dégâts magiques, puis un malus progressif (3 points à 33 %, 16 à 25 %). Avant, il partait dès qu'on s'éloignait de 50 %, alors que ces compos gagnent autant (12 781 games pro). Darius après Pantheon : 77 au lieu de 72.
- Bans : le niveau du joueur visé (LP et pic) compte pour un quart à un tiers. Un vrai OTP moins bien classé ne perd rien. Poids choisi, à revoir.
- Alerte « Craint X » d'un autre poste : seulement à partir de 2 points de winrate perdus au total.
- Cercle rouge sur leurs picks probables : dès 52 % (54 % avant).

## v4.25 (24/12)
Presque toutes les listes de picks bougent (209 sur 210), le plus souvent de 0 à 3 points ; 30 premiers conseils changent. Bans : 27 listes sur 70. Adversaire auto : 10 choix sur 70. Touche l'équipe et l'adversaire auto ; la Méta et « Confiance », l'équipe seulement.
- « 1er pick » : seulement si les pros prennent vraiment ce champion tôt à ce poste, les games récentes comptant plus. Avant, la solo Q remplaçait les games manquantes (Rammus, Blitzcrank, Braum, Kog'Maw, Smolder).
- Pas joué en pro = ni bonus ni malus. La Méta suit l'avis des pros selon leur nombre de games (moitié à 100, à revoir : choix, pas une mesure).
- « Sûr en blind » : part des games pro où le champion est pris avant son vis-à-vis, et ses counters par rapport à sa propre force. Être fort dans la méta ne compte plus.
- « Confiance » : 3 points au plus au lieu de 8, winrate et stats du joueur ; une game où les coéquipiers testaient compte moins.
- Poids des pros dans les écarts de note au 1er pick : 49 % (48 % avant). L'équilibre n'a pas bougé.

## v4.24 (24/12)
Aucune note de pick ne change. Bans 4-5 : 28 listes sur 70 changent, souvent l'ordre seul. Aucun choix de l'adversaire auto. Touche nos bans, dans la draft et la Préparation.
- Bans : nouveau calcul. Un ban vaut ce que l'adversaire perd en jouant son choix suivant : part de ses parties, force du moment, champion très méta, duel contre nos picks et nos réponses, synergie avec les siens.
- Un ban coûte plus quand le joueur de chez nous a peu de choix à son poste, et moins quand il en a beaucoup.
- Un OTP presque absent en pro pèse moins, surtout en jungle (Shaco). Poids à revoir : avis, pas une mesure.
- Le bandeau des compos disparaît dès notre 3e pick : « Les duels pour l'instant » prennent le relais.
- Étiquette « Protège » sur 12 champions, dans la draft et les fiches. Aucun effet sur les notes. Réception corrigée pour Rakan, Lux et Taliyah.

## v4.23 (24/12)
Notes : 18 lignes de picks sur 210 bougent, de 4 points au plus ; 0 ban ; 0 choix de l'adversaire auto. Touche l'équipe et l'adversaire auto.
- Compo : le manque de réception ne compte plus dans les notes ni dans le pourcentage final. Nos notes de réception sont peu fiables, et le besoin de l'ADC est déjà compté par sa synergie avec le support. L'étiquette reste affichée.
- Les autres manques (engage, early, scaling, teamfight) ont été vérifiés sur 12 781 games pro et gardent leur poids.

## v4.22 (24/12)
Notes : 28 lignes de picks sur 210 bougent, presque toutes de 4 points au plus ; 0 ban ; 3 choix de l'adversaire auto sur 70. Touche l'équipe et l'adversaire auto.
- Compo : le manque d'engage pèse plus (×1,5), le manque de réception moins (×0,5). Sur 12 781 games pro, le premier coûte environ 3 points de victoire (±3), le second n'a pas d'effet visible avec nos notes de réception. À revoir : ces notes (0 à 3 par champion) décrivent mal la réception. Les forces de compo sortent du pourcentage final.
- Côté rouge, au 4e pick : quel rôle garder pour la fin, avec les chiffres.
- Picks 4-5 : « Les duels pour l'instant », poste par poste, ADC et support compris, puis la botlane en 2v2.
- Préparation : raisons de chaque ban choisi, copiables pour l'équipe.
- Fiche adverse : un joueur déjà affronté est reconnu. Profils des 4 séries précédentes ajoutés, relevés après coup.
- Petits textes agrandis. `tools/secours.py` : copie de l'outil en un fichier, si le site tombe.

## v4.21
Aucune note, aucun ban et aucun choix de l'adversaire auto ne change sur les drafts de référence.
- Champion que l'outil ne connaît pas (sorti après le dernier patch chargé) : la draft continue et il est signalé. Avant, l'outil restait bloqué sur sa case jusqu'à la fin.
- Une erreur dans un bloc de conseils n'arrête plus l'écran de draft.
- Une sauvegarde abîmée dans le navigateur n'empêche plus l'outil de s'ouvrir.
- Fin de draft : le carry du début est le même partout. Picks 4-5 : un champion « hors pool » mal noté ne passe plus devant de meilleurs picks.
- Téléphone : le mot « Support » ne passe plus sous les portraits.

## v4.20 (24/12)
Aucune note de pick ne change.
- Bans 4-5 : un groupe par rôle encore ouvert chez l'adversaire, 4 bans par rôle s'il en reste 2, 3 par rôle s'il en reste 3 (cas d'un flex). Le numéro donne la priorité entre tous. Un duel à 50,4 % ne compte plus comme un vrai counter (défaut apparu en v4.18). Côté rouge, les champions auxquels nous avons peu de réponses montent.
- Mots-clés : « Counter » montre le winrate contre notre pick du même poste. « Punit notre jungle » devient « Gêne », et dans nos picks « Bon contre ».
- Adversaire auto : il ne dévoile plus un flex pour un duel presque à égalité.

## v4.19 (24/12)
Touche le moteur d'équipe, les bans et l'adversaire auto.
- Synergies solo Q : toutes comptées dès 300 games, même neutres (23 960 au lieu de 9 501).
- Synergies pro : elles pèsent selon leur nombre de games, à côté de la solo Q. Mesurée sur une moitié des 12 781 games pro, une synergie ne se retrouve pas dans l'autre (corrélation 0,03).

## v4.18 (24/12)
- Picks 4 et 5 : les notes utilisent toute l'échelle. Le meilleur conseil habituel vaut 88 (82 au 4e et 78 au 5e avant), un champion moyen de nos pools 55. Même ordre. Équipe seulement.
- Une lane perdante n'atteint plus 90. Équipe seulement.
- Tous les duels de lane comptent, même à moins d'un point de 50 % : 12 512 duels au lieu de 10 371. Équipe, adversaire auto et bans.
- Contre une compo tout AP ou tout AD : bonus progressif de 6 au plus au lieu de 4, atteint plus tôt contre l'AP. Équipe et adversaire auto.
- Infobulle : « Matchup gagnant » ou « Matchup perdant » avec le winrate, toujours en premier. L'anti-synergie affiche sa valeur. Fin de draft : « Léger avantage » au lieu de « Équilibré ».

## v4.17 (24/12)
Touche le moteur d'équipe et l'adversaire auto. Aucun ban ne change.
- Les forces de compo (« Early game », « Teamfight »…) ne comptent plus dans la note, les étiquettes restent affichées. Sur 12 781 games pro, une compo à 0 ou 4 forces gagne autant ; ce bonus touchait pourtant 33 % des notes, jusqu'à 11 points.
- Rakan sans Xayah, ou l'inverse : un seul malus de 8 au lieu de deux.
- Galio, Kassadin, Malphite, Rammus et Jax contre une compo tout AP ou tout AD : bonus progressif de 0 à 4, au lieu de 4 d'un coup.
- Mention « Exceptionnel » : aux picks 4-5, une compo sans faiblesse remplace « deux forces » comme preuve que le pick va avec les nôtres.

## v4.16 (24/12)
Touche le moteur d'équipe et l'adversaire auto. Aucun ban ne change.
- Faiblesses de compo (réception, engage, early, scaling, teamfight, dégâts d'un seul type) comptées progressivement dans la note, au lieu d'un malus entier dès le seuil. Les étiquettes affichées ne changent pas.
- Mesuré sur 12 781 games pro : le malus progressif suit les résultats au moins aussi bien que le seuil (1re division : −3,6 % ±2,2 par faiblesse, contre −2,8 % ±1,8). Toutes ligues : pas d'effet net, dans les deux cas.
- Effet : 39 listes de picks sur 210, 8 premiers conseils changés, −1 point en moyenne, −8 à +9 au plus. Adversaire auto : 4 choix sur 70.
- À revoir : l'analyse de fin de draft et les compos types comptent encore les faiblesses à l'unité.

## v4.15 (23/12)
Touche le moteur d'équipe et l'adversaire auto. Aucun ban ne change.
- Note de fin de partie vérifiée pour 160 champions sur 173 (13 ont trop peu de games mesurées). 12 corrigés d'un cran, parce que leur winrate selon la durée la contredit à tous leurs postes principaux. Montent : Milio, Rengar, Riven, Rumble (2 → 3), Annie, Vi (1 → 2), Shaco (0 → 1). Baissent : Irelia, Ziggs, Varus, Vel'Koz, Diana (2 → 1).
- Effet : 5 listes de picks sur 210, aucun premier conseil changé, Ziggs ADC perd 7 points dans une draft. Adversaire auto : 2 choix sur 70.
- À revoir : les notes de début de partie ne sont pas touchées, la même mesure compterait deux fois.

## v4.14 (23/12)
Touche le moteur d'équipe et l'adversaire auto, qui lisent la même fiche des champions. Aucun ban ne change.
- Force en fin de partie corrigée d'un cran pour 6 champions dont la note, remplie à la main, contredisait le winrate mesuré selon la durée (lolalytics, Diamant+, 30 jours) : Tryndamere, Anivia et Kog'Maw baissent (3 → 2) ; Rammus, Braum et Rakan montent (1 → 2).
- Effet : 9 listes de picks sur 210, aucun premier conseil changé. Le plus gros écart : Poppy et Trundle, +11 avec Braum dans une draft, parce que l'alerte « scaling limité » y était fausse. Adversaire auto : 2 choix sur 70.
- À revoir : cette alerte est un seuil, un petit changement peut donc coûter ou rendre 11 points d'un coup.

## v4.13 (23/12)
- Sion jungle : micro-patch du 16/12 pris en compte (dégâts du A sur les monstres 165 % → 125 %). Winrate de l'outil 55,0 → 52,5 %, relevé lolalytics Diamant+ des 7 derniers jours (27 035 games). Il perd 1 à 2 points dans nos conseils ; aucun 1er conseil, aucun ban et aucun choix de l'adversaire auto ne change sur les drafts de contrôle. Il reste le remplaçant de Nocturne.

## v4.12 (23/12)
Aucune note ne change, ni les bans, ni l'adversaire auto.
- « À travailler en scrim » : un remplaçant pour les champions souvent bannis contre nous sur nos 50 drafts connues. Nocturne (39 fois) → Sion, 55 % en solo Q ; Tristana (13) → Jinx, 8 victoires sur 10 en équipe ; Twisted Fate (8) → Swain, 2 victoires sur 2. Aucun des trois n'a été banni contre nous sur ces drafts.

## v4.11 (23/12)
Aucune note ne change, ni les bans, ni l'adversaire auto.
- « À travailler en scrim » refait : trois compos au lieu d'une, avec 2 ou 3 tests chacune. Les autres joueurs gardent des champions qui ont déjà gagné ensemble chez nous, pour ne pas juger un champion sur une compo où tout est nouveau.
- Les tests sont choisis d'abord sur la solo Q du patch, puis sur la présence pro : Malphite et Nocturne ; Twisted Fate et Zeri ; Ambessa, Rammus et Seraphine. Chaque poste teste au moins une fois.
- À revoir : Ambessa est un choix de confiance, son winrate solo Q est faible (48,1 %).

## v4.10 (23/12)
Aucune note ne change, ni les bans, ni l'adversaire auto.
- Préparation : bouton « À travailler en scrim ». Une compo de champions qu'on joue peu (5 games en équipe au plus) : Zaahen, Xin Zhao, Ryze, Ashe, Seraphine, avec l'ordre de pick par côté, les remplaçants, la façon de la jouer et ses preuves.
- Choisie parmi toutes les compos possibles avec ces champions : elle reste première en doublant le poids des synergies. Xin Zhao + Ashe + Seraphine : 61 % de victoires sur 240 games pro. À revoir : Zaahen, 6 games pro seulement avec ce trio.
- Aucun titulaire de nos trois compos types : elle reste jouable en fearless après elles. Elle remplace la version avec K'Sante et Annie, jamais affichée.
- Le plan de game ne peut plus piocher dans une compo encore à travailler.

## v4.9 (23/12)
Réglages tirés du rejeu de nos 50 drafts. Des notes changent dans nos conseils de picks. Les bans ne bougent pas ; l'adversaire auto n'est touché que par la mise à jour des données pro.
- Synergie : 40 % de poids en moins dans nos conseils. Elle pesait presque autant que la lane, pour un effet mesuré plus faible.
- Premiers picks pro : 8 202 games au lieu de 1 366, sans l'avantage du côté bleu.
- Nos anciens résultats suivent les patchs : une victoire avant un nerf, ou une défaite avant un buff, compte moins. 12 patchs relevés, de 26.13 à 26.24. L'ancienneté seule joue très peu (moitié en un an) et l'expérience d'un joueur ne baisse pas. À revoir : petit ou gros changement est un jugement.
- La liste des buffs et nerfs est unique : elle sert aussi au score pro, où Taric, Twisted Fate, Vel'Koz et Ivern manquaient.
- Leçons de nos scrims : 5 points de moins au plus sur un duel perdu à chaque fois avec la lane perdue (Ornn contre Olaf, Garen contre Gwen, Corki contre Ashe).
- Plus de bonus d'habitude : être souvent banni contre nous (Lee Sin, 6 points) ou souvent joué en réponse sans gagner ne rapporte plus rien. Seules les victoires comptent.
- Jarvan IV : 4 points de moins par carry adverse encore inconnu, plus rien dès qu'un carry sans dash est montré. À revoir : le montant est un choix.
- Top en blind : une alerte cite le vrai counter encore possible.
- Premier pick : l'ADC s'affiche avant la jungle.
- `tools/rejeu.js` : rejoue nos drafts et compare nos picks aux conseils.

## v4.8 (23/12)
Des notes changent : nos conseils de picks seulement. Les bans ne bougent pas.
- Réponse adverse : avant leur laner, un champion est jugé sur les counters que l'adversaire peut encore sortir (ni bannis, ni pris, ni grillés en fearless), selon le pool du joueur en face, sinon la méta. Affiché au survol : « Réponses probables ».
- Le −8 fixe du top est remplacé par un malus de 0 à 8 selon le vrai risque de la lane, pour tous les rôles.
- Méta pro comptée au bon poste : les 401 bans pro de Poppy ne gonflent plus sa note de top, où elle ne joue que 21 % du temps. Pareil pour tous les champions flex, sauf si nous les jouons ailleurs : nos parties comptent alors autant que les pros dès 5 games (Trundle top, Sion jungle, Swain support).
- Doublons retirés : ordre de pick pro (compté 3 fois au premier pick, maintenant 2), duos solo Q (comptés 2 fois), réponse au plan adverse (sans effet).
- Lane connue : 30 % de poids en plus. Bonus « premier pick de confiance » : 8 points au plus au lieu de 16. Bonus d'arguments progressifs, sans saut de 3 points.
- Anti-dash (Poppy, Janna) : bonus plus fort, 10 points contre 3 dashs. À revoir : le montant est un choix.
- Adversaire auto : sa note de blind ne dépend plus de l'ordre des calculs (1 pick sur 70 change dans nos drafts de référence).

## v4.7 (23/12)
Aucune note ne change.
- Historique : les bans contre nous portent sur 50 games au lieu de 16 (vraies drafts de l'archive). Séparés en 3 premiers bans et 2 derniers ; le pourcentage ne compte que les games où le champion était encore disponible en fearless.
- 37 games d'avant l'outil affichent leur vraie draft (ordre, bans) et le nom de l'adversaire.
- Plus de winrate par numéro de game ; premier sang, drake, tour et Baron passent en bas, pour info.
- Les games d'avant le 17/11 n'ont plus l'étiquette « Scrim » : le type n'était pas noté. Les filtres Scrims et Compétition ne les comptent pas.

## v4.6 (23/12)
Aucune note ne change.
- Fin de draft : les larves ne sont conseillées qu'avec un split-pusher (chez nous ou chez eux). « Ganks top, puis les larves » devient « ganks top ».
- Contre leur split-pusher : c'est un joueur avec TP qui répond, le top d'abord, puis le mid.

## v4.5 (23/12)
Aucune note ne change.
- Fin de draft avec un split-pusher : les larves restent la priorité en early ; le Héraut (15 min) passe en mid game, comme une aide possible.

## v4.4 (23/12)
Aucune note ne change.
- Fin de draft : les familles décident des consignes. Un split-pusher (Trundle, Fiora, Camille…) : larves et Héraut avant les drakes, side opposée à l'objectif, pas de 5 contre 5 tard. Idem pour le contrer chez eux. Dive, pick, poke et engage ont chacun leur consigne.
- « Qui gagne si la partie dure » vient des winrates mesurés selon la durée (lolalytics, 268 champions-rôles, avant 25 min et après 35 min), plus d'une échelle remplie à la main. Écart trop faible : l'outil ne dit rien. Les carries early et late s'en servent aussi.
- « D'où vient notre % » : seulement les critères qui font une différence, le plus important en premier. Phrases passe-partout retirées.

## v4.3 (23/12)
Aucune note ne change.
- Fin de draft : côté de la map à jouer, nos carries et les leurs (early et late), et des consignes qui nomment qui fait quoi. Les duels forts sont retirés.
- Lanes : chaque camp de son côté, son winrate dessous, et une barre qui penche vers celui qui gagne. Même seuil pour toutes : avant, un duel estimé à 52,3 % restait « Équilibré ».
- Le détail du pourcentage est visible, juste au-dessus d'une barre fixe : Victoire, Défaite, Partie suivante, Fin de série, Retour.

## v4.2 (23/12)
Aucune note ne change.
- Fin de draft refaite pour préparer la game : le pourcentage sur une ligne, comment on gagne, les lanes, un tableau early / mid / late avec des consignes par champion, puis les duels forts entre rôles. Synergies, attributs et liste des builds retirés ; le détail du pourcentage est replié.
- Plan de jeu recalculé : lane favorable dès 51,5 % (à 55 %, aucun conseil de lane ne s'affichait jamais).
- Confirmer et Retour ont leur propre barre, entre les bans et nos prochains picks, séparée de la liste des champions.
- Les 173 splash arts sont dans l'outil : plus besoin d'un site externe.

## v4.1 (23/12)
Aucune note ne change.
- Bilan de la prépa sous chaque série : leurs picks annoncés (5 champions les plus joués encore disponibles), nos bans qui touchaient leurs pools, leur main laissé ouvert, bans préparés vraiment joués. « Fin de série » garde pour ça les champions adverses, sans pseudo. Premier bilan : 11/12.
- Historique refait : bilan, côté, or à 15 min, premiers objectifs, nos champions par poste, ce qui nous bat, ce qu'ils bannissent, puis les séries. Clic sur un champion = ses games. L'archive est comprise.
- Fiches des joueurs : bandeau avec son champion principal, tous les champions en couleur, les sorties rares à part.
- Rôles adverses : le pourcentage ne s'affiche plus dès qu'un rôle est à 75 % ou plus.
- Import : une série importée deux fois est de nouveau reconnue.

## v4.0 (23/12)
Aucune note ne change. Nouveau design pour tout l'outil, choisi parmi plusieurs maquettes.
- Draft : splash art fondu dans chaque case de pick, bans carrés et bien visibles, vert pour nous et violet pour l'adversaire quel que soit le côté, fiches adverses entourées d'or.
- Fin de draft : les barres et les deux compos prennent la couleur des camps ; textes plus clairs, nom adverse entier.
- Historique : le nom de l'adversaire n'est plus coupé. Téléphone : « Confirmer » ne sort plus de l'écran.
- Les contours, notes, mots-clés, forces et manques gardent leurs couleurs. Sans réseau, les portraits remplacent les splash arts.

## v3.43 (23/12)
Aucune note ne change.
- Préparation : le nombre de games des champions qu'on bannit n'est plus rogné.
- Trois nouvelles maquettes remplacent A, B et C : `?design=1` (noir et or), `2` (verre), `3` (bleu nuit et or). Plus de marron, bans carrés et mieux visibles, fiches adverses entourées d'or, rôles jamais coupés. Les contours, notes, mots-clés, forces et manques gardent les couleurs de l'outil.

## v3.42 (23/12)
Aucune note ne change. Rien ne change dans l'outil normal.
- Maquette C calmée : plus de filtre de couleur sur les champions, plus de halos, fond brun neutre. Le vert et le violet ne servent plus que de repères fins pour les deux camps.

## v3.41 (23/12)
Aucune note ne change. Rien ne change dans l'outil normal.
- Maquette C : une seule couleur par camp (vert pour nous, violet pour eux), les couleurs de rôle restent au centre. Palette réchauffée : ambre pour ce qu'il faut faire, cuivre et braise pour les titres et les fonds.

## v3.40 (23/12)
Aucune note ne change. Rien ne change dans l'outil normal.
- Troisième maquette, `?design=c` : palette de l'équipe tirée du logo (vert feuille, violet, bleu nuit, écorce, ivoire). Notre camp est toujours vert, l'adversaire toujours violet.

## v3.39 (23/12)
Aucune note ne change. Rien ne change dans l'outil normal.
- Deux maquettes de design pour l'onglet Draft, visibles seulement en ajoutant `?design=a` ou `?design=b` à l'adresse.
- Draft : les numéros des 3 bans préparés ne sont plus coupés.

## v3.38 (23/12)
Des notes changent : moteur d'équipe, bans, et un peu l'adversaire auto.
- Counters : un duel mesuré sur peu de games est ramené vers 50 % (100 games comptaient autant que 5 000). Un duel sur cinq était dans ce cas. 194 lignes de conseils sur 210 bougent, surtout d'un ou deux points ; 13 premiers conseils changent.
- « Exceptionnel » devient une mention avec un déclencheur : bloquer 3 dashs, être fort contre 2 de leurs picks, ou une lane à 54 % et plus. Les notes ne sautent plus à 95 et ne dépendent plus du 2e choix.
- Draft : nos 3 bans préparés, en petit à côté de notre nom, pendant la première phase de bans.
- Préparation : les flèches échangent avec le pick voisin, un par un. Le signal des bans tient sur une ligne.

## v3.37 (23/12)
Aucune note ne change.
- Bans 4-5, au survol : « Contre nos… » ne cite que des vis-à-vis, au poste pour lequel on bannit. Un jungler n'est plus présenté comme le counter d'un top.
- Préparation : « Nos bans » au centre, numérotés 1, 2, 3. L'ordre se change avec ‹ › ou en les glissant. Pour les bans 2 et 3, le signal à guetter chez l'adversaire.
- Préparation : l'ordre des picks du plan se change de la même façon ; l'outil dit le risque de l'ordre choisi. Le plan modifié est gardé, un par côté.
- Fiches : « Il bat nos », « On le bat avec », « Si on le ban, il joue ». Le style passe à côté du poste.

## v3.36 (23/12)
Aucune note ne change.
- Préparation, atelier de bans : 10 candidats à égalité, avec la part de ses games, son winrate, qui il gêne chez nous et nos réponses. On clique nos 3 bans (ici ou dans leurs pools) ; ce qui reste ouvert montre alors nos réponses en grand.
- Une fiche courte au survol de chaque champion, chez eux et chez nous.
- Un vrai counter peu joué chez nous est de nouveau proposé, entouré en pointillés (Sylas contre Shyvana).
- Plan de game modifiable : clic sur un champion pour voir 8 remplaçants. Synergie, points contre leurs pools, forces, faiblesses et ordre des picks se recalculent, avec les bans choisis.
- Surprises : seulement des réponses à un champion qu'ils jouent et qu'on laisse ouvert.
- Les duels à peu de games pèsent moins dans cet onglet.

## v3.35 (23/12)
Aucune note ne change.
- Préparation, bans : nos 3 bans expliqués (ce que le champion pèse pour lui, ce qui lui reste sans, qui il gêne chez nous, nos réponses), puis les 4 suivants.
- Lane par lane : nos réponses à chacun de ses 3 champions les plus joués, parmi nos S/A et ce qu'on joue en équipe. Part de son champion principal toujours affichée, et son manque quand il est net (« Presque aucun enchanteur »).
- Un seul plan, pour la prochaine game, à la place des compos game 1, 2 et 3. Il tient compte de leurs pools sans nos 3 bans, de leurs manques, du fearless et de notre côté, avec les raisons de chaque pick, deux remplaçants et une autre option.
- « Picks surprise » : seulement des champions joués et gagnés en équipe, presque absents de notre solo Q.

## v3.34 (23/12)
Aucune note ne change.
- Préparation sans match prévu : bouton « Revoir le dernier adversaire ». « Effacer l'adversaire » est directement dans « Modifier ».

## v3.33 (23/12)
- Préparation refaite en tableau de bord, sur un seul écran : bans en portraits, lane par lane (leur pool, puis nos réponses contre tout ce pool et les picks surprise), compos dans l'ordre des picks, en bleu ou en rouge.
- Le détail passe au survol, dans la fiche du joueur et dans celle de la compo. Les champs de saisie sont derrière « Modifier ». Champions déjà joués en fearless : grisés.
- 42 champions reçoivent leurs postes manquants (10 % de leurs games ou plus, solo Q ou pros) : Viktor ADC, Sion jungle, Zyra jungle… Nos notes bougent d'un point au plus, aucun premier conseil ne change ; aucun ban ne change ; 4 choix de l'adversaire auto sur 70 changent.

## v3.32 (23/12)
- Naafiri et Jayce sont prévus en jungle chez l'adversaire. 28 lignes de picks conseillés sur 210 bougent d'un point au plus ou échangent deux places, le premier conseil ne change jamais ; 9 lignes de bans sur 70 bougent, surtout la place de Naafiri.

## v3.31 (23/12)
Des notes changent quand un rôle adverse est incertain. Rien ne change quand les rôles sont connus. Touche le moteur d'équipe, pas l'adversaire auto.
- Rôles adverses : recalculés à chaque pick en comparant toutes les répartitions possibles, avec la solo Q, les pros et les games de leurs joueurs. Jamais deux champions au même poste.
- « Flex ? » est remplacé par des pourcentages (« Mid 57 % · Top 43 % »), affichés sous 90 % de certitude.
- Au 5e pick, l'outil tranche toujours. Un rôle corrigé à la main reste fixé et les autres s'adaptent.
- Contre un rôle incertain, nos notes sont pondérées par ces pourcentages, un peu tirées vers le pire cas.
- Mesuré sur 170 équipes de nos games : 95,9 % de rôles justes au 5e pick, contre 89,5 % avant.
- Portraits plus grands quand il reste deux rôles à choisir.

## v3.30 (23/12)
Aucune note ne change.
- Draft : nos scores restent affichés tout le long, y compris quand l'adversaire pick ou ban. Pendant les bans, ils sont sous les bans conseillés.
- La liste complète des champions est repliée. Elle s'ouvre en cherchant un nom, en cliquant un rôle ou « Tous », ou pour corriger un pick.

## v3.29 (23/12)
- Bans : un champion ne compte comme counter qu'aux postes où il fait 10 % de ses games ou plus, en solo Q ou chez les pros (fini Lucian mid).
- Bans, au survol : les champions qu'il contre chez nous, avec leur poste, seulement aux postes que l'adversaire peut encore pick.
- Alerte et malus « mono-plan » : aux picks 4 et 5 seulement.
- Un pick exceptionnel avec une alerte est noté 98 au plus. Son libellé ne dépasse plus.
- Bandeau de compos : seulement des compos gagnées qui contiennent tous nos picks ; quand il n'y en a plus, il disparaît. Il indique la date de la victoire et le nombre de champions changés (bannis, pris ou grillés).

## v3.28 (23/12)
- Bandeau de compos : l'icône du ban de Jarvan IV est remontée, elle ne touche plus les forces de la compo.

## v3.27 (23/12)
- Bandeau de compos : l'icône du ban de Jarvan IV est bien à côté du titre, son trait rouge ne déborde plus.

## v3.26 (23/12)
- Bandeau de compos : l'identité de la compo et ses deux forces (« Early », « Teamfight »…) remplacent AD / AP. Le rectangle prend juste la largeur utile, centré.

## v3.25 (23/12)
- Bandeau de compos : le plan de la compo (« Protéger Jinx », « Engage »…), ses dégâts et son tempo s'affichent à gauche, les 5 champions passent à droite.

## v3.24 (23/12)
- Bandeau de compos : les 5 champions sont plus grands et occupent toute la ligne. Les remplaçants s'ouvrent dans un petit menu sous le champion cliqué.

## v3.23 (23/12)
- Bandeau de compos : même style que les lignes « Duos » et « Bans », plus fin, avec un titre à gauche, la position dans la liste et le mode d'emploi à droite.

## v3.22 (23/12)
Aucune note ne change.
- Bandeau de compos : grandes images seules, sans nom, date ni synergie. Les remplaçants s'affichent à droite avec leur score en couleur.
- 7 compos au plus, la plus forte d'abord. Nos meilleurs champions peuvent revenir dans 3 compos.

## v3.21 (23/12)
Aucune note ne change.
- Draft : bandeau de compos au-dessus des bans et des picks conseillés. Il part de nos compos jouées et gagnées, avec des champions variés à chaque rôle. Flèches pour défiler, clic sur un champion pour voir 3 remplaçants. Un champion banni, pris ou grillé en fearless est remplacé tout seul. Remplace le bouton « Idées de compo ».

## v3.20 (23/12)
Aucune note ne change.
- Compos types : les listes de bans sont retirées, les bans visent l'adversaire. Seule exception : si on joue Jinx, Jarvan IV remplace le ban le moins utile des trois premiers.

## v3.19 (23/12)
Aucune note ne change.
- Préparation : trois compos types, une par game, chacune avec son plan, ses duos, ses remplaçants et l'ordre des picks en bleu et en rouge. Une quatrième à essayer en scrim.
- Avec les profils adverses : résumé « En bref », bans à faire selon la compo choisie, compo la mieux placée contre eux, picks surprise.
- Chaque compo a son ordre de picks (duo pris le même tour, carry caché, top en counter-pick) et ses propres bans.
- Draft : bouton « Idées de compo » pendant les bans et les picks. Une aide à part : elle ne change ni les notes ni les conseils.
- `tools/compos.js` : vérifie les compos et classe les remplaçants (nos games d'abord, puis solo Q, un peu de pro).

## v3.18 (22/12)
Corrections après un audit extérieur. Nos conseils seulement, l'adversaire auto ne change pas.
- Fin de draft : les counters entre rôles donnent les mêmes points vus des deux camps.
- Flex surprise : plus jamais proposé quand il fait baisser la fin de draft.
- Risque de réponse : comparé à la moyenne des seuls rôles adverses encore ouverts.
- Bonus « 3 critères réunis » retiré de nos notes : il servait 1 fois sur 1 920.
- Favori : essayé sur une vraie room Drafter (20 bans et picks, rôles). Pendant l'attribution des rôles, il affiche « rôles en cours » au lieu de « draft pas encore visible ».
- Textes : « le matchup compte double » était faux, « Pick idéal » ne concurrence plus « Exceptionnel ».

## v3.17 (22/12)
Réglages d'après 12 781 games pro 2026 (`docs/analyses/pro-2026-criteres.md`). Nos conseils seulement, l'adversaire auto ne change pas.
- Fin de draft : les lanes et les duels entre rôles pèsent plus, le plan de jeu beaucoup moins (±1,5 % au lieu de ±3,6 %). Le pourcentage correspond maintenant à ce qu'on observe chez les pros.
- Picks 3 à 5 : les critères « Plan » et « Réponse » pèsent environ deux fois moins.
- Flex surprise : aux picks 4 et 5, une ligne « Flex » propose de déplacer un champion déjà pris pour libérer sa lane, si le total des deux rôles est nettement meilleur.

## v3.16 (22/12)
- Tiers fluides : la confiance suit une pente continue de D à S. Le tier donne la zone, les games en équipe et en solo Q placent le champion dedans. Un B très joué peut dépasser un A jamais joué.
- Les séries importées depuis le 17/11 comptent dans l'expérience de chaque joueur (avant : archive seulement).
- Fin de draft : carries sans dash, longue portée, globaux, zones au sol et vision des deux équipes. Information seulement, sans effet sur la note.

## v3.15 (22/12)
Recalage de nos notes. L'adversaire auto et les bans ne changent pas.
- 95 et plus = exceptionnel : vrai counter sans perdre sa lane, bon dans notre compo, loin devant le 2e choix. 4 conseils sur 240 dans nos drafts.
- Début de draft : les bons picks ne sont plus tous bloqués à 92, l'écart entre eux se voit.
- First pick : un champion que l'adversaire peut punir depuis les autres rôles perd un peu.
- Poppy et Janna montent contre 3 champions à dash ou plus.
- La méta pèse moins aux picks 3 à 5, où l'on répond à la draft.
- « Main qui gagne chez nous » : bonus progressif, et les 3 games du 17/11 ne comptent plus deux fois.
- Alertes : seulement sur ce qui est déjà pické ou banni, plus de faiblesse générale sur nos 3 premiers picks ; jusqu'à 2 alertes aux picks 4 et 5.
- Un pick exceptionnel peu joué est marqué « à entraîner ».
- Tiers : Olaf passe en B pour le top, Leona en A pour le support.

## v3.14 (22/12)
- Counters entre rôles : l'outil voit maintenant les duels hors de la lane, par exemple Jarvan IV ou Olaf contre une Jinx immobile. 10 153 duels mesurés en solo Q Diamant+ sur 30 jours, réduits quand il y a peu de games.
- Picks : 1 point de winrate = 2,5 points de note, ±10 au plus, raison affichée (« Bon contre », « Craint »). Touche nos conseils et l'adversaire auto.
- Bans 4-5 et picks probables : un champion qui punit nos picks remonte (« Punit votre »).
- Fin de draft : nouveau critère « Autres duels », ±6.

## v3.13 (22/12)
- Fin de draft : le pourcentage des deux équipes s'affiche, avec un duel critère par critère (lanes, plan de jeu, synergies, force des picks, équilibre, maîtrise). C'est un avantage de draft, le gameplay n'y est pas. Calcul inchangé.
- Historique : la série du 17/11 n'apparaît plus deux fois quand l'archive est ouverte.

## v3.12 (22/12)
Corrections des bugs confirmés par l'audit, chacun gardé dans `tests/cas.js`.
- Fearless : outil ouvert en cours de série, un bandeau demande les champions déjà joués dans les games qu'il n'a pas vues. Une game 6 est refusée.
- Drafter : si la page ne se lit plus, la draft reste affichée et le badge le dit. Les rôles et flex choisis à la main reviennent après une coupure.
- Bans : un champion déjà joué ou banni ne justifie plus un ban. Un joueur adverse avec peu de champions n'est plus jugé sur ceux d'un autre rôle.
- Adversaire préparé : un champion joué 1 à 4 fois en solo Q compte un peu, avant il comptait comme jamais joué.
- Historique : même analyse et même pourcentage partout pour une game. La revue compare aux conseils affichés pendant la draft (à partir de cette version).
- Bonus « souvent banni contre nous » : ne compte plus comme ouvert un champion déjà joué dans la série, ni les games de l'archive (bans inconnus).
- Une publication n'efface plus une série locale récente pas encore importée. Une sauvegarde impossible est signalée.
- Import : échec clair si la clé GitHub manque ; pseudos et identifiants retirés des parties brutes publiées.

## v3.11 (22/12)
- Historique : les champions de chaque game sont rangés de gauche à droite, top, jungle, mid, ADC, support, chez nous et chez eux.
- Rôles inversés corrigés (G1 du 03/12, G1 et G2 du 11/12) : ceux du client LoL remplacent ceux de la draft, aussi pour les prochains imports. Les revues de ces games sont donc justes.

## v3.10 (22/12)
- Champion nerfé depuis les Worlds : le pro pèse aussi moins pour lui (45 % au lieu de 58 %), comme pour un champion buffé. Touche nos conseils et l'adversaire auto.
- Nos bonus d'équipe (« main qui gagne chez nous », « notre réponse habituelle ») comptent toujours l'archive Parthénon. Avant, il fallait avoir ouvert l'Historique : deux joueurs pouvaient voir des notes différentes.
- Adversaire auto : il ne reçoit plus nos bonus d'équipe (il ouvrait sur nos mains parce qu'ils gagnent chez nous).
- Les idées de first pick pendant les bans tiennent compte de ces bonus dès le premier affichage.
- Revue de draft : recalculée à chaque version (elle gardait en mémoire les notes d'anciennes versions).

## v3.9 (22/12)
- **Favori Drafter réparé** : depuis la v2.3 (15/12), il ouvrait l'outil sans lui envoyer la draft (`relay/overlay.js` déplacé par erreur). Rien à réinstaller. Un test rejoue maintenant le favori de bout en bout.
- Tuto et guide à jour : poids pro / solo Q, matchups par rôle, échelle des notes, plans de jeu, adversaire auto.
- Nettoyage : environ 280 lignes de code mort et 56 règles de style retirées. Notes et affichage vérifiés identiques à la v3.8 sur 150 drafts.
- Nouveaux contrôles à chaque publication : fichiers du site présents, docs à jour, liste des notes qui ont bougé.

## v3.8 (15/12)
- Échelle des notes commune à tous les rôles (moteur d'équipe + adversaire auto) : ≤ 92 pick normal (compression au-delà de 85) ; 93-95 « 3 critères » (counter ≥ ~53 %, synergie/compo ≥ 0,65, confort) ; 96-100 « pick de génie » = 3 critères + casse leur compo + complète la nôtre, jamais s'il perd contre leur plan. Avant : 96-97 atteints par des picks normaux (36 % des drafts en jungle).
- Blind noté par rapport à la moyenne du rôle (`blindRel` : top 0,41 … support 0,59) ; ×1,35 du top conservé ; badges, alertes, bans et adversaire auto gardent le blind absolu.
- Sur 400 drafts simulées : médianes du meilleur pick 86-91 selon le rôle (top 88) ; « génie » ≈ 1 % (Sejuani/J4 contre peu de réception ou early faible, Syndra qui poke sans engage adverse).

## v3.7 (15/12)
- Matchups plus lourds (moteur d'équipe + adversaire auto), à la demande de Bastien (on pick au ressenti du matchup) : top/mid/support ×1,35, ADC/jungle ×1,2 (avant : top seul ×1,35).
- Bot lane complète : le support est jugé aussi contre l'ADC adverse et l'ADC contre le support adverse (matchups croisés lolalytics déjà en base, coeff. 0,7) ; mode « lane » dès qu'un des deux adversaires bot est connu.
- Bonus duo bot ×1,6 → ×1,2 (1 pt de synergie pesait 2,3× 1 pt de matchup).
- Ex. Ezreal vs Jhin+Leona : Nautilus 92→91 (bat Jhin 52 %, perd Leona 47,6 %), Galio 84→88, Taric 71→83, Karma 91→87.

## v3.6 (15/12)
- 1er pick, « il gagne avec nous » : le bonus « main qui gagne chez nous » passe de +4 à +9 points max et s'applique aussi aux champions de tier A (il ne comptait que les S ; Jinx de Bastien : 7 V / 9 games, tier A, n'avait aucun bonus). Avec le profil de Bastien : Ezreal 97, Lucian 92, Jinx 91 (avant : Jinx 77).
- Pro moins lourd (plus de games pro depuis 4 patchs) : poids du pro dans la force 65 % → 58 % si le champion n'a pas changé, 45 % s'il a changé depuis (buff/nerf, ou winrate solo Q qui a bougé de ≥ 1,5 pt). Critère « 1er pick pro » : poids 1,1 → 0,85.
- Duos fixes pro (ADC + support pickés ensemble : px ≥ 0,6 et co ≥ 4, ex. Renata Glasc-Kalista, Rakan-Xayah, Lulu-Yunara, Lucian-Milio, Ashe-Seraphine, Bard-Caitlyn, Zeri-Yuumi, Aphelios-Thresh ; px ≥ 0,45 plus léger : Karma-Ezreal) : malus −7 (−3 pour les plus légers) si le partenaire en place n'est pas un partenaire habituel ; −8 si tous ses partenaires sont indisponibles ; −2 tant que le partenaire n'est pas encore à nous. S'applique à nous et à l'adversaire auto. Avant, seuls 3 duos étaient détectés (solo Q).
- À revoir : seuils px/co choisis par moi (données `PRO_DUO_RAW`), Karma-Caitlyn reste hors liste.

## v3.5 (15/12)
- Nos conseils (demande de Bastien) : écart Ezreal/Jinx au 1er pick ADC trop grand (91 contre 37 : c'était bien le score final). Critère « 1er pick pro » : un champion avec peu de games pro à ce rôle n'est plus jugé comme faible (donnée absente), on complète avec la solo Q (poids du pro = games/25) ; échelle des notes des 1ers picks 230 → 195. Maintenant : Ezreal 88, Lucian 80, Xayah 59, Zeri 51, Jinx 47, Aphelios 37. À revoir : la méta pro (proScore) pèse encore lourd (Jinx 35 contre Ezreal 67 sur ce critère).
- Adversaire auto : chaque tirage a ses goûts (±7 points par champion en Réaliste, ±4 Fort, ±3 Extrême, fixes pendant la game, changent à « Nouveau tirage ») ; choix plus souple entre picks proches, et au 1er pick l'hésitation est plus large. Test : sur 16 tirages, l'ouverture n'est plus toujours Ezreal-Karma (Leona, Lucian, Sylas, Camille apparaissent).
- Famille cochée : seuls les champions réellement joués au rôle (≥ 20 games pro à ce rôle ou ≥ 60 % de leur présence solo Q à ce rôle) sont retenus : plus d'Irelia mid ni de Yasuo ADC. Rôle peu représenté dans la famille : libre, le moteur choisit (counter, synergie avec l'ADC en place).

## v3.4 (15/12)
- Nos conseils de draft : méta 65/35 pro/solo Q, « 1er pick pro » et échelle des notes redevenus ceux de la v3.0 (la v3.3 les avait changés par erreur). Ce qui reste commun à l'outil et à l'adversaire auto : picks simultanés (B2-B3, B4-B5, R1-R2) et malus « top à garder » retiré en B4-B5 / top connu.
- Adversaire auto, 2 modes : sans famille = les meilleurs picks du moteur (méta 50/50 pro/solo Q, réglage propre à l'adversaire) ; famille cochée = il ne choisit que des champions du plan (d'abord les typiques, note 3, sinon note 2), le meilleur selon le moteur (counters, synergies, compo). Split : le top seulement. Si le meilleur du plan perd sa lane ou s'il y en a moins de 3 à ce rôle, le rôle reste libre. Plus de bonus de plan quand une famille est cochée. Ex. front-to-back : Orianna, Graves, Braum, Yunara, Shen (plus d'Ezreal ni Lucian).
- À revoir : le niveau « Extrême » avec famille = meilleur du plan, pas meilleur de la méta.

## v3.3 (15/12)
- Picks simultanés (règle de Bastien) : B2-B3, B4-B5 et R1-R2 ont exactement les mêmes bonus/malus de timing (avant, B2 et B3 n'avaient pas la même échelle de note). Le malus « top à garder pour le dernier pick » ne s'applique plus en B4-B5 (plus aucun pick après), ni quand le top adverse est connu. Même règle pour l'adversaire auto.
- Méta plus solo Q : force = 50 % pro / 50 % solo Q (avant 65/35), critère « 1er pick pro » = 60 % pro / 40 % solo Q, échelle des notes resserrée (×170 partout au lieu de ×230 aux premiers picks). Ex. 1er pick ADC : Ezreal 93 → 76, Jinx 45 → 49, Zeri 47 → 57, Xayah 46 → 61. À revoir : Aphelios reste bas (39 : WR solo Q 49,3 %, plusieurs counters).

## v3.2 (15/12)
- Adversaire auto : la jungle ne compte plus comme split (Bel'Veth ne splitte qu'après le Nashor) ; split = top, 2e side-laner mid à moitié.
- Famille cochée : le moteur ne pénalise plus la compo adverse « mono-plan » sur ce plan (comme dive et poke depuis la v2.7).

## v3.1 (15/12)
- Adversaire auto : le moteur redevient le juge. Le bonus de plan est plafonné à ≈ +9 points (il atteignait +29 et imposait Jax devant des picks notés 15-20 points plus haut) et s'arrête une fois le plan assumé. La règle counter / plan à 50-50 devient un simple bonus ou malus (counter jusqu'à +6, pick moyen −4, perdant −6 à −15), plus une règle obligatoire.
- Split = un top qui split (carry) ; un 2e side-laner jungle/mid compte à moitié. Fini les compos split à 3 qui finissent full AD.
- Un flex est joué au rôle pour lequel il a été choisi (Jax évalué jungle contre J4 se retrouvait top).
- Plus de malus « top à garder pour le dernier pick » quand le top adverse est déjà connu, ni de malus d'exposition au counter pour l'adversaire quand notre pick de la lane est connu.

## v3.0 (15/12)
- Adversaire auto, règle des picks : chaque pick est soit un counter (≥ 51 % contre notre pick de la lane, mesuré ou estimé), soit un pick du plan à 50-50 minimum (≥ 49 %). Pick moyen hors plan −18, pick perdant −30 et plus. Test sur 60 drafts sans préparation : 170 counters, 2 picks moyens, 0 perdant.
- Famille assumée : il s'engage vraiment (3 champions du plan, 2 side-laners pour le split, dont un carry ; Shen ou un tank ne suffit pas). Pick hors plan −20 s'il ne reste plus assez de places. Le split ne compte qu'en top, jungle et mid (Camille support ≠ split).
- Side : en blue, son 1er pick n'ouvre sur le plan que s'il est fort en blind ; en red, il voit notre pick avant de choisir.
- Sans famille cochée : le plan est lu sur ses 2 premiers picks (confiance ≥ 0,45), sinon tiré des pools.
- Menu ▾ raccourci (une ligne par réglage). À revoir : les duels sans données (jungle surtout) sont estimés par l'écart de winrate solo Q (ex. Bel'Veth contre J4 ≈ 50,7 %).

## v2.9 (15/12)
- Adversaire auto : plan probable tiré des pools. Avec un adversaire préparé et sans famille cochée, l'outil compare le profil de familles des pools de ses joueurs (8 champions max par joueur, pondérés par les games) à la moyenne des champions réalistes du rôle ; si un plan ressort (≥ 1,15 × la moyenne), l'adversaire y penche légèrement (bonus moitié de la famille assumée, sans malus hors plan). Affiché dans le menu ▾. Ex. adversaire du 11/12 : engage ×1,33.

## v2.8 (15/12)
- Adversaire auto : menu de réglages (▾). « Famille assumée » (case + plan) : l'adversaire construit autour du plan comme une vraie compo (bonus fort sur ses 2 premiers champions du plan, faible au 3e, nul ensuite ; malus aux picks hors plan qui feraient basculer la compo sur un autre plan). Avec un adversaire préparé, il reste dans le pool de ses joueurs.
- Niveaux : Réaliste (hasard seulement entre choix à ≤ 6 points du meilleur, au lieu du top 3 quel que soit l'écart), Fort (≤ 3 points, bans 4-5 qui lisent notre plan : outil manquant ou renfort du plan principal), Extrême (toujours le meilleur choix, limité au pool de ses joueurs).
- Tirage reproductible (graine) : « Rejouer la game » vide la game et garde le tirage (mêmes choix de notre côté = même adversaire) ; « Nouveau tirage ».
- Tuto : sections « Plans de jeu (familles) » et « Adversaire auto ».
- À revoir : en test, le plan imposé sort comme plan principal environ 4 fois sur 5 en poke, plus rarement en pick et split (plans proches de l'engage ou rares).

## v2.7 (15/12)
- Dive et poke « assumés » : une compo dive ou poke qui a ses outils n'a plus de malus mono-plan (ni au pick, ni en fin de draft) ; un pick qui renforce ce plan a un petit bonus (tag « Renforce : dive »). Ex. Ambessa/Vi/Ahri → Kai'Sa 65 (avant 58), Jinx 57 (avant 59). Base : avis de Bastien sur les games pro + poke+poke ×1,12 en pro. Le malus mono-plan reste pour les autres familles.
- À revoir : vérifier le winrate des compos concentrées famille par famille à la prochaine collecte pro.

## v2.6 (15/12)
- Familles calibrées sur 2 678 games pro 2026 (Leaguepedia, ligues majeures + internationaux) : les compos qui MÉLANGENT les plans gagnent plus (plan principal < 30 % : 53 % ; ≥ 50 % : 47 % ; moins concentrée que l'adversaire : 53 % contre 47 %). Analyse : docs/analyses/familles-pro-2026.md.
- Critère « Plan » : bonus au pick qui ajoute un plan absent (tag « Apporte : pick »), malus « Mono-plan » ; outil manquant au plan principal = petit bonus.
- Critère « Réponse » : triangle théorique remplacé par les relations mesurées (engage > poke 72 %, pick > F2B 61 %, engage > F2B 54 %), poids réduit.
- Fin de draft « Plans de jeu » ±6 (concentration vs adversaire d'abord). Dégâts : malus « low dmg » et points retirés (aucun effet en pro), menaces adverses conservées.
- Sett : plus de front-to-back (E2F1). À revoir à la reprise pro de janvier.

## v2.5 (15/12)
- Familles v2 branchées : 6 plans (engage/teamfight, pick, dive, poke/siège, front-to-back, split) + 3 outils (frontline, réception, initiation) pour 173 champions, avec les corrections de Bastien du 15/12 (pick : Nocturne, Pantheon, Camille, Lee Sin à 3, Zed à 2 ; dive : Camille, Jarvan, Kassadin à 3, Katarina et Kayn à 2 ; F2B retiré à Ashe, Twitch, Veigar, Zaahen, Locke ; Renata, Aatrox, Alistar baissés ; split : Trundle, Garen, Gwen, Illaoi à 3 ; poke : Jhin, Karma, Zoé à 3). Brand K2 et Udyr D2 provisoires (à revoir).
- Icônes : jusqu'à 2 plans par champion. Bilan de compo : « Notre plan / Leur plan · X % » et ce qui manque au plan, seulement si le plan se dessine (confiance ≥ 45 %, dès leur 2e pick).
- Score : critère « Plan » (suit notre plan ou comble son outil manquant) et critère « Réponse » (bat/perd contre leur plan, pondéré par la confiance) à la place de l'ancien bonus « Exploite leur compo ».
- Dégâts : à nos picks 4-5, malus + tag « ⚠ Low dmg » si la compo projetée passe sous 4,1 (quartile bas de nos games). Tags raccourcis (« Counter Akali », « Bat leur poke »).
- Fin de draft : facteur « Plans de jeu » ±8 (au niveau des lanes) avec conseil de jeu, et facteur « Dégâts » ±3 avec leurs 2 menaces (AD/AP). À revoir après quelques séries.

## v2.4 (15/12)
- Données du patch 26.24 (lolalytics Diamant+, relevé du 15/12) : méta solo Q (WR recentré, pick, ban) sur le 26.24 seul ; évolution depuis les Worlds recalculée 26.20 → 26.24 (Diamant+) ; matchups Δ2 (10 371) et synergies (9 501, dont 897 duos bot) sur 30 jours, dont le 26.24. Manifeste (source, rang, fenêtre, date) en tête de chaque bloc.
- `PATCH_NEXT` vidé : le 26.24 est dans les stats, il n'est plus simulé par les bonus/malus de buff/nerf (ajouté à `PATCHES_SINCE_PRO`).
- Mise à jour automatisée : tools/lola-collect.js (relevé lolalytics en un appel navigateur) + tools/maj_patch.py (conversion et remplacement des blocs) ; skill maj-patch réécrite. Inchangés : profils de dégâts (03/12) et builds de base (26.23).
- Prépa adverse : publication directe, réponse « C'est en ligne ».

## v2.3 (15/12)
- Réorganisation pour des séances plus rapides et moins coûteuses : CLAUDE.md (accès, règles, carte du code), procédures en skills (.claude/skills : prépa adverse, import de série, sortie de version, maj patch), tools/release.sh (build + tests 50 + commit + push en une commande).
- Site allégé de 852 à 770 Ko : anciennes données lolstats CTR_DATA (78 Ko, plus utilisées) et PRO3_GAMES retirés ; build direct vers index.html (dist/ supprimé).
- Sources brutes déjà converties et ancien relay/ déplacés dans archive/ ; analyses (calibrage pro, scrims Parthénon, duos pro) dans docs/analyses/ ; versions 1.39 → 1.95 résumées (détail : docs/archive/CHANGELOG-complet.md).
- Prépa adverse : « vs » des 5 champions principaux de chaque joueur, toujours (~11 appels par joueur). Ancienne page artifact Claude abandonnée.

## v2.2 (10/12)
- docs/CONTEXTE.md : synthèse complète (règles, calculs, préparation, backlog) pour reprendre dans une nouvelle conversation ; guides mis à jour (3 onglets, favori dans le Tuto).
- Outils de préparation économes : tools/opgg-extract.js (25 champions + vs des 5 premiers en ~11 appels par joueur) et tools/prep_build.py (texte compact → team.json + base).

## v2.1 (05/12)
- Drafter lié : outil en lecture seule (plus de clic sur champions, cases, Adversaire auto masqué).
- Rôle adverse : Xerath compté mid (pas support), Sivir plus jamais « flex » (présence par rôle réelle + games du joueur + rôles déjà pris).
- Wukong passe S chez Fabien.
- Onglet Réglages supprimé : sources des stats et favori Drafter déplacés dans le Tuto.
- Import des séries : correspondance des parties via le détail des 10 joueurs ; série du 03/12 importée.
- Préparation devient l'avant-match : tableau du plan de bans avec le pourquoi, cartes des joueurs adverses (12 champions max, ≥ 5 games). Retirés : bans probables contre nous, demande d'analyse op.gg.
- Fiches : pool limité aux 12 champions les plus joués (≥ 5 games), complété au fil des picks/bans/fearless.
- Pools alignés avec l'outil (Shaco A, Wukong S).
- Bans : enchanteurs ×0,55 (choix d'équipe : on a les réponses), champion jamais vu en pro ×0,92.
- Fiches : tous les champions joués en solo Q (moins de 5 games grisés), plus de « À laisser ».
- Prédiction (donc bans et Adversaire auto) : joueur scouté sans aucune game sur le champion → ×0,25 ; 1 à 4 games → ×0,6.
- Drafter : le numéro de game de Drafter fait foi (game N = N-1 games dans la série) ; doublons de game supprimés (fenêtre rouverte entre deux games).
- Bans 4-5 alignés sur les picks probables (poids de la probabilité relative) : 3,4 sur 6 en commun en moyenne sur l'historique.
- Onglet Pools retiré du haut : bouton « Nos pools » dans Préparation.

## 2.0 — 03/12/2026
- Bandeau double flex synthétique : « Akali : mid 36 games, top 22 games », % de chances d'après leurs games. Version 2.0 : tout le travail du 02-03/12 (stats Diamant+, profils de dégâts mesurés, réponses habituelles, bans hiérarchisés et croisés, flex, adversaire auto, fiches, petits écrans).

## 1.39 → 1.95 — 02-03/12/2026 (résumé de ~60 micro-versions ; détail dans docs/archive/CHANGELOG-complet.md)
- **Barème recalé** : 55 = neutre, meilleur pick ≈ 89, 5e ≈ 69 ; +3 par vrai argument (jusqu'à +9) ; compression douce au-dessus de 88 ; hors pool jugé sur la draft seule.
- **Premiers picks** : composante « prouvé en pro » (B1, R1-R2 en poids réduit), force solo Q ×1,25 en B1 / ×1,1 en R1-R2, « 1er pick pro » réduit à 20 % quand le laner adverse est connu, mot-clé « Confiance » (main S gagnant chez nous, ou souvent banni contre nous et pris ≥ 30 % quand ouvert), échelle étirée.
- **Paires R1-R2** : seulement nos tiers S/A/B (sauf paire ≥ 92), 5 au maximum, ramenées à 100.
- **Dégâts** : profils mesurés lolalytics Diamant+ (287 champion/rôle) ; part « Dégâts » à partir de notre 4e pick (0,7 puis 1,1), compo complète projetée.
- **Compo** : plus d'alerte au pick 3 ; manques comptés à partir du pick 4 ; top pické avant notre dernier pick −8 sauf sûr en blind ; affinité plancher S 0,90 · A 0,78 · B 0,55.
- **Synergies** : pondérées par paire de rôles (AS ×1,5 … autres ×0,2) ; 796 duos bot Diamant+ ; duos dépendants −8 si partenaire indisponible ; duos affichés tant qu'il reste un pick avant la phase de bans suivante ; mention « Duo » seulement pour les duos pro avérés.
- **Habitude** : jusqu'à +7 aux champions déjà joués chez nous contre le laner adverse connu.
- **Flex adverse** : attribution par les games, matchup évalué contre les deux possibilités, résolution automatique quand ses autres rôles sont pris, seuils 10 games (5 pour les comptes < 300 games), rôle réellement joué (≥ 3 %).
- **Bans 4-5** : alignés sur la prédiction (1er pick probable +0,3, 2e +0,15), compo > 75 % d'un type → ×0,45, pool recalculé sur ce qui reste, pas de « Blindable » en bleu, on ne se banne pas nos conforts S/A (sauf duo très fort), ADC AP moins probable avec un carry AP, raisonnement « équipe pro » sans scouting, lecture « Préparé » des bans adverses corrigée.
- **Bans de préparation** : score sans plafond, « Confort de deux joueurs », « Bat nos conforts » (15 games, 58 %), « Contrable par nous », flex top + mid.
- **Fiches adverses** : WR de notre pick contre son pool, nos réponses (déjà joués chez nous, S/A, counters solo Q), flex « Champion (rôle) », vue téléphone.
- **Adversaire auto** : même moteur vu de son côté, limité à ses 8 champions les plus joués au rôle, rôles réalistes, attend le choix du côté, garde le top pour la fin, évite les picks contrables.
- **Série et affichage** : Victoire/Défaite obligatoire avant la partie suivante, 5 games maximum (game 6 Drafter ignorée), meilleure suggestion en vert, plus de « Méta » en mot-clé, bilan des compos en texte (dégâts seulement si un type < 30 %), rappel compact de la draft sur petit écran.

## 1.38 — 02/12/2026
- **Adversaire auto = une équipe extérieure qui sait drafter** : il ne voit que nos comptes solo Q (plus nos scrims, le Parthénon ni nos tiers internes), plus la méta Diamant+, les drafts pro, les counters et les synergies.
  - Bans 1-3 : nos champions les plus joués en solo Q, pondérés par la méta et la présence pro.
  - Bans 4-5 : nos picks probables dans nos rôles ouverts, vus de l'extérieur (solo Q, méta, pro, counter de leurs picks déjà faits).
  - Légère variation (meilleur choix environ 2 fois sur 3) pour simuler les erreurs et les pools différents.

## 1.37 — 02/12/2026
- **Adversaire auto plus fort et déterministe** : il prend toujours son meilleur choix (plus de hasard).
  - Bans 1-3 : ce que l'adversaire voit de nous : nos picks récents en scrim (historique), nos games Parthénon par joueur, notre solo Q, nos tiers S/A, présence pro.
  - Bans 4-5 : nos picks probables dans les rôles encore ouverts (suggestion de l'outil + ce qu'on joue vraiment).
- Testé sur la série du 30/11 rejouée (pool scouté de PouetPouet) : sur 15 picks adverses réels, Mel, Nautilus, Kennen, Xerath et Rumble étaient dans le top 3 de l'outil ; bans 1-3 : Corki trouvé.

## 1.36 — 02/12/2026
- **Adversaire auto** (bouton à côté de « Nouvelle série ») : l'outil joue les bans et picks adverses à leur tour.
  - Bans 1-3 : nos conforts (tiers S/A), pondérés par leur force en méta, leur présence pro et les bans déjà subis dans nos séries.
  - Bans 4-5 : ce que l'outil nous conseillerait de picker ensuite.
  - Picks : prédiction adverse (pool scouté s'il y en a un, sinon méta solo Q Diamant+ et pro ; first pick selon les habitudes pro), avec un peu de hasard parmi les 3 meilleurs choix pour varier les tests.
  - ↶ Retour met la simulation en pause jusqu'à ta prochaine action, pour pouvoir corriger un pick.
- **Patch 26.24 préparé** : buffs Akshan, Kennen, Neeko, Nocturne, Rumble, Ryze, Vayne, Ziggs ; nerfs Briar, Darius, Ekko, Kai'Sa, Leona, Shaco, Wukong, Xayah (Ivern : ajustement neutre). Appliqué automatiquement à partir du 09/12.

## 1.35 — 02/12/2026
- **Fin de série = profils adverses retirés** (outil et artifact). Une préparation dont la série est déjà dans l'historique avec ses stats n'est plus jamais rechargée depuis team.json.
- **Bans : OTP / Main / Confort** calculés sur le pool du joueur : OTP = au moins 30 % de ses parties et 60 games sur le champion ; Main = au moins 12 % ou 40 games ; sinon Confort. Le survol donne le joueur, le volume et sa part de parties.
- **Suggestions épurées** : plus de nom de champion sous l'icône (l'image suffit), plus de pseudo à côté du rôle ; mots-clés avec majuscule (Blind, Counter, Comble, Synergie, Duo, Punit, Méta, Anti-AP, Enferme, Préparé, Complète…) ; arguments du survol raccourcis (« Blind : aucun gros counter », « Punit : pas d'engage », « Enferme en AP (+ Camille) : top sans option AD, ≈ 1,3 source AD restante → RM »).
- Corrigé : la ligne « Idées de first pick » montrait une bulle coupée en plus quand on sélectionnait un ban (5 idées affichées au maximum).
- Corrigé : le bandeau « flex » ne cache plus de nom (les noms sont retirés).

## 1.34 — 02/12/2026
- **Badge blind recalé sur les matchups Δ2.** Avant, 161 champions joués sur 215 étaient « sûrs en blind » (75 %) : le badge ne voulait plus rien dire. Il compare maintenant les vrais counters (écart > 1 pt, pondéré par leur fréquence) : 29 « sûr en blind » (13 %) et 45 « risqué » (20 %) sur 220. Ex. sûrs : Orianna, Ezreal, Lulu, Lee Sin, Vi ; risqués : Gwen, Yone, Galio, Kassadin.
- **Enfermement plus strict** : affiché seulement si, après le(s) ban(s), toute leur compo n'a presque plus de grosse source de l'autre type (≤ 1,3 en espérance : ex. ADC AP + mid AP connus, top privé de ses options AD, seule la jungle reste AD). Tanks et enchanteurs ne comptent pas comme sources. Le texte rappelle de punir aux items (RM ou armure). Sur nos drafts réels contre l'adversaire du 30/11 : ~15 % des bans 4.
- **Familles revues** (compléter / renforcer / punir) : Gragas, K'Sante, Nunu en engage ; Nami en réception ; Sivir en teamfight ; Akshan, Malzahar, Nunu en pick ; Ekko, Nilah en dive ; Illaoi, Mordekaiser, Singed, Teemo en split. Gnar compte comme vraie source de dégâts.

## 1.33 — 02/12/2026
- **Enfermement de compo (bans 4-5).**
  - Profil de dégâts de chaque champion (part magique, part brute, poids offensif ; variantes par rôle), contrôlé sur nos parties exportées et corrigé là où le réel différait (supports et tanks qui font aussi des dégâts physiques, Corki, Yunara, Sion…).
  - À partir de la prédiction des picks adverses (pool scouté de chaque joueur), l'outil calcule pour chaque ban s'il force un joueur sur un seul type de dégâts. Avec 2 bans restants, il cherche la paire (ex. Gnar + Camille pour enfermer leur top en AP). Le ban n'est valorisé que si toute leur compo bascule alors vers ce type (≈ 2,5 grosses sources ou plus).
  - Mot-clé « enferme » et explication au survol ; le ban suivant qui termine l'enfermement est remonté (« suite du ban de … »). Sans pool adverse scouté, rien n'est affiché.
- **Picks :** leur compo à 58 % de dégâts magiques ou plus (≥ 3 picks connus) → +4 et argument « Contre leur compo AP » pour Galio et Kassadin ; à 64 % physiques ou plus → Malphite, Rammus, Jax.

## 1.32 — 02/12/2026
- **Stats solo Q en Diamant+ (lolalytics, 30 derniers jours), une seule source pour tout.**
  - Matchups : « Δ2 » de lolalytics (écart propre au matchup, force générale des deux champions retirée) au lieu du winrate brut, 294 pages champion × lane (dont ADC contre supports), 9 616 matchups. Les deux sens sont fusionnés et les petits échantillons ramenés vers 50 % comme avant. Fini le mélange Maître+ / Émeraude+.
  - Synergies : toutes les paires de rôles (plus seulement bot et top-mid), « Normalised Synergy Delta » Diamant+, ramenées vers 0 selon l'échantillon, gardées dès 300 games et 1 pt d'écart (9 346 paires). Remplace lolstats Maître+ (bot), metabot Émeraude+ (top-mid) et la table Émeraude+.
  - Méta : winrate, pick et ban Diamant+ du patch en cours, winrate recentré sur la moyenne du rang (52,3 % en Diamant+ → 50 %).
  - « Duo avéré solo Q » : seulement entre rôles qui jouent ensemble tôt (bot, jungle + lane), ≥ 600 games et ≥ +2,5 pts.

## 1.31 — 02/12/2026
- **Suggestions lisibles en un coup d'œil.**
  - Sous chaque pick et chaque ban : un mot-clé, l'argument qui le distingue des autres de la ligne (counter, blind sûr, comble, synergie, duo, punit, méta, génie / préparé, complète, main, one-trick, nous bat…).
  - Au survol : le score avec un verdict (Pick idéal, Excellent, Très bon, Correct, À éviter), puis **3 arguments au plus**, classés par ce qui pèse vraiment dans le score, et **une alerte** au plus. L'affinité compte toujours dans le calcul mais n'est plus un argument (elle n'apparaît qu'en alerte : « Peu joué par … »).
  - Bans : le joueur visé et son historique sur le champion (« Good guy Zola (Top) · 98 games dessus, 54 % »), puis les raisons principales, sans la liste complète.
- **« Pourquoi pas ? »** : à notre pick, survoler n'importe quel champion de la grille donne son score, son rang parmi les suggestions du rôle (ou « derrière les N suggestions », « hors de son pool ») et ce qui le freine. Utile quand l'équipe propose un champion absent des suggestions.

## 1.30 — 02/12/2026
- **Plus rien ne tourne en arrière-plan** : la veille (1.29) est remplacée par **« Importer les series.bat »**, à lancer à la main après « Fin de série » (client LoL ouvert). Une seule passe : même rapprochement draft ↔ partie par les 10 champions, publication sur GitHub, résultat affiché dans la fenêtre.
- « Desinstaller la veille.bat » retire la veille si elle avait été installée.

## 1.29 — 01/12/2026
- **Fin de série automatique.** Le bouton enregistre la série dans Téléchargements (`bbj-serie-….json`) au lieu d'ouvrir un lien que le navigateur pouvait bloquer.
  - Nouvelle **veille** sur le PC de Bastien (`scripts/bbj-veille.ps1`, lancée au démarrage de Windows par « Installer la veille Fin de serie.bat ») : elle repère le fichier, relie chaque draft à la partie perso dont **les 10 champions sont exactement ceux de la draft**, puis publie série + stats sur GitHub. Les autres parties personnalisées de l'historique sont ignorées.
  - Client LoL fermé ou partie pas encore dans l'historique : nouvel essai toutes les 30 s (jusqu'à 7 jours). Notification Windows quand c'est publié ; détail dans `log.txt`.
- « Partie suivante » en trop : une game identique à la précédente n'est plus archivée ni exportée.
- Série du 30/11 vs PouetPouet reconstruite depuis Drafter (3 games) et importée par la veille.

## 1.28 — 30/11/2026
- Draft terminée : bouton **↶ Retour** à côté de « Partie suivante » pour revenir étape par étape et modifier la draft (pratique pour les tests).
- « Nouvelle série » demande confirmation (Oui / Non) et **garde la préparation adverse** : seule la série en cours est archivée. Pour vider la prépa, bouton dédié dans Préparation.
- Historique : bouton **Supprimer** (avec confirmation) sur une série sans stats importées, pour retirer une draft de test ou une erreur.
- Artifact : si les profils adverses ont été vidés alors qu'une préparation plus récente est publiée (team.json), elle est rechargée automatiquement (comme déjà sur le site GitHub).
- Préparation « Adversaire 30/11 » restaurée, fausse série de test retirée de l'historique.

## 1.27 — 30/11/2026
- Script « Fin de série » : envoie toutes les données utiles à l'analyse du gameplay.
  - Par joueur (bloc `x`) : niveau, 7 items, sorts, rune principale et secondaire, dégâts subis et atténués, soins, boucliers sur alliés, temps de contrôle, wards posées/détruites, pinks, dégâts aux objectifs et aux tours, first blood, temps mort, multi-kill.
  - Timeline v2 : niveau et position de chaque joueur à chaque minute (déplacements, jungle, regroupements).
  - Fichiers bruts du client (partie + timeline) sauvegardés compressés dans `db/raw/` sur GitHub à chaque série : plus rien ne reste uniquement sur le PC.
  - Aucun changement côté draft : ces champs sont stockés, pas encore lus par le calcul.
- À faire sur le PC de Bastien : remplacer `bbj-export.ps1` dans `Desktop\Perso\BBJ` par la nouvelle version.

## 1.26 — 30/11/2026
- Base de parties : dossier `db/` (voir `db/README.md`) qui range tout l'historique au même format.
- Historique : **Archive Parthénon**, 72 games (25 soirées, 11/06 → 17/11) reconstruites depuis l'export complet : compos des deux équipes, stats des 10 joueurs, courbe d'or minute par minute, objectifs et revue de partie (phases, lanes, objectifs). Bouton « Afficher l'archive » en bas de l'Historique.
  - Lecture seule ; fichier chargé seulement à l'ouverture de l'Historique (400 Ko, 130 Ko compressé), jamais copié dans le navigateur ni dans team.json : démarrage et sauvegarde inchangés.
  - Pas d'ordre de draft ni de bans (le Parthénon ne les enregistre pas) : exclue du « Bilan des drafts », pas de revue de draft.
  - Pas de double compte : ces games sont déjà dans la base des fiches.
- Script `scripts/build_archive.py` pour reconstruire l'archive à partir d'un nouvel export.

## 1.25 — 30/11/2026
- Export complet du Parthénon (74 games BBJ du 11/06 au 26/11, avec les timelines minute par minute) : fichier `assets/bbj-parthenon-export-2026-11-30.json` (76 Ko, référence, non chargé par l'outil). Mêmes games que la base actuelle (72 jusqu'au 17/11) + les 2 games contre EQX, déjà dans l'historique : la base des fiches ne change donc pas (pas de double compte).
- Ce qui est nouveau, tiré des timelines :
  - Historique : carte « Ce qui fait gagner BBJ » (or à 10 et 15 min, premiers objectifs, côté, 3e game). Devant de 1 000 or à 15 min : 29/34 ; derrière : 4/20.
  - Bans (phase 1, suggestions pro / méta) : bonus pour les champions adverses qui nous ont souvent battus en scrim (3 games ou plus, 34 % de victoires ou moins pour nous : Viktor, Aatrox, Olaf, Gwen, Nautilus…), avec la raison affichée.
  - Détail d'un pick : or d'équipe moyen à 15 min quand on a joué ce champion à ce rôle (3 games ou plus).
- Poids : +4,5 Ko sur la page (0,7 %), aucune boucle ajoutée au calcul (simples tableaux lus une fois au chargement).
- À revoir : rôles déduits automatiquement (Smite + positions entre 3 et 8 min) ; échantillons petits (3 à 10 games par champion).

## 1.24 — 28/11/2026
- Builds, corrections après relecture de Bastien :
  - items qui ne se cumulent pas (Data Dragon 16.23.1) : un seul item par groupe. Groupes : pénétration d'armure en % (Dominik, Mortal Reminder, Serylda's), pénétration magique en % (Void Staff, Cryptbloom), Hydre, Spellblade, Lifeline, Annul, Immolate, Quicksilver, items de Larme, Thornmail/Bramble Vest. Un item adapté retire l'item incompatible du build (ex. Jinx : Mortal Reminder remplace Dominik) ;
  - anti-soin : 1 porteur (anti-soin utile) ou 2 (obligatoire) par équipe, en priorité ceux qui l'ont déjà dans leur core, puis un physique et un tank ou mage. Les autres joueurs n'en reçoivent plus, même si leur build OP.GG en contient en fin de partie ;
  - items hors profil retirés : pas d'items critiques (IE…) pour un champion dont le core ne joue pas critique (Vi), pas d'items AP pour un champion AD ;
  - plus jamais proposés par défaut : Mejai's Soulstealer (snowball) et Protoplasm Harness (situationnel, acheté tôt quand il l'est) ;
  - pénétration après les dégâts : Void Staff en 4e item contre 3 tanks (5e contre 2) pour un mage, Dominik en 3e (4e contre 2 tanks) pour un ADC, Serylda's en 4e pour la létalité.

## 1.23 — 28/11/2026
- Séries de démonstration : une série marquée « démo » s'affiche dans l'historique (builds consultables) mais est exclue du bilan des drafts, des bans probables et de l'export « Fin de série ». L'artifact contient une série « Démo builds » de 10 drafts d'exemple, à retirer une fois les builds relus.
- Bottes des tanks et bruisers : Plated Steelcaps aussi contre une compo presque entièrement physique (peu d'AP), même sans carries à l'auto-attaque. Mercury's Treads n'est plus déclenché par les champions de dive, seulement par l'engage et les suppressions (ex. Cho'Gath et Wukong contre Riven, Briar, Talon, Draven, Blitzcrank : Steelcaps).

## 1.22 — 28/11/2026
- Builds adaptés : nouvel affichage. À la fin de la draft (et dans l'historique), un clic sur un de nos champions (badge « BUILD ») ouvre son build en **icônes**, dans l'ordre, avec les bottes. Les items adaptés à la draft sont surlignés et expliqués dans un encadré ; le build habituel n'a pas d'explication. Composants à acheter tôt et items « si la partie dure » indiqués à part. Noms d'items en français (nom anglais au survol). Nos picks se corrigent via « Corriger ce pick » dans leur build.
- Icônes : les 120 items concernés, depuis Data Dragon 16.23.1, regroupés dans un seul fichier items.webp (77 Ko).
- Règles revues avec Bastien :
  - un ADC garde ses 3 premiers items offensifs : seuls des items de dégâts peuvent y entrer (Runaan's à la place de Phantom Dancer, Dominik contre les tanks). Le défensif passe en 5e item (Ange gardien, Shieldbow), ce qui correspond aussi aux données OP.GG où il n'apparaît qu'en 5e ou 6e item. L'anti-soin d'un ADC passe en 4e item (5e s'il est seulement utile), Executioner's Calling restant acheté tôt ;
  - Ashe n'est plus comptée comme carry à coups critiques : ses critiques ne font pas de dégâts en plus (passif vérifié sur les données officielles), donc Randuin's ne sert presque à rien contre elle. Randuin's n'est conseillé que contre 2 vrais carries critiques ; contre des carries à l'auto-attaque sans critiques, c'est Frozen Heart ;
  - un mage ne prend son défensif en 2e item que contre 2 assassins, sinon en 3e.

## 1.21 — 28/11/2026
- Nouveau : **builds adaptés à la draft** dans l'analyse de fin de draft (et dans l'historique). Pour nos 5 champions, l'ordre des 6 items et les bottes :
  - base : le build le plus joué du patch 16.23 sur OP.GG (Émeraude+), relevé pour les 106 champions/rôles de nos pools (S à B). Un champion sans build de base reçoit seulement les ajustements ;
  - ajustements selon leur compo, avec la raison affichée et la place réelle de l'item :
    - soins (Vladimir, Mundo, Warwick, Aatrox, Soraka, Yuumi, Sylas, Swain…) : anti-soin obligatoire chez 2 joueurs (un physique, un tank ou mage), composant dès le 1er retour, ou utile chez 1 joueur ;
    - 2 tanks ou plus : pénétration en 3e item, en 2e item contre 3 tanks ;
    - 3 corps à corps ou plus : Runaan's Hurricane à la place de l'item de vitesse d'attaque (Phantom Dancer, Navori, Rapid Firecannon) pour les ADC qui l'utilisent ;
    - lien avec les familles de jeu : contre une compo engage / dive / assassins, nos carries avancent leur défensif (Guardian Angel ou Shieldbow pour l'ADC, Zhonya ou Banshee pour le mage, Mikael's ou Locket pour l'enchanteur, Knight's Vow pour le support tank) ;
    - 2 carries critiques ou à l'auto-attaque : Randuin's ou Frozen Heart chez nos tanks, Death's Dance chez les bruisers ;
    - dégâts magiques (3 sources ou plus), boucliers (Serpent's Fang), suppressions (Mercurial Scimitar) ;
    - bottes des tanks, bruisers et supports tank : Plated Steelcaps contre une compo physique à l'auto-attaque, Mercury's Treads contre une compo magique ou pleine de contrôles ;
  - 3 changements au plus par champion, les plus importants gardent leur place.
- Exemple sur nos games : G2 contre EQX (Ashe contre Alistar, Pantheon, Galio, Renekton), l'outil aurait conseillé Runaan's en 2e item à la place de Phantom Dancer.
- À revoir : les règles sont écrites à la main et les listes de champions (soins, boucliers, corps à corps…) sont à corriger avec vos retours.

## 1.20 — 27/11/2026
- Allègement et rapidité (aucun changement de calcul ni d'affichage) :
  - recherche de champion instantanée : chaque lettre masque ou affiche les champions déjà dans la grille au lieu de tout redessiner (2 ms par lettre au lieu de 50 à 110 ms) ;
  - clic sur un champion, une bulle, un duo ou un filtre de rôle : seules la sélection, la barre « Confirmer » et les cases de la draft sont mises à jour (moins de 10 ms) ;
  - les suggestions (picks, duos, bans, stratégie de bans) sont gardées en mémoire tant que la draft, la série, la préparation et les réglages ne changent pas ;
  - survol d'un champion par l'adversaire sur Drafter : seules les cases de la draft sont redessinées. Avant, tout l'écran l'était et la recherche en cours perdait le focus ; le focus et le curseur sont maintenant toujours conservés ;
  - sauvegarde locale regroupée (300 ms après le dernier changement, et immédiate à la fermeture de la page) au lieu d'une réécriture complète à chaque clic ;
  - Historique : les revues de draft de chaque game sont calculées en tâche de fond après le chargement puis conservées sur l'appareil. Avec 48 games (volume attendu du Parthénon), l'onglet s'ouvre en 4 ms au lieu de 0,7 s (2,7 s sur un appareil lent).

## 1.19 — 27/11/2026
- La correction du score pro ne compte plus les buffs et nerfs : elle mesure l'effet réel des patchs. Pour chaque champion et chaque rôle, l'outil compare son winrate solo Q (LoLalytics Maître+, écart au winrate moyen) entre le patch des Worlds (26.20) et le 26.23, pondéré par le nombre de games. Exemples : Viktor mid −0,9 pt (nerf puis buff, toujours plus faible qu'aux Worlds), Ezreal ADC +1,2, Orianna mid +1,7, Syndra mid −1,8. Les buffs/nerfs ne servent que pour un champion sans assez de données. Le détail du pick indique « plus fort / plus faible qu'aux Worlds ».

## 1.18 — 27/11/2026
- Le pro redevient la référence majoritaire de la force d'un pick : 65 % pro / 35 % solo Q du patch actuel. Le jeu en équipe (bans, ordre de pick, blind, counters, synergies, duos) reste entièrement basé sur le pro.
- Le score pro est corrigé par les patch notes sortis depuis les Worlds (patch 26.20) : 26.21, 26.22 et 26.23. Chaque buff ou nerf compte, et ils se cumulent ou s'annulent (ex. Azir ▲▲, Viktor ▲▼ = 0). La raison apparaît dans le détail du pick (« buffé depuis les Worlds »).

## 1.17 — 27/11/2026
- Force d'un pick : 50 % pro / 50 % solo Q. Le pro reste la référence du jeu en équipe (draft, ordre de pick, blind, counters) ; la solo Q du patch actuel corrige seulement l'écart de patch depuis les Worlds.

## 1.16 — 27/11/2026
- Méta : stats solo Q OP.GG du patch 26.23 (Maître+ et Émeraude+, 5 rôles), relevées le 27/11, à la place de celles du 26.22. Les buffs et nerfs du 26.23 (Annie, Azir, Bard, Ezreal, Galio, Gnar, Mel, Vel'Koz, Vi ▲ ; LeBlanc, Master Yi, Syndra ▼) sont maintenant dans les chiffres réels : leur anticipation est retirée.
- Patch suivant : 26.24 le 09/12 (le 26.23 dure trois semaines) ; au PBE pour l'instant, seul Akshan est buffé (rien de définitif).
- Force d'un pick : 60 % solo Q du patch actuel / 40 % pro (avant 40 / 60), car les games pro (Worlds = dernière compétition de 2026) vieillissent jusqu'à la reprise de janvier. Les patch notes deviennent la principale source de mise à jour d'ici là.

## 1.15 — 27/11/2026
- Artefact Claude : il embarque désormais l'historique publié (team.json). Quand cet historique est plus récent que celui de la base de l'artefact, il le remplace (games d'hier, stats, timelines) et retire la série de simulation « 27/11 EQX ».

## 1.14 — 27/11/2026
- Analyse de la game (Historique, en ouvrant une game), à partir de la timeline du client LoL :
  - verdict prudent « draft ou gameplay ? » qui croise la draft estimée et le résultat ;
  - courbe de l'écart d'or minute par minute, avec les objectifs (nous en haut, eux en bas) ;
  - phases early (0-15), mid (15-25) et late : or gagné, kills et objectifs ;
  - lanes à 10 et 15 min : écart d'or, de CS et d'XP ;
  - first blood, première tour et ordre des objectifs ;
  - lecture automatique : plan early respecté ou raté selon les compos, lanes prévues gagnantes perdues (exécution) ou prévues perdantes et perdues (draft), avance non convertie, joueurs morts 2 fois ou plus avant 15 min.
- Revue de draft et bilan : les lanes sont jugées sur l'or à 15 min quand la timeline existe (plus juste que l'or en fin de game).
- Timelines ajoutées pour les séries PickUp (17/11) et Funky (19/11) ; les stats de PickUp, qui manquaient, sont recréées depuis les fichiers du client.
- Script « Fin de série » : exporte désormais une timeline compacte (environ 4 Ko par game) avec les stats.
- Timelines des deux games contre EQX ajoutées ; rôles de la game 1 corrigés dans l'historique.
- Correctif Drafter : après la draft, si personne n'échange les rôles, les icônes de lane suivent seulement l'ordre des cases (Top, Jungle, Mid…). L'outil n'accepte maintenant une lane que si elle est plausible pour le champion (rôle habituel, ou dans le pool du joueur à ce rôle). En game 1 contre EQX, Orianna était passée top et Leona mid.
- Nos flex : les deux joueurs au moins en B et l'un des deux en S/A (Viktor et Syndra JH/Bastien, Dr. Mundo, Sion, Sylas, Swain). Viktor ajouté en B dans la tier list de Bastien.

## 1.13 — 27/11/2026
- Revue de draft (Historique, en ouvrant une game) : draft estimée par l'outil et résultat ; pour chacun de nos picks, sa place dans les conseils de l'outil à ce moment-là (1er, 3e, hors des conseils…) et le conseil n°1 ; lanes prévues (%) face à l'or en fin de game ; alertes « pické avant son counter : lane contrée » et « pické tôt puis joué hors de son rôle : flex ».
- Bilan des drafts (en haut de l'Historique) : l'outil voit-il juste (victoires selon la draft estimée, lanes prévues gagnantes ou perdantes face à l'or réel) ; suivons-nous ses conseils (part de nos picks dans son top 3, victoires quand on les suit ou non) ; résumé par série.
- Nos flex, discrets : petite étiquette grise « flex » sur une suggestion jouée en S/A par deux de nos joueurs (ex. Dr. Mundo top/jungle), seulement pour nos 2-3 premiers picks.
- Préparation : « Bans probables contre nous », d'après les bans subis dans l'historique (l'adversaire préparé compte double).

## 1.12 — 26/11/2026
- Historique : stats de chaque game en miroir. Au centre, le rôle avec nos champions et les leurs ; de chaque côté, la même stat (or, puis CS, puis KDA, puis dégâts). La meilleure valeur de chaque paire est en vert, la moins bonne en rouge. Les objectifs (tours, drakes, barons, héraut, larves) suivent le même principe. Sur téléphone, les dégâts sont masqués pour garder le tableau lisible.
- Série du 26/11 contre EQX classée en « Compétition ».

## 1.11 — 26/11/2026
- Flex adverses plus lisibles : l'alerte orange « ⚠ Viktor : flex possible ADC / Mid » s'affiche aussi pendant nos bans (bans 4-5 compris), pas seulement pendant nos picks. Sur la carte du pick adverse, une ligne « ADC ou Mid ? » remplace le badge tronqué. Vérifié en rejouant la vraie game 2 contre EQX (26/11) jusqu'aux bans 4-5.

## 1.10 — 26/11/2026
- Flex adverses : le rôle d'un pick adverse tient compte de tous les joueurs qui l'ont dans leur pool, même hors de son rôle habituel. Exemple : Viktor first pick par EQX, avec 40 games pour Maliketh (ADC) et 24 pour Para (mid). Si deux joueurs le jouent vraiment, le pick est marqué « Flex ? ADC/Mid », nos suggestions ne supposent plus un rôle, et un bandeau orange prévient : « Viktor peut être un flex… évitez de le counterpick dans un rôle précis tant que son rôle n'est pas confirmé ».
- Bans 1-3 dès la game 2 : une ligne « Game N · nos bans 1-3 » rappelle nos trois premiers bans de la game précédente, à part des autres suggestions (clic = ban).

## 1.9 — 26/11/2026
- Drafter, passage à la game suivante : quand Drafter ouvre la game 2 sans lien avec la page de la game 1, recliquer le favori sur la nouvelle page ouvrait une deuxième fenêtre de l'outil, et l'ancienne restait bloquée sur la game 1. Désormais, la fenêtre qui suit la game la plus récente garde la synchro, les autres se ferment toutes seules (ou affichent « Cette fenêtre n'est plus reliée à Drafter »). La nouvelle fenêtre reprend la série : la game 1 passe en fearless, la game 2 se remplit en direct. Reproduit puis vérifié sur une copie locale de Drafter (lien normal et ouverture sans lien).

## 1.8 — 26/11/2026
- Correctif : si les profils adverses ont disparu en local (série remise à zéro, nouveau navigateur…), l'outil recharge automatiquement la préparation publiée au prochain chargement (Ctrl+F5).
- Drafter : un champion survolé mais pas encore validé (ban ou pick, chez nous comme chez eux) s'affiche en transparence avec un contour en pointillés dans sa case (« survolé sur Drafter »). Il n'est jamais compté dans la draft ni dans les calculs tant qu'il n'est pas validé. Avant, il n'apparaissait pas du tout.

## 1.7 — 26/11/2026
- Nouvelle famille « Early game » ⚡ (Renekton, Lee Sin, Draven, LeBlanc, Elise, Lucian…).
- Tempo des compos (dès 3 picks), sous chaque équipe : « Leur compo mise tout sur l'early, sans scaling : même menés, chaque minute joue pour nous » (et l'inverse pour une compo de scaling, ou pour la nôtre). Une compo adverse sans scaling met en avant nos champions de scaling (« Exploite leur compo sans scaling »), une compo lente fait ressortir nos champions d'early.
- Hors pool : s'ils sont vraiment excellents dans la draft (à 8 points ou moins du 5e choix), ils passent en 6e-7e position. Sinon, ils restent rangés plus loin.

## 1.6 — 26/11/2026
- Champions « hors pool » : ils ne sont plus forcés en 4e-5e position. Ils se rangent selon leur score, après les champions habituels du joueur, au plus loin en 8e-9e position pour rester visibles sur PC. Le bandeau et l'anneau bleu suffisent à les repérer, et le choix revient au joueur.

## 1.5 — 26/11/2026
- Nos picks 4-5 : dès 3 picks chez nous, bandeau « Notre compo manque d'engage / de réception : les champions en bleu la combleraient » au-dessus des suggestions. Anneau bleu sur les 4 premiers champions de chaque rôle qui comblent ce manque, et 2 champions hors du pool du joueur mais forts dans la draft actuelle, placés en 4e-5e position avec l'étiquette « hors pool », pour en discuter avec le joueur.

## 1.4 — 26/11/2026
- Bans 4-5 : le poids des critères de famille (compléter / casser la synergie) dépend de la taille du pool du joueur adverse à ce rôle (champions à 10 games ou plus encore disponibles) : pool large → logique de compo à plein ; pool réduit (≤ 3) → effet réduit à 30 %, ses conforts et ses counters gardent la main (mention « Pool réduit » dans la raison).
- Texte de la stratégie : « aucun champion disponible chez nous pour punir leur compo » (au lieu de « outil »).
- Raisons des bans dédoublonnées.
- Préparation EQX : rang actuel et pic d'elo de chaque joueur dans les fiches.

## 1.3 — 26/11/2026 · stratégie des bans 4-5
- Bans 4-5 : l'outil choisit une stratégie selon nos propres outils. Si on a encore (S/A, disponibles, à nos rôles restants) de quoi punir leur compo et qu'ils peuvent combler leur trou → « Les priver d'engage / de réception » (bans des champions qui le combleraient). S'ils ne peuvent plus le combler, ou si on n'a pas de quoi les punir → « Casser leur synergie » (bans des champions qui renforcent leur famille dominante). La stratégie s'affiche au-dessus des bans ; les bans qui la servent ont un anneau bleu.
- Nos picks : critère « Exploite leur compo » (dès 3 picks adverses) pour les champions qui punissent leur trou ou leur famille dominante (dive/catch contre zéro réception, poke contre zéro engage, réception contre du tout-engage…). Anneau vert sur au plus 3 champions par ligne, parmi les mieux notés.

## 1.2 — 26/11/2026
- Icônes de famille : placées à côté du menu de rôle (qui passe en plus petit) et renvoyées à la ligne s'il manque de place ; plus aucune superposition, vérifié en 390, 768, 1024, 1280 et 1920 px (contrôle ajouté aux tests).
- Préparation : les profils adverses n'affichent plus que l'icône du champion, ses games et son winrate (le nom reste au survol).

## 1.1 — 26/11/2026 · retours du coach
- Prédiction adverse : ce que leur joueur prend d'habitude en solo Q contre NOTRE champion de lane (détail « vs » d'op.gg) remonte dans ses picks probables et dans les bans 4-5 (ex. Thresh locké → Milio, Karma, Lulu, Rakan pour leur support).
- Fiches adverses vivantes : tout champion indisponible (pické, banni, déjà joué en fearless) disparaît de la fiche, counters compris ; quand notre rôle est locké, la fiche compare à notre pick et affiche « Ce qu'il joue d'habitude contre X ». Corrigé : la ligne Flex citait le joueur lui-même.
- Familles de jeu : icônes à côté de chaque pick (Engage ⚔, Pick/Catch 🎯, Réception 🛡, Poke ☄, Dive ⤵, Teamfight ✸, Split ↯, Scaling ⏳) et bilan sous chaque compo (familles présentes, engage ou réception manquants en rouge). Visuel provisoire.
- Bans 4-5 : priorité aux champions qui combleraient le trou de leur compo (« Compléterait leur compo : Réception qui leur manque »), puis à ceux qui renforceraient une famille déjà marquée.
- Tests : dossier tests/ (tests/run.sh) lancé avant chaque version — 300 drafts aléatoires sur le moteur, puis drafts complètes bleu/rouge sur ordinateur et mobile avec ouverture de chaque fiche adverse à chaque étape.

## 1.0 — 21/11/2026 · première version officielle partagée à l'équipe
- Numérotation remise à zéro : cette version (anciennement v12.26) devient la 1.0. Les entrées ci-dessous (v11 à v12.26) retracent le développement avant la sortie.
- Guide de l'outil réécrit pour les joueurs de l'équipe ; « Fin de série » et l'envoi des stats restent gérés par Bastien.
- Correctif (même version) : un champion S ou A de la tier list n'est plus enterré par le critère Timing (« rarement pické aussi tôt en pro ») ; il garde au moins 0,75 (S) ou 0,5 (A) sur ce critère. Ex. Corki revient dans le top 3 ADC en début de draft.

## v12.26
- L'outil s'ouvre toujours sur l'onglet Draft.
- Une draft en cours depuis plus de 6 h est effacée à l'ouverture (l'outil repart propre) ; un rechargement en pleine draft la garde.
- Guide de l'outil réécrit pour un nouvel utilisateur, avec une partie « Gérer l'outil pendant une série » (favori Drafter, Fin de série, préparation d'un PC).

## v12.25
- Analyse de draft : les 4 matchups (top, jungle, mid, botlane) toujours affichés, même proches de 50 % ; sans duel mesuré, estimation par l'écart de winrate des champions, marquée « ≈ » (et comptée moins fort dans l'estimation de victoire).
- Plan de jeu : uniquement les conseils marqués (lane à 55 % ou plus / 45 % ou moins, net écart de profil entre les compos) ; plus aucune phrase générique.
- Bans conseillés : seule l'étiquette « Contrable par nous » reste (nos counters au survol) ; icônes « Counter » et phrase « On peut le laisser » retirées.

## v12.24 — passe de test
- Scores des paires et duos plafonnés à 100 (on voyait 102-106).
- Analyse finale : « undefined 48.5 % » remplacé par « Botlane 48.5 % ».
- Analyse finale : les anti-synergies (valeurs négatives) ne sont plus listées comme « Synergies ».
- Bans : quand ils bannissent un de nos conforts S/A qui contre un de leurs champions, le signal « préparé par leurs bans » est affaibli (ils visent surtout notre joueur) ; il n'apparaît plus qu'au-delà d'un seuil.
- Sélecteur Blue/Red : plus de côté surligné tant que le côté n'a pas été choisi.
- Mobile : bulles de prédiction adverses qui dépassaient la colonne, page qui débordait à droite, onglets joueurs du Pool coupés (Yeyozz, Bounty) → corrigés.
- Réglages : texte « Sources » mis à jour (duos pro 2025-2026, Parthénon + Fin de série, solo Q multi-comptes).
- Icône d'onglet ajoutée (erreur 404 favicon).

## v12.23
- Fiches adverses recentrées sur le joueur : retirés « Hors de son op.gg », « Pool large » et « Style ». Gardé : one-trick, pool resserré, nouveau « Pool réduit » (4 champions ou moins à 10 games).
- Flex clarifié : « Viktor — il le joue, et Para aussi (mid) ».
- « À laisser » seulement en vraie sous-performance : ≥ 25 games, ≤ 43 % de victoires et KDA < 2,2.
- Prédiction : un champion hors de leur pool compte très peu en début de draft, un peu plus en fin de draft (picks 4-5), surtout s'il punit notre compo.
- Préparation EQX : notes raccourcies (picks récents sans stats, plus de titulaire/remplaçant).

## v12.22
- Préparation : raisons des bans conseillés resserrées, chacune appuyée par une stat (games, winrate, KDA, part de ses parties) ; plus de « joueur n°X sur 5 ».
- Bug visuel corrigé : le champ du joueur 5 ne dépasse plus du cadre.
- Textes d'aide superflus retirés (bans conseillés, analyse op.gg, Pool, choix du côté, historique vide) pour alléger l'outil.

## v12.21
- Solo Q à jour (op.gg du 21/11) pour Fabien (BBJ Billy), JH (BBJ Shadouxe) et Bastien (Shigeo) : tous les champions joués au moins 3 fois, plus seulement les 10 premiers.
- Pool : un champion n'apparaît plus « hors tier » à cause des games d'un autre joueur (ex. Bard chez Léo, joué une fois par Fabien au support). Seules ses propres games en équipe à ce rôle ou ≥ 20 games en solo Q l'y font entrer. Ligne renommée « Hors tier ».

## v12.20
- Fayk et Billy affichés sous leurs prénoms : Romain et Fabien (tiers, lineups, historique et préparation migrés automatiquement).
- Solo Q cumulée sur tous les comptes : Romain (BBJ Faykedit + la kipa a yahu + I must improve), Léo (BBJ Shogui + BlessedByVictini, qui manquait).
- Onglet Pool : cases équipe / solo Q plus petites, note de performance retirée des icônes (visible dans la fiche).

## v12.19
- Note de performance : le winrate (lissé) devient le facteur majeur (50 %) ; KDA, part des dégâts, or à 15 min et écart de CS avec le vis-à-vis comptent 12,5 % chacun (comparés à la moyenne du joueur à ce rôle). Écart de CS ajouté à la base Parthénon et lu dans les exports.
- Onglet Pool : chaque champion affiche le même format, games en équipe (scrims + compétition, mis en avant) et solo Q à côté, même à 0 ; pastille de note de performance en coin quand il y a des games en équipe.

## v12.18
- Fiches du Pool : les séries exportées avec « Fin de série » (historique de l'outil, stats du client) s'ajoutent automatiquement à la base Parthénon (jusqu'au 17/11). Plus besoin de repasser par le Parthénon.
- Score de performance revu : 50 = niveau habituel du joueur à ce rôle (comparé à sa propre moyenne, plus à toute la partie). 45 % winrate lissé, 20 % KDA, 15 % part des dégâts, 20 % or à 15 min (remplacé par le winrate quand l'export n'a pas l'or à 15 min). Les petits échantillons sont ramenés vers 50.

## v12.17
- Yeyozz (remplaçant top) : tier list tirée de son op.gg 2026 + 2025 (S : Jax, Darius, Aatrox ; A : Zaahen, Ambessa, K'Sante, Olaf ; B : Mordekaiser, Renekton, Yone, Dr. Mundo ; C : Sett, Urgot, Nasus, Camille).
- Onglet Pool : cliquer un champion ouvre une mini fiche sur nos parties en scrim/compétition uniquement (games, V-D, winrate, KDA, part des dégâts, or à 15 min, score de performance /100). Les boutons de tier restent dans la fiche.
- Score de performance : 35 % winrate lissé, 25 % KDA et 20 % part des dégâts (comparés à la moyenne du rôle), 20 % écart d'or à 15 min.

## v12.16
- Bans : la préparation suit leurs bans. S'ils bannissent l'un de nos counters d'un de leurs conforts (ex. Kassadin de JH → Cassiopeia de Para), ce confort remonte avec « ⚠ Ils ont banni X, notre counter : pick probable ».

## v12.15
- Bans 1-3 : notre équipe compte aussi. Si le joueur concerné a un counter qu'il maîtrise (et encore disponible en fearless), le confort adverse descend (jusqu'à −30 %, moins si c'est leur meilleur joueur) et reste affiché avec « On peut le laisser : … le contre ».

## v12.14
- Bans 1 à 3 : uniquement l'affinité des adversaires (volume, part de leurs games, winrate, KDA), sans méta ; les suggestions pro/méta passent après. En fearless, les champions déjà joués sortent et les conforts restants prennent le relais à chaque game.
- Bans 4 et 5 : inchangés (adaptés aux picks, counters, blindables).

## v12.13
- Plan de bans : réflexion globale, plus de quota d'un ban par joueur (un joueur au-dessus du lot avec deux gros conforts peut prendre deux bans).
- Score de ban centré sur le confort du compte : volume de games, part de ses parties, winrate et KDA ; la force sur le patch ne compte que s'il joue le champion (ex. EQX : Ahri, Jhin, Olaf, Rell devant ; Leona, 4e champion de Sakuya, redescend).

## v12.12
- Nouveau joueur remplaçant : Bounty (coach, support). Tier list tirée de son op.gg 2026 (S : Soraka, Leona, Taric, Milio).
- Remplaçant dans la lineup (Bounty ou Yeyozz) : son affinité pèse 1,6× dans le score, pour prioriser son confort.
- Préparation : EQX (Azzgard, FKR1, Para, Maliketh, Sakuya), lineup avec Bounty au support.

## v12.11
- Affinité : les 72 scrims du Parthénon (+ 19/11) sont comptés par joueur et par rôle ; leurs résultats donnent un bonus/malus lissé d'au plus ±15 % (ex. Syndra chez JH, 2 V sur 7, baisse ; peu de games = presque neutre). Les tier lists de l'outil restent la référence, pas celles du Parthénon.
- Synergie : les duos déjà joués par l'équipe (≥ 3 games) comptent dans le score, sans affichage (Yunara + Lulu 0/3 en malus ; Jinx + Milio, Tristana + Nautilus en bonus).

## v12.10
- Tuto : titre « Bienvenue dans l'outil draft de BBJ », phrase d'intro retirée ; il ne s'ouvre plus tout seul, seulement avec le bouton Tuto.

## v12.9
- Bouton « Tuto » (icône livre) en haut de l'outil : le tuto intégré, ouvert automatiquement à la première ouverture.

## v12.8
- Poids du score de pick : affinité 25, méta 25, synergie 25, matchup/blind 25 (le top garde +35 %).
- Matchup/blind = une seule unité : laner adverse connu → 100 % counter ; pas encore connu → 100 % blindabilité (first pick bleu = blind pur).

## v12.7
- « Fin de série » envoie aussi la série au script du PC, qui l'ajoute avec les stats du client à team.json sur GitHub : toute l'équipe la voit sans passer par Claude (clé GitHub à poser une fois dans Documents\BBJ\github-token.txt).

## v12.6
- Fin de draft : boutons « Partie suivante » et « Fin de série ».
- « Fin de série » archive la série et lance le script du PC (lien bbj-export://, à installer une fois) : il exporte les parties du client LoL et renvoie leurs stats à l'outil, qui les range dans la série (résultats compris).

## v12.5
- Relais Drafter : quand Drafter ouvre la game suivante dans une nouvelle fenêtre (lien « Partie N »), le relais l'ouvre lui-même, s'y réinstalle et garde la même fenêtre d'outil : plus besoin de recliquer le favori. L'ancienne fenêtre se tait.
- L'outil ignore une game précédente de la même room (deux fenêtres Drafter ouvertes).

## v12.4
- Historique : la vue d'une game affiche ses stats importées du client (KDA, or, CS, dégâts, vision par rôle, objectifs, durée) et le vrai nom de l'adversaire de la série.
- « Retour » disponible aussi une fois la draft finie ; il efface aussi une correction manuelle.
- Revue de bugs : 550 drafts aléatoires sur le moteur + parcours complet de l'interface et du relais Drafter, sans erreur.

## v12.3
- Duos nommés : une paire choisie exprès ensemble en pro (co-occurrence ≥ 2, même rotation) garde l'étiquette « duo » même si elle performe mal (Yunara + Lulu, Lucian + Milio…). 28 duos.
- Le bonus de duo suit sa performance : bonus jusqu'à +3 pour un duo gagnant, malus jusqu'à −2,5 pour un duo perdant ensemble.

## v12.2
- Duos pro recalculés sur 12 746 games 2025-2026 (ligues majeures + LCK CL, EMEA Masters, LFL…), récentes pondérées plus fort, refontes exclues (Mel avant 26.22, Nami avant 26.11, Shyvana, Gwen, Bel'Veth…).
- Un duo pro = ≥ 20 games effectives, jamais perdant ensemble, et soit choisi exprès ensemble (co-occurrence ≥ 2, même rotation de draft), soit nettement gagnant (+4 pts sur ≥ 35 games). 19 duos retenus.
- Le gain de victoire pro ensemble devient une source de synergie (positive ou négative).

## v12.1
- Correctif urgent : la v12.0 bloquait les suggestions côté rouge en picks 1-2 (erreur dans le calcul des duos).

## v12.0
- Duos : jamais avec une anti-synergie mesurée ; jouer souvent ensemble en pro ne suffit plus (il faut une synergie mesurée ou un bon winrate ensemble). Fini Lulu + Lee Sin, Olaf + Lee Sin, Lulu + Ahri.
- Alerte « support exposé » retirée (affichage épuré).
- Picks adverses prédits : cercle rouge autour de ceux qui sont très dangereux pour notre compo (gros counter de notre lane, ou grappin/anti-dash qui punit notre compo).

## v11.9
- Correctif : un champion présélectionné pour l'adversaire ne décale plus les prédictions des cases suivantes (plus de rôle en double).

## v11.8
- Côté rouge : les cases R1 et R2 fusionnent pendant les bans 1 ; paires verticales (un champion au-dessus de l'autre), au moins 5 affichées.

## v11.7
- Idées de picks sur une seule ligne, dans l'ordre strict du score (plus de limite de 2 par rôle).
- Côté rouge : paires R1-R2 en bulles partagées (deux champions + score commun), autant que la largeur le permet.

## v11.6
- Idées de first pick (bleu) / paires R1-R2 (rouge) affichées en bulles dans nos premières cases, par score.
- Lecture des bans adverses : bannir les counters d'un champion = ils le préparent ; un champion qu'ils bannissaient dans une game précédente et laissent ouvert = pick prévu (first pick s'ils passent bleus). Les bans visant nos conforts comptent peu.
- Bans de phase 2 : « Pick préparé par leurs bans » remonte en priorité.

## v11.5
- Phase de bans 1 : idées de first pick (bleu) ou de duo R1-R2 (rouge), selon le score de l'outil, mises à jour à chaque ban.
- Picks adverses prédits : 60 % leur pool solo Q, 40 % réflexion (counter de nos picks, synergie avec leurs picks, méta, mécaniques qui nous punissent). Recalculés à chaque pick et ban, des deux côtés.

## v11.4
- Drafter : un champion montré mais pas encore confirmé n'est plus compté (l'outil attend la confirmation).
- Corrections manuelles d'un pick/ban (raté ou erroné) gardées : Drafter ne les écrase plus, et elles partent dans l'historique.
- Pick raté cliquable pour le corriger.

## v11.3
- Analyse de fin de draft : côté rouge, BBJ et notre % de victoire passent à droite, l'adversaire à gauche (cartes et lanes aussi).

## v11.2
- Alerte « support exposé au contre » (et « bot exposé » tant que leur support n'est pas choisi), avec les contres probables.
- Grappins contre bot peu mobile, anti-dash contre compo à dashs : pris en compte dans les alertes et les bans de phase 2.
- Fiches : « Hors de son op.gg, peut sortir » (champions très présents en pro ou en solo Q).
- Historique : stats des parties importées du client LoL.

## v11.1 — 20/11/2026
- Bug G3 du 19/11 corrigé : Drafter affiche les icônes de lane dès la G2/G3 ; l'outil ne les lit plus qu'une fois les 10 picks faits (sinon chaque champion prenait la lane de sa case et les rôles devenaient « ? »).
- Historique : scrim contre Funky (19/11) ajouté depuis Drafter (L, L, W).

## v11.0 — 19/11/2026 — version semi-finale (partage à l'équipe)
- Draft automatisée avec Drafter (favori « BBJ ➜ Drafter » en fenêtre à part), fiches adverses, bans/picks calibrés sur les games pro 2026, patch 26.23.
- Préparation du soir : Funkγ Swanny confirmé top, pool top complété avec ses saisons 2024-2025 (main top avant).

## v10.22 — 19/11/2026
- Fiches : « Flex » seulement si le champion est dans le pool affiché de deux de leurs joueurs, chacun à son rôle (ex. « Karma (aussi ChromosomeXX en support) »).

## v10.21 — 19/11/2026
- Échelle finale : ≤ 92 score normal (90+ = très bon pick) ; 93–98 = les 3 critères réunis (counter de lane ≥ ~54 %, synergie + cohérence de compo, confiance du joueur), plus haut quand ils sont maximisés ; 98–100 = « pick de génie » : 3 critères + casse la compo adverse (exploite leur faiblesse : réception, engage, teamfight, early ; ou écrase sa lane).
- Unslott (mid adverse) : vrai niveau Master (compte perdu, Diamant 3 affiché) → Master estimé, remonte dans le classement et les bans ; note dans sa fiche.

## v10.20 — 19/11/2026
- Échelle des scores élargie : 90+ = très bon pick ; 94+ seulement avec gros counter + synergie/compo + confiance du joueur ; 98–100 = « pick de génie » (tous les critères au maximum).
- Préparation de l'adversaire du 19/11 (Bibbyy, BDG Invisi, Unslott, Funky Reky, Funkγ Swanny) dans l'outil et la fenêtre Drafter.

## v10.19 — 19/11/2026 — calibrage pro 2026
- Calibrage sur 1 498 games pro 2026 (détail : projet « calibrage-pro-2026 ») : % de victoire resserré (×0,6, 35–65 %) ; matchup top +35 % (score de pick et analyse finale) ; nouvelle part « Compo » (cohérence / faiblesses) à partir du 3e pick ; méta = 60 % pro / 40 % solo Q ; léger ajustement du premier pick bleu selon les B1 pro (Cassiopeia, Vi, Ezreal, Orianna + ; Jarvan IV, Jayce, Karma, Syndra, Bard −).

## v10.18 — 19/11/2026 — patch 26.23
- Notes officielles 26.23 : buffs Annie, Azir, Bard, Ezreal, Galio, Gnar, Mel, Vel'Koz, Vi (+0,07 force méta, +0,6 % WR dans les matchups) ; nerfs LeBlanc, Master Yi, Syndra (-0,09, -0,8 %). Données de jeu encore en 26.22 (patch sorti la veille), à remplacer quand il y aura assez de games.

## v10.17 — 19/11/2026
- Répétition générale sur une vraie room Drafter (2 games, fearless) : côté choisi d'un clic, ban et pick ratés, échange, bans phase 2, confirmation des rôles, passage en G2 avec fearless et bans recalculés : OK.
- Drafter recharge sa page à chaque nouvelle game : bandeau « reclique le favori » dans l'outil ; une nouvelle room enregistre la série précédente dans l'Historique (préparation gardée).

## v10.16 — 19/11/2026
- Drafter « Confirmer les rôles » : l'outil lit la lane de chaque case, garde l'ordre de pick et prend les rôles exacts des deux équipes.
- Nom de l'adversaire de la préparation jamais écrasé par Drafter ; diagnostic `bbj-ping` pour les tests.

## v10.15 — 19/11/2026
- Drafter : une nouvelle room repart d'une série vide ; une room vide efface la draft restée en mémoire après ~2 s.
- Fearless G2/G3 : bans de préparation recalculés sur les pools adverses sans les champions déjà joués (conforts restants en cible) ; fiche : ligne « Fearless : déjà joués … · il lui reste … », champions brûlés barrés et en fin de pool, counters/réponses limités aux champions encore disponibles.

## v10.14 — 19/11/2026
- Bans « pro / méta » (seuls sans préparation, 2 sur 10 avec) : 45 % présence pro (picks + bans, sans racine), 25 % force solo Q, 30 % danger pour nos S/A (counters) ; malus si le champion est dans nos tiers S/A ; côté rouge +25 % blindable.

## v10.13 — 19/11/2026
- Pick adverse : rôle le plus probable du champion, départagé par le joueur adverse qui le joue le plus à son rôle ; badge « Flex ? » retiré de la draft.
- Fiches : « contre » simplifié, ligne « Joue aussi » retirée.

## v10.12 — 19/11/2026
- Matchups refaits et recroisés : lolalytics patch 16.22 Maître+ et Émeraude+, les deux sens de chaque matchup fusionnés, petits échantillons ramenés vers 50 % ; 3 240 matchups de lane + 561 croisés bot. Anciennes données lolstats retirées. Vérifs ponctuelles op.gg / u.gg.
- Fiches : leurs counters affichés « leur champion contre notre champion » ; icône support = bouclier.

## v10.11 — 19/11/2026
- Fiches : « Pool large : N champions joués », ligne dégâts retirée, mentions « notre winrate » retirées ; nouvelles lignes « Flex ? » (champions de son pool surtout joués à un autre rôle) et « Joue aussi <rôle> ».
- Draft : un pick adverse joué par plusieurs de leurs joueurs à des rôles différents (ou à un rôle inhabituel) reçoit le rôle du joueur le plus probable et un badge « Flex ? » (détail au survol).
- Icônes : herbe haute pour la jungle, ward pour le support.

## v10.10 — 19/11/2026
- Bans : classement 1 à 5 des joueurs adverses pris en compte (bonus dégressif du n°1 au n°4, malus au n°5).
- Fiches : place #1–#5 en haut à gauche, sans #tag ni KDA ni ligne de classement ; pool réparti sur 1 ou 2 lignes équilibrées ; winrates toujours du point de vue de notre champion ; phrase de pool clarifiée ; « À laisser » = champion souvent joué mais perdant ; nos champions proposés seulement si joués en scrim/compétition ou très méta.
- Pools : score d'affinité masqué.

## v10.9 — 19/11/2026
- Joueur le plus fort en face (fiche + bans) : 1) LP actuels et pic (> 100 pts d'écart), 2) sinon WR élevé en peu de games, 3) sinon pool le plus méta + KDA. Fiche : rang, pic, games, WR, KDA, classement des 5.
- Étoile de la grille plus petite, sans lettre (couleur = tier).

## v10.8 — 19/11/2026
- Grille des champions, à notre tour de pick : étoile S/A/B sur nos champions des tier lists ; avec un filtre de rôle, nos S puis A puis B en tête (indisponibles en fin de liste).

## v10.7 — 19/11/2026
- Fiches des joueurs adverses : 5 icônes de rôle sous les bans adverses → profil (forme du pool, style, dégâts, champion fiable), champion pool (grisé si indisponible), ses counters à nos S/A et nos réponses.
- Bouton « Drafter » et ouverture par lien retirés (le favori fait tout) ; le favori s'installe depuis Réglages.

## v10.6 — 19/11/2026
- Au début de chaque game, l'outil demande d'un clic si BBJ est Blue ou Red (tout s'adapte à ce choix). Automatique si Drafter affiche BBJ / Blocked by Jungle. Devinette par les pools retirée.

## v10.5 — 19/11/2026
- Bans et picks ratés détectés automatiquement (ban barré vide / pick « None » sur Drafter) : case ∅, l'outil passe tout de suite à l'étape suivante, et la case se remplit dès que l'échange est accepté sur Drafter. Bouton « Ban raté » retiré.

## v10.4 — 18/11/2026
- Bans ratés : le favori lit les emplacements fixes de Drafter ; un ban vide alors que la draft a continué devient « ∅ » et l'outil passe à l'étape suivante. Bouton « ∅ Ban raté » en saisie manuelle.

## v10.3 — 18/11/2026
- Le favori ouvre l'outil dans **une fenêtre à part** (2e écran) au lieu d'un panneau qui cachait un côté de Drafter ; petit badge de statut en bas à gauche de Drafter.
- Notre côté : choix manuel Blue/Red gardé pour la game > nom d'équipe > picks qui collent à nos pools (S/A) ; alerte « Quel est notre côté ? » si doute.

## v10.2 — 18/11/2026
- La synchro par onglets ne passe pas depuis claude.ai (lien entre fenêtres coupé). Nouveau favori : **l'outil s'ouvre en panneau dans la page Drafter** (`relay/overlay.js`), hébergé sur GitHub Pages, et reçoit la draft en direct.
- Version GitHub Pages : lit `team.json` (copie des tier lists, line-up, préparation, historique) mise à jour par Claude ; mode `?embed=1` compact.

## v10.1 — 18/11/2026
- Fin de série : « Nouvelle série » vide la préparation de l'adversaire (op.gg, bans de préparation) ; son op.gg est gardé dans l'Historique. Bouton « Effacer la préparation » dans Préparation.
- Statut Drafter en haut de l'outil : « Drafter connecté · draft remplie automatiquement » (vert) ou « déconnecté · saisie manuelle ».

## v10 — 18/11/2026
- **Drafter en direct** : favori « BBJ ➜ Drafter » (relais, `relay/relay.js`) qui lit picks et bans sur la page Drafter toutes les 0,5 s et les envoie à l'outil ouvert dans le même navigateur. Côté Blue/Red détecté via le nom d'équipe, adversaire repris, rôles devinés (tier lists), passage auto à la game suivante avec le fearless.
- Table des clés numériques Riot (bans Drafter).
- Outil renommé « BBJ Outil Draft » (ex-BBJ Draft Lab).

## v9.5
- Tier list ramenée à 20 % de l'affinité (était 35 % en v9.4, 15 % avant) ; champion absent de la tier list : −10 %.
- Critère Timing basé d'abord sur la position de pick du champion lui-même en pro (Orianna 78 → 92 au first pick Blue).
- Cases vides adverses : pool restant du joueur (op.gg) au lieu des prédictions de picks (jugées incorrectes en scrim).

## v9.4
- Tier lists du 17/11 de tous les joueurs comme référence ; Darius de Billy (joué top) et Malzahar de JH retirés.

## v9.3
- Historique : Blue/Red, type de série Scrim/Compétition, nom d'adversaire modifiable.

## v9.2
- Onglet **Historique** (séries archivées par « Nouvelle série »), boutons Victoire/Défaite par game. Première série : Scrim vs PickUp 2-1 (17/11).

## v9.1
- Double-clic qui confirme un champion (bug corrigé) ; tier lists Fayk et Léo à jour.

## v9 — données réelles
- Matchups solo Q **lolalytics Maître+ patch 26.22**, tous rôles (~3 700) + 861 matchups croisés bot (ADC vs support) ; anciennes données lolstats seulement en complément.
- **857 drafts pro 2026** (gol.gg : Worlds, ligues d'été, EWC) : ordre de pick par rôle (J → ADC → Sup → Mid → Top aux Worlds), position de pick par champion, 421 duos pro réels (≥ 8 games).

## v8.x
- Lignes de suggestions remplies sur toute la largeur, top à taille normale, survol limité à la bulle.
- Duos pro à confirmer pick par pick ; bonus de synergie quand un partenaire de duo est pické.
- Blind/counter recalculé : solidité face aux counters courants + position de pick pro relative au rôle + force méta.
- Notes selon le côté et le moment de la draft (first pick, picks 1-2 Red, exposition au dernier pick, dernier pick = counter) ; nouvelle échelle d'affichage (90+ = excellent).
- Rôle déjà pické en face = prioritaire ; botlane croisée ; prévisualisation de leurs picks (retirée en v9.5) ; bans de phase 2 = probabilité × danger, alertes « casserait votre compo ».
- Kog'Maw : les games solo Q ne comptent qu'au rôle réellement joué.

## v7
- 4 critères : affinité (games solo Q + scrims), méta (pro + solo Q), synergie, matchup/blind.
- Écran de draft sur une page : indicateur de tour, suggestions seulement à notre tour, Confirmer sous la grille.
- Analyse de fin de draft (chances de victoire, forces/faiblesses, plan de jeu) ; duos avérés ; synergies top-mid.

## v1 à v6
- Base de l'outil : règles de draft fearless BO3, line-up modifiable, pools et tier lists, préparation via multi-op.gg (analyse quotidienne planifiée), 7 bans prioritaires argumentés, counters par rôle, icônes des champions, base de données partagée de l'équipe.
