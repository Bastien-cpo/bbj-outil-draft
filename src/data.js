// ===== Base champions =====
// Nom;rôles (T J M A S, le 1er = principal);dégâts (AD AP MIX TK);early,scaling,teamfight,engage,peel,poke (0-3)
const CHAMP_RAW = `Aatrox;T,J;AD;3,1,2,1,0,1
Ahri;M;AP;2,2,2,1,0,1
Akali;M,T;AP;2,2,1,1,0,0
Akshan;M,A;AD;2,2,1,0,0,1
Alistar;S;TK;2,1,3,3,3,0
Ambessa;T,J,M;AD;3,1,2,2,0,0
Anivia;M,T,S;AP;1,2,3,1,2,2
Annie;M,S;AP;2,2,3,3,0,0
Aphelios;A;AD;1,3,3,0,0,1
Ashe;A,S;AD;2,2,3,2,1,2
Aurora;M,T;AP;2,2,2,1,0,1
Azir;M,T;AP;1,3,3,2,2,2
Bard;S;AP;2,2,2,2,2,1
Blitzcrank;S;TK;3,0,1,3,1,0
Braum;S;TK;2,2,2,1,3,0
Caitlyn;A;AD;3,1,1,0,0,3
Camille;T,S,J;AD;2,2,1,2,0,0
Cassiopeia;M,T,A;AP;2,3,3,1,1,1
Cho'Gath;T,J,M;TK;1,3,2,2,2,0
Corki;M,A;MIX;1,2,2,0,0,3
Darius;T,J;AD;3,1,2,1,0,0
Diana;J,M;AP;2,1,3,2,0,0
Dr. Mundo;T,J;TK;1,3,2,1,0,0
Draven;A;AD;3,1,1,0,0,0
Ekko;J,M;AP;2,2,2,1,0,0
Elise;J,S;AP;3,0,1,2,0,0
Ezreal;A,M;AD;2,2,1,0,0,3
Galio;M,S,T;AP;2,1,3,3,2,0
Gangplank;T;AD;1,3,2,0,0,2
Garen;T;AD;2,1,1,1,0,0
Gnar;T;AD;2,2,3,2,1,1
Gragas;T,J,S,M;AP;2,1,2,3,2,1
Graves;J;AD;3,1,1,0,0,0
Gwen;T,J,M;AP;1,3,2,1,0,0
Hwei;M,S,A;AP;1,2,3,1,1,3
Irelia;T,M;AD;3,1,2,2,0,0
Ivern;J;AP;1,2,2,1,3,0
Janna;S;AP;1,2,2,0,3,1
Jarvan IV;J;AD;3,1,3,3,0,0
Jax;T,J;MIX;2,3,2,2,0,0
Jayce;T,J,M;AD;3,1,1,0,0,3
Jhin;A;AD;2,1,2,1,0,2
Jinx;A;AD;1,3,3,0,0,1
K'Sante;T;TK;2,2,2,3,2,0
Kai'Sa;A;MIX;1,3,2,1,0,0
Kalista;A;AD;3,0,2,2,0,0
Karma;S,M;AP;3,1,2,0,2,2
Kassadin;M;AP;0,3,1,1,0,0
Kayle;T,M;AP;0,3,2,0,0,1
Kayn;J;AD;2,2,1,1,0,0
Kennen;T,M,A;AP;2,1,3,3,0,0
Kha'Zix;J;AD;2,2,1,0,0,0
Kindred;J;AD;2,3,1,0,0,0
Kled;T;AD;3,1,2,3,0,0
Kog'Maw;A,S,M;MIX;0,2,3,0,0,2
LeBlanc;M,S;AP;3,1,1,1,0,1
Lee Sin;J;AD;3,1,2,2,1,0
Leona;S;TK;3,1,3,3,1,0
Lillia;J;AP;1,2,3,2,0,0
Lissandra;M;AP;1,2,3,3,2,0
Lucian;A,M;AD;3,1,1,0,0,1
Lulu;S;AP;2,2,2,0,3,1
Lux;S,M,A;AP;1,2,2,1,2,3
Malphite;T,S,M;AP;1,2,3,3,1,0
Malzahar;M,T;AP;1,2,2,1,1,1
Maokai;J,S,T;TK;2,1,3,3,2,0
Mel;M,A;AP;2,2,2,0,1,2
Milio;S;AP;1,3,2,0,3,0
Miss Fortune;A;AD;2,1,3,0,0,2
Mordekaiser;T,J;AP;2,2,2,1,0,0
Morgana;S;AP;1,1,2,2,2,0
Naafiri;J,M;AD;3,1,1,1,0,0
Nami;S;AP;2,2,2,2,3,1
Nasus;T,M;AD;1,3,1,0,0,0
Nautilus;S;TK;3,1,3,3,1,0
Neeko;M,S;AP;2,2,3,3,0,1
Nidalee;J;AP;3,0,0,0,0,2
Nilah;A;AD;1,2,2,1,0,0
Nocturne;J;AD;2,2,2,3,0,0
Nunu;J,M;AP;2,1,2,3,1,0
Olaf;T,J;AD;3,1,2,1,0,0
Orianna;M;AP;1,2,3,2,2,1
Ornn;T;TK;1,3,3,3,1,0
Pantheon;J,T,S,M;AD;3,0,1,2,0,1
Poppy;S,T,J;TK;2,1,2,2,3,0
Pyke;S;AD;3,0,1,2,0,0
Qiyana;J,M;AD;3,1,3,2,0,0
Rakan;S;AP;2,2,3,3,1,0
Rammus;J;TK;2,2,2,3,1,0
Rek'Sai;J;AD;3,1,1,2,0,0
Rell;S;TK;2,1,3,3,1,0
Renata Glasc;S;AP;1,2,3,1,3,0
Renekton;T;AD;3,0,1,2,0,0
Rumble;T,M;AP;2,3,3,1,0,1
Ryze;M,T;AP;1,3,2,1,0,1
Samira;A;AD;2,2,2,1,0,0
Sejuani;J,T;TK;2,1,3,3,1,0
Senna;S,A;AD;1,3,1,0,1,2
Seraphine;S,M,A;AP;1,2,3,1,2,2
Sett;T,S;AD;3,1,2,2,0,0
Shaco;J,S;AD;3,1,0,0,0,0
Shen;T,S;TK;2,1,2,2,2,0
Shyvana;J;MIX;1,2,2,1,0,0
Sion;T,J;TK;1,2,2,3,1,0
Sivir;A;AD;1,2,3,1,0,1
Skarner;J,T;TK;2,1,2,3,1,0
Smolder;A,M;MIX;0,3,2,0,0,2
Sona;S;AP;1,3,3,1,2,1
Soraka;S;AP;1,2,1,0,3,1
Swain;S,M,T,A;AP;2,2,3,2,1,1
Sylas;M,J,T;AP;2,2,2,2,0,0
Syndra;M,A;AP;2,2,2,1,1,2
Tahm Kench;T,S;TK;2,1,1,1,3,0
Taliyah;M,J,A;AP;2,1,2,2,0,2
Talon;J,M;AD;3,1,1,0,0,0
Taric;S;AP;1,2,3,2,3,0
Thresh;S;AP;2,1,2,3,2,0
Tristana;A,M,T;AD;2,3,1,0,0,0
Trundle;J,T;AD;3,1,1,1,1,0
Tryndamere;T,M;AD;2,2,0,0,0,0
Twisted Fate;M,T;AP;1,2,2,2,0,0
Twitch;A;MIX;1,3,3,0,0,1
Udyr;J,T;MIX;2,2,1,1,0,0
Varus;A,M,T;MIX;2,1,2,2,0,3
Vayne;A,T;AD;0,3,1,0,0,0
Veigar;M,S,A;AP;0,3,2,2,1,1
Vex;M;AP;2,2,2,2,1,1
Vi;J;AD;3,2,2,3,0,0
Viego;J;AD;2,2,2,1,0,0
Viktor;M,A;AP;1,3,3,1,1,2
Vladimir;M,T;AP;0,3,3,1,0,0
Volibear;J,T;MIX;3,1,2,2,0,0
Wukong;J,T;AD;2,2,3,3,0,0
Xayah;A;AD;1,2,2,0,1,0
Xerath;S,M,A;AP;1,2,1,0,0,3
Xin Zhao;J;AD;3,1,2,2,0,0
Yasuo;M,T,A;AD;1,3,2,1,0,0
Yone;M,T;MIX;1,3,2,2,0,0
Yorick;T;AD;2,2,0,0,0,0
Yunara;A;AD;1,3,2,0,0,0
Yuumi;S;AP;0,3,2,0,3,0
Zaahen;T,J;AD;2,2,2,1,0,0
Zac;J,T;TK;2,1,3,3,1,0
Zed;M,J,T;AD;3,1,1,0,0,0
Zeri;A;AD;1,3,2,0,0,0
Ziggs;A,M;AP;1,1,2,0,0,3
Zilean;S,M;AP;1,2,2,0,3,1
Zyra;S,J;AP;2,1,2,1,1,2
Amumu;J,S;TK;1,2,3,3,1,0
Aurelion Sol;M,A;AP;0,3,2,1,0,2
Bel'Veth;J;AD;2,3,1,0,0,0
Brand;S,M,J,A;AP;2,1,3,0,0,2
Briar;J;AD;3,1,1,2,0,0
Evelynn;J;AP;2,2,1,0,0,0
Fiddlesticks;J,S;AP;1,2,3,3,0,0
Fiora;T;AD;2,3,0,0,0,0
Fizz;M,J;AP;2,2,1,1,0,0
Hecarim;J;AD;2,2,2,3,0,0
Heimerdinger;M,T,S;AP;2,1,2,0,1,2
Illaoi;T;AD;2,2,1,0,0,0
Karthus;J,M,A;AP;1,3,2,0,0,1
Katarina;M,A;AP;2,2,2,0,0,0
Locke;M,J;AD;2,2,1,1,0,0
Master Yi;J;AD;1,3,1,0,0,0
Quinn;T,J;AD;3,1,0,0,0,1
Rengar;J;AD;2,3,1,1,0,0
Riven;T,M;AD;2,3,1,1,0,0
Singed;T;AP;1,2,1,1,0,0
Teemo;T,J;AP;2,2,0,0,0,1
Urgot;T;AD;2,2,2,1,0,0
Vel'Koz;S,M,A;AP;1,1,2,0,0,3
Warwick;J,T;AD;3,1,1,2,0,0
Zoe;M,S;AP;2,2,1,0,0,3`;

