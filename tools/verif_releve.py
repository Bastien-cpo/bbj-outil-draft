#!/usr/bin/env python3
"""Contrôle d'un relevé lolalytics avant de l'intégrer (lancé par tools/maj_patch.py, qui s'arrête à la première anomalie).

Usage : python3 tools/verif_releve.py <relevé .txt ou .gz> [relevé précédent]
Sans relevé précédent : le plus récent archive/sources/lola-emeraude-*.txt.gz d'un autre patch, s'il existe.
Repères réglés sur le relevé du 26/12/2026 (docs/projet/fiches/emeraude-2026-12-26.md).
"""
import collections, glob, gzip, math, os, re, statistics as st, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
LANE = {"top": "T", "jungle": "J", "middle": "M", "bottom": "A", "support": "S"}
PR_MIN = 0.5          # même seuil que tools/lola-collect.js

def ouvrir(p): return (gzip.open if p.endswith(".gz") else open)(p, "rt", encoding="utf-8")

def lire(path):
    r = {"CTR": {}, "X": {}, "TEAM": {}, "list": {}, "avg": {}, "tier": None, "faux": [], "double": 0}
    for line in ouvrir(path):
        t = line.rstrip("\n").split("|")
        try:
            if t[0] == "TIER": r["tier"] = t[1]
            elif t[0] == "AVG": r["avg"][t[1], t[2]] = float(t[3])
            elif t[0] == "LIST": r["list"][t[1], t[2]] = {e.split(":")[0]: float(e.split(":")[2]) for e in t[3].split(",") if e}
            elif t[0] in ("CTR", "X", "TEAM"):
                a = (t[1], t[3], t[2]) if t[0] != "TEAM" else (t[1], t[2], t[3])
                for e in filter(None, t[4].split(",")):
                    b, d, n = e.split(":"); k = (*a, b); r["double"] += k in r[t[0]]; r[t[0]][k] = (float(d), int(n))
                    if not (abs(float(d)) <= 35 and int(n) >= 100): r["faux"].append(f"{t[0]} {k} : {e}")
        except (ValueError, IndexError): r["faux"].append(line[:80])
    return r

def fusion(tab, s):
    """Les deux sens réunis, comme dans maj_patch.py. s = -1 pour un duel, +1 pour une synergie."""
    out = {}
    for k, (d, n) in tab.items():
        m = (k[2], k[3], k[0], k[1])
        if m == k: continue
        if m in tab:
            if k < m: e, q = tab[m]; out[k] = ((d * n + s * e * q) / (n + q), (n + q) / 2)
        elif k < m: out[k] = (d, n)
        else: out[m] = (s * d, n)
    return out

def variance(v):
    """Variance réelle des écarts, le hasard (2500/games) retiré : maximum de vraisemblance."""
    f = lambda t: sum(math.log(t + 2500 / n) + d * d / (t + 2500 / n) for d, n in v)
    return min((10 ** (i / 25 - 2) for i in range(76)), key=f)

def reglages():
    s = open(os.path.join(ROOT, "src", "engine.js"), encoding="utf-8").read()
    g = lambda n: {a: int(b) for a, b in re.findall(r"(\w+):(\d+)", re.search(n + r"=\{([^}]*)\}", s).group(1))}
    return g("K_DUEL"), g("K_SYN")

def precedent(path):
    v = lambda p: [int(x) for x in re.search(r"(\d+)\.(\d+)", os.path.basename(p)).groups()]
    L = [p for p in glob.glob(os.path.join(ROOT, "archive", "sources", "lola-emeraude-*.txt.gz")) if not re.search(r"\d+\.\d+", os.path.basename(path)) or v(p) != v(path)]
    return max(L, key=v) if L else None

