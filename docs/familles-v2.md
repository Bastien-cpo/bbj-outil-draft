# Familles v2 — branchées au moteur en v2.5 (15/12/2026)

Profils dans `src/fams.js` (inclus dans le build, utilisés par `engine.js` : `planRead`, `planEdge`, `familyGaps`, `exploitOf`, `dmgIndex`). Poids 0-3 : 6 plans de jeu (E engage/teamfight, P pick, D dive, K poke/siège, F front-to-back/protect/désengage, S split) + 3 outils (t frontline, r réception/désengage, i initiation). Dégâts = données `DMG_RAW` (indice par champion et rôle, AP %). Les 173 champions sont couverts ; Locke et Zaahen classés par Bastien ; Blitzcrank sans frontline (volontaire).

## Relations entre plans (guides Dignitas, EarlyGame, GuildOrder, GameWitted) — REMPLACÉES en v2.6 par la matrice mesurée en pro (`docs/analyses/familles-pro-2026.md`)
- Engage bat Poke, Split, Pick · perd contre Front-to-back/désengage
- Front-to-back/désengage bat Engage, Pick · perd contre Poke, Split
- Poke bat Front-to-back/désengage · perd contre Engage, Dive
- Pick bat Split, Poke · perd contre Engage, Front-to-back
- Dive bat Poke, et Front-to-back si leur réception < 3 · perd contre Front-to-back avec réception ≥ 3
- Split bat Front-to-back/désengage, Poke · perd contre Engage, Pick, Dive

## Nos 88 games (scrims + officiels)
Aucun signal fiable sur les plans : notre plan dominant 58-65 % partout, triangle « on bat leur plan » 13-12 (52 %) contre « ils battent le nôtre » 19-10 : trop peu de games, ou plan théorique ≠ exécution. Top tank + ADC F2B + support réception : 8-6. → pas de bonus « nos scrims » dans le score.
Dégâts : quartile de compo la plus faible en dégâts 11-11 (50 %), la plus forte 16-6 (73 %) : signal modéré qui soutient l'alerte dégâts.

## Liste par plan (état avant les corrections du 3e message ; la référence est `src/fams.js`)

**Engage / teamfight**
- Cœur (3) : Alistar, Amumu, Fiddlesticks, Jarvan IV, Kennen, Leona, Malphite, Nautilus, Neeko, Rakan, Rell, Sejuani, Wukong, Zac
- Secondaire (2) : Annie, Brand, Diana, Galio, Gnar, Gragas, Hecarim, Kled, Lillia, Lissandra, Maokai, Miss Fortune, Nilah, Nunu, Orianna, Ornn, Qiyana, Rammus, Rumble, Seraphine, Sett, Sion, Skarner, Vi, Yasuo

**Pick**
- Cœur (3) : Ahri, Bard, Blitzcrank, Elise, Evelynn, Kha'Zix, LeBlanc, Pyke, Rengar, Shaco, Talon, Thresh, Twisted Fate, Zed
- Secondaire (2) : Akshan, Annie, Ashe, Aurora, Camille, Fizz, Jhin, Lee Sin, Locke, Lux, Malzahar, Morgana, Naafiri, Nautilus, Nidalee, Nocturne, Nunu, Pantheon, Qiyana, Rek'Sai, Skarner, Syndra, Vex, Zoe

**Dive**
- Cœur (3) : Akali, Ambessa, Briar, Diana, Ekko, Fizz, Hecarim, Irelia, Kai'Sa, Katarina, Kayn, Naafiri, Nocturne, Samira, Vi, Viego, Xin Zhao
- Secondaire (2) : Bel'Veth, Camille, Elise, Gwen, Jarvan IV, Kassadin, Kha'Zix, Kled, Lee Sin, Master Yi, Olaf, Pantheon, Rek'Sai, Renekton, Riven, Sylas, Tristana, Volibear, Warwick, Yone

**Poke / siège**
- Cœur (3) : Caitlyn, Ezreal, Hwei, Jayce, Varus, Vel'Koz, Xerath, Ziggs
- Secondaire (2) : Anivia, Azir, Corki, Heimerdinger, Jhin, Karma, Lux, Mel, Nidalee, Senna, Smolder, Syndra, Taliyah, Viktor, Zoe, Zyra

**Front-to-back / protect**
- Cœur (3) : Aphelios, Azir, Braum, Cassiopeia, Dr. Mundo, Ivern, Janna, Jinx, K'Sante, Kayle, Kog'Maw, Lulu, Milio, Nami, Ornn, Renata Glasc, Smolder, Soraka, Tahm Kench, Xayah, Yunara, Yuumi, Zeri, Zilean
- Secondaire (2) : Aatrox, Alistar, Anivia, Ashe, Aurelion Sol, Cho'Gath, Corki, Darius, Draven, Galio, Gnar, Graves, Heimerdinger, Kalista, Karma, Karthus, Kindred, Lucian, Maokai, Mel, Miss Fortune, Mordekaiser, Morgana, Orianna, Poppy, Ryze, Senna, Seraphine, Sett, Shen, Shyvana, Sivir, Sona, Swain, Taric, Twitch, Urgot, Vayne, Veigar, Viktor, Vladimir, Zaahen

**Split**
- Cœur (3) : Camille, Fiora, Jax, Nasus, Quinn, Singed, Tryndamere, Yorick
- Secondaire (2) : Bel'Veth, Gangplank, Garen, Gwen, Illaoi, Irelia, Riven, Shen, Sion, Teemo, Trundle

