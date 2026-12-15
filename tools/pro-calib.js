// Calibrage des familles sur les games pro 2026 (Leaguepedia) : à exécuter dans le navigateur sur lol.fandom.com après la collecte (window.G) — voir docs/familles-v2.md
window.DICT=window.DICT||JSON.stringify((()=>{const D=[],ix={};G.filter(g=>!/LCK CL|LCK AS|LPLOL|Online Qualifier/.test(g.Tournament)&&g.Team1Picks&&g.Team2Picks&&(g.Winner==="1"||g.Winner==="2")).forEach(g=>{const a=g.Team1Picks.split(","),b=g.Team2Picks.split(",");if(a.length!==5||b.length!==5)return;a.concat(b).forEach(c=>{if(!(c in ix)){ix[c]=D.length;D.push(c);}});});return D;})());
(()=>{
const D=JSON.parse(window.DICT), P="EPDKFS".split(""), F={};
FR.split(";").forEach(s=>{const k=s.indexOf(":"),n=s.slice(0,k),[pl,tl]=s.slice(k+1).replace("?","").split("|"),o={p:{},t:{}};(pl.match(/[EPDKFS]\d/g)||[]).forEach(x=>o.p[x[0]]=+x[1]);(tl.match(/[tri]\d/g)||[]).forEach(x=>o.t[x[0]]=+x[1]);F[n]=o;});
const BE={E:"KSP",F:"EP",K:"F",P:"SK",D:"K",S:"FK"};
const edge=(a,b,rA,rB)=>{if(!a||!b||a===b)return 0;if(a==="D"&&b==="F")return rB>=3?-1:1;if(a==="F"&&b==="D")return rA>=3?1:-1;return BE[a].includes(b)?1:BE[b].includes(a)?-1:0;};
const dw=(c,r)=>((DW[c]||[70,70,70,70,70])[r]||70)/100;
function read(team){const p={},t={t:0,r:0,i:0};P.forEach(k=>p[k]=0);let nD=0,miss=0;
 team.forEach((c,r)=>{const f=F[c];if(!f){miss++;return;}const cw=0.75+0.45*Math.min(1.1,dw(c,r));P.forEach(k=>{const w=f.p[k]||0;p[k]+=w*w/3*cw;});for(const k in t)t[k]+=f.t[k]||0;if((f.p.D||0)>=2)nD++;});
 const o=P.slice().sort((a,b)=>p[b]-p[a]),tot=P.reduce((s,k)=>s+p[k],0)||1,share=p[o[0]]/tot,margin=(p[o[0]]-p[o[1]])/tot;
 const conf=Math.min(1,1.1*share+0.5*margin);
 let gaps=0;const m=o[0];if(m==="F"){if(t.t<2)gaps++;if(t.r<2)gaps++;}else if(m==="E"){if(t.i<3)gaps++;}else if(m==="K"){if(t.r<2)gaps++;}else if(m==="D"){if(nD<2)gaps++;}else if(m==="P"){if(t.i<2)gaps++;}
 const nf=P.filter(k=>team.some(c=>F[c]&&(F[c].p[k]||0)>=2)).length; // nb de plans distincts présents (≥2)
 const dmg=team.reduce((s,c,r)=>s+dw(c,r),0);
 return {p,t,main:m,second:p[o[1]]>=0.65*p[o[0]]?o[1]:null,share,conf,gaps,nf,dmg,miss};}
const G=[];const E=window.ENC;for(let i=0;i<E.length;i+=22){const s=E.slice(i,i+22),ch=[];for(let k=0;k<10;k++)ch.push(D[parseInt(s.slice(2*k,2*k+2),36)]);G.push({a:ch.slice(0,5),b:ch.slice(5),w:s[20]==="1"?0:1,intl:s[21]==="i"});}
const T=[];G.forEach(g=>{const ra=read(g.a),rb=read(g.b);T.push({r:ra,o:rb,win:g.w===0,team:g.a,intl:g.intl});T.push({r:rb,o:ra,win:g.w===1,team:g.b,intl:g.intl});});
const pct=(w,n)=>n?Math.round(1000*w/n)/10:null, out={games:G.length,missing:T.reduce((s,x)=>s+x.r.miss,0)};
// 1) Les familles se regroupent-elles ? lift de co-présence (plans >=2) dans une équipe vs hasard (mélange des équipes par rôle)
const has=(team,k)=>team.map(c=>F[c]&&(F[c].p[k]||0)>=2?1:0);
function lift(teams){const n={},pair={};P.forEach(a=>{n[a]=0;P.forEach(b=>pair[a+b]=0);});
 teams.forEach(tm=>{const h={};P.forEach(k=>h[k]=has(tm,k));P.forEach(a=>{n[a]+=h[a].reduce((s,x)=>s+x,0);P.forEach(b=>{let c=0;for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(i!==j&&h[a][i]&&h[b][j])c++;pair[a+b]+=c;});});});return pair;}
const real=lift(T.map(x=>x.team));
let rs=7;const rnd=()=>{rs=(rs*16807)%2147483647;return rs/2147483647;};
const sh=[];for(let rep=0;rep<3;rep++){const byRole=[0,1,2,3,4].map(r=>T.map(x=>x.team[r]));byRole.forEach(a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}});sh.push(T.map((x,i)=>byRole.map(a=>a[i])));}
const fake=sh.map(lift);out.lift={};P.forEach(a=>P.forEach(b=>{if(b<a)return;const f=fake.reduce((s,L)=>s+L[a+b],0)/3;out.lift[a+b]=f?Math.round(100*real[a+b]/f)/100:null;}));
// concentration réelle vs hasard
const conc=ts=>{const v=ts.map(tm=>read(tm).share);return Math.round(1000*v.reduce((s,x)=>s+x,0)/v.length)/10;};
out.shareReal=conc(T.map(x=>x.team));out.shareShuffled=conc(sh[0]);
const nfAvg=ts=>Math.round(100*ts.reduce((s,tm)=>s+read(tm).nf,0)/ts.length)/100;out.nPlansReal=nfAvg(T.map(x=>x.team));out.nPlansShuffled=nfAvg(sh[0]);
// 2) Concentration vs mélange : WR par tranche de part du plan principal, et par nombre de plans distincts
const bucket=(f,keys)=>{const o={};T.forEach(x=>{const k=f(x);if(k==null)return;o[k]=o[k]||{n:0,w:0};o[k].n++;if(x.win)o[k].w++;});return Object.fromEntries(Object.entries(o).sort().map(([k,v])=>[k,v.n+" g · "+pct(v.w,v.n)+" %"]));};
out.wrShare=bucket(x=>x.r.share<0.30?"a <30":x.r.share<0.36?"b 30-36":x.r.share<0.42?"c 36-42":x.r.share<0.50?"d 42-50":"e 50+");
out.wrNPlans=bucket(x=>String(x.r.nf));
out.wrGaps=bucket(x=>"gaps "+x.r.gaps);
out.wrTools=bucket(x=>(x.r.t.t>=2?"T":"-")+(x.r.t.r>=2?"R":"-")+(x.r.t.i>=3?"I":"-"));
out.wrMain=bucket(x=>x.r.main);
// share relatif à l'adversaire (plus concentré que lui ?)
out.wrShareDiff=bucket(x=>{const d=x.r.share-x.o.share;return d<-0.08?"a moins conc.":d>0.08?"c plus conc.":"b égal";});
// 3) Triangle : main vs main (confiance >= 0,45 des deux côtés)
const mm={};T.forEach(x=>{if(x.r.conf<0.45||x.o.conf<0.45||x.r.main===x.o.main)return;const k=x.r.main+">"+x.o.main;mm[k]=mm[k]||{n:0,w:0};mm[k].n++;if(x.win)mm[k].w++;});
out.mainVs=Object.fromEntries(Object.entries(mm).filter(([k,v])=>v.n>=30).map(([k,v])=>[k,v.n+" · "+pct(v.w,v.n)]));
out.edge=bucket(x=>{if(x.r.conf<0.45||x.o.conf<0.45)return "z faible conf";const e=edge(x.r.main,x.o.main,x.r.t.r,x.o.t.r)+(x.r.second?0.4*edge(x.r.second,x.o.main,x.r.t.r,x.o.t.r):0)-(x.o.second?0.4*edge(x.o.second,x.r.main,x.o.t.r,x.r.t.r):0);return e>0.2?"c gagne":e<-0.2?"a perd":"b neutre";});
// 4) Dégâts
const dv=T.map(x=>x.r.dmg).sort((a,b)=>a-b);out.dmgQ=[0.1,0.25,0.5,0.75,0.9].map(q=>Math.round(100*dv[Math.floor(q*dv.length)])/100);
out.wrDmg=bucket(x=>x.r.dmg<out.dmgQ[0]?"a <p10":x.r.dmg<out.dmgQ[1]?"b p10-25":x.r.dmg<out.dmgQ[3]?"c p25-75":x.r.dmg<out.dmgQ[4]?"d p75-90":"e >p90");
out.wrDmgDiff=bucket(x=>{const d=x.r.dmg-x.o.dmg;return d<-0.4?"a -0,4":d<-0.15?"b -0,15":d<=0.15?"c égal":d<=0.4?"d +0,15":"e +0,4";});
window.OUT=out;return JSON.stringify(out);})()