def verifier(path, avant=None):
    """Renvoie (anomalies, infos)."""
    r, bad, info = lire(path), [], []
    if r["tier"] not in (None, "emerald_plus"): bad.append(f"niveau {r['tier']} au lieu d'Émeraude+")
    if r["double"]: bad.append(f"{r['double']} lignes en double")
    if r["faux"]: bad.append(f"{len(r['faux'])} valeurs impossibles : " + " ; ".join(r["faux"][:3]))
    # Relevé complet : 5 postes, et chaque champion joué a ses duels et ses synergies
    pat = sorted({p for _, p in r["list"]}, key=lambda v: [int(x) for x in v.split(".")])
    if len(pat) != 2 or len(r["list"]) != 10: bad.append(f"méta incomplète : {len(r['list'])} listes sur 10")
    else:
        for l in LANE:
            if not 48 <= r["avg"].get((l, pat[-1]), 0) <= 56: bad.append(f"winrate moyen {l} : {r['avg'].get((l, pat[-1]))}")
            if len(r["list"][l, pat[-1]]) < 30: bad.append(f"méta {l} : {len(r['list'][l, pat[-1]])} champions")
        for T in ("CTR", "TEAM"):
            vus = {(k[0], k[1]) for k in r[T]}
            m = [f"{c} {l}" for l in LANE for c, pr in r["list"][l, pat[-1]].items() if pr >= PR_MIN and (l, c) not in vus]
            if m: bad.append(f"{'duels' if T == 'CTR' else 'synergies'} absents pour {len(m)} champions (numéro Riot, poste) : " + ", ".join(m[:8]))
    # Un duel vu des deux côtés doit donner l'inverse, une synergie la même valeur ; un champion ne gagne pas tous ses duels (sa force est déjà retirée)
    for T, s, nom in (("CTR", 1, "duels"), ("TEAM", -1, "synergies")):
        e = [abs(d + s * r[T][m][0]) for k, (d, n) in r[T].items() for m in [(k[2], k[3], k[0], k[1])] if k < m and m in r[T]]
        if not e: bad.append(f"{nom} : jamais les deux sens"); continue
        info.append(f"{nom} : {len(r[T])} lignes, écart médian entre les deux sens {st.median(e):.2f} point")
        if st.median(e) > 1.5: bad.append(f"{nom} : les deux sens se contredisent ({st.median(e):.1f} points)")
        c = collections.defaultdict(lambda: [0, 0])
        for k, (d, n) in r[T].items(): x = c[k[0], k[1], k[2]]; x[0] += d * n; x[1] += n
        m = [f"{a[1]} {a[0]} {x[0] / x[1]:+.1f}" for a, x in c.items() if x[1] >= 10000 and abs(x[0] / x[1]) > 1.5]
        if m: bad.append(f"{nom} : moyenne anormale pour " + ", ".join(m[:6]))
    if not r["X"]: bad.append("counters entre postes absents")
    # Le lissage du moteur tient-il encore ? Effet d'un réglage à jour sur un écart typique, au nombre de games médian
    KD, KS = reglages()
    G = collections.defaultdict(list)
    for (a, _, b, _), v in fusion(r["CTR"], -1).items():
        if v[1] >= 300: G["duel", LANE[a] if a == b else "AS"].append(v)
    for (a, _, b, _), v in fusion(r["TEAM"], 1).items():
        if v[1] >= 300: G["synergie", "".join(sorted(LANE[a] + LANE[b]))].append(v)
    for (t, p), v in sorted(G.items()):
        if len(v) < 100: bad.append(f"{t} {p} : {len(v)} paires seulement"); continue
        x, n, old = variance(v), st.median(q for _, q in v), (KD if t == "duel" else KS)[p]; new = 2500 / x
        e = math.sqrt(x) * abs(n / (n + new) - n / (n + old)); info.append(f"lissage {t} {p} : K {old}, mesuré {new:.0f} (effet {e:.2f} point)")
        if e > 0.25: bad.append(f"lissage {t} {p} à revoir : K {old} dans src/engine.js, {new:.0f} mesuré")
    # Par rapport au relevé précédent
    avant = avant or precedent(path)
    if avant:
        o = lire(avant); info.append("comparé à " + os.path.basename(avant))
        for T, nom, s in (("CTR", "duels", -1), ("X", "counters entre postes", -1), ("TEAM", "synergies", 1)):
            for w, q in (("lignes", len), ("games", lambda t: sum(n for _, n in t.values()))):
                a, b = q(o[T]), q(r[T])
                if a and abs(b / a - 1) > 0.2: bad.append(f"{nom} : {w} {100 * (b / a - 1):+.0f} % ({a} → {b})")
            z = [((r[T][k][0] - o[T][k][0]) / math.sqrt(2500 * (1 / r[T][k][1] + 1 / o[T][k][1])), k) for k in o[T] if k in r[T]]
            if len(z) < 1000: continue
            sd = st.pstdev(x for x, _ in z); info.append(f"{nom} : mouvement {sd:.2f} fois le hasard")
            if sd > 1.4: bad.append(f"{nom} : bougent {sd:.1f} fois plus que le hasard")
            m = sorted((x for x in z if abs(x[0]) > 5), key=lambda x: -abs(x[0]))
            if m: bad.append(f"{nom} : {len(m)} écarts trop grands pour être du hasard, à relire (refonte, buff ou erreur) : " + ", ".join(f"{k[1]} {k[0]} / {k[3]} {k[2]} {o[T][k][0]:+.1f} → {r[T][k][0]:+.1f}" for _, k in m[:6]))
    else: info.append("pas de relevé précédent au même niveau : mouvements non contrôlés")
    return bad, info

if __name__ == "__main__":
    bad, info = verifier(*sys.argv[1:3])
    print("\n".join(info)); print("\n".join("ANOMALIE : " + b for b in bad) or "Relevé : OK"); sys.exit(bool(bad))