**Outil Frontline** (2-3) : Aatrox, Alistar, Amumu, Braum, Cho'Gath, Darius, Dr. Mundo, Galio, Gnar, K'Sante, Leona, Malphite, Maokai, Nautilus, Ornn, Poppy, Rammus, Rell, Sejuani, Sett, Shen, Sion, Skarner, Tahm Kench, Volibear, Zac

**Outil Réception / désengage** (2-3) : Alistar, Anivia, Azir, Bard, Braum, Galio, Gragas, Ivern, Janna, Karma, Lissandra, Lulu, Maokai, Mel, Milio, Morgana, Nami, Orianna, Poppy, Renata Glasc, Seraphine, Shen, Sona, Soraka, Tahm Kench, Taric, Thresh, Vex, Yuumi, Zilean

**Outil Initiation** (2-3) : Alistar, Amumu, Annie, Ashe, Blitzcrank, Diana, Fiddlesticks, Galio, Gnar, Gragas, Hecarim, Jarvan IV, Kennen, Kled, Leona, Lissandra, Malphite, Maokai, Nautilus, Neeko, Nocturne, Nunu, Ornn, Qiyana, Rakan, Rammus, Rell, Sejuani, Sion, Skarner, Thresh, Vi, Wukong, Zac


## Règles de Bastien (15/12, 3e message) — à appliquer aux prochains classements
- Engage et teamfight restent dans la même famille (E), mais un champion purement teamfight sans engage (Brand) ne dépasse pas 1 en E.
- Pick : les ultis globaux (Nocturne, Pantheon) sont des picks forts contre les compos qui splittent → P3.
- Dive : 3 = atteint la backline ET la tue. Un champion qui la détruit mais se fait kite (Olaf) reste à 2 ; Katarina et Kayn à 2 ; Camille, Jarvan IV, Kassadin à 3.
- Front-to-back = la compo tue la frontline adverse d'abord. Un carry sans dégâts contre les tanks n'est pas F2B (Ashe = pick sur ses flèches, Veigar), un flanker non plus (Twitch), ni un champion de mêlée qui doit plonger (Zaahen = dive) ou un assassin à reset (Locke). Engage pur (Alistar) et Renata : pas de F2B à 2.
- Split : les vrais split-pushers sont à 3 (Trundle, Garen, Gwen, Illaoi en plus des cœurs).
- Poke : Jhin, Karma, Zoé montés à 3 (« un poil au-dessus » ; pas de demi-points).
- Provisoire (à confirmer) : Brand K2 (seul plan à 2), Udyr D2.

## Ce qui était branché en v2.5 (recalé en v2.6 sur les games pro : mélange des plans, relations mesurées, malus dégâts retiré)
- Icônes : jusqu'à 2 plans par pick (notes 2-3).
- Score « Plan » (méthode 1) : suit notre plan principal ou apporte l'outil qui lui manque (F2B : frontline + réception ; engage : initiation 3 ; poke : réception ; dive : 2 plongeurs ; pick : initiation).
- Score « Réponse » (méthode 2) : dès leur 2e pick, bonus/malus continu selon les relations, pondéré par la confiance de la lecture. Affiché seulement si confiance ≥ 45 %.
- Bilan : « Notre plan / Leur plan · X % » et « Manque … » seulement si le plan se dessine.
- Fin de draft : facteur « Plans de jeu » ±8 (au niveau des lanes, plus 15 %) + conseil de jeu ; facteur « Dégâts » ±3 avec leurs 2 menaces.
- Dégâts aux picks 4-5 : malus et tag « ⚠ Low dmg (x) » si la compo projetée < 4,1. Tags courts : « Counter Akali », « Bat leur poke », « Comble ».

## Méthodes proposées (validées le 15/12)
1. **Score — Cohérence** (remplace les « besoins » engage/réception de `cohesion`) : profil de notre compo = somme des poids ; plan principal = le plus haut. Un pick vaut par son poids dans nos 1-2 plans principaux + l'outil qui manque à CE plan (F2B : frontline + réception ; Engage : initiation ; Poke : réception ; Dive : 2 plongeurs ; Pick : initiation). Manques affichés seulement s'ils manquent au plan.
2. **Score — Réponse** (remplace le bonus binaire « Exploite leur compo ») : lecture de leur plan dès 2 picks adverses, confiance = part du plan dominant × nombre de picks ; bonus/malus continu selon les relations ci-dessus, poids modeste.
3. **Affichage** sans place en plus : une seule icône (plan principal) par pick ; une ligne « Notre plan : … (manque : …) » et « Leur plan : Poke · 70 % » qui remplacent le bilan actuel ; au plus un tag court par pick recommandé (« Bat leur poke »). Rien avant leur 2e pick, et rien si la confiance est faible.
4. **Fin de draft** : confrontation des plans dans `analyzeFinal` (verdict théorique en une ligne + comment jouer), poids limité (~15 %) à côté des lanes.
5. **Dégâts** : indice de dégâts de la compo (données `DMG_RAW`) ; à nos picks 4-5, malus si la compo passe sous le seuil (~4,1 = quartile bas) + alerte « Galio : counter d'Akali, mais compo à X de dégâts » et un counter qui apporte des dégâts en alternative. Côté adverse : leurs 2 menaces principales (AD/AP, burst ou DPS soutenu) dans la fiche et l'analyse finale.
