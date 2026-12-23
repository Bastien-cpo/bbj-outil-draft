# Base de parties BBJ

Tout l'historique de l'équipe, rangé au même format, pour ne rien perdre et pouvoir le réanalyser plus tard.

## Où vivent les parties
| Source | Période | Où | Contenu |
|---|---|---|---|
| Parthénon (export CSV de Pascal) | 11/06 → 17/11/2026, 72 games | `db/archive-parthenon.json` | compos, stats des 10 joueurs, or/CS minute par minute, kills, objectifs, tours. L'ordre et les bans viennent de Drafter pour 37 games (champ `draft`, ajouté par `scripts/archive_drafts.py`). |
| Outil (draft en direct + « Fin de série ») | depuis le 17/11/2026 | `team.json` → `history.series` (+ navigateur) | draft complète (20 actions dans l'ordre, rôles, flex), résultat, notes, puis les stats du client ajoutées par « Fin de série ». |
| Fichiers bruts du client | à chaque « Fin de série » | PC de Bastien (`Desktop\Perso\BBJ\parties`) + copie compressée dans `db/raw/<gameId>.json.gz` (depuis 1.27) | réponse complète du client LoL (match + timeline), la source la plus riche. Dans la copie publiée, pseudos et identifiants de compte sont retirés. |
| Brut Parthénon | 11/06 → 26/11 | `archive/sources/bbj-parthenon-export-2026-11-30.json` | version lisible de l'export (référence). |

## Format d'une série (identique partout)
```
{ date: "17/11/2026", opponent, type: "Scrim" | "Compétition", lineup: {T,J,M,A,S: prénom},
  src: "parthenon" (archive seulement),
  games: [ { side: "B"|"R", result: "W"|"L", note?,
             actions: [20 cases dans l'ordre de Drafter : {name, role, flex} ou null],
             noDraft: true (archive : picks placés sans ordre, pas de bans),
             draft?: [20 noms dans l'ordre de Drafter, bans compris] (archive, affichage seul : jamais lu par les notes),
             stats: { gameId, min, us:{T..S:{c,k,d,a,gold,cs,dmg,vis}}, them:{…}, objUs, objThem,
                      x?:{lvl,items,sp,rune,runes2,taken,mitig,heal,shield,cc,wards,wkill,pinks,obj,turret,fb,fbA,dead,multi,spree} (depuis 1.27, dans chaque bloc joueur),
                      tl:{ v:1|2, p:[[camp 0=nous,championId]×10], g:[or/min ×10], c:[CS/min ×10], x15:[XP à 15'], ev:[[s, type, camp, info]], lv?:[niveau/min ×10], pos?:[[x/100,y/100]/min ×10] (v2) } } } ] }
```
Types d'événements `ev` : K kill, D drake, V larves, H héraut, B Baron, A Atakhan, T tour, I inhibiteur.

## Règles
- L'archive est en **lecture seule** et chargée juste après l'affichage de la page, car elle compte dans les notes (1er pick de confiance, réponse habituelle). Elle n'est jamais enregistrée dans le navigateur.
- Les stats de l'archive sont déjà comptées dans les fiches (base Parthénon jusqu'au 17/11) ; seules les séries de l'outil après le 17/11 s'y ajoutent → pas de double compte.
- L'archive est exclue du « Bilan des drafts » (pas d'ordre de pick) mais chaque game a sa revue de partie (courbe d'or, phases, lanes, objectifs).
- Reconstruire l'archive après un nouvel export : `python3 scripts/build_archive.py scrims_export.csv`, puis `python3 scripts/archive_drafts.py`.

## Quand l'historique grossit
`team.json` est chargé au démarrage et copié dans le navigateur (limite ~5 Mo). Une game de l'outil pèse ~8 à 12 Ko (draft + stats + timeline).
Limite réelle : l'import du PC lit `team.json` par l'API GitHub, qui ne renvoie plus le contenu au-delà de **1 Mo** (environ 80 à 100 games) ; `tests/controle.js` prévient à 800 Ko. Avant ce seuil, basculer les séries les plus anciennes dans `db/archive-<période>.json` (même format, chargé seulement dans l'Historique), comme l'archive Parthénon. La draft ne lit que la base des fiches + les séries récentes.
