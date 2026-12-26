#!/usr/bin/env python3
"""Construit la préparation adverse à partir d'un fichier texte compact (sorties de tools/opgg-extract.js).
Usage : python3 tools/prep_build.py /tmp/prep.txt   → met à jour team.json["prep"].
Format :
  opponent: Nom adverse
  link: https://op.gg/...multisearch...
  @T Pseudo#TAG | Maître 73 LP | Maître 170 LP | 384 371      (rôle, rang, pic (ou -), victoires défaites)
  note: une phrase (optionnelle)
  Champ 192 59 2.4; Champ 43 60 2.04; ...                    (ligne de champions, sortie K=0)
  vs Champ: Adv 8 63, Adv 8 25                               (lignes vs)
"""
import json, sys, time, re, subprocess, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
txt = open(sys.argv[1], encoding="utf-8").read().splitlines()
team = json.load(open(os.path.join(R, "team.json"), encoding="utf-8"))
old = team.get("prep") or {}
prep = {"lineup": old.get("lineup") or {"T": "Romain", "J": "Fabien", "M": "JH", "A": "Bastien", "S": "Léo"},
        "link": "", "opponent": "", "players": [], "team": "BBJ",
        "updatedAt": time.strftime("%d/%m/%Y %H:%M")}
p = None
for raw in txt:
    l = raw.strip()
    if not l: continue
    if l.startswith("opponent:"): prep["opponent"] = l.split(":", 1)[1].strip(); continue
    if l.startswith("link:"): prep["link"] = l.split(":", 1)[1].strip(); continue
    if l.startswith("@"):
        f = [x.strip() for x in l[1:].split("|")]; role, name = f[0].split(" ", 1)
        wl = (f[3].split() if len(f) > 3 else ["0", "0"])
        p = {"name": name.strip(), "role": role, "rank": f[1] if len(f) > 1 else "", "peak": "" if len(f) < 3 or f[2] == "-" else f[2],
             "w": int(wl[0]), "l": int(wl[1]), "champs": [], "vs": {}, "note": ""}
        prep["players"].append(p); continue
    if p is None: continue
    if l.startswith("note:"): p["note"] = l.split(":", 1)[1].strip(); continue
    if l.startswith("vs "):
        c, rest = l[3:].split(":", 1)
        p["vs"][c.strip()] = [[m[0].strip(), int(m[1]), int(m[2])] for m in re.findall(r"([^,]+?) (\d+) (\d+)(?:,|$)", rest.strip())]
        continue
    for it in l.split(";"):
        m = re.match(r"\s*(.+?) (\d+) (\d+) ([\d.]+)\s*$", it)
        if m: p["champs"].append([m[1], int(m[2]), int(m[3]), float(m[4])])
# Hors rôle : on retire les champions que le moteur ne connaît pas à ce rôle (ex. Caitlyn pour un top)
js_roles = "const fs=require('fs'),vm=require('vm');const x={console,module:{exports:{}}};vm.createContext(x);for(const f of ['data','meta','gen','gen2','gen3','gen4','genbot','fams','engine'])vm.runInContext(fs.readFileSync('%s/src/'+f+'.js','utf8'),x);const C=vm.runInContext('CHAMPS',x),F=vm.runInContext('findChamp',x);const N=JSON.parse(process.argv[1]);const o={};N.forEach(n=>{const k=F(n);o[n]=k&&C[k]?C[k].roles:null});console.log(JSON.stringify(o))" % R
allc = sorted({c for q in prep["players"] for c, *_ in q["champs"]})
RL = json.loads(subprocess.run(["node", "-e", js_roles, json.dumps(allc)], capture_output=True, text=True).stdout)
for q in prep["players"]:
    out = [c for c, *_ in q["champs"] if RL.get(c) is not None and q["role"] not in RL[c]]
    q["champs"] = [x for x in q["champs"] if x[0] not in out]
    q["vs"] = {c: L for c, L in q["vs"].items() if c not in out}
    if out: print("Hors rôle retirés", q["role"], q["name"], ":", ", ".join(out))
# Complément API Riot (tools/riot-collect.js complement, lancé en même temps que op.gg) : moins de 24 h, mêmes joueurs.
# Les « vs » de l'API remplacent ceux d'op.gg (10 champions au lieu de 5) ; forme récente, duos et parties d'équipe s'ajoutent.
api_f = os.path.join(R, "db/riot/prep-api.json")
if os.path.exists(api_f):
    api = json.load(open(api_f, encoding="utf-8"))
    if time.time() * 1000 - api.get("at", 0) < 864e5:
        n = 0
        for q in prep["players"]:
            a = api["players"].get(q["name"].lower())
            if not a: continue
            n += 1
            if a.get("vs"): q["vs"] = {c: L for c, L in a["vs"].items() if RL.get(c) is None or q["role"] in RL[c]} or q["vs"]
            q["recent"] = a.get("recent", []); q["duos"] = a.get("duos", []); q["pos"] = a.get("pos", {})
        if n: prep["teamGames"] = api.get("teamGames", [])
        print(f"Complément API : {n} joueur(s) sur {len(prep['players'])}, {len(prep.get('teamGames', []))} partie(s) d'équipe")
    else: print("Complément API trop ancien (> 24 h) : ignoré")
team["prep"] = prep
team["at"] = int(time.time() * 1000)  # sinon les navigateurs qui ont déjà vu ce team.json ignorent la nouvelle préparation
json.dump(team, open(os.path.join(R, "team.json"), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, separators=(",", ":"))
# Contrôle des noms (moteur)
names = sorted({c for q in prep["players"] for c, *_ in q["champs"]} | {o for q in prep["players"] for L in q["vs"].values() for o, *_ in L} | {c for q in prep["players"] for c in q["vs"]})
js = "const fs=require('fs'),vm=require('vm');const x={console,module:{exports:{}}};vm.createContext(x);for(const f of ['data','meta','gen','gen2','gen3','gen4','genbot','fams','engine'])vm.runInContext(fs.readFileSync('%s/src/'+f+'.js','utf8'),x);const F=vm.runInContext('findChamp',x);const N=JSON.parse(process.argv[1]);console.log(N.filter(n=>!F(n)).join(', ')||'aucun')" % R
print("Noms inconnus du moteur :", subprocess.run(["node", "-e", js, json.dumps(names)], capture_output=True, text=True).stdout.strip())
for q in prep["players"]: print(q["role"], q["name"], len(q["champs"]), "champions,", len(q["vs"]), "vs")
print("→ team.json mis à jour")
