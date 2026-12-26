#!/usr/bin/env python3
"""Le contrôle du relevé (tools/verif_releve.py) laisse passer un bon relevé et attrape chaque panne connue. Lancer après avoir modifié un de ces fichiers."""
import gzip, os, re, sys, tempfile
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); sys.path.insert(0, os.path.join(R, "tools"))
from verif_releve import verifier
S = os.path.join(R, "archive", "sources"); rd = lambda f: gzip.open(os.path.join(S, f), "rt", encoding="utf-8").read().rstrip("\n").split("\n")
BON = [l for l in rd("lola-16.24-30j.txt.gz") if re.match(r"(AVG|LIST)\|", l)] + rd("lola-emeraude-16.24-30j.txt.gz")
T = tempfile.mkdtemp(); ref = os.path.join(T, "ref.txt"); open(ref, "w", encoding="utf-8").write("\n".join(BON))
signe = lambda l: re.sub(r":(-?)(\d[\d.]*):(\d+)", lambda m: f":{'' if m[1] else '-'}{m[2]}:{m[3]}", l)
CAS = [
    ("bon relevé", lambda L: L, None),
    ("fichier coupé", lambda L: L[:len(L) // 2], "absents"),
    ("un champion sans duel", lambda L: [l for l in L if not l.startswith("CTR|top|top|86|")], "duels absents pour 1 "),
    ("un poste sans méta", lambda L: [l for l in L if not l.startswith("LIST|support")], "méta incomplète"),
    ("mauvais niveau", lambda L: ["TIER|diamond_plus"] + L, "niveau"),
    ("lignes en double", lambda L: L + [next(l for l in L if l.startswith("CTR|mid"))], "double"),
    ("signe inversé pour un champion", lambda L: [signe(l) if l.startswith("CTR|top|top|86|") else l for l in L], "duels : "),
    ("force du champion non retirée", lambda L: [re.sub(r":(-?[\d.]+):(\d+)", lambda m: f":{float(m[1]) + 3:.2f}:{m[2]}", l) if l.startswith("CTR|top|top|86|") else l for l in L], "moyenne anormale"),
    ("un duel très joué change de 8 points", lambda L: [re.sub(r"(?<=[|,])122:(-?[\d.]+):", lambda m: f"122:{float(m[1]) + 8:.2f}:", l) if l.startswith("CTR|top|top|86|") else l for l in L], "à relire"),
    ("moitié moins de games", lambda L: [re.sub(r":(\d+)(?=,|$)", lambda m: f":{max(100, int(m[1]) // 2)}", l) if re.match("CTR|X|TEAM", l) else l for l in L], "games -"),
]
ko = 0
for nom, f, attendu in CAS:
    p = os.path.join(T, "essai.txt"); open(p, "w", encoding="utf-8").write("\n".join(f(list(BON))))
    bad, _ = verifier(p, ref); ok = not bad if attendu is None else any(attendu in b for b in bad); ko += not ok
    if not ok: print("ÉCHEC :", nom, "→", bad or "rien vu")
print(f"Contrôle du relevé : {'OK' if not ko else str(ko) + ' échec(s)'} ({len(CAS)} cas)"); sys.exit(bool(ko))