// ===== Worlds 2026 (sources : gamerant.com, lolworlds2026.com, nov. 2026) =====
// picks = picks connus ; bans = bans connus (seulement le top 5 publié)

// ===== Votre équipe (Parthenon, captures du 16/11/2026) =====
// Nos champions en scrim/compétition : rôle|champion|games|or d'équipe moyen à 15 min (≥ 3 games)
const SCRIM_EARLY_RAW = `A|Ashe|5|-39;A|Corki|13|1680;A|Ezreal|4|-92;A|Jhin|5|1343;A|Jinx|9|361;A|Kai'Sa|6|1336;A|Miss Fortune|3|1674;A|Sivir|6|803;A|Tristana|9|1653;A|Xayah|4|-472;J|Jarvan IV|5|836;J|Lee Sin|10|1522;J|Nunu|3|1776;J|Sion|5|-250;J|Skarner|5|-403;J|Vi|6|2518;J|Wukong|7|2367;J|Xin Zhao|4|194;M|Ahri|4|360;M|Akali|5|457;M|Anivia|7|1600;M|Annie|5|-84;M|Kassadin|3|2383;M|Orianna|7|637;M|Ryze|4|1711;M|Sylas|4|2774;M|Syndra|7|1586;M|Taliyah|4|-1161;M|Viktor|8|1506;S|Blitzcrank|6|966;S|Braum|3|-1193;S|Karma|3|1917;S|Kog'Maw|3|2001;S|Leona|7|124;S|Lulu|7|-431;S|Milio|7|-415;S|Nautilus|13|810;S|Seraphine|4|2085;S|Swain|4|2855;S|Zilean|3|744;T|Ambessa|10|880;T|Darius|7|410;T|Garen|9|1081;T|K'Sante|5|183;T|Olaf|7|1489;T|Ornn|10|-191;T|Renekton|3|198;T|Trundle|9|938;T|Zaahen|3|-656`;
// Champions adverses affrontés : rôle|champion|games|nos victoires (≥ 3 games)
const SCRIM_VS_RAW = `A|Ashe|6|5;A|Caitlyn|7|4;A|Ezreal|4|2;A|Jhin|3|1;A|Jinx|4|2;A|Kai'Sa|7|5;A|Lucian|5|4;A|Sivir|6|4;A|Tristana|3|1;A|Viktor|3|2;A|Xayah|6|5;A|Yunara|3|2;J|Jarvan IV|5|4;J|Lee Sin|4|2;J|Pantheon|4|2;J|Rek'Sai|3|2;J|Sejuani|6|3;J|Skarner|5|3;J|Vi|3|2;J|Viego|3|1;J|Wukong|11|7;J|Xin Zhao|6|4;M|Azir|3|2;M|Cassiopeia|5|4;M|Galio|6|5;M|Hwei|5|4;M|LeBlanc|4|2;M|Orianna|3|3;M|Syndra|5|4;M|Taliyah|4|3;M|Viktor|6|1;M|Xerath|4|3;M|Yone|3|1;S|Alistar|3|1;S|Bard|3|1;S|Braum|6|4;S|Janna|4|3;S|Karma|6|3;S|Lulu|4|2;S|Milio|4|2;S|Nami|3|3;S|Nautilus|4|0;S|Poppy|3|2;S|Rakan|6|5;S|Rell|5|4;S|Seraphine|6|6;S|Thresh|4|3;T|Aatrox|3|0;T|Ambessa|6|4;T|Camille|3|3;T|Gnar|4|3;T|Gwen|4|1;T|K'Sante|5|4;T|Mordekaiser|4|2;T|Olaf|5|1;T|Ornn|7|6;T|Renekton|8|3;T|Rumble|4|4`;
// champion:games:winrate%
// Parthenon (scrims juin-nov 2026, 72 games) + Drafter 19/11 : par champion, toute l'équipe
const STATS_RAW = `Corki:14:64|Ambessa:14:57|Nautilus:14:57|Tristana:11:82|Trundle:11:73|Ornn:11:64|Lee Sin:10:70|Darius:10:60|Syndra:10:30|Jinx:9:78|Garen:8:75|Lulu:8:50|Viktor:8:75|Olaf:8:62|Leona:7:57|Wukong:7:71|Anivia:7:71|Sion:7:43|Milio:7:71|Orianna:6:67|Jarvan IV:6:83|Swain:6:83|Sylas:6:83|Sivir:6:33|Vi:6:83|Blitzcrank:6:50|Kai'Sa:6:50|K'Sante:5:60|Skarner:5:60|Akali:5:60|Jhin:5:60|Annie:5:80|Ashe:4:50|Taliyah:4:50|Dr. Mundo:4:25|Ryze:4:75|Xayah:4:50|Ahri:4:75|Seraphine:4:100|Xin Zhao:4:75|Renekton:4:50|Kassadin:3:67|Yunara:3:0|Miss Fortune:3:67|Zaahen:3:33|Ezreal:3:67|Nunu:3:67|Kog'Maw:3:67|Karma:3:67|Zilean:3:33|Taric:2:100|Cho'Gath:2:50|Aurora:2:50|Yone:2:50|Zeri:2:100|Braum:2:50|Alistar:2:50|Malphite:2:0|Aatrox:2:100|Rakan:2:50|Galio:2:50|Maokai:2:50|Nocturne:2:100|Pantheon:2:50|Mordekaiser:2:0|Vex:1:0|Sejuani:1:0|Yuumi:1:100|Jax:1:100|Cassiopeia:1:0|Bard:1:100|Thresh:1:0|Mel:1:100|Kalista:1:100|Sett:1:0|LeBlanc:1:100|Volibear:1:0|Soraka:1:0|Lucian:1:100|Caitlyn:1:0|Sona:1:100|Shyvana:1:0|Nami:1:100|Rek'Sai:1:0|Poppy:1:0|Diana:1:0|Vayne:1:0|Elise:1:0|Malzahar:1:0|Viego:1:0|Azir:1:0|Morgana:1:0|Shaco:1:0`;
// Par joueur et par rôle : joueur|rôle|champion|games|victoires
const TEAM_P_RAW = `Bastien|A|Ashe|3|2;Bastien|A|Caitlyn|1|0;Bastien|A|Corki|13|8;Bastien|A|Ezreal|3|2;Bastien|A|Jhin|5|3;Bastien|A|Jinx|9|7;Bastien|A|Kai'Sa|6|3;Bastien|A|Kalista|1|1;Bastien|A|Lucian|1|1;Bastien|A|Miss Fortune|1|1;Bastien|A|Sivir|5|2;Bastien|A|Syndra|2|1;Bastien|A|Tristana|10|8;Bastien|A|Vayne|1|0;Bastien|A|Xayah|4|2;Bastien|A|Yunara|3|0;Bastien|A|Zeri|2|2;Fabien|J|Ambessa|2|1;Fabien|J|Cho'Gath|2|1;Fabien|J|Diana|1|0;Fabien|J|Dr. Mundo|1|1;Fabien|J|Elise|1|0;Fabien|J|Jarvan IV|6|5;Fabien|J|Lee Sin|10|7;Fabien|J|Maokai|2|1;Fabien|J|Mordekaiser|1|0;Fabien|J|Nocturne|2|2;Fabien|J|Nunu|3|2;Fabien|J|Pantheon|2|1;Fabien|J|Rek'Sai|1|0;Fabien|J|Sejuani|1|0;Fabien|J|Shaco|1|0;Fabien|J|Shyvana|1|0;Fabien|J|Sion|5|2;Fabien|J|Skarner|5|3;Fabien|J|Sylas|2|1;Fabien|J|Trundle|1|1;Fabien|J|Vi|6|5;Fabien|J|Viego|1|0;Fabien|J|Volibear|1|0;Fabien|J|Wukong|7|5;Fabien|J|Xin Zhao|4|3;Fabien|S|Bard|1|1;Fabien|S|Rakan|1|1;Fabien|S|Thresh|1|0;Romain|J|Darius|2|2;Romain|J|Dr. Mundo|1|0;Romain|J|Malphite|1|0;Romain|J|Ornn|1|1;Romain|J|Trundle|1|1;Romain|T|Ambessa|8|5;Romain|T|Darius|8|4;Romain|T|Dr. Mundo|2|0;Romain|T|Garen|8|6;Romain|T|K'Sante|4|2;Romain|T|Malphite|1|0;Romain|T|Mordekaiser|1|0;Romain|T|Olaf|7|4;Romain|T|Ornn|10|6;Romain|T|Sett|1|0;Romain|T|Sion|2|1;Romain|T|Trundle|9|6;Romain|T|Zaahen|1|0;JH|M|Ahri|4|3;JH|M|Akali|5|3;JH|M|Ambessa|2|0;JH|M|Anivia|7|5;JH|M|Annie|5|4;JH|M|Aurora|2|1;JH|M|Azir|1|0;JH|M|Cassiopeia|1|0;JH|M|Galio|2|1;JH|M|Kassadin|3|2;JH|M|LeBlanc|1|1;JH|M|Malzahar|1|0;JH|M|Mel|1|1;JH|M|Orianna|6|4;JH|M|Renekton|1|0;JH|M|Ryze|4|3;JH|M|Swain|2|2;JH|M|Sylas|4|4;JH|M|Syndra|8|2;JH|M|Taliyah|4|2;JH|M|Tristana|1|1;JH|M|Vex|1|0;JH|M|Viktor|8|6;JH|M|Yone|1|0;Léo|S|Alistar|2|1;Léo|S|Blitzcrank|6|3;Léo|S|Braum|2|1;Léo|S|Karma|1|1;Léo|S|Kog'Maw|3|2;Léo|S|Leona|5|4;Léo|S|Lulu|8|4;Léo|S|Milio|5|4;Léo|S|Morgana|1|0;Léo|S|Nautilus|10|8;Léo|S|Poppy|1|0;Léo|S|Rakan|1|0;Léo|S|Seraphine|4|4;Léo|S|Sona|1|1;Léo|S|Soraka|1|0;Léo|S|Swain|4|3;Léo|S|Taric|2|2;Léo|S|Yuumi|1|1;Léo|S|Zilean|2|0;Yeyozz|T|Aatrox|1|1;Yeyozz|T|Ambessa|1|1;Yeyozz|T|Jax|1|1;Yeyozz|T|K'Sante|1|1;Yeyozz|T|Renekton|1|0;Yeyozz|T|Yone|1|1;Yeyozz|T|Zaahen|2|1`;
// Fiches scrim/compétition — base Parthenon (jusqu'au 17/11/2026) : joueur → rôle → champion : [games, victoires, K, D, A (totaux), somme des % dégâts, somme GD@15, games avec GD@15, somme écart de CS avec son vis-à-vis, games avec écart de CS]
// Les séries suivantes (historique de l'outil, bouton Fin de série) s'y ajoutent automatiquement.
const TEAM_STATS_BASE = {"Romain":{"T":{"Garen":[8,6,58,42,43,1.892,11194,8,71,8],"Trundle":[8,5,29,45,41,1.547,9326,8,46,8],"Darius":[7,4,37,36,36,1.253,2869,7,157,7],"Ornn":[10,6,15,35,102,1.868,-1907,10,-283,10],"K'Sante":[4,2,11,19,22,0.615,3288,4,37,4],"Sion":[2,1,2,4,8,0.301,-1391,2,-44,2],"Ambessa":[8,5,27,37,43,1.725,6686,8,-54,8],"Olaf":[6,4,24,24,31,1.204,11465,6,72,6],"Sett":[1,0,3,6,4,0.158,4013,1,-3,1],"Zaahen":[1,0,1,10,9,0.156,-3027,1,-13,1],"Malphite":[1,0,0,5,1,0.184,310,1,-70,1],"Dr. Mundo":[2,0,11,7,10,0.572,2870,2,-24,2],"Mordekaiser":[1,0,7,7,8,0.279,789,1,23,1]},"J":{"Darius":[2,2,20,8,19,0.366,6540,2,54,2],"Ornn":[1,1,2,2,18,0.084,177,1,-18,1],"Dr. Mundo":[1,0,4,10,9,0.215,-323,1,-54,1],"Trundle":[1,1,6,3,10,0.15,-1192,1,-24,1],"Malphite":[1,0,4,3,7,0.179,-3978,1,-35,1]}},"Fabien":{"J":{"Lee Sin":[9,7,41,44,88,1.403,16680,9,277,9],"Cho'Gath":[2,1,9,9,8,0.364,-4488,2,10,2],"Jarvan IV":[5,4,30,26,67,0.932,4181,5,49,5],"Wukong":[7,5,51,26,69,1.515,16572,7,107,7],"Sejuani":[1,0,6,4,3,0.191,-1578,1,-75,1],"Vi":[5,5,39,24,48,0.902,15993,5,155,5],"Skarner":[5,3,22,19,45,0.968,-2015,5,-92,5],"Sion":[5,2,27,24,42,1.044,-1251,5,30,5],"Nunu":[3,2,12,17,46,0.339,5328,3,1,3],"Xin Zhao":[4,3,21,24,43,0.791,774,4,-40,4],"Trundle":[1,1,4,7,17,0.153,82,1,53,1],"Ambessa":[2,1,11,11,16,0.353,8707,2,-16,2],"Volibear":[1,0,7,8,6,0.24,1377,1,-7,1],"Sylas":[2,1,14,9,14,0.364,-1151,2,29,2],"Maokai":[2,1,6,13,19,0.423,340,2,-59,2],"Dr. Mundo":[1,1,7,1,13,0.282,2522,1,41,1],"Shyvana":[1,0,3,11,11,0.157,966,1,28,1],"Nocturne":[2,2,12,7,17,0.363,3012,2,76,2],"Pantheon":[2,1,15,17,17,0.465,-3009,2,58,2],"Rek'Sai":[1,0,4,7,5,0.211,-880,1,-72,1],"Mordekaiser":[1,0,2,6,4,0.135,1265,1,59,1],"Diana":[1,0,1,10,11,0.152,-3525,1,68,1],"Elise":[1,0,12,9,8,0.221,789,1,18,1],"Viego":[1,0,7,8,4,0.22,-6814,1,-10,1],"Shaco":[1,0,15,6,14,0.278,1242,1,7,1]},"S":{"Bard":[1,1,2,6,14,0.122,-1192,1,-14,1],"Thresh":[1,0,0,10,10,0.082,-3978,1,6,1],"Rakan":[1,1,0,4,26,0.078,1925,1,-15,1]}},"JH":{"M":{"Kassadin":[3,2,20,12,25,0.808,7150,3,-29,3],"Orianna":[6,4,30,16,68,1.438,5923,6,-96,6],"Viktor":[8,6,54,17,56,2.311,12052,8,154,8],"Vex":[1,0,4,6,7,0.229,-67,1,-11,1],"Sylas":[4,4,31,4,35,0.849,11096,4,13,4],"Aurora":[2,1,10,3,17,0.626,-3448,2,-40,2],"Syndra":[7,2,35,32,46,1.713,11100,7,-10,7],"Taliyah":[4,2,21,24,56,1.108,-4643,4,-148,4],"Anivia":[7,5,29,22,62,1.263,11198,7,-82,7],"Ryze":[4,3,27,15,38,0.82,6844,4,42,4],"Ahri":[4,3,22,13,33,0.933,1442,4,-19,4],"Cassiopeia":[1,0,4,4,10,0.249,-1876,1,-36,1],"Akali":[4,3,21,11,26,0.802,3166,4,-57,4],"Yone":[1,0,3,7,6,0.21,-3978,1,-16,1],"Mel":[1,1,12,2,11,0.265,1925,1,2,1],"Annie":[5,4,23,18,60,1.082,-419,5,-80,5],"Swain":[1,1,9,0,10,0.234,1098,1,-37,1],"Galio":[2,1,3,7,18,0.356,2337,2,4,2],"LeBlanc":[1,1,1,1,10,0.184,3375,1,-15,1],"Renekton":[1,0,6,4,6,0.222,-3626,1,-20,1],"Tristana":[1,1,3,6,8,0.16,1570,1,-51,1],"Ambessa":[2,0,3,13,21,0.314,-2736,2,-106,2],"Malzahar":[1,0,4,8,13,0.195,1904,1,75,1],"Azir":[1,0,0,5,3,0.192,-5044,1,-67,1]}},"Bastien":{"A":{"Tristana":[9,7,86,45,75,2.812,14878,9,58,9],"Yunara":[2,0,2,11,6,0.537,-7945,2,-5,2],"Corki":[12,8,92,54,78,2.94,20110,12,78,12],"Ashe":[3,2,14,9,17,0.8,-690,3,-74,3],"Zeri":[2,2,17,10,17,0.501,3575,2,27,2],"Miss Fortune":[1,1,20,5,4,0.315,177,1,24,1],"Sivir":[5,2,30,22,29,1.366,6789,5,49,5],"Xayah":[4,2,40,22,33,1.327,-1886,4,84,4],"Ezreal":[3,2,18,9,22,0.913,1094,3,3,3],"Jinx":[9,7,78,30,61,2.978,3247,9,170,9],"Jhin":[5,3,34,19,49,1.213,6714,5,26,5],"Kai'Sa":[6,3,69,26,36,1.923,8018,6,212,6],"Kalista":[1,1,12,2,9,0.321,1098,1,-15,1],"Syndra":[2,1,8,7,11,0.357,4201,2,7,2],"Lucian":[1,1,5,3,8,0.16,-1870,1,-15,1],"Caitlyn":[1,0,9,6,6,0.281,-3626,1,38,1],"Vayne":[1,0,17,3,4,0.304,-3525,1,48,1]}},"Léo":{"S":{"Taric":[2,2,3,11,42,0.111,7837,2,-5,2],"Lulu":[7,4,5,32,102,0.544,-3014,7,-13,7],"Leona":[4,4,8,22,78,0.357,7367,4,33,4],"Swain":[4,3,5,18,63,0.61,11419,4,36,4],"Yuumi":[1,1,5,0,23,0.116,4615,1,-17,1],"Braum":[2,1,1,12,17,0.18,-2697,2,6,2],"Blitzcrank":[6,3,7,38,77,0.589,5795,6,14,6],"Milio":[5,4,2,13,73,0.256,3179,5,9,5],"Alistar":[2,1,1,11,30,0.117,646,2,6,2],"Seraphine":[4,4,8,11,80,0.492,8341,4,7,4],"Kog'Maw":[3,2,9,18,35,0.608,6004,3,36,3],"Karma":[1,1,4,3,23,0.105,3963,1,-1,1],"Nautilus":[9,7,20,61,144,0.831,16621,9,-50,9],"Zilean":[2,0,1,8,17,0.19,499,2,27,2],"Soraka":[1,0,1,7,9,0.06,1377,1,19,1],"Sona":[1,1,0,5,19,0.094,1570,1,-3,1],"Rakan":[1,0,0,7,4,0.059,-880,1,27,1],"Poppy":[1,0,0,9,4,0.092,-1230,1,1,1],"Morgana":[1,0,0,6,11,0.118,-1442,1,0,1]}},"Yeyozz":{"T":{"Yone":[1,1,7,6,2,0.186,4615,1,34,1],"Jax":[1,1,11,7,7,0.313,177,1,-16,1],"Zaahen":[2,1,14,11,9,0.508,1060,2,10,2],"Ambessa":[1,1,9,1,7,0.27,-1192,1,63,1],"Renekton":[1,0,3,5,2,0.2,-3978,1,-4,1],"Aatrox":[1,1,5,2,7,0.254,1925,1,89,1],"K'Sante":[1,1,1,5,6,0.174,-2374,1,22,1]}}};
const TEAM_STATS_UNTIL = "2026-11-17";
// Duos de l'équipe (≥ 3 games) : rôles|A+B|games|victoires
const TEAM_DUO_RAW = `AS|Corki+Leona|3|1;AS|Corki+Nautilus|3|2;AS|Corki+Swain|3|2;AS|Jinx+Lulu|3|2;AS|Jinx+Milio|4|3;AS|Kai'Sa+Nautilus|4|2;AS|Tristana+Nautilus|4|3;AS|Yunara+Lulu|3|0;JS|Jarvan IV+Nautilus|3|3;JS|Skarner+Milio|4|2;TJ|Darius+Sion|3|1`;

