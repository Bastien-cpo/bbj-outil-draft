#!/usr/bin/env python3
"""Mise à jour des données solo Q après un patch, à partir du relevé lolalytics (tools/lola-collect.js).

Usage : python3 tools/maj_patch.py <lola-16.xx.txt> <patch affiché 26.xx> <date AAAA-MM-JJ>
Remplace dans src/ : OPGG_META_RAW (meta.js), LOLA_NAMES + LOLA_RAW (gen4.js), SYN_DP_RAW (gen3.js),
BOT_SYN_RAW (genbot.js), SINCE_PRO_WR_RAW (data.js), chacun précédé d'un manifeste (source, rang, patch, date).
Affiche un rapport : volumes avant/après, plus gros mouvements de méta (> 3 pts), champions inconnus.
"""
import re, sys, json, os
from collections import defaultdict

SRC, PATCH_AFF, DATE = sys.argv[1], sys.argv[2], sys.argv[3]
# Contrôle du relevé avant toute écriture. FORCE=1 : passer outre, seulement une fois chaque anomalie expliquée et montrée à Bastien
from verif_releve import ouvrir, verifier
BAD, INFO = verifier(SRC)
print("\n".join(INFO + ["ANOMALIE : " + b for b in BAD]))
if BAD and os.environ.get("FORCE") != "1": raise SystemExit("Relevé à vérifier : rien n'a été écrit.")
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
P = lambda f: os.path.join(ROOT, "src", f)
LANE = {"top": "T", "jungle": "J", "middle": "M", "bottom": "A", "support": "S"}
META_KEY = {"top": "top", "jungle": "jungle", "middle": "mid", "bottom": "adc", "support": "support"}
K_CTR, K_SYN = 0, 300            # lissage vers 0 : écart × n/(n+K) ; synergies : le moteur défait ce 300 et applique K_SYN (matchups : aucun ici, src/engine.js les ramène avec K_DUEL)
CTR_MIN = 100                    # matchups : games mini ; aucun écart mini, un duel à 50,5 % compte (v4.18)
SYN_MIN = 300                    # synergies : games mini ; aucun écart mini, une synergie neutre compte (v4.19)
BOT_MIN = 1000                   # duos bot
META_PR = 0.3                    # méta : pick % mini

def rd(f): return open(P(f), encoding="utf-8").read()
def wr(f, s): open(P(f), "w", encoding="utf-8", newline="\n").write(s)

g4 = rd("gen4.js")
RIOT = {int(a): b for a, b in (x.split(":", 1) for x in re.search(r'RIOT_KEYS_RAW="([^"]*)"', g4).group(1).split("|"))}
NAMES = re.search(r'LOLA_NAMES="([^"]*)"', g4).group(1).split("|")
IDX = {n: i for i, n in enumerate(NAMES)}
unknown = set()
def idx(cid):
    n = RIOT.get(int(cid))
    if not n: unknown.add(cid); return None
    if n not in IDX: IDX[n] = len(NAMES); NAMES.append(n)
    return IDX[n]

# ---------- lecture ----------
avg, lists, ctr, team, WIN = {}, defaultdict(dict), [], [], "patch"
for line in ouvrir(SRC):
    t = line.rstrip("\n").split("|")
    if t[0] == "WIN": WIN = f"{t[1]} derniers jours"
    elif t[0] == "AVG": avg[(t[1], t[2])] = (float(t[3]), int(t[4]))
    elif t[0] == "LIST":
        for e in filter(None, t[3].split(",")):
            c, w, pr, br, g = e.split(":"); lists[(t[1], t[2])][int(c)] = (float(w), float(pr), float(br), int(g))
    elif t[0] == "CTR":
        for e in filter(None, t[4].split(",")):
            b, d, n = e.split(":"); ctr.append((t[1], t[2], int(t[3]), int(b), float(d), int(n)))
    elif t[0] == "TEAM":
        for e in filter(None, t[4].split(",")):
            b, d, n = e.split(":"); team.append((t[1], int(t[2]), t[3], int(b), float(d), int(n)))
patches = sorted({p for _, p in avg}, key=lambda v: [int(x) for x in v.split(".")])
NEW, OLD = patches[-1], patches[0]
rep = []
WTXT = f"{WIN} (dont le {PATCH_AFF})" if WIN != "patch" else f"patch {PATCH_AFF} seul"

