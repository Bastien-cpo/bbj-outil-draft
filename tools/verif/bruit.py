import gzip,collections,statistics as st,math
def rd(p):
    ctr={};x={};team={};
    for l in gzip.open(p,'rt'):
        t=l.rstrip('\n').split('|')
        if t[0] in('CTR','X'):
            for e in filter(None,t[4].split(',')):
                b,d,n=e.split(':'); (ctr if t[0]=='CTR' else x)[(t[1],t[2],{'mid':'middle'}.get(t[3],t[3]) if False else t[3],b)]=(float(d),int(n))
        elif t[0]=='TEAM':
            for e in filter(None,t[4].split(',')):
                b,d,n=e.split(':'); team[(t[1],t[2],{'mid':'middle'}.get(t[3],t[3]) if False else t[3],b)]=(float(d),int(n))
    return ctr,x,team
ctr,x,team=rd('archive/sources/lola-16.24-30j.txt.gz')
_,x2,_=rd('archive/sources/lola-16.24-croise-30j.txt.gz')
x=x or x2
def sym(name,pairs,flip):
    s=[(a[0]+(b[0] if flip else -b[0]),a,b) for a,b in pairs]
    d=[abs(v) for v,_,_ in s]
    nd=[abs(a[1]-b[1])/max(a[1],b[1]) for _,a,b in s]
    print(name,len(s),'ecart med %.2f p95 %.2f max %.2f'%(st.median(d),sorted(d)[int(.95*len(d))],max(d)),'ecart games med %.0f%%'%(100*st.median(nd)))
sym('duels 2 sens',[(v,ctr[(k[1],k[0],k[3],k[2])]) for k,v in ctr.items() if k[0]==k[1] and k[2]<k[3] and (k[1],k[0],k[3],k[2]) in ctr],True)
m=lambda k:(k[2],k[3],k[0],k[1])
sym('synergies 2 sens',[(v,team[m(k)]) for k,v in team.items() if k<m(k) and m(k) in team],False)
def real(name,d):
    for thr in (100,300,1000,3000):
        v=[(a,n) for a,n in d if n>=thr]
        if len(v)<50: continue
        obs=st.pvariance([a for a,_ in v]); noise=st.mean([2500/n for _,n in v])
        print(name,'>=%d'%thr,len(v),'games med',int(st.median([n for _,n in v])),'sd observe %.2f hasard %.2f reel %.2f'%(obs**.5,noise**.5,max(0,obs-noise)**.5),'moyenne %.2f'%st.mean([a for a,_ in v]))
for L in ['top','jungle','middle','bottom','support']:
    real('duel '+L,[v for k,v in ctr.items() if k[0]==L==k[1]])
real('croise',list(x.values()))
for p in [('bottom','support'),('jungle','middle'),('jungle','support'),('jungle','top'),('top','middle')]:
    real('syn %s-%s'%p,[v for k,v in team.items() if (k[0],k[2])==p])