// Tier lists (confiance) — S > A > B > C > D
const TIERS_RAW = { // tier lists à jour du 17/11 (confiance actuelle des joueurs)
  T: {S:"Darius,Garen,Ornn", A:"Dr. Mundo,Malphite,Sett,Sion,Trundle,Zaahen", B:"Aatrox,Ambessa,Cho'Gath,Gwen,Jax,K'Sante,Mordekaiser,Olaf,Poppy,Renekton", C:"Nasus,Sylas,Tahm Kench,Tryndamere", D:"Gragas,Shen"},
  J: {S:"Jarvan IV,Nocturne,Pantheon,Shaco,Viego,Xin Zhao", A:"Dr. Mundo,Skarner,Volibear,Wukong", B:"Diana,Kha'Zix,Lee Sin,Nunu,Rammus,Sejuani,Sion,Sylas,Vi,Zac", C:"Aatrox,Ambessa,Kayn,Malphite,Maokai,Mordekaiser", D:"Elise,Qiyana,Rek'Sai,Shyvana,Talon,Udyr"},
  M: {S:"Ahri,Kassadin,Orianna,Ryze,Syndra,Viktor", A:"Akali,Anivia,Annie,Aurora,Galio,Sylas,Twisted Fate,Yone", B:"Azir,Cassiopeia,LeBlanc,Lissandra,Mel,Swain,Taliyah,Vladimir,Zed", C:"Ambessa,Diana,Naafiri,Renekton,Vex", D:""},
  A: {S:"Corki,Tristana", A:"Ashe,Ezreal,Jhin,Jinx,Kai'Sa,Sivir,Xayah", B:"Caitlyn,Kalista,Lucian,Miss Fortune,Smolder,Syndra,Vayne,Yunara,Zeri,Ziggs", C:"Kog'Maw,Mel,Samira,Senna,Seraphine,Twitch,Varus", D:"Aphelios,Draven,Nilah"},
  S: {S:"Lulu,Nautilus,Zilean", A:"Blitzcrank,Braum,Leona,Milio,Morgana,Nami,Seraphine,Soraka,Xerath,Yuumi", B:"Ashe,Galio,Karma,Kog'Maw,Poppy,Sona,Swain,Taric", C:"Alistar,Pyke,Rakan,Renata Glasc,Thresh", D:""},
  // Bounty (coach, remplaçant support) : tier list tirée de son op.gg (saison 2026, volume + winrate au support)
  SUB_S: {S:"Soraka,Leona,Taric,Milio", A:"Sona,Thresh,Braum,Karma,Renata Glasc,Rakan,Swain", B:"Morgana,Yuumi,Seraphine,Blitzcrank,Nami,Lulu,Vel'Koz", C:"Alistar,Zilean,Pyke,Nautilus,Senna", D:""},
  // Yeyozz (remplaçant top) : tier list tirée de son op.gg (2026 + 2025)
  SUB: {S:"Jax,Darius,Aatrox", A:"Zaahen,Ambessa,K'Sante,Olaf", B:"Mordekaiser,Renekton,Yone,Dr. Mundo", C:"Sett,Urgot,Nasus,Camille", D:""},
};