def replace_block(f, name, comment, value):
    s = rd(f)
    m = re.search(r"((?://[^\n]*\n)*)const " + name + r"\s*=\s*(.)", s)
    q = m.group(2); start = m.start()
    if q == "`": end = s.index("`", m.end()) + 1
    elif q == '"': end = s.index('"', m.end()) + 1
    elif q == "{": end = s.index("};", m.end()) + 1
    else: raise SystemExit(f"format inattendu pour {name}")
    end = end + 1 if s[end:end + 1] == ";" else end
    s = s[:start] + comment.rstrip("\n") + "\nconst " + name + "=" + value + ";" + s[end:]
    wr(f, s)

# ---------- méta ----------
old_meta = {}
for l in re.search(r"OPGG_META_RAW\s*=\s*`([^`]*)`", rd("meta.js")).group(1).strip().split("\n"):
    k, v = l.split("=", 1)
    if k.startswith("master"):
        for x in v.split("|"):
            n, w, pr, bn = x.split(":"); old_meta[(k.split("|")[1], n)] = float(w)
lines, moves = [], []
for lane, key in META_KEY.items():
    a = avg[(lane, NEW)][0]
    rows = sorted(((RIOT[c], round(w - a + 50, 2), pr, br) for c, (w, pr, br, g) in lists[(lane, NEW)].items()
                   if pr >= META_PR and c in RIOT), key=lambda r: -r[2])
    for n, w, pr, br in rows:
        o = old_meta.get((key, n))
        if o is not None and abs(w - o) > 3: moves.append(f"{n} {key} {o:.1f} → {w:.1f}")
    v = "|".join(f"{n}:{w}:{pr}:{br}" for n, w, pr, br in rows)
    lines += [f"master|{key}={v}", f"emerald|{key}={v}"]
replace_block("meta.js", "OPGG_META_RAW",
    f"// ===== Méta solo Q : lolalytics Diamant+, patch {PATCH_AFF} seul ({avg[('top', NEW)][1]:,} games analysées), relevé du {DATE} (tools/maj_patch.py).\n"
    f"// WR recentré sur la moyenne du rôle (≈{avg[('top', NEW)][0]} % → 50), pick ≥ {META_PR} %. rôle = champion:WR%:pick%:ban% — même table pour « master » et « emerald ».",
    "`" + "\n".join(lines) + "\n`")
rep.append(f"Méta : {sum(1 for l in lines if l.startswith('master'))} rôles, {sum(l.count('|') + 1 for l in lines if l.startswith('master'))} champions/rôle")

# ---------- matchups ----------
acc = defaultdict(lambda: [0.0, 0.0, 0])   # (L, ia, ib) -> [Σd·n, Σn, nb de sens]
for lane, vs, a, b, d, n in ctr:
    ia, ib = idx(a), idx(b)
    if ia is None or ib is None or ia == ib: continue
    if vs == lane:
        L = LANE[lane]; key, dd = ((L, ia, ib), d) if ia < ib else ((L, ib, ia), -d)
    elif lane == "bottom" and vs == "support": key, dd = ("AS", ia, ib), d
    else: continue
    x = acc[key]; x[0] += dd * n; x[1] += n; x[2] += 1
lola = defaultdict(list)
for (L, ia, ib), (sd, sn, k) in acc.items():
    n = sn / k; d = sd / sn * (n / (n + K_CTR) if K_CTR else 1)
    if n < CTR_MIN: continue
    lola[L].append(f"{ia}.{ib}.{round(d * 10)}.{max(1, round(n / 100))}")
old_n = sum(len(v.split(";")) for v in json.loads(re.search(r"const LOLA_RAW\s*=\s*(\{.*?\});", g4).group(1)).values())
replace_block("gen4.js", "LOLA_NAMES", "", '"' + "|".join(NAMES) + '"')
replace_block("gen4.js", "LOLA_RAW",
    f"// Matchups solo Q : lolalytics Émeraude+, {WTXT}, relevé du {DATE} (tools/maj_patch.py) — Δ2 (écart propre au matchup), tous rôles + croisés bot (AS = ADC vs support).\n"
    f"// Les deux sens fusionnés (pondérés par les games), non lissés, tous gardés dès {CTR_MIN} games.\n"
    f"// Format : index A . index B . écart de WR de A en dixièmes (recentré sur 50 %) . games/100",
    json.dumps({L: ";".join(v) for L, v in lola.items()}, separators=(",", ":")))
