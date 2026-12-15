# Construit db/archive-parthenon.json (format identique à l'historique de l'outil) depuis l'export CSV du Parthénon.
# Usage : python3 scripts/build_archive.py scrims_export.csv   (les games après le 17/11 sont déjà dans l'historique : ignorées)
import csv,json,sys,collections,datetime,itertools
csv.field_size_limit(10**9)
SRC=sys.argv[1]; UNTIL='2026-11-17'
# Joueurs BBJ (rosterPlayerId Parthénon → prénom de l'outil)
BBJ={'67d4310b':'Romain','12eb157b':'Fabien','74647eae':'JH','35d1b41e':'Bastien','c4d45cc1':'Léo','cb0fdfad':'Psalca','b5d49b3a':'Yeyozz'}
SLOTS={'B':[6,9,10,17,18],'R':[7,8,11,16,19]}; ORDER=['J','A','S','M','T']
MON={'DRAGON':'D','RIFTHERALD':'H','BARON_NASHOR':'B','HORDE':'V','ATAKHAN':'A'}
def lane(x,y):
    if (x<4500 and y>10000) or (y>12500 and x<10000): return 'T'
    if (x>10000 and y<4500) or (x>12500 and y<10000): return 'A'
    if abs(x-y)<2500: return 'M'
def roles(ps,tl):
    v=collections.defaultdict(collections.Counter)
    for fr in tl[3:9]:
        for k,pf in fr['participantFrames'].items():
            l=lane(pf['position']['x'],pf['position']['y'])
            if l: v[int(k)][l]+=1
    R={}
    for side in (100,200):
        t=[p for p in ps if p['teamId']==side]
        j=[p for p in t if 11 in (p['summoner1Id'],p['summoner2Id'])]; j=j[0] if j else max(t,key=lambda p:p.get('neutralMinionsKilled',0))
        rest=[p for p in t if p is not j]; s=min(rest,key=lambda p:p['totalMinionsKilled']); rest=[p for p in rest if p is not s]
        best=max(itertools.permutations(rest),key=lambda pr:v[pr[0]['participantId']]['T']+v[pr[1]['participantId']]['M']+v[pr[2]['participantId']]['A'])
        R[j['participantId']]='J'; R[s['participantId']]='S'
        for p,l in zip(best,'TMA'): R[p['participantId']]=l
    return R
series=collections.OrderedDict()
rows=sorted(csv.DictReader(open(SRC,encoding='utf-8')),key=lambda r:int(r['game_creation']))
for r in rows:
    ps=json.loads(r['player_stats']); ours=[p for p in ps if (p.get('rosterPlayerId') or '')[:8] in BBJ]
    if len(ours)<3: continue
    dt=datetime.datetime.fromtimestamp(int(r['game_creation'])/1000)
    if dt.strftime('%Y-%m-%d')>UNTIL: continue
    tl=json.loads(r['timeline'])['frames']; tid=ours[0]['teamId']; side='B' if tid==100 else 'R'; them='R' if side=='B' else 'B'
    R=roles(ps,tl); P=sorted(ps,key=lambda p:p['participantId']); idx={p['participantId']:i for i,p in enumerate(P)}; sd={p['participantId']:(0 if p['teamId']==tid else 1) for p in P}
    names={'B':{},'R':{}}
    lineup={}
    def blk(p): return dict(c=p['championId'],k=p['kills'],d=p['deaths'],a=p['assists'],gold=p['gold'],cs=p['totalMinionsKilled']+p['neutralMinionsKilled'],dmg=p['damage'],vis=p['visionScore'])
    us={};th={}
    for p in P:
        ro=R[p['participantId']]
        if p['teamId']==tid:
            us[ro]=blk(p); pid=BBJ.get((p.get('rosterPlayerId') or '')[:8])
            lineup[ro]=pid or p['riotIdGameName']
        else: th[ro]=blk(p)
    acts=[None]*20
    for t,src in ((side,us),(them,th)):
        for slot,ro in zip(SLOTS[t],ORDER): acts[slot]={'cid':src[ro]['c'],'role':ro,'flex':False}
    # objectifs + timeline compacte (même format que le script Fin de série, v1)
    g=[[] for _ in P]; c=[[] for _ in P]; x15=[0]*len(P); ev=[]
    objU=dict(towers=0,drakes=0,barons=0,herald=0,grubs=0); objT=dict(objU)
    key={'D':'drakes','B':'barons','H':'herald','V':'grubs'}
    for fi,fr in enumerate(tl):
        for p in P:
            pf=fr['participantFrames'][str(p['participantId'])]; i=idx[p['participantId']]
            g[i].append(pf['totalGold']); c[i].append(pf['minionsKilled']+pf['jungleMinionsKilled'])
            if fi==15: x15[i]=pf['xp']
        for e in fr['events']:
            t=e['timestamp']//1000; k=e.get('killerId',0)
            if e['type']=='CHAMPION_KILL' and e['victimId'] in idx: ev.append([t,'K',1-sd[e['victimId']],idx[e['victimId']]])
            elif e['type']=='ELITE_MONSTER_KILL' and k in sd:
                ty=MON.get(e['monsterType'],'?'); ev.append([t,ty,sd[k],(e.get('monsterSubType') or '').replace('_DRAGON','')])
                if ty in key: (objU if sd[k]==0 else objT)[key[ty]]+=1
            elif e['type']=='BUILDING_KILL' and e.get('teamId') in (100,200):
                lost=0 if e['teamId']==tid else 1; ty='T' if e.get('buildingType')=='TOWER_BUILDING' else 'I'
                ev.append([t,ty,1-lost,(e.get('laneType') or '').replace('_LANE','')+':'+(e.get('towerType') or '').replace('_TURRET','')])
                if ty=='T': (objT if lost==0 else objU)['towers']+=1
    stats=dict(gameId=r['match_id'],min=round(int(r['game_duration'])/60),us=us,them=th,objUs=objU,objThem=objT,
               tl=dict(v=1,p=[[sd[p['participantId']],p['championId']] for p in P],g=g,c=c,x15=x15,ev=ev))
    d=dt.strftime('%d/%m/%Y')
    s=series.setdefault(d,dict(date=d,opponent='Adversaire inconnu',type='Scrim',src='parthenon',lineup=lineup,games=[]))
    s['games'].append(dict(side=side,result='W' if r['win']=='t' else 'L',actions=acts,noDraft=True,stats=stats))
out=dict(v=1,source='Export Parthénon (scrims_export.csv, 30/11/2026)',note="Picks sans ordre ni bans (non enregistrés par le Parthénon) ; rôles déduits (Smite + positions 3-8 min).",
         series=list(reversed(series.values())))
json.dump(out,open('db/archive-parthenon.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(len(out['series']),'séries',sum(len(s['games']) for s in out['series']),'games')
