"""Ajoute aux games de l'archive leur draft Drafter (20 champions dans l'ordre, bans compris) et le nom de l'adversaire.
Champ `draft` à part : `actions` ne bouge pas, donc les notes non plus. À relancer après build_archive.py, depuis la racine du dépôt."""
import json
F='db/archive-parthenon.json'
SLOTS=dict(bb=(0,2,4,13,15),rb=(1,3,5,12,14),bp=(6,9,10,17,18),rp=(7,8,11,16,19))
nom=lambda c:None if c in (None,'','None') else {'Nunu & Willump':'Nunu'}.get(c,c)
A=json.load(open(F,encoding='utf-8')); D=json.load(open('archive/sources/bbj-drafts-2026.json',encoding='utf-8')); n=0
for s in A['series']:
    for g in s['games']:
        P=[{g['actions'][k]['name'] for k in SLOTS[t] if g['actions'][k]} for t in ('bp','rp')]
        for d in D:
            Q=[[nom(c) for c in d[t]] for t in ('bp','rp')]
            if d['us']!=g['side'] or any(len(p&set(q))<4 or set(q)-p-{None} for p,q in zip(P,Q)): continue
            for p,q in zip(P,Q):
                if None in q: q[q.index(None)]=(p-set(q)).pop()   # pick non lu par Drafter : le client LoL le connaît
            x=[None]*20
            for t,L in dict(bb=map(nom,d['bb']),rb=map(nom,d['rb']),bp=Q[0],rp=Q[1]).items():
                for k,c in zip(SLOTS[t],L): x[k]=c
            g['draft']=x; s['opponent']=d['opp']; n+=1; break
json.dump(A,open(F,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(n,'drafts ajoutées')