rep.append(f"Matchups : {old_n} → {sum(len(v) for v in lola.values())}")

# ---------- synergies (toutes paires) + duos bot ----------
acc = defaultdict(lambda: [0.0, 0.0, 0])
for la, a, lb, b, d, n in team:
    ia, ib = idx(a), idx(b)
    if ia is None or ib is None: continue
    A, B = (ia, LANE[la]), (ib, LANE[lb])
    key = (A, B) if A < B else (B, A)
    x = acc[key]; x[0] += d * n; x[1] += n; x[2] += 1
syn, bot = [], []
for ((ia, ra), (ib, rb)), (sd, sn, k) in acc.items():
    n = sn / k; raw = sd / sn
    v = raw * n / (n + K_SYN)
    if n >= SYN_MIN: syn.append(f"{ia}:{ra}:{ib}:{rb}:{v:.1f}:{max(1, round(n / 100))}")
    if {ra, rb} == {"A", "S"} and n >= BOT_MIN:
        adc, sup = (NAMES[ia], NAMES[ib]) if ra == "A" else (NAMES[ib], NAMES[ia])
        bot.append((sup, -n, f"{adc}+{sup}:{raw * n / (n + K_SYN):.1f}:{round(n / 100)}"))
old_syn = len(re.search(r'SYN_DP_RAW="([^"]*)"', rd("gen3.js")).group(1).split(";"))
replace_block("gen3.js", "SYN_DP_RAW",
    f"// Synergies Émeraude+ (lolalytics, {WTXT}, relevé du {DATE}, « Normalised Synergy Delta ») : toutes les paires de rôles, les deux sens fusionnés,\n"
    f"// ramenées vers 0 selon l'échantillon (n/(n+{K_SYN})), toutes gardées dès {SYN_MIN} games. Format : iA:rôleA:iB:rôleB:écart:centaines de games",
    '"' + ";".join(syn) + '"')
old_bot = len(re.search(r'BOT_SYN_RAW="([^"]*)"', rd("genbot.js")).group(1).split(";"))
bot.sort()
replace_block("genbot.js", "BOT_SYN_RAW",
    f"// Synergies botlane Émeraude+ (lolalytics, {WTXT}, relevé du {DATE} ; ADC+support, paires ≥ {BOT_MIN} games, Δ2 ramené vers 0 × n/(n+{K_SYN}))",
    '"' + ";".join(b[2] for b in bot) + '"')
rep.append(f"Synergies : {old_syn} → {len(syn)} · duos bot : {old_bot} → {len(bot)}")

# ---------- évolution depuis les Worlds ----------
since = []
for lane, L in LANE.items():
    an, ao = avg[(lane, NEW)][0], avg[(lane, OLD)][0]
    for c, (w, pr, br, g) in lists[(lane, NEW)].items():
        o = lists[(lane, OLD)].get(c)
        if c not in RIOT or not o or pr < META_PR or o[3] < 500: continue
        since.append((L, -g, f"{L}|{RIOT[c]}:{(w - an) - (o[0] - ao):.1f}:{g}"))
since.sort()
replace_block("data.js", "SINCE_PRO_WR_RAW",
    f"// Évolution réelle en solo Q depuis les Worlds : lolalytics Diamant+, écart au winrate moyen, patch 26.20 → {PATCH_AFF} (relevé du {DATE}, tools/maj_patch.py)\n"
    f"// rôle|champion:Δ points de winrate:games au {PATCH_AFF} — mesure ce que les buffs/nerfs ont vraiment changé",
    '"' + ";".join(s[2] for s in since) + '"')
rep.append(f"Évolution depuis les Worlds : {len(since)} champion/rôle")

from croise import croise
rep.append(croise(SRC, DATE))

print("\n".join(rep))
if moves: print(f"Méta : {len(moves)} écarts > 3 pts vs l'ancien relevé :", "; ".join(moves[:25]))
if unknown: print("Numéros Riot inconnus (ajouter à RIOT_KEYS_RAW) :", sorted(unknown, key=int))
