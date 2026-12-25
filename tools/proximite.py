# Proximité du jungler (minutes 3 à 14, une position par minute), ADC et support séparés. Usage : python3 tools/proximite.py
import gzip,json,glob,math,collections,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
# Proximité : part des minutes 3 à 14 où le jungler est à moins de R du laner, laner loin de la base ; frames = 1 par minute
R=2500
tj=json.load(open('team.json'));bygid={}
for s in tj['history']['series']:
    for g in s['games']:
        if g.get('stats'):bygid[str(g['stats']['gameId'])]=g
out=[]
for f in sorted(glob.glob('db/raw/*.gz')):
    d=json.load(gzip.open(f));G=d['game'];st=bygid.get(str(G['gameId']))
    if not st:print('sans fiche',f);continue
    s=st['stats'];part={p['championId']:p for p in G['participants']}
    # championId peut se repeter entre equipes ? non en draft
    ids={(t,r):part[s[k][r]['c']]['participantId'] for t,k in((0,'us'),(1,'them')) for r in 'TJMAS'}
    fr=d['timeline']['frames']
    base=lambda q:(q['x']<2800 and q['y']<2800) or (q['x']>12000 and q['y']>12000)
    row={'id':G['gameId'],'win':st['result']}
    for t in (0,1):
        n=0;c=collections.Counter();lone=0
        for m in range(3,15):
            if m>=len(fr):break
            P={r:fr[m]['participantFrames'][str(ids[(t,r)])].get('position') for r in 'TJMAS'}
            if not P['J']:continue
            n+=1;D={r:math.dist((P['J']['x'],P['J']['y']),(P[r]['x'],P[r]['y'])) for r in 'TMAS' if P[r]}
            for r in D:c[r]+=D[r]<R and not base(P['J'])
            if D.get('S',9e9)<R and D.get('A',9e9)>=R and not base(P['J']):lone+=1
            x,y=P['J']['x'],P['J']['y'];c['cb']+= (x-y)>2500;c['ct']+=(y-x)>2500
        g=lambda r:fr[min(15,len(fr)-1)]['participantFrames'][str(ids[(t,r)])]['totalGold']-fr[min(15,len(fr)-1)]['participantFrames'][str(ids[(1-t,r)])]['totalGold']
        row[t]=dict(n=n,**{r:c[r] for r in 'TMAS'},lone=lone,cb=c['cb'],ct=c['ct'],gT=g('T'),gM=g('M'),gB=g('A')+g('S'),gJ=g('J'))
    out.append(row)
for t,l in((0,'NOUS'),(1,'EUX')):
    N=sum(r[t]['n'] for r in out);print(l,'minutes',N,{k:f"{100*sum(r[t][k] for r in out)/N:.0f}%" for k in ['T','M','A','S','lone','ct','cb']})
for r in out:print(r['id'],r['win'],{k:r[0][k] for k in ['n','T','M','A','S','ct','cb','gT','gM','gB','gJ']})