// Joueurs : rôle principal + tier list (clé = rôle d'origine dans TIERS_RAW)
const PLAYERS = [
  {id:"Romain", main:"T", tl:"T"}, {id:"Fabien", main:"J", tl:"J"}, {id:"JH", main:"M", tl:"M"},
  {id:"Bastien", main:"A", tl:"A"}, {id:"Léo", main:"S", tl:"S"}, {id:"Yeyozz", main:"T", tl:"SUB", sub:true},
  {id:"Bounty", main:"S", tl:"SUB_S", sub:true}
];
const ROLE_NAMES = {T:"Top", J:"Jungle", M:"Mid", A:"ADC", S:"Support"};

// Changements de champions depuis les débuts de l'équipe (notes de patch officielles) : + buff, - nerf, 1 petit, 2 net ; « ~ » refonte ; « :J » ne touche que ce poste.
// Un équilibrage sans direction claire n'y est pas. À compléter à chaque patch (skill maj-patch) : une seule liste sert à nos anciens résultats et au score pro.
const PATCH_LOG = [
  {v:"26.13", from:"2026-06-24", ch:"Aphelios+1,Bard-1,Cassiopeia-1,Draven+1,Kai'Sa+1,K'Sante-1,LeBlanc+1,Olaf+1:J,Poppy+1:J,Qiyana+1:J,Rek'Sai-1,Rumble-1:T,Sion-1,Vex+1,Zaahen+1"},
  {v:"26.14", from:"2026-07-15", ch:"Corki+1,Garen-1,Jayce-1,Locke-2,Mordekaiser+1,Nami+1,Senna-2,Seraphine-1,Yunara+1"},
  {v:"26.15", from:"2026-07-29", ch:"Alistar+1,Bel'Veth~,Kai'Sa+1,Locke-2,Maokai+1:J,Naafiri-1,Riven-1,Sylas-1,Volibear+1,Zac+1:J"},
  {v:"26.16", from:"2026-08-12", ch:"Azir+1,Bel'Veth-2,Camille+1:T,Camille-2:S,Gwen+1,Kennen+1,Poppy~"},
  {v:"26.17", from:"2026-08-26", ch:"Aurelion Sol+1,Cho'Gath+1,Graves-1,Irelia+1,Nasus-1,Nocturne-1,Qiyana-1:J,Qiyana+1:M,Thresh-1,Trundle+1,Xerath-1,Yasuo+1,Yone+1"},
  {v:"26.18", from:"2026-09-10", ch:"Bard-1,Ekko+1,Kassadin+1,Master Yi+1,Nautilus-1,Seraphine-1,Syndra-1,Viego+2,Zeri-1"},
  {v:"26.19", from:"2026-09-23", ch:"Aatrox+1,Aphelios+2,Aurora+1,Draven+1,Elise+1,Fiora+2,Kha'Zix+2,Lillia+1,Master Yi+1,Nasus-1,Nocturne-1,Poppy-1:J,Vi-1,Volibear+1"},
  {v:"26.20", from:"2026-10-07", ch:"Ambessa-1,Ashe-1,Cassiopeia-1,Diana+1,Kennen+1,Kindred+2,K'Sante-2,Lillia+1,Lucian+1,Mordekaiser+2,Neeko+2,Smolder+2,Swain+2:M,Tahm Kench+1,Vayne+2:A,Yunara-1"},
  {v:"26.21", from:"2026-10-21", ch:"Azir+1,Caitlyn-2,Darius+1,Jinx-1,Lee Sin-2,Miss Fortune+1,Nidalee-1,Nunu+1,Orianna+1,Qiyana-1,Rammus-1,Ryze+2,Sion+2,Taliyah+2,Taric+2,Tristana-1,Twisted Fate+1,Vel'Koz+1,Viktor-1,Wukong-1:J,Xin Zhao+1,Yone-1,Zyra+1"},
  {v:"26.22", from:"2026-11-04", ch:"Aurelion Sol+1,Corki+1,Kayle+1,Locke-2,Maokai+1,Mel~,Naafiri+1,Rumble+1,Shen+1:J,Smolder+1,Thresh-2,Viktor+1,Yasuo-1,Zaahen+1"},
  {v:"26.23", from:"2026-11-18", ch:"Annie+2,Azir+1,Bard+1,Ezreal+2,Galio+1,Gnar+1,K'Sante+1,LeBlanc-1,Master Yi-1,Mel+2,Syndra-1,Vel'Koz+1,Vi+1"},
  {v:"26.24", from:"2026-12-09", ch:"Akshan+2,Briar-2,Darius-1,Ekko-1,Ivern+2,Kai'Sa-2,Kennen+2,Leona-1,Neeko+2,Nocturne+1,Rumble+1,Ryze+1,Shaco-1,Vayne+1,Wukong-2,Xayah-1,Ziggs+2"},
  {v:"26.24b", from:"2026-12-16", ch:"Sion-2:J"} // micro-patch : dégâts du A sur les monstres 165 % -> 125 %
];
const PATCH_IDX={}; PATCH_LOG.forEach(p=>p.ch.split(",").forEach(t=>{ const [,n,x,r]=t.match(/^(.+?)([+-]\d|~)(?::(\w))?$/); (PATCH_IDX[n]=PATCH_IDX[n]||[]).push({v:p.v,day:Date.parse(p.from)/864e5,s:x==="~"?0:+x,re:x==="~",r:r||null}); }));
// Patchs sortis depuis les dernières games pro (Worlds 2026 = patch 26.20) : buffs / nerfs à appliquer au score pro
const PATCHES_SINCE_PRO = PATCH_LOG.filter(p=>p.v>"26.20").map(p=>{ const L=k=>p.ch.split(",").filter(t=>t.includes(k)).map(t=>t.replace(/[+-]\d.*$/,"")).join(","); return {v:p.v,buff:L("+"),nerf:L("-")}; });
// Évolution réelle en solo Q depuis les Worlds : lolalytics Diamant+, écart au winrate moyen, patch 26.20 → 26.24 (relevé du 2026-12-15, tools/maj_patch.py)
// rôle|champion:Δ points de winrate:games au 26.24 — mesure ce que les buffs/nerfs ont vraiment changé
const SINCE_PRO_WR_RAW="A|Jhin:0.4:105475;A|Kai'Sa:-0.9:91752;A|Ezreal:1.7:89235;A|Yunara:0.2:58563;A|Caitlyn:-1.3:49023;A|Corki:1.7:47851;A|Jinx:-1.6:47500;A|Lucian:0.1:43465;A|Xayah:-0.9:39924;A|Zeri:0.7:35777;A|Aphelios:-0.1:32392;A|Smolder:3.0:30791;A|Twitch:0.1:29297;A|Miss Fortune:1.4:27549;A|Tristana:-1.0:26196;A|Ashe:0.8:25601;A|Vayne:0.6:25410;A|Sivir:0.2:25357;A|Kalista:-0.1:22502;A|Draven:0.7:22208;A|Varus:1.9:17993;A|Samira:0.9:17565;A|Kog'Maw:0.4:12833;A|Ziggs:-0.3:12745;A|Yasuo:-0.0:11377;A|Mel:3.5:7826;A|Viktor:0.2:7694;A|Hwei:-0.4:7090;A|Vel'Koz:0.0:7020;A|Swain:0.5:6314;A|Nilah:-0.8:5852;A|Katarina:0.2:5169;A|Lux:-0.7:5151;A|Veigar:0.5:5073;A|Aurelion Sol:0.3:4928;A|Syndra:-2.1:4663;A|Kennen:2.4:4593;A|Karthus:1.1:4582;A|Xerath:1.3:4101;A|Taliyah:1.6:3989;A|Vladimir:1.4:3256;A|Seraphine:-1.5:3170;A|Brand:0.6:2437;A|Senna:0.1:2061;A|Cassiopeia:2.4:1854;A|Yone:-1.6:1628;J|Lee Sin:-0.3:70989;J|Jarvan IV:0.8:48477;J|Viego:1.1:42690;J|Graves:0.0:42280;J|Sylas:0.1:32168;J|Hecarim:0.3:31945;J|Kha'Zix:0.8:31868;J|Talon:-0.3:31780;J|Qiyana:-1.6:29155;J|Wukong:-1.4:27232;J|Kayn:-0.9:26960;J|Vi:0.6:26166;J|Rengar:0.2:24863;J|Jayce:-1.2:24622;J|Sion:2.2:24101;J|Lillia:0.4:24019;J|Naafiri:0.8:23600;J|Ekko:-0.3:23596;J|Nocturne:1.2:22603;J|Master Yi:-0.2:21892;J|Cho'Gath:0.1:21714;J|Shaco:-1.1:18860;J|Taliyah:-0.2:18170;J|Kindred:0.3:17604;J|Elise:-0.2:16912;J|Nidalee:0.1:16610;J|Bel'Veth:0.4:16083;J|Diana:0.1:15878;J|Shyvana:0.1:15264;J|Briar:-1.2:14804;J|Evelynn:-0.8:14561;J|Xin Zhao:1.4:13778;J|Zac:-0.1:13557;J|Zyra:0.6:12156;J|Zed:-0.8:12101;J|Nunu:0.6:11127;J|Warwick:-0.5:10511;J|Fiddlesticks:0.3:10279;J|Sejuani:-1.7:10201;J|Rek'Sai:1.3:9878;J|Udyr:0.2:8626;J|Ivern:0.1:8417;J|Karthus:-1.0:7883;J|Zaahen:1.3:7295;J|Amumu:-0.3:6945;J|Skarner:-0.5:6793;J|Aatrox:0.0:6405;J|Rammus:-0.7:6178;J|Gwen:-0.0:6091;J|Dr. Mundo:0.9:4929;J|Ambessa:1.3:4858;J|Pantheon:1.9:4482;J|Darius:0.2:4341;J|Gragas:0.6:4336;J|Locke:1.6:4007;J|Volibear:1.1:3923;J|Quinn:-0.3:3785;J|Fizz:-0.3:3411;J|Jax:-0.6:3004;J|Malphite:-1.9:2785;J|Trundle:0.0:2740;J|Maokai:-1.5:2345;J|Olaf:-0.5:1945;J|Poppy:1.4:1898;J|Teemo:-3.1:1841;M|Ahri:0.0:56752;M|Viktor:-1.3:40535;M|Zed:-0.8:38210;M|Yasuo:0.2:37251;M|Syndra:-1.2:37086;M|Yone:-0.6:36883;M|Twisted Fate:-0.4:36294;M|Sylas:0.7:34846;M|Akali:0.3:34710;M|Katarina:0.6:32757;M|Ekko:-0.0:29016;M|Galio:2.4:27990;M|Lissandra:-0.3:27380;M|Locke:-1.0:26166;M|Orianna:2.0:25735;M|LeBlanc:-0.5:23337;M|Ezreal:0.9:23053;M|Akshan:-0.9:22576;M|Fizz:0.7:22065;M|Vladimir:0.4:21761;M|Hwei:0.1:21323;M|Kassadin:0.0:20762;M|Xerath:-0.4:19854;M|Malzahar:-0.1:19439;M|Zoe:-0.8:17936;M|Lux:-0.7:17781;M|Diana:0.2:16904;M|Ryze:3.6:15982;M|Annie:2.2:15705;M|Aurora:0.3:15663;M|Taliyah:1.4:14974;M|Irelia:0.1:13913;M|Veigar:1.4:13084;M|Vex:0.5:12533;M|Azir:1.0:12187;M|Anivia:0.0:11937;M|Qiyana:-0.6:10707;M|Mel:3.2:9744;M|Talon:-0.4:9730;M|Aurelion Sol:1.9:9253;M|Cassiopeia:1.4:6806;M|Vel'Koz:1.0:6650;M|Pantheon:-0.2:4711;M|Riven:0.9:4435;M|Naafiri:2.8:4251;M|Jayce:1.0:4104;M|Sion:-0.3:4016;M|Kayle:1.4:3837;M|Swain:1.2:3633;M|Gwen:0.3:3445;M|Ziggs:0.9:3287;M|Malphite:-1.6:3070;M|Gragas:-0.5:3064;M|Tristana:-1.9:2942;M|Kog'Maw:2.1:2878;M|Garen:0.2:2833;M|Corki:1.4:2809;M|Cho'Gath:1.4:2740;M|Nasus:-0.3:2526;M|Brand:-0.6:2387;M|Neeko:0.9:2364;M|Smolder:2.2:2278;M|Kennen:0.6:2275;M|Nunu:0.3:2121;M|Tryndamere:0.3:1956;M|Gangplank:-0.6:1881;M|Lucian:0.7:1769;M|Morgana:0.0:1661;M|Ambessa:1.5:1633;S|Nami:0.1:70549;S|Lulu:-0.3:69155;S|Thresh:-0.9:69046;S|Nautilus:0.2:59352;S|Karma:-0.1:46477;S|Alistar:-0.3:43315;S|Blitzcrank:-0.1:42628;S|Leona:-0.5:38361;S|Yuumi:0.7:31492;S|Milio:-0.3:30464;S|Seraphine:-0.0:30355;S|Janna:-0.5:30067;S|Pyke:0.7:29900;S|Senna:0.5:29626;S|Braum:-0.4:27975;S|Bard:0.8:27644;S|Rakan:-1.1:26263;S|Soraka:0.7:25663;S|Rell:0.5:25241;S|Sona:0.4:21922;S|Lux:-0.6:20793;S|Zilean:0.4:18540;S|Vel'Koz:0.7:15605;S|Morgana:0.3:15281;S|Pantheon:-0.2:15125;S|Swain:0.6:11864;S|Neeko:1.6:11295;S|Zyra:1.1:10666;S|Renata Glasc:0.2:10355;S|Xerath:-0.6:10027;S|Poppy:0.4:9416;S|Maokai:0.4:9136;S|Galio:1.6:8627;S|Tahm Kench:-0.1:8528;S|Camille:1.7:8040;S|Brand:-0.7:6860;S|Taric:0.9:6806;S|Sylas:-1.0:6143;S|Elise:1.2:5400;S|Shaco:0.4:5077;S|Zoe:0.0:4678;S|LeBlanc:-0.9:3469;S|Amumu:0.8:3378;S|Hwei:-0.2:2820;S|Shen:-0.7:2643;S|Fiddlesticks:2.2:2265;S|Anivia:-0.6:2240;S|Ashe:0.3:2141;S|Twisted Fate:-1.3:1753;S|Jarvan IV:-0.0:1751;S|Annie:1.7:1732;S|Teemo:-1.8:1657;S|Ezreal:-1.1:1652;S|Zac:3.2:1568;T|Yone:-0.7:36719;T|Malphite:-0.2:36143;T|Aatrox:-0.4:35454;T|Jax:0.9:34747;T|Garen:-0.3:34028;T|Jayce:0.4:32623;T|Darius:0.3:32586;T|Renekton:0.2:31961;T|Camille:0.0:29832;T|Gangplank:-0.6:27038;T|Fiora:0.3:26228;T|Ambessa:0.2:25690;T|K'Sante:0.4:24427;T|Irelia:-0.1:23866;T|Mordekaiser:0.1:23606;T|Sett:0.6:22993;T|Gnar:-0.1:22637;T|Zaahen:1.3:21942;T|Ornn:-1.0:20909;T|Olaf:-0.1:19778;T|Sion:0.5:19561;T|Dr. Mundo:1.0:18869;T|Volibear:0.9:18720;T|Shen:0.2:17845;T|Pantheon:-1.5:17144;T|Akali:0.5:17034;T|Gwen:-0.8:16219;T|Riven:-0.0:15463;T|Teemo:-0.9:14982;T|Gragas:0.6:14839;T|Yasuo:-1.5:14731;T|Kennen:0.8:14023;T|Nasus:0.7:13996;T|Tryndamere:-0.4:13844;T|Yorick:0.1:13456;T|Cho'Gath:-0.2:13420;T|Kayle:1.6:12761;T|Singed:0.1:12543;T|Urgot:0.3:11455;T|Kled:-0.7:10643;T|Illaoi:0.8:10548;T|Rumble:-0.0:9824;T|Vayne:0.7:9743;T|Warwick:0.7:7633;T|Vladimir:-0.4:7468;T|Tahm Kench:-0.3:6951;T|Poppy:0.7:6816;T|Trundle:0.5:6466;T|Sylas:-0.9:5969;T|Zed:-1.7:5955;T|Heimerdinger:-0.3:4985;T|Quinn:-0.5:4904;T|Anivia:-0.1:4795;T|Ryze:2.7:4691;T|Aurora:0.1:4259;T|Wukong:-1.9:4168;T|Zac:1.2:3136;T|Lissandra:-1.3:2984;T|Swain:-0.3:2915;T|Udyr:-0.6:2870;T|Maokai:0.8:2691;T|Galio:1.7:2598;T|Cassiopeia:0.6:2579;T|Akshan:-2.3:2366;T|Malzahar:0.0:2224;T|Varus:1.4:2183;T|Sejuani:-1.7:1918;T|Zoe:-1.0:1890;T|Ahri:0.4:1765;T|Azir:-2.6:1759;T|Naafiri:1.3:1719;T|Corki:0.0:1681;T|Ekko:-0.3:1672;T|Master Yi:-1.3:1650";
// Patch suivant (anticipation) : à remplir dès les notes de patch (buff/nerf), appliqué automatiquement à partir de « from ».
// Vide tant que les stats solo Q sont celles du patch en cours (26.24, relevé du 15/12) : sinon le patch serait compté deux fois.
const PATCH_NEXT = {v:"26.24", from:"2026-12-09", buff:"", nerf:""};
// Synergies d'équipe vues en pro / connues (hors botlane), valeur en % équivalent
const TEAM_SYN = [
 ["Galio","Camille",3],["Yasuo","Gragas",2],["Yasuo","Diana",2],["Kalista","Renata Glasc",3],["Ezreal","Karma",2],["Yunara","Lulu",2],
 ["Orianna","Nocturne",3],["Orianna","Jarvan IV",3],["Orianna","Wukong",3],["Orianna","Vi",3],["Orianna","Malphite",3],
 ["Jarvan IV","Galio",2],["Wukong","Kennen",2],["Yasuo","Malphite",3],["Yasuo","Gragas",2],["Yone","Diana",2],
 ["Lulu","Kog'Maw",2],["Lulu","Twitch",2],["Milio","Kog'Maw",2],["Yuumi","Kog'Maw",2],["Taric","Master Yi",3]
];
// Part des picks pro de chaque champion par rôle (T,J,M,A,S, en %), 12 781 games 2026, 20 picks au moins (archive/sources/pro-games-2026.txt.gz)
const PRO_ROLE_RAW="Aatrox:56,44,0,0,0;Ahri:0,0,99,0,0;Akali:6,0,93,1,0;Alistar:0,0,0,0,100;Ambessa:84,15,1,0,0;Amumu:1,31,0,0,68;Anivia:14,0,75,1,10;Annie:1,0,99,0,0;Aphelios:0,0,0,100,0;Ashe:0,0,0,100,0;Aurelion Sol:0,0,92,8,0;Aurora:14,0,86,0,0;Azir:0,0,100,0,0;Bard:0,0,0,0,100;Blitzcrank:0,0,0,0,100;Brand:7,25,13,49,5;Braum:0,0,0,0,100;Caitlyn:0,0,0,100,0;Camille:45,0,0,0,54;Cassiopeia:3,0,92,6,0;Cho'Gath:41,56,3,0,0;Corki:0,0,2,98,0;Darius:83,18,0,0,0;Diana:1,75,24,0,0;Dr. Mundo:33,66,0,1,0;Draven:0,0,0,100,0;Ekko:6,17,77,0,0;Elise:1,21,0,0,79;Ezreal:0,0,1,99,0;Fiora:99,0,0,1,0;Galio:16,0,81,0,3;Gangplank:99,0,1,0,0;Garen:91,0,9,0,0;Gnar:100,0,0,0,0;Gragas:92,2,4,0,2;Graves:3,98,0,0,0;Gwen:90,7,2,0,0;Hecarim:0,100,0,0,0;Hwei:0,0,93,7,0;Illaoi:100,0,0,0,0;Irelia:69,0,29,2,0;Ivern:4,96,0,0,0;Janna:0,0,0,0,100;Jarvan IV:0,100,0,0,0;Jax:88,11,0,0,0;Jayce:75,17,7,0,0;Jhin:0,0,0,100,0;Jinx:0,0,0,100,0;K'Sante:99,0,0,0,0;Kai'Sa:0,0,0,99,0;Kalista:0,0,0,100,0;Karma:1,0,1,0,99;Karthus:0,62,14,24,0;Kassadin:13,0,87,0,0;Kayle:83,2,15,0,0;Kayn:8,92,0,0,0;Kennen:97,0,1,0,1;Kha'Zix:0,100,0,0,0;Kindred:0,100,0,0,0;Kled:99,0,1,0,0;Kog'Maw:2,0,30,69,0;LeBlanc:0,0,98,0,1;Lee Sin:1,99,0,0,0;Leona:0,0,0,0,100;Lillia:1,99,0,0,0;Lissandra:5,0,90,3,1;Locke:1,3,92,4,0;Lucian:0,0,0,100,0;Lulu:0,0,0,0,100;Lux:0,0,32,10,58;Malphite:62,35,3,0,0;Malzahar:2,0,67,31,0;Maokai:6,77,1,0,16;Mel:0,0,62,37,1;Milio:0,0,0,0,100;Miss Fortune:0,0,0,100,0;Mordekaiser:88,9,2,0,0;Morgana:0,24,29,7,40;Naafiri:1,98,1,0,0;Nami:0,0,0,0,100;Nasus:50,40,8,2,1;Nautilus:0,0,0,0,99;Neeko:0,1,1,0,98;Nidalee:14,80,0,0,5;Nocturne:0,100,0,0,0;Nunu:0,100,0,0,0;Olaf:83,16,0,0,0;Orianna:0,0,100,0,0;Ornn:98,1,1,0,0;Pantheon:2,95,0,0,3;Poppy:21,35,0,0,44;Pyke:0,0,0,0,100;Qiyana:0,98,1,0,0;Rakan:0,0,0,0,100;Rek'Sai:55,45,0,0,0;Rell:0,0,0,0,100;Renata Glasc:0,0,0,0,100;Renekton:99,0,1,0,0;Rengar:0,97,0,3,0;Riven:90,3,8,0,0;Rumble:99,0,1,0,0;Ryze:1,0,99,0,0;Samira:0,0,0,100,0;Sejuani:5,94,1,0,1;Senna:0,0,0,84,16;Seraphine:0,0,1,7,93;Sett:83,3,7,0,8;Shen:30,5,0,0,64;Shyvana:21,79,0,0,0;Singed:100,0,0,0,0;Sion:95,1,4,1,0;Sivir:0,0,0,100,0;Skarner:2,95,0,0,2;Smolder:5,0,17,78,0;Sona:0,0,0,0,100;Soraka:0,0,3,0,97;Swain:29,0,53,14,4;Sylas:5,14,78,1,1;Syndra:0,0,91,9,0;Tahm Kench:14,0,0,17,69;Taliyah:0,5,90,4,0;Taric:0,0,0,0,100;Thresh:0,0,0,0,100;Tristana:9,0,22,69,0;Trundle:7,93,0,0,0;Tryndamere:76,13,11,0,0;Twisted Fate:21,0,79,0,0;Twitch:0,0,0,100,0;Udyr:56,44,0,0,0;Urgot:92,8,0,0,0;Varus:16,0,1,84,0;Vayne:82,0,3,15,0;Veigar:4,0,69,26,1;Vel'Koz:0,0,49,35,16;Vex:6,0,91,3,0;Vi:0,100,0,0,0;Viego:0,98,1,0,0;Viktor:0,0,90,10,0;Vladimir:26,0,58,15,0;Volibear:68,32,0,1,0;Wukong:1,99,0,0,0;Xayah:0,0,0,100,0;Xerath:0,0,75,24,1;Xin Zhao:0,99,1,0,0;Yasuo:37,0,42,21,0;Yone:18,0,82,0,0;Yorick:100,0,0,0,0;Yunara:0,0,0,100,0;Yuumi:0,0,0,0,100;Zaahen:65,35,0,0,0;Zac:24,66,2,0,9;Zed:8,37,56,0,0;Zeri:1,0,1,97,0;Ziggs:0,0,13,87,0;Zilean:18,0,9,0,73;Zoe:1,0,96,1,3;Zyra:0,84,1,1,13";
