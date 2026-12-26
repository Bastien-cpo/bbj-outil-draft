#!/usr/bin/env python3
"""Counters entre rôles différents (ex. Jarvan IV jungle contre Jinx ADC) → CROSS_RAW dans src/genbot.js.
Usage : python3 tools/croise.py <relevé lolalytics, .txt ou .gz> <date AAAA-MM-JJ>   (lancé aussi par tools/maj_patch.py)
Lit les lignes « X|lane|lane adverse|numéro Riot|adversaire:écart:games,… ». Écart = winrate face à lui moins winrate attendu, en points.
Ramené vers 0 selon le volume : n/(n+K). K = 2500/1,45, l'écart réel entre paires mesuré le 22/12/2026 (variance ≈ 1,45, le reste est du hasard).
"""
import gzip, os, re, sys
K, ABS = 1700, 0.05
L = {"top": "T", "jungle": "J", "middle": "M", "bottom": "A", "support": "S"}
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "genbot.js")
def croise(path, date):
    f = (gzip.open if path.endswith(".gz") else open)(path, "rt", encoding="utf-8")
    out, tot, kept = {}, 0, 0
    for line in f:
        t = line.rstrip("\n").split("|")
        if t[0] != "X": continue
        r = []
        for e in filter(None, t[4].split(",")):
            o, d, n = e.split(":"); n = int(n); v = float(d) * n / (n + K); tot += 1
            if abs(v) >= ABS: r.append(f"{o}.{round(v * 10)}"); kept += 1
        if r: out.setdefault(L[t[1]] + L[t[2]], []).append(f"{t[3]}:" + ",".join(r))
    if not out: return "Counters entre rôles : aucune ligne X, données inchangées"
    s = open(F, encoding="utf-8").read()
    s = re.sub(r"\n?// Counters entre rôles[^\n]*\n(//[^\n]*\n)*const CROSS_RAW=\{.*?\};\n?", "\n", s, flags=re.S).rstrip("\n")
    s += (f"\n// Counters entre rôles : lolalytics Émeraude+, 30 derniers jours, relevé du {date} (tools/croise.py)\n"
          f"// rôles « JA » = jungle contre ADC ; numéro Riot:adversaire.dixièmes de point de winrate (écart propre au duel, × n/(n+{K}), {ABS} pt mini)\n"
          "const CROSS_RAW={" + ",".join(f'{k}:"{";".join(v)}"' for k, v in out.items()) + "};\n")
    open(F, "w", encoding="utf-8", newline="\n").write(s)
    return f"Counters entre rôles : {kept} gardés sur {tot} duels"
if __name__ == "__main__": print(croise(sys.argv[1], sys.argv[2]))
