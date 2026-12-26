// ===== Moteur de draft v7 (logique pure, sans DOM) =====
const ROLES = ["T","J","M","A","S"];
const AXES = ["early","scaling","teamfight","engage","peel","poke"];
const normName = s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z]/g,"");

const CHAMPS = {};
CHAMP_RAW.trim().split("\n").forEach(l=>{
  const [n,r,d,a]=l.split(";"); const v=a.split(",").map(Number);
  const o={name:n,roles:r.split(","),dmg:d}; AXES.forEach((x,i)=>o[x]=v[i]); CHAMPS[n]=o;
});
const CHAMP_NAMES = Object.keys(CHAMPS).sort((a,b)=>a.localeCompare(b));
const NAME_BY_NORM = {}; CHAMP_NAMES.forEach(n=>NAME_BY_NORM[normName(n)]=n);
Object.assign(NAME_BY_NORM,{maitreyi:"Master Yi",monkeyking:"Wukong",renata:"Renata Glasc",nunuwillump:"Nunu",nunuetwillump:"Nunu",mundo:"Dr. Mundo",j4:"Jarvan IV",tf:"Twisted Fate",mf:"Miss Fortune",ksante:"K'Sante"});
function findChamp(s){ const k=normName(s); return NAME_BY_NORM[k]||CHAMP_NAMES.find(n=>normName(n).startsWith(k)&&k.length>=3)||null; }
// ---- Matchups lolalytics Émeraude+ (30 derniers jours, date du relevé dans src/gen4.js) : « Δ2 » = écart propre au matchup, force générale des deux champions retirée.
//      Les deux sens fusionnés ; ramenés ici vers 50 % selon l'échantillon, n/(n+K) ----
// K = 2500 / variance réelle, le hasard retiré, mesurée sur nos relevés (24 et 26/12/2026, maximum de vraisemblance ; revérifiée en Émeraude+, tools/verif_releve.py) : les duels varient vraiment de 2,1 points au top, de 1,3 en jungle et support (AS = ADC contre support).
// Synergies : seule la botlane varie nettement (1,2 point) ; entre top et mid, ADC ou support, presque tout est du hasard
const K_DUEL={T:560,J:1430,M:770,A:1350,S:1450,AS:1100}, K_SYN={AS:1800,JM:5300,AJ:6500,AM:7500,JT:9000,MS:9500,JS:10000,ST:30000,MT:30000,AT:60000}, kSyn=(a,b)=>K_SYN[[a,b].sort().join("")];
const LOLA_N=LOLA_NAMES.split("|").map(n=>findChamp(n)||n);
const NEXT_DELTA={}; if(!PATCH_NEXT.from||new Date().toISOString().slice(0,10)>=PATCH_NEXT.from) PATCH_NEXT.buff.split(",").filter(Boolean).forEach(c=>NEXT_DELTA[c]=1); if(!PATCH_NEXT.from||new Date().toISOString().slice(0,10)>=PATCH_NEXT.from) PATCH_NEXT.nerf.split(",").filter(Boolean).forEach(c=>NEXT_DELTA[c]=-1);
// Ajustement patch : buff = +0,07 de force méta et +0,6 % de WR (matchups compris), nerf = -0,09 et -0,8 %
const PATCH_V=c=>NEXT_DELTA[c]>0?0.07:NEXT_DELTA[c]<0?-0.09:0, PATCH_WR=c=>NEXT_DELTA[c]>0?0.6:NEXT_DELTA[c]<0?-0.8:0;
const BOTX={}; // ADC>support -> WR de l'ADC (matchups croisés en bot)
const CTR_ALL=(()=>{ const out=[], seen=new Set();
  for(const L in LOLA_RAW){ LOLA_RAW[L].split(";").forEach(t=>{ const [ia,ib,d,n]=t.split(".").map(Number); const a=LOLA_N[ia], b=LOLA_N[ib]; if(!a||!b) return;
    const dd=d+10*(PATCH_WR(a)-PATCH_WR(b));
    if(L==="AS"){ BOTX[a+">"+b]={wr:50+dd*n*100/(n*100+K_DUEL[L])/10,n:n*100}; return; }
    const de=dd*n*100/(n*100+K_DUEL[L]), wr=Math.round((50+Math.abs(de)/10)*10)/10; out.push(dd>0?[a,b,wr,n*100,L]:[b,a,wr,n*100,L]); seen.add([a,b].sort().join("+")+"|"+L); }); }
  // (anciennes données lolstats retirées : matchups recroisés lolalytics Maître+ et Émeraude+, petits échantillons ramenés vers 50 %)
  return out; })();
// Counters entre rôles différents (v3.14) : écart propre au duel, en points de winrate (ex. Jarvan IV jungle contre Jinx ADC +1,7)
const CROSS={}; (()=>{ const nm={}; RIOT_KEYS_RAW.split("|").forEach(t=>{ const [k,n]=t.split(":"); nm[k]=findChamp(n)||n; });
  for(const p in CROSS_RAW) CROSS_RAW[p].split(";").forEach(t=>{ const [c,l]=t.split(":"); l.split(",").forEach(e=>{ const [o,v]=e.split("."); CROSS[nm[c]+"|"+p[0]+"|"+nm[o]+"|"+p[1]]=+v/10; CROSS[nm[o]+"|"+p[1]+"|"+nm[c]+"|"+p[0]]=-v/10; }); }); })();
const crossVal=(c,r,o,ro)=>CROSS[c+"|"+r+"|"+o+"|"+ro]||0;
// Un champion face à des adversaires des autres rôles : L = [{name, role ou roles}] ; flex = moyenne de ses rôles possibles. Somme bornée à ±4 points
function crossEdge(c,role,L){ let v=0; const hits=[]; (L||[]).forEach(e=>{ const rs=e.roles||(e.role?[e.role]:[]); if(!rs.length) return;
    const x=rs.reduce((s,r)=>s+(r===role?0:crossVal(c,role,e.name,r)),0)/rs.length; if(x){ v+=x; hits.push({name:e.name,v:Math.round(x*10)/10}); } });
  hits.sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)); return {v:Math.max(-4,Math.min(4,v)),hits}; }
function botCross(adc,sup){ const x=BOTX[adc+">"+sup]; return x?x.wr:null; }
// ---- Drafts pro 2026 : position de pick par champion et par rôle, duos ----
const PRO_SLOT={}; PRO_SLOT_RAW.split(";").forEach(t=>{ const [cr,n,s]=t.split(":"); const [c,r]=cr.split("|"); const nm=findChamp(c); if(nm) PRO_SLOT[nm+"|"+r]={n:+n,s:+s}; });
const ROLE_SLOT_AVG={}; ["T","J","M","A","S"].forEach(r=>ROLE_SLOT_AVG[r]=(PRO_ROLE_SLOT_ALL.B[r]+PRO_ROLE_SLOT_ALL.R[r])/2);
const BOT_SYN={}; (typeof BOT_SYN_RAW!=="undefined"?BOT_SYN_RAW:"").split(";").forEach(t=>{ const [k,v,n]=t.split(":"); if(k) BOT_SYN[k]={v:+v,n:+n}; });
const PRO_DUOS={}; PRO_DUO_RAW.split(";").forEach(t=>{ const [rr,pair,eff,raw,wr,lift,co,px]=t.split(":"); const [a,b]=pair.split("+").map(x=>findChamp(x)); if(!a||!b) return;
  const k=[a+"|"+rr[0],b+"|"+rr[1]].sort().join("+"); PRO_DUOS[k]={a,b,ra:rr[0],rb:rr[1],n:+eff,w:+eff*(+wr)/100,raw:+raw,lift:+lift,co:+co,px:+px}; });
// Duo pro avéré : assez de games récentes, jamais perdant ensemble, et soit choisi exprès ensemble (co-occurrence ≥ 2 et souvent pické dans la même rotation), soit nettement gagnant ensemble
// Duo nommé : choisi exprès ensemble (co-occurrence ≥ 2, même rotation ≥ 40 %), même s'il performe mal ; ou duo nettement gagnant (+4 pts sur ≥ 35 games)
const proDuoNamed=pd=>!!pd&&pd.n>=20&&pd.co>=2&&pd.px>=0.4;
function proDuoOK(pd){ return proDuoNamed(pd)||(!!pd&&pd.n>=35&&pd.lift>=4); }
// Bonus/malus d'un duo pro selon sa performance ensemble (gain vs attendu, en pts)
function duoAdj(pd){ if(!pd) return 3; return pd.lift>=0?Math.min(3,1+0.5*pd.lift):Math.max(-2.5,0.6*pd.lift); }
function proDuoInfo(a,ra,b,rb){ if(ra&&rb){ return PRO_DUOS[[a+"|"+ra,b+"|"+rb].sort().join("+")]||null; }
  for(const k in PRO_DUOS){ const d=PRO_DUOS[k]; if((d.a===a&&d.b===b)||(d.a===b&&d.b===a)) return d; } return null; }
// Icônes : index dans la planche (ordre des ids Data Dragon)
const ICON_INDEX = {}; ICON_KEYS.forEach((k,i)=>{ const n=NAME_BY_NORM[normName(k)]; if(n) ICON_INDEX[n]=i; });

// ---- Méta : patch actuel (lolalytics Diamant+) + patch à venir ; les Worlds servent à l'ordre des picks ----
// Drafts pro 2026 (gol.gg, Worlds + ligues majeures été/Summer + EWC, 2 481 games) : picks, bans, ordre de pick moyen, tour de ban moyen
const PRO = {}; let PRO_MAX=1, PRO_BMAX=1;
PRO3_RAW.split("|").forEach(s=>{const [n,p,b,w,rp,bt]=s.split(":"); const c=findChamp(n); if(!c) return;
  PRO[c]={p:+p,b:+b,w:+w,rp:rp===""?null:+rp,bt:bt===""?null:+bt}; PRO_MAX=Math.max(PRO_MAX,+p+ +b); PRO_BMAX=Math.max(PRO_BMAX,+b);});
const RKEY={top:"T",jungle:"J",mid:"M",adc:"A",support:"S"};
const OPGG = {}; // OPGG[champ][role] = {m:[wr,pick,ban], e:[...]}
OPGG_META_RAW.trim().split("\n").forEach(line=>{ const [k,v]=line.split("="); const [lvl,rk]=k.split("|"); const r=RKEY[rk];
  v.split("|").forEach(x=>{ const [n,wr,pk,bn]=x.split(":"); const c=findChamp(n); if(!c) return; ((OPGG[c]=OPGG[c]||{})[r]=OPGG[c][r]||{})[lvl==="master"?"m":"e"]=[+wr,+pk,+bn]; }); });
const STATS = {};
STATS_RAW.split("|").forEach(s=>{const [n,g,w]=s.split(":"); STATS[n]={g:+g,wr:+w};});
// Games de l'équipe par joueur/rôle/champion et duos joués ensemble (Parthenon)
const TEAM_P = {}; TEAM_P_RAW.split(";").forEach(s=>{const [p,r,c,g,w]=s.split("|"); ((TEAM_P[p]=TEAM_P[p]||{})[r]=TEAM_P[p][r]||{})[c]={g:+g,w:+w};});
// Export Parthénon : or d'équipe à 15 min avec nos champions, et champions adverses qui nous battent
const SCRIM_EARLY={}; SCRIM_EARLY_RAW.split(";").forEach(t=>{ const [r,c,g,gd]=t.split("|"); const n=findChamp(c); if(n) SCRIM_EARLY[n+"|"+r]={g:+g,gd:+gd}; });
const SCRIM_VS={}; SCRIM_VS_RAW.split(";").forEach(t=>{ const [,c,g,w]=t.split("|"); const n=findChamp(c); if(!n) return; const x=SCRIM_VS[n]||(SCRIM_VS[n]={g:0,w:0}); x.g+=+g; x.w+=+w; });
function scrimThreat(c){ const x=SCRIM_VS[c]; return x&&x.g>=3&&x.w/x.g<=0.34?x:null; }
const TEAM_DUO = {}; TEAM_DUO_RAW.split(";").forEach(s=>{const [r,k,g,w]=s.split("|"); const [a,b]=k.split("+"); TEAM_DUO[r+"|"+a+"|"+b]={g:+g,w:+w};});
// Stats scrim/compétition : base Parthenon + chaque série exportée ensuite (Fin de série → historique, stats du client)
const _dmy=s=>{ const m=/(\d+)\/(\d+)\/(\d+)/.exec(s||""); return m?`${m[3]}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`:""; };
function teamStats(hist){
  const T=JSON.parse(JSON.stringify(TEAM_STATS_BASE));
  ((hist&&hist.series)||[]).forEach(s=>{ if(!(_dmy(s.date)>TEAM_STATS_UNTIL)) return;
    (s.games||[]).forEach(g=>{ const st=g.stats; if(!st||!st.us||!g.result) return;
      const mine={}; (g.actions||[]).forEach((a,i)=>{ if(a&&a.name&&STEPS[i][0]==="pick"&&STEPS[i][1]===g.side&&a.role) mine[a.role]=a.name; });
      const tot=ROLES.reduce((x,r)=>x+(st.us[r]?st.us[r].dmg:0),0); // part des dégâts de notre équipe
      ROLES.forEach(r=>{ const u=st.us[r], c=mine[r], pid=(s.lineup||{})[r]; if(!u||!c||!pid) return;
        const x=((T[pid]=T[pid]||{})[r]=T[pid][r]||{})[c]=((T[pid][r]||{})[c])||[0,0,0,0,0,0,0,0,0,0];
        x[0]++; x[1]+=g.result==="W"?1:0; x[2]+=u.k; x[3]+=u.d; x[4]+=u.a; x[5]+=tot?u.dmg/tot:0;
        if(st.them&&st.them[r]){ x[8]=(x[8]||0)+u.cs-st.them[r].cs; x[9]=(x[9]||0)+1; } }); }); });
  return T;
}
// Score de performance /100 : le winrate (lissé) est le facteur majeur (50 %) ; puis, à parts égales (12,5 % chacun), les stats en partie
// comparées à la moyenne du joueur à ce rôle : KDA, part des dégâts, or à 15 min, écart de CS avec son vis-à-vis.
// Une stat absente (ex. or à 15 min dans les exports) est ignorée et son poids redistribué ; les petits échantillons sont ramenés vers 50.
function champPerf(T,pid,role,c){
  const C=(T[pid]||{})[role]||{}, x=C[c]; if(!x) return null;
  const t=Array(10).fill(0); Object.values(C).forEach(y=>y.forEach((v,i)=>t[i]+=v||0));
  const cl=v=>Math.max(-1,Math.min(1,v)), [g,w,k,d,a,sh,gd,gn,cs,cn]=x.concat([0,0]).slice(0,10);
  const parts=[[0.5,cl(((w+2)/(g+4)-0.5)/0.2)]];
  const bk=(t[2]+t[4])/Math.max(1,t[3]); parts.push([0.125,cl((((k+a)/Math.max(1,d))/bk-1)/0.4)]);
  parts.push([0.125,cl(((sh/g)/(t[5]/t[0])-1)/0.25)]);
  if(gn) parts.push([0.125,cl((gd/gn-(t[7]?t[6]/t[7]:0))/2000)]);
  if(cn) parts.push([0.125,cl((cs/cn-(t[9]?t[8]/t[9]:0))/30)]);
  const W=parts.reduce((s,p)=>s+p[0],0), v=parts.reduce((s,p)=>s+p[0]*p[1],0)/W;
  return Math.round(50+50*cl(v*1.5)*g/(g+2));
}
function teamDuoAdj(c,role,a,ra){ const x=TEAM_DUO[role+ra+"|"+c+"|"+a]||TEAM_DUO[ra+role+"|"+a+"|"+c]; if(!x||x.g<3) return 0;
  return Math.max(-2,Math.min(2,((x.w+1.5)/(x.g+3)-0.5)*8)); }
const clamp01=x=>Math.max(0,Math.min(1,x));
function metaInfo(c,role){
  const o=OPGG[c]||{}; let d=role?o[role]:null;
  if(!d){ // meilleur rôle connu, avec décote
    let best=null,bs=-1; for(const r in o){ const x=o[r].m||o[r].e; const sc=x[1]+x[2]; if(sc>bs){bs=sc;best=o[r];} } d=best; if(d) d={...d,off:true}; }
  if(!d) return {v:0.25+PATCH_V(c), wr:null, pres:null};
  const m=d.m, e=d.e;
  const wr = m&&e ? 0.5*m[0]+0.5*e[0] : (m||e)[0];
  const pres = m&&e ? 0.6*(m[1]+m[2])+0.4*(e[1]+e[2]) : ((m||e)[1]+(m||e)[2]);
  let v=0.6*clamp01((wr-47.5)/5)+0.4*clamp01(Math.sqrt(pres/35));
  if(d.off) v*=0.7;
  v=clamp01(v+PATCH_V(c)); const wrP=wr+PATCH_WR(c);
  return {v, wr:Math.round(wrP*10)/10, pres:Math.round(pres*10)/10, off:!!d.off};
}
// Présence pro au rôle : picks et bans comptés selon la part de ses picks pro à ce poste (Poppy : 401 bans, mais top 21 % du temps seulement). L'adversaire auto garde la présence totale
const PRO_ROLE={}; PRO_ROLE_RAW.split(";").forEach(t=>{ const [n,v]=t.split(":"); PRO_ROLE[n]=v.split(",").map(x=>x/100); });
// Chez nous un champion peut se jouer ailleurs (Trundle : jungle en pro, top chez nous) : nos postes remplacent peu à peu ceux des pros (moitié-moitié à 5 games), sans jamais baisser la part. On compte où il est joué, pas nos résultats
const OUR_ROLE={}; // champion → {rôle: games}, rempli par refreshTeamFP
const proPart=(c,role)=>{ if(SIMW||!role||!PRO_ROLE[c]) return 1; const p=PRO_ROLE[c]["TJMAS".indexOf(role)], o=OUR_ROLE[c]; if(!o) return p; const n=ROLES.reduce((t,r)=>t+(o[r]||0),0), w=n/(n+5); return Math.max(p,w*(o[role]||0)/n+(1-w)*p); };
function proScore(c,role){ const p=PRO[c]; if(!p) return 0.15; const pres=clamp01(Math.sqrt((p.p+p.b)*proPart(c,role)/PRO_MAX)); const wr=p.p>=10?p.w/p.p:0.5; return clamp01(0.85*pres+0.15+0.5*(wr-0.5)); }
const SINCE_PRO={}; (typeof PATCHES_SINCE_PRO!=="undefined"?PATCHES_SINCE_PRO:[]).forEach(p=>{ p.buff.split(",").filter(Boolean).forEach(n=>{ const c=findChamp(n.trim())||n.trim(); SINCE_PRO[c]=(SINCE_PRO[c]||0)+1; }); p.nerf.split(",").filter(Boolean).forEach(n=>{ const c=findChamp(n.trim())||n.trim(); SINCE_PRO[c]=(SINCE_PRO[c]||0)-1; }); });
// Correction mesurée : évolution du winrate solo Q (Maître+) entre le patch des Worlds et aujourd'hui, pondérée par le volume de games ;
// les buffs/nerfs ne comptent seuls que pour un champion sans assez de données
const SINCE_WR={}; (typeof SINCE_PRO_WR_RAW!=="undefined"?SINCE_PRO_WR_RAW:"").split(";").forEach(t=>{ const [rc,d,g]=t.split(":"); if(!rc) return; const [r,n]=rc.split("|"); const c=findChamp(n)||n; SINCE_WR[c+"|"+r]={d:+d,g:+g}; });
function sinceDelta(c,role){ let x=role?SINCE_WR[c+"|"+role]:null; if(!x){ let best=null; for(const r of ["T","J","M","A","S"]){ const y=SINCE_WR[c+"|"+r]; if(y&&(!best||y.g>best.g)) best=y; } x=best; }
  if(x){ const w=x.g/(x.g+4000); return {d:x.d*w, pts:x.d, measured:true}; } const n=SINCE_PRO[c]||0; return {d:0.8*Math.max(-2,Math.min(2,n)), pts:null, measured:false}; }
const proAdj=(c,role)=>clamp01(proScore(c,role)+Math.max(-0.12,Math.min(0.12,0.035*sinceDelta(c,role).d)));
let SIMW=false; // v3.4 : vrai seulement pendant les calculs de l'adversaire auto (ui.js) → ces réglages ne touchent pas nos conseils
// v3.6 : plus de games pro depuis ~2 mois (4 patchs) → le pro pèse moins ; encore moins si le champion a changé depuis (buff/nerf ou winrate solo Q qui a bougé)
function proWeight(c,role){ const sd=sinceDelta(c,role), changed=c in SINCE_PRO||(sd.measured&&Math.abs(sd.pts)>=1.5); return SIMW?(changed?0.4:0.5):(changed?0.45:0.58); }
function force(cfg,c,role){ const w=proWeight(c,role)*(SIMW||!role?1:proKnown(c,role)); return clamp01(w*proAdj(c,role)+(1-w)*metaInfo(c,role).v); } // nos conseils : 58 % pro / 42 % solo Q (45/55 si le champion a changé) ; adversaire auto : 50/50 (40/60)
// Premiers picks bleus en pro 2026 (8 202 games, toutes ligues, au 20/12) : champion → [games, victoires sans l'avantage du côté bleu], sert au critère « 1er pick pro »
const B1_PRO={"Orianna":[665,342],"Ryze":[567,268],"Jarvan IV":[494,256],"Rumble":[439,227],"Varus":[335,163],"Vi":[333,182],"Cassiopeia":[317,183],"Nocturne":[304,155],"Karma":[292,153],"Pantheon":[289,129],"Syndra":[248,119],"Ambessa":[242,121],"Lee Sin":[206,104],"Yunara":[202,109],"Ezreal":[202,100],"Viktor":[184,98],"Xin Zhao":[161,77],"Jayce":[160,68],"Azir":[128,68],"Seraphine":[128,59],"Ashe":[126,68],"Bard":[109,65],"Lulu":[105,50],"Caitlyn":[97,47],"Wukong":[93,45],"Lucian":[93,53],"Sion":[91,42],"Aurora":[91,44],"Locke":[85,43],"Neeko":[81,37],"Qiyana":[65,39],"Naafiri":[62,21],"Corki":[56,33],"Camille":[55,27],"Ziggs":[51,21],"Ahri":[51,25],"K'Sante":[51,23],"Taliyah":[48,22],"Annie":[47,20],"Olaf":[46,24],"Nautilus":[42,24],"Zaahen":[39,18],"Dr. Mundo":[37,19],"Aatrox":[33,13],"Gnar":[33,14],"Milio":[31,20],"Anivia":[30,17],"Nami":[29,14],"Malphite":[27,10],"Akali":[26,14],"Ornn":[24,9],"Renekton":[22,7],"Gwen":[21,4],"Aphelios":[16,6],"Skarner":[16,9],"Rell":[15,8],"Jhin":[15,6],"Cho'Gath":[15,5]};
// Premiers picks pro par rôle (12 781 games de 2026, les récentes comptent plus : poids divisé par deux tous les 30 jours) : champion|rôle → games, présence %, B1 pondérés, picks bleus pondérés, R1-R2 pondérés, picks rouges pondérés, fois pris en B1/R1-R2, games où l'ordre est connu, % où il est pris avant son vis-à-vis
const PRO_FP_RAW="Aatrox|J:500,1.9,0.2,4.8,1.6,2.8,112,330,37;Aatrox|T:640,4.3,0.8,12.3,0.7,8.4,49,458,38;Ahri|M:1878,12,2.1,33.1,6.3,26.7,223,1257,52;Ahri|T:9,0.6,0,0,0,0,0,3,100;Akali|A:10,0,0,0.1,0,0.1,1,7,43;Akali|M:1245,10.2,1.5,20.1,6.2,22.9,128,803,25;Akali|T:82,0.5,0.5,1.3,0.2,1.3,13,57,46;Akshan|M:6,0,0,0.1,0,0,0,2,50;Alistar|S:1578,12.4,0.1,24.5,2.1,30.7,28,1008,41;Ambessa|J:379,1.3,0.7,2.1,0.9,2.9,164,249,70;Ambessa|M:26,0.6,0.1,0.2,0.1,0.7,3,14,64;Ambessa|T:2123,15.4,4.8,38.7,2.7,35.9,291,1371,60;Amumu|J:32,1.3,0,0.6,0,0.8,1,14,7;Amumu|S:70,1.8,1.4,7.4,2.2,3.1,14,53,53;Anivia|A:7,0.1,0,0.1,0.1,0.1,2,3,100;Anivia|M:863,5.2,0.6,7.7,4.6,13.6,131,517,26;Anivia|S:114,0.3,0,0.2,0.1,0.7,14,60,25;Anivia|T:161,1,0.3,2.3,0.8,3.6,27,104,48;Annie|M:887,4.6,0.7,8.5,2.8,8.9,125,494,55;Annie|T:6,0.3,0,0,0,0,0,2,50;Aphelios|A:653,3.8,0.4,12.9,1.6,8.3,109,437,35;Ashe|A:1705,11.1,2,24.8,17.4,22.7,518,1050,61;Aurelion Sol|A:7,0.4,0.6,1.2,0,0.8,2,5,80;Aurelion Sol|M:86,0.8,0,1.1,0.1,1.5,7,61,11;Aurora|M:1457,7.4,1.8,17.5,3.4,19.8,218,938,63;Aurora|T:247,1.4,0.3,2.3,0.2,3.3,52,158,53;Azir|M:1157,2.8,0.9,7.5,1.4,8.8,296,738,55;Bard|S:2123,11.1,3.3,27.2,15.9,29.1,418,1338,60;Bel'Veth|J:18,0,0,0.2,0,0.1,1,14,29;Blitzcrank|S:174,1.9,0,2.1,0.1,5.7,3,115,5;Brand|A:27,0.2,0,1.3,0,0.1,6,19,37;Brand|J:14,0.1,0,0.6,0,0,1,6,17;Brand|M:7,0,0,0,0,0,0,6,50;Braum|S:684,5,0,10.1,4.4,13.8,24,481,23;Briar|J:9,0.3,0,0,0,0,1,2,50;Caitlyn|A:1695,12.2,2.7,26.4,13.6,25.1,410,1078,48;Camille|S:490,2.9,1.7,6.9,3.6,6.5,140,321,70;Camille|T:407,6.9,0.7,10.7,3.4,19.5,38,256,32;Cassiopeia|A:82,0.7,1.3,2.4,0.5,1,36,59,66;Cassiopeia|M:1312,12.8,25.2,38.6,9,23.5,436,847,65;Cassiopeia|T:38,0.2,0.2,0.3,0.1,0.6,11,27,56;Cho'Gath|J:223,5.8,1.3,7.9,3.4,9.5,27,118,26;Cho'Gath|M:12,0.2,0,0,0.2,0.4,2,6,33;Cho'Gath|T:164,1.5,1.6,4.9,1.8,3.3,22,112,40;Corki|A:1764,10.6,0.8,17.7,11.1,22.9,379,1137,53;Corki|M:33,0.5,0,0.3,0.2,0.9,6,20,40;Corki|T:7,0.2,0,0,0,0.3,0,3,33;Darius|J:21,0.1,0,0.1,0.3,0.4,7,16,38;Darius|T:99,1.3,0.5,0.9,0.6,4.1,14,72,28;Diana|J:81,0.6,0.1,1.2,0.2,1.1,11,45,33;Diana|M:26,0.3,0,1,0.1,0.2,4,16,6;Dr. Mundo|A:6,0,0,0.1,0,0.1,1,5,20;Dr. Mundo|J:562,1.3,0.1,2.2,0.7,3.5,110,392,39;Dr. Mundo|T:286,4.2,0.9,5.7,0.4,11.1,15,206,18;Draven|A:96,0.8,0,3.3,0.1,1.6,8,67,27;Ekko|J:11,0.3,0,0.8,0,0,2,7,71;Ekko|M:51,0.9,0,1.2,0.4,1,3,30,7;Elise|J:22,0.6,0,0,0.1,0.2,2,4,50;Elise|S:84,0.4,0,1.1,0.1,1.1,8,54,31;Ezreal|A:3132,19.4,10.6,41,28.2,49.8,928,2053,66;Ezreal|M:18,0.5,0,0,0.1,0.2,5,12,50;Fiddlesticks|J:9,0.2,0,0,0,0.1,1,5,0;Fiddlesticks|S:8,0.2,0,1,0.1,0.1,1,6,33;Fiora|T:144,1.7,0,1.7,0.4,4.3,13,100,31;Fizz|M:12,0.3,0,0.9,0,0,0,8,13;Galio|M:1015,7.7,1.4,17.5,3.8,16.3,102,658,22;Galio|S:34,0.8,0.1,0.6,0,0.1,3,20,45;Galio|T:200,2.7,0.7,5.8,2.9,7.5,27,122,7;Gangplank|T:94,1.3,0.3,2.1,0.3,3.1,6,57,42;Garen|M:6,0.1,0,0,0,0.2,0,2,0;Garen|T:63,0.6,0.3,1.4,0.5,1.2,6,43,9;Gnar|T:2094,12.4,1.8,31.5,4.1,28.1,105,1363,50;Gragas|J:6,0.1,0,0.2,0,0,1,2,0;Gragas|M:11,0.5,0,0,0,0.3,0,3,33;Gragas|S:7,0.1,0,0.4,0,0,0,5,0;Gragas|T:260,2.4,0.2,7.1,0.2,2.9,7,170,46;Graves|J:78,0.6,0,1.1,0.6,2.5,11,58,21;Gwen|J:57,0.8,0.9,2.2,0.6,1.8,12,39,41;Gwen|M:16,0.9,0,1.4,0,0.6,0,8,38;Gwen|T:693,5.3,0.6,5.2,0.3,14.6,38,456,21;Hecarim|J:83,0.9,0.3,2,1.9,4.5,22,59,20;Heimerdinger|A:5,0,0,0.1,0.1,0.1,2,5,60;Hwei|A:41,0.4,0.4,1,0.8,2.1,13,35,51;Hwei|M:565,4.6,0.2,7.9,2.7,10.6,55,389,30;Illaoi|T:44,0.6,0,0.3,0.6,2,2,31,10;Irelia|M:57,0.7,0,2.2,0.1,1.2,6,46,26;Irelia|T:134,1.5,0,1.6,0,4.6,3,107,14;Ivern|J:80,0.9,0.2,3.7,0.4,1.9,14,61,31;Janna|S:29,0.7,0,0,0,0.9,0,13,31;Jarvan IV|J:3029,20.7,28.1,45.5,34.8,49.2,1296,1935,73;Jax|J:86,0.2,0,0.6,0,0.1,8,56,18;Jax|T:670,5.2,0.9,9.4,1.9,14.3,34,420,38;Jayce|A:5,0,0.1,0.1,0,0,2,3,100;Jayce|J:294,2.4,0.9,3.1,0.6,3.9,103,194,64;Jayce|M:125,1.1,1.1,2.3,1.2,1.8,37,80,60;Jayce|T:1289,9.6,4.9,27.8,4.2,17.9,154,763,79;Jhin|A:1821,14.7,1.6,32.9,12.5,28.2,213,1092,32;Jinx|A:420,5.2,0.7,8.1,1.5,8.4,40,266,29;K'Sante|M:13,0.1,0.1,0.6,0.1,0.6,2,13,46;K'Sante|T:2596,17.8,2.6,43.5,4.7,35.2,201,1652,46;Kai'Sa|A:1373,11,0.4,23.9,4.1,22.2,123,940,29;Kai'Sa|M:5,0,0,0,0,0,2,2,100;Kai'Sa|T:6,0.1,0,0.1,0,0.3,0,3,0;Kalista|A:610,9.7,2.6,19.6,18.2,24.2,106,354,56;Karma|M:13,0.2,0,0,0.1,0.1,2,5,60;Karma|S:1990,13.9,5.4,26.7,12.8,25.8,576,1245,70;Karma|T:14,0.4,0,0.2,0.1,0.2,3,7,57;Karthus|A:7,0.1,0,0.5,0,0.5,0,6,17;Karthus|J:18,0.1,0,0.3,0,0.1,1,14,36;Kassadin|M:45,0.6,0,0.9,0,1.1,2,32,13;Kassadin|T:7,0,0,0.1,0,0.1,0,7,0;Katarina|M:13,0.3,0,0.4,0,0.5,0,9,22;Kayle|M:7,0.3,0,0.7,0,0,1,4,75;Kayle|T:38,0.2,0.1,0.5,0,0.6,3,27,15;Kayn|J:33,0.3,0,1.7,0.1,0.3,2,27,15;Kennen|T:233,1.7,0.1,2.9,0.3,3.4,11,159,21;Kha'Zix|J:189,2.4,0,5.9,0.5,3.6,5,115,12;Kindred|J:60,0.3,0,0.4,0,0.7,5,43,19;Kled|T:174,2.1,0.1,3.6,0.6,4.8,7,113,33;Kog'Maw|A:109,1,0,2.2,0.7,1.7,5,66,20;Kog'Maw|M:47,0.3,0,1.2,0.1,0.3,4,34,21;LeBlanc|M:508,3.5,0,5.6,1.2,10.5,40,343,27;LeBlanc|S:5,0,0,0,0,0,0,4,0;Lee Sin|J:1554,15.3,24.9,41.2,21.9,31.8,512,988,55;Lee Sin|T:10,0.2,0,0,0,0.1,0,4,50;Leona|S:1405,12.3,0.3,25,5.8,20.8,121,963,42;Lillia|J:134,3.3,0.2,3.1,1.4,5.9,19,71,37;Lissandra|A:8,0.7,0,0,0,0,0,0,50;Lissandra|M:217,3.1,0,6.8,0.9,5.5,9,141,20;Lissandra|T:12,0.8,0,0,0,0.2,0,3,33;Locke|A:22,0.2,0.6,1,0.1,0.3,10,21,76;Locke|J:14,0.1,0.4,0.6,0.1,0.2,8,12,67;Locke|M:500,8.1,3.1,18.4,5.8,22.4,115,331,48;Locke|T:8,0,0.2,0.2,0.1,0.1,7,7,100;Lucian|A:1747,15,6.2,36.8,25.2,33.4,471,1058,61;Lulu|S:2120,20.3,9.4,40.6,34.7,47,461,1283,65;Lux|A:17,0.5,0,0.2,0.1,0.4,1,10,40;Lux|M:57,0.9,0,0.7,0.7,2.8,10,42,19;Lux|S:104,0.8,0.2,1.5,0.2,1.4,4,55,22;Malphite|J:172,0.9,0.7,1.2,0.2,1.6,20,100,33;Malphite|M:14,0.5,0,0.1,0,0.1,1,6,33;Malphite|T:305,4.6,5.9,9.8,0.6,13.8,17,227,15;Malzahar|A:17,0.7,0,1.4,2,3.2,6,16,44;Malzahar|M:37,0.2,0,0.3,0.1,0.8,6,25,20;Maokai|J:304,3.2,0.6,5.4,4.1,8,57,171,40;Maokai|S:63,0.8,0.8,1.8,0,0.6,8,37,38;Maokai|T:24,0.7,0.1,1.6,1.8,3.4,6,21,43;Master Yi|J:10,0.2,0,0.8,0,0.1,0,7,14;Mel|A:243,1.6,0.2,3.6,1.3,2.2,36,152,27;Mel|M:414,2,0.1,5.5,1.4,5.7,26,277,39;Mel|S:7,0,0,0,0,0,0,5,20;Milio|S:1431,14.8,2.4,37.6,23.5,33.7,270,845,57;Miss Fortune|A:563,4.3,0,9.5,0.8,5.8,39,316,26;Mordekaiser|J:15,0.5,0,1.5,1.4,1.5,2,9,44;Mordekaiser|T:144,1.8,0.6,3.2,2.3,4.2,12,104,24;Morgana|A:5,0,0,0,0,0,4,4,100;Morgana|J:16,0.2,0,0.6,0.6,0.7,4,14,21;Morgana|M:20,0.1,0,0.3,0,0.6,1,16,44;Morgana|S:27,0.5,0,0.8,0,1.1,0,14,21;Naafiri|J:1318,11.7,6.1,24.6,16.3,28.5,285,815,39;Naafiri|M:11,0,0,0,0,0,0,5,20;Naafiri|T:18,0.1,0,0.1,0.1,0.5,3,12,17;Nami|S:1214,5.3,0.8,10,4,8.7,177,771,43;Nasus|J:63,0.4,1.4,1.7,0.1,0.9,9,38,26;Nasus|M:12,0.1,0,0.5,0.1,0.4,1,10,40;Nasus|T:80,1.2,2.1,3.8,2.8,4.6,15,63,32;Nautilus|J:5,0,0,0.1,0,0,3,5,0;Nautilus|S:2737,21.9,5.1,45.9,19.3,50.5,293,1841,46;Nautilus|T:9,0.5,2.1,2.9,1.3,1.3,8,9,78;Neeko|J:8,0,0,0,0,0,3,6,83;Neeko|M:16,0,0,0.1,0.1,0.1,5,11,55;Neeko|S:1410,5.4,0.6,15.4,4.6,10.6,272,905,61;Nidalee|J:78,0.4,0,0.8,0.5,1.4,13,53,28;Nidalee|S:5,0,0,0,0,0,1,3,33;Nidalee|T:14,0.2,0,0.4,0,0,1,4,75;Nilah|A:9,0.2,0,0.2,0,1,0,8,0;Nocturne|J:1594,10,27.9,36.6,9.3,11.4,633,1017,69;Nunu & Willump|J:20,0.2,0,0,0.1,0.1,4,13,31;Olaf|J:162,1.4,0.5,2.2,0.8,3.5,15,98,22;Olaf|T:836,12.3,7.1,34,2.9,18.9,67,491,59;Orianna|A:8,0,0.2,0.2,0,0,5,6,67;Orianna|M:2376,18.2,25.3,43.1,21.9,37.8,1039,1512,82;Ornn|J:8,0,0.1,0.1,0,0.1,1,4,50;Ornn|M:10,0.3,0,0,0.2,0.4,1,3,0;Ornn|T:1024,9.5,2.8,19.5,9,23.5,104,704,39;Pantheon|J:2026,10,7.3,23.3,16.4,28,732,1290,62;Pantheon|S:60,0.5,0.1,0.4,0.5,0.9,17,38,66;Pantheon|T:35,0.5,0.2,0.2,0,1,6,23,48;Poppy|J:227,1.8,0.1,4,0.6,3.1,20,119,17;Poppy|S:279,1.9,0,5.1,0.2,5.9,6,193,18;Poppy|T:134,0.8,0.1,1.2,0,1.7,2,89,22;Pyke|S:301,2.3,0,5.7,0.4,4.4,7,204,19;Qiyana|J:666,10.1,14,24.1,11.1,16.5,151,379,47;Qiyana|M:8,0,0,0,0,0,2,4,50;Quinn|T:6,0,0,0,0,0,0,3,0;Rakan|S:1485,11.5,1,27.2,8.1,24.8,81,970,46;Rammus|J:9,0.4,0,0.2,0,0,1,3,33;Rek'Sai|J:94,0.8,0,1.5,0.2,1.2,15,75,25;Rek'Sai|T:115,0.1,0,0.3,0,0.1,2,54,19;Rell|S:1660,13.2,0.6,26.4,8.9,34.5,126,1194,39;Renata Glasc|S:582,10,1.5,19.8,16.9,25.4,85,331,53;Renekton|M:14,0.1,0,0.1,0,0.1,0,8,13;Renekton|T:1747,9.9,0.3,21.9,2.5,17.5,96,1096,72;Rengar|J:29,0.2,0,0.1,0,0.4,1,19,21;Riven|T:35,0.5,0,0.3,0.1,0.5,2,27,30;Rumble|J:6,0,0.1,0.1,0,0,2,2,50;Rumble|M:17,0.3,0,0.1,0,0,2,5,40;Rumble|S:5,0,0,0,0,0,2,3,67;Rumble|T:2600,16.9,15.2,51,16.6,28.9,764,1597,88;Ryze|M:2890,16,20.3,44.6,13.1,33.7,960,1805,78;Ryze|T:26,0.1,0.1,0.7,0.1,0.3,7,18,39;Samira|A:49,0.6,0,1.3,0,2.3,0,38,11;Sejuani|J:372,4.2,0.1,6.3,3.8,11.5,67,253,36;Sejuani|T:18,0.6,0.7,0.7,2.5,2.5,9,14,64;Senna|A:277,0.6,0.1,1.4,0.4,0.8,38,134,40;Senna|S:52,0.6,0,3,1.1,1.4,7,37,43;Seraphine|A:128,1.4,0.9,2.7,3.5,5,49,83,67;Seraphine|M:13,0.1,0.1,0.1,0,0.8,6,10,70;Seraphine|S:1762,12.6,4.8,29.1,18.2,26.6,444,1078,62;Sett|M:5,0.1,0,0.2,0,0.3,0,4,25;Sett|S:6,0.1,0,0,0,0.1,0,3,33;Sett|T:62,0.8,0.1,1.4,0,0.3,1,37,19;Shaco|J:14,0.4,1,1.1,0,0.1,1,10,20;Shen|J:42,0,0,0.1,0.1,0.1,4,29,28;Shen|S:519,3.4,0.1,9.7,3.2,8.4,71,336,46;Shen|T:244,2.6,0.8,7,4.1,9,24,169,39;Shyvana|J:168,3,0.2,7.5,1.8,6.6,15,102,26;Shyvana|T:44,0.4,0.1,0.4,0,0.2,1,22,36;Singed|T:30,0.2,0,0.1,0,0.3,3,14,29;Sion|A:12,0,0,0.2,0,0.1,1,10,40;Sion|J:27,1,0,0.2,0.3,1.3,5,12,50;Sion|M:78,0.8,0.6,1.5,0.2,0.4,18,49,53;Sion|T:2037,9.5,1.7,20.8,3.2,13.2,196,1284,64;Sivir|A:1450,9.8,1.9,22.1,6.6,25.1,127,962,27;Skarner|J:973,10.6,1.1,16.9,15.7,30.7,179,636,25;Skarner|S:25,0.1,0,0.2,0,0.1,3,16,13;Skarner|T:24,0.1,0,0.1,0,0,2,16,56;Smolder|A:170,0.5,0,0.8,0.1,0.4,25,124,31;Smolder|M:37,0.5,0,0,0,0.6,0,18,33;Smolder|T:10,0,0,0,0,0.2,0,10,10;Sona|S:38,0.5,0,0.8,0.7,1.1,3,21,14;Soraka|S:76,1.1,0,3,0.9,1.8,3,51,14;Swain|A:16,0.1,0,0.1,0,0.6,0,9,33;Swain|M:59,0.5,0,2.4,0,0.4,1,39,13;Swain|T:32,0.5,0,2.3,0,1.1,1,25,8;Sylas|A:10,0.1,0,0.1,0,0.2,0,7,14;Sylas|J:124,1.5,0.2,2.8,1.7,5.8,14,91,33;Sylas|M:680,6.9,0.8,10.4,1.6,21.3,33,434,22;Sylas|S:8,0,0,0,0,0,3,7,29;Sylas|T:45,0.2,0,0,0,0.6,0,29,3;Syndra|A:171,1.6,1.8,2.8,2.1,2.7,88,124,73;Syndra|M:1794,19.2,19,49.4,20.2,42.8,492,1196,50;Tahm Kench|A:13,0.1,0,0.7,0.1,0.2,1,9,33;Tahm Kench|S:53,0.6,0,0.4,0.1,0.7,2,27,19;Tahm Kench|T:11,0.3,0,1.3,0.8,0.9,1,7,43;Taliyah|A:56,0.5,0,0.7,0.3,1.6,4,36,28;Taliyah|J:67,0.5,0.5,1.3,0.5,1.4,29,51,51;Taliyah|M:1141,7.6,0.5,15.2,5,15,165,741,37;Talon|J:16,0.1,0,0.1,0,0.4,1,13,8;Taric|S:35,0.2,0,1.1,0,0.3,0,27,11;Thresh|S:352,2.9,0,9.3,1.1,3.9,11,217,43;Tristana|A:431,5.5,0.5,10.8,6.2,14.4,64,318,38;Tristana|M:136,2.4,0.8,3.1,1.2,4,18,80,43;Tristana|T:55,0.6,0.3,0.6,0,2.4,4,31,19;Trundle|J:817,7.3,0.7,12.4,4.8,13.8,76,473,26;Trundle|T:61,1.2,0,1.2,0.9,3.9,4,39,3;Tryndamere|J:5,0,0,0,0,0,0,3,0;Tryndamere|T:29,0.3,0,0.2,0,0.5,1,22,23;Twisted Fate|M:341,2.3,0,4.2,1.1,4.5,16,171,35;Twisted Fate|T:90,0.9,0,0.2,0,5.1,0,56,9;Twitch|A:40,0.9,0,3.8,0,1.4,3,25,16;Udyr|J:25,0.2,0.4,0.7,0.3,0.3,4,13,38;Udyr|T:32,0.1,0,0.3,0,0,1,16,44;Urgot|T:48,0.5,0,0.4,0,1,3,31,42;Varus|A:1436,6.1,1.5,13.7,3.7,12.7,511,952,69;Varus|M:10,0,0,0,0,0.1,8,9,89;Varus|T:269,1.5,0.8,3.5,1.9,3.3,88,179,64;Vayne|A:75,0.8,0,1.8,0.7,2.6,5,51,27;Vayne|M:13,0.1,0,0.4,0,0.1,2,10,40;Vayne|T:412,2.3,0.2,2.5,1.5,6.7,17,261,12;Veigar|A:26,0.9,0.7,3.7,0.7,1.7,5,23,52;Veigar|M:68,0.6,0,0.4,0,1.2,1,52,12;Vel'Koz|A:17,0.3,0,0.2,0,0.2,0,9,33;Vel'Koz|M:24,0.3,0,0.5,0.2,0.4,3,16,19;Vel'Koz|S:8,0.1,0,0,0,0,0,2,0;Vex|M:59,1.4,0,2.3,0.1,5.4,1,45,22;Viego|J:243,2.1,0,4.7,2.2,3.6,48,165,35;Viktor|A:193,1.9,2.1,4.7,2.6,4.4,85,146,68;Viktor|M:1795,16,11.6,32.3,12.9,39.7,371,1190,47;Vi|J:2322,16.7,30.2,48.3,24.2,32.1,860,1516,66;Vladimir|A:18,0.1,0,0.2,0,0.4,0,14,21;Vladimir|M:68,1.3,0.1,3.1,0.2,2,5,48,23;Vladimir|T:31,0.1,0,0.1,0,0.5,3,24,33;Volibear|J:55,0.3,0,0.1,0.1,0.2,12,45,16;Volibear|T:117,1,0.1,0.8,0.1,3.1,7,82,12;Warwick|T:9,0,0,0,0,0.2,0,7,14;Wukong|J:2487,18,6.3,33.7,26.5,49.4,611,1628,41;Wukong|T:13,0.1,0,0.1,0.1,0.2,2,7,57;Xayah|A:916,10.7,0.1,24.9,10,21.4,74,577,43;Xerath|A:25,0.1,0,0.2,0.2,0.6,5,19,21;Xerath|M:77,0.6,0,1.9,0.1,1,5,50,10;Xin Zhao|J:2767,13.5,3.8,30.6,16.7,37.6,762,1805,50;Xin Zhao|M:15,0,0,0,0,0,4,5,80;Xin Zhao|T:11,0.2,0,0.2,0,0,2,5,60;Yasuo|A:36,0.3,0,0.4,0.5,1.7,5,31,19;Yasuo|M:71,0.7,0,0.9,0.4,2,7,50,24;Yasuo|T:63,0.4,0,0.4,0,1.6,1,41,10;Yone|M:531,4.4,0.3,7.8,1.7,8.1,54,334,32;Yone|T:114,1.2,0.1,1.8,0,4,5,79,16;Yorick|T:644,3.4,0.1,5.9,0.7,9.8,29,395,16;Yunara|A:2617,18.7,4.4,41,30.8,44.4,788,1660,64;Yuumi|S:223,3.3,2.8,9.2,3.9,5.6,26,130,35;Zaahen|J:379,2.6,0.1,4.4,2.3,4,81,275,31;Zaahen|T:706,4.5,0.4,7,1,9.9,59,456,31;Zac|J:38,0.8,0,2.2,0.3,1.8,4,28,43;Zac|S:5,0,0,0,0,0,0,3,0;Zac|T:14,0.1,0,0.7,0,0.1,5,12,50;Zed|J:44,0.5,0,1,0.2,1.2,5,28,36;Zed|M:67,0.7,0.1,1.2,0.1,0.7,4,49,24;Zed|T:9,0.5,0,0.1,0,0.1,0,3,33;Zeri|A:470,6.3,0.9,15.1,4.9,15.5,39,313,33;Zeri|M:7,0.2,0,0,0,0.6,1,2,50;Zeri|T:6,0,0,0.1,0,0.1,1,5,20;Ziggs|A:634,5.6,1.5,10.9,5.3,10.5,179,425,54;Ziggs|M:93,0.5,0.2,0.7,0.6,0.6,23,59,39;Zilean|S:33,0.4,0,1.1,0,1.4,1,23,17;Zilean|T:8,0.3,0,0.6,1.6,1.7,2,6,33;Zoe|M:170,0.8,0.1,1,0.3,1.5,15,103,28;Zoe|S:5,0.3,0,0,0,0,0,0,50;Zyra|J:117,1.3,0.2,4.2,1,2.6,30,97,41;Zyra|S:18,0,0,0,0,0.1,1,12,25";
const PRO_FP={}; PRO_FP_RAW.split(";").forEach(t=>{ const i=t.lastIndexOf(":"), [c,r]=t.slice(0,i).split("|"), nm=findChamp(c); if(nm) PRO_FP[nm+"|"+r]=t.slice(i+1).split(",").map(Number); });
// Un malus ou un bonus « pro » seulement sur de vraies games à ce poste (v4.25, Bastien) : 0 game = neutre, moitié à 100 games, 87 % à 700
const proKnown=(c,role)=>{ const g=(PRO_FP[c+"|"+role]||[0])[0]; return g/(g+100); };
function proFirst(c,role,side){ const [g,pres,b1,bl,r12,rr,k]=PRO_FP[c+"|"+role]||[0,0,0,0,0,0,0], b=B1_PRO[c], pr=PRO[c], n=b?b[0]:pr?pr.p:0, w=b?b[1]:pr?pr.w:0;
  const tot=(b1+1)/(bl+10), rtot=(r12+2)/(rr+10), early=side==="R"?clamp01(rtot/0.7):clamp01(tot/0.5), wr=(w+50)/(n+100), known=proKnown(c,role);
  const v=clamp01(0.55*early+0.3*clamp01(pres/18)+0.15*clamp01(0.5+(wr-0.5)*4)+0.05);
  return {v:known*v+(1-known)*0.5, proven:k>=30&&(side==="R"?rtot>=0.45:tot>=0.2||(tot>=0.12&&rtot>=0.5))}; } // pas ou peu joué en pro : ni bonus ni malus
// Nos premiers picks de confiance (rempli par l'interface) : champion → {why, v} — mains S ou A qui gagnent chez nous
const TEAM_FP={};
// Nos réponses habituelles : TEAM_VS[notreChamp|rôle|leurChamp] = {g,w} (scrims, compétitions, archive)
const TEAM_VS={};
const OUR_SQ = {}; for(const p in OUR_SOLOQ){ OUR_SQ[p]={}; OUR_SOLOQ[p].split("|").forEach(x=>{const [n,g,w]=x.split(":"); const c=findChamp(n); if(c) OUR_SQ[p][c]={g:+g,wr:+w};}); }

// ---- Configuration ----
const TIER_VAL = {S:1, A:0.8, B:0.6, C:0.38, D:0.15};
const TIER_DOWN = {S:"A",A:"B",B:"C",C:"D",D:"D"};
function defaultConfig(){
  const tiers={};
  PLAYERS.forEach(p=>{ tiers[p.id]={}; const src=TIERS_RAW[p.tl]||{};
    for(const t in src) src[t].split(",").filter(Boolean).forEach(c=>{ if(CHAMPS[c]) tiers[p.id][c]=t; }); });
  return {
    tiers,
    weights:{affinite:25, force:25, synergie:25, matchup:25},
    excludeD:true, synManual:[], ctrManual:[], ctrOff:[], wv:8,
    roleOrder:["J","A","S","M","T"] // ordre habituel des rôles en draft (du plus tôt au plus tard)
  };
}
const playerMain = id=>(PLAYERS.find(p=>p.id===id)||{}).main;

// Les games de solo Q d'un joueur ne comptent à un rôle que si ce champion y est réellement joué (ex. Kog'Maw : ADC, jamais support)
function sqCounts(c,role){ const C=CHAMPS[c]; if(!C||!C.roles.includes(role)) return false; if(C.roles[0]===role) return true; const o=OPGG[c]; return !!(o&&o[role]); }
// Pool d'un joueur dans un rôle : ses champions jouables à ce rôle (hors rôle principal = un cran de confiance en moins)
function poolOf(cfg,pid,role){
  const t=cfg.tiers[pid]||{}; const main=playerMain(pid)===role;
  const set=new Set(Object.keys(t));
  // games en équipe : seulement celles du joueur lui-même à ce rôle (avant : stats de toute l'équipe → ex. Bard chez Léo sans aucune game)
  for(const c in ((TEAM_P[pid]||{})[role]||{})) set.add(c);
  for(const c in (OUR_SQ[pid]||{})) if(OUR_SQ[pid][c].g>=20&&sqCounts(c,role)) set.add(c);
  return [...set].filter(c=>CHAMPS[c]&&(main||CHAMPS[c].roles.includes(role)));
}
function tierFor(cfg,pid,role,c){
  const t=(cfg.tiers[pid]||{})[c]; if(!t) return null;
  return playerMain(pid)===role? t : TIER_DOWN[t];
}
// Affinité (v3.16) : une pente continue de D à S. Le tier donne la zone, l'expérience et les résultats placent le champion dans la zone.
// Les zones se chevauchent : un B très joué dépasse un A jamais joué. Expérience = games en équipe (× 4) + solo Q au bon rôle.
const TIER_ZONE={S:[0.80,1],A:[0.64,0.90],B:[0.42,0.74],C:[0.22,0.52],D:[0.05,0.30]}, EXP_K=45;
const TEAM_R={}; // mêmes clés, toutes nos games, résultats pondérés par leur ancienneté (rempli par refreshTeamFP)
const TEAM_H={}; // nos séries importées après l'archive : joueur|rôle|champion → {g,w} (rempli par refreshTeamFP)
function affinity(cfg,pid,role,c){
  const t=tierFor(cfg,pid,role,c), a=((TEAM_P[pid]||{})[role]||{})[c], h=TEAM_H[pid+"|"+role+"|"+c];
  const tg=(a?a.g:0)+(h?h.g:0), tw=(a?a.w:0)+(h?h.w:0), sq=sqCounts(c,role)?(OUR_SQ[pid]||{})[c]:null, sg=sq?sq.g:0, eff=tg*4+sg;
  const rec=TEAM_R[pid+"|"+role+"|"+c]||{g:tg,w:tw}; // l'expérience reste entière, seuls les résultats vieillissent
  const exp=1-Math.exp(-eff/EXP_K), [lo,hi]=TIER_ZONE[t]||[0.12,0.60];
  // résultats lissés : peu de games → presque neutre ; ±0,06 au plus en équipe, ±0,04 en solo Q
  const res=0.4*Math.max(-0.15,Math.min(0.15,(rec.w+3)/(rec.g+6)-0.5))+(sg?0.4*Math.max(-0.1,Math.min(0.1,(sg*sq.wr/100+10)/(sg+20)-0.5)):0);
  return {v:clamp01(lo+(hi-lo)*exp+res), tier:t||"-", games:tg, wr:tg?Math.round(100*tw/tg):null, sq:sq||null};
}

// ---- Synergies & matchups ----
// Toutes les synergies : [A, rôleA|null, B, rôleB|null, écart %, source]
// Synergies solo Q : une seule source, lolalytics Émeraude+ (toutes paires de rôles)
const SYN_DP=SYN_DP_RAW.split(";").filter(Boolean).map(t=>{ const [ia,ra,ib,rb,v,n]=t.split(":"); const g=+n*100; return [LOLA_N[+ia],ra,LOLA_N[+ib],rb,+v*(g+300)/(g+kSyn(ra,rb)) /* données déjà ramenées par n/(n+300) */,"Émeraude+ "+(+n*100)+" g.",+n*100]; });
const SYN_DP_IDX={}; SYN_DP.forEach(z=>{ const n=z[6]; (SYN_DP_IDX[z[0]+"|"+z[2]]=SYN_DP_IDX[z[0]+"|"+z[2]]||[]).push({ra:z[1],rb:z[3],v:z[4],n}); (SYN_DP_IDX[z[2]+"|"+z[0]]=SYN_DP_IDX[z[2]+"|"+z[0]]||[]).push({ra:z[3],rb:z[1],v:z[4],n}); });
function synPairs(cfg){
  return SYN_DP
    .concat(Object.values(PRO_DUOS).filter(d=>d.n>=20).map(d=>[d.a,d.ra,d.b,d.rb,d.lift*d.raw/(d.raw+kSyn(d.ra,d.rb)),"pro "+d.raw+" g.",d.raw]))
    .concat(TEAM_SYN.map(x=>[x[0],null,x[1],null,x[2],"pro"]), cfg.synManual.map(x=>[x[0],null,x[1],null,x[2],"manuel"]));
}
let _synIdx=null,_synKey=null;
function synVal(cfg,a,ra,b,rb){
  cfg=cfg&&cfg.synManual?cfg:{synManual:[]}; const key=cfg.synManual.length; if(_synKey!==key){ _synIdx={}; synPairs(cfg).forEach(x=>{ [[x[0],x[1],x[2],x[3]],[x[2],x[3],x[0],x[1]]].forEach(([p,pr,q,qr])=>{ (_synIdx[p+"|"+q]=_synIdx[p+"|"+q]||[]).push({pr,qr,v:x[4],src:x[5],g:x[6],K:x[6]&&kSyn(x[1],x[3])}); }); }); _synKey=key; }
  const L=(_synIdx[a+"|"+b]||[]).filter(x=>(!x.pr||!ra||x.pr===ra)&&(!x.qr||!rb||x.qr===rb));
  if(!L.length){ const bk=ra==="A"&&rb==="S"?a+"+"+b:ra==="S"&&rb==="A"?b+"+"+a:null, bv=bk&&BOT_SYN[bk]; return bv?{v:bv.v, src:`Émeraude+ ${bv.n*100} g. (botlane)`, n:1}:null; }
  // Solo Q et pro réunies, chaque source pèse selon ses games (v4.19) : une synergie pro mesurée sur une moitié des 12 781 games ne se retrouve pas dans l'autre (corrélation 0,03), ses 100 à 200 games ne suffisent pas. Chaque écart est déjà ramené vers 0 par g/(g+K) : on l'annule avant d'additionner
  const D=L.filter(x=>x.g), nD=D.reduce((t,x)=>t+x.g,0), M=L.filter(x=>!x.g&&(x.src!=="pro"||nD<1000)), avg=A=>A.reduce((s,x)=>s+x.v,0)/A.length; // M : ajouts à la main, à parts égales avec les mesures ; combos connus seulement sous 1 000 games mesurées (v4.33 : sinon la même synergie compte deux fois)
  const mes=D.length?D.reduce((s,x)=>s+x.v*(x.g+x.K),0)/(nD+D[0].K):null, v=mes==null?avg(M):M.length?(mes+avg(M))/2:mes;
  return {v:Math.round(v*10)/10, src:D.concat(M).map(x=>x.src).join(" + "), n:L.length};
}
// Poids d'une synergie selon les rôles : botlane (ADC+support) = toute la lane ensemble ; jungle avec chaque lane (top moins gangké aujourd'hui) ; mid+support ;
// les autres paires (ADC+top, top+mid…) ne se croisent qu'en teamfight → presque rien
function synRoleW(r1,r2){ if(!r1||!r2) return 0.5; const k=[r1,r2].sort().join(""); return {AS:1.5,JS:1,JM:1,AJ:0.8,MS:0.8,JT:0.6}[k]??0.2; }
function synergy(cfg,c,role,allies){
  if(!allies.length) return {v:0.5,why:[],bad:[]};
  let s=0; const why=[],bad=[];
  const duos=[];
  allies.forEach(a=>{ const x=synVal(cfg,c,role,a.name,a.role);
    const d=provenDuo(cfg,c,role,a.name,a.role);
    const w=synRoleW(role,a.role);
    if(d){ const pd=d==="pro"?proDuoInfo(c,role,a.name,a.role):null, adj=d==="pro"?(x&&/ pro \d/.test(x.src)?0:duoAdj(pd)):d==="solo Q"&&!SIMW?0:3 /* duo solo Q : sa synergie mesurée est déjà ajoutée plus bas, la même statistique ne compte pas deux fois */; s+=adj*w; duos.push(a.name+" ("+d+(pd&&pd.lift<=-1?`, perd ${pd.lift} pts ensemble`:"")+")"); }
    s+=teamDuoAdj(c,role,a.name,a.role)*(SIMW?1:0.5)*w; // duo déjà joué par l'équipe : compte dans le score, sans affichage
    if(!x) return;
    s+=x.v*w; if(Math.abs(x.v)>=0.5&&w>=0.6) (x.v>0?why:bad).push(a.name+" "+(x.v>0?"+":"")+x.v+"%"); });
  return {v:clamp01(0.5+s/10), why, bad, duos};
}
// Matchups par rôle : [fort, faible, WR, games, rôle] ; un ajout manuel (rôle null) vaut pour tous les rôles
const ctrKey=x=>x[0]+">"+x[1]+"|"+(x[4]||"*");
function ctrList(cfg){ const off=new Set(cfg.ctrOff); return CTR_ALL.filter(x=>!off.has(ctrKey(x))).concat(cfg.ctrManual.map(x=>[x[0],x[1],x[2],0,x[4]||null])); }
let _ctrCache=null,_ctrKey=null;
function ctrIndex(cfg){ const k=cfg.ctrOff.length+":"+cfg.ctrManual.length; if(_ctrKey!==k){ _ctrCache={}; ctrList(cfg).forEach(x=>{ _ctrCache[ctrKey(x)]=x; }); _ctrKey=k; } return _ctrCache; }
function ctrGet(I,a,b,r){ return I[a+">"+b+"|"+r]||I[a+">"+b+"|*"]||null; }
// Blind ou counter ? Un champion blindable est assez solide pour ne pas avoir de counter énorme parmi les picks courants ;
// un counter pick est une réponse très forte à certains champions, mais lui-même exposé.
// Matchups normalisés par le WR habituel du champion (sinon un champion faible en solo Q paraît « contré » partout),
// pondérés par la popularité de l'adversaire à ce rôle ; position de pick pro comparée à la moyenne du rôle.
let _ctrBy=null,_blindCache={};
// Seuils du blind (recalés sur les matchups Δ2 Diamant+ : ~15 % « sûr en blind », ~15 % « risqué » parmi les champions joués)
const BL_WS=0.53, BL_WP=0.47; // plus de méta ici (v4.25) : fort en solo Q ne veut pas dire sûr en blind, et la méta a déjà son critère
let BL_T=1.0, BL_D=30, BL_P=30, BL_B=0.72, BL_C=0.4; // badges recalés le 26/12 : moins de faux counters, donc des notes de blind plus hautes ; même part de « sûr » qu'avant
function blindInfo(cfg,c,role){
  const k=c+"|"+role; if(_blindCache[k]) return _blindCache[k];
  if(!_ctrBy){ _ctrBy={vs:{},beats:{}}; CTR_ALL.forEach(x=>{ (_ctrBy.vs[x[1]+"|"+x[4]]=_ctrBy.vs[x[1]+"|"+x[4]]||[]).push(x); (_ctrBy.beats[x[0]+"|"+x[4]]=_ctrBy.beats[x[0]+"|"+x[4]]||[]).push(x); }); }
  const rel=n=>{ const m=metaInfo(n,role); return m.off||m.pres==null?0.05:clamp01(m.pres/20); };
  const mi=metaInfo(c,role);
  const L=_ctrBy.vs[k]||[], B=_ctrBy.beats[k]||[];
  // matchups en Δ2 (force générale retirée) : un écart de plus d'1 pt est un vrai counter, pondéré par la fréquence du champion à ce rôle
  const hard=L.map(x=>({n:x[0],wr:x[2],d:rel(x[0])*Math.max(0,x[2]-50-BL_T)})).filter(x=>x.d>0).sort((a,b)=>b.d-a.d);
  const preys=B.map(x=>({n:x[1],d:rel(x[1])*Math.max(0,x[2]-50-BL_T)})).filter(x=>x.d>0).sort((a,b)=>b.d-a.d);
  // Écart entre son pire et son meilleur duel contre les champions courants, force du moment retirée (idée de Bastien, v4.25) : 6 points = stable, 14 et plus = tout dépend du vis-à-vis
  const cour=(n,x)=>{ const m=metaInfo(n,role); return m.off||!(m.pres>=2)?0:x[2]-50; }, span=L.reduce((t,x)=>Math.max(t,cour(x[0],x)),0)+B.reduce((t,x)=>Math.max(t,cour(x[1],x)),0);
  const danger=hard.reduce((s,x)=>s+x.d,0), punish=preys.reduce((s,x)=>s+x.d,0);
  // Part de la lane (en popularité) contre qui on a un duel mesuré : sans donnée on ne sait pas, ce n'est pas « aucun counter » (v4.25)
  const known={}; L.forEach(x=>known[x[0]]=1); B.forEach(x=>known[x[1]]=1); let popT=0,popK=0; CHAMP_NAMES.forEach(e=>{ if(e===c) return; const m=metaInfo(e,role); if(m.off||!(m.pres>=2)) return; popT+=m.pres; if(known[e]) popK+=m.pres; }); const cov=popT?popK/popT:0;
  const safety=cov>0?cov*(0.5*(1-clamp01(danger/cov/BL_D))+0.5*clamp01((14-span)/8))+(1-cov)*0.5:0.5, counterness=clamp01(punish/BL_P);
  const fp=PRO_FP[c+"|"+role]||[], og=fp[7]||0, pos=0.5+og/(og+100)*(clamp01(((fp[8]||0)/100-0.15)/0.7)-0.5); // v4.25 : part des games pro où il est pris avant son vis-à-vis (vrai blind), à la place de la position moyenne
  let v=BL_WS*safety+BL_WP*pos-0.2*Math.max(0,counterness-safety);
  v=clamp01(v);
  const badge=v>=BL_B&&safety>=0.6&&pos>=0.45?"B":(v<=BL_C||counterness>=safety+0.5)?"C":null;
  return _blindCache[k]={v,safety,counterness,pos,badge,hard:hard.slice(0,3).map(x=>x.n+" "+x.wr+"%"),preys:preys.slice(0,3).map(x=>x.n)};
}
// v3.8 : blind moyen des 20 champions les plus forts du rôle (top 0,41 … support 0,59) → la note de blind se lit par rapport à son rôle ; badges et alertes gardent la valeur absolue
let _blAvg=null, _blSim=null; function blindRel(cfg,v,role){ if(!_blAvg||_blSim!==SIMW){ _blAvg={}; _blSim=SIMW; ROLES.forEach(r=>{ const cs=CHAMP_NAMES.filter(n=>CHAMPS[n].roles.includes(r)).map(c=>[force(cfg,c,r),blindability(cfg,c,r)]).sort((a,b)=>b[0]-a[0]).slice(0,20); _blAvg[r]=cs.reduce((t,x)=>t+x[1],0)/Math.max(1,cs.length); }); }
  return clamp01(0.5+(v-_blAvg[role])); }
function blindability(cfg,c,role){ return blindInfo(cfg,c,role).v; }
function pickBadge(c,role){ return blindInfo(null,c,role||(CHAMPS[c]?CHAMPS[c].roles[0]:"M")).badge; }
// matchup : si le laner adverse est connu => matchup de lane ; sinon => capacité à être pické à l'aveugle
function matchup(cfg,c,role,enemies){
  const I=ctrIndex(cfg); let s=0; const good=[],bad=[];
  const laner=enemies.find(e=>e.roles.length===1&&e.roles[0]===role);
  enemies.forEach(e=>{
    if(!e.roles.includes(role)) return;
    const same = e.roles.length>1?0.6:1;
    const g=ctrGet(I,c,e.name,role), b=ctrGet(I,e.name,c,role);
    if(g){ s+=same*(g[2]-50)/12; if(g[2]>=51&&(same>=0.6||g[2]>=55)) good.push(e.name+" "+g[2]+"%"); }
    if(b){ s-=same*(b[2]-50)/12; if(b[2]>=51&&(same>=0.6||b[2]>=55)) bad.push(e.name+" "+(100-b[2]).toFixed(1)+"%"); }
  });
  // v3.31 : rôle adverse encore incertain → matchup pondéré par la probabilité qu'il joue cette lane, un peu tiré vers le pire cas (ce sont eux qui choisissent) ; le reste compte comme un blind
  const un=laner?[]:enemies.filter(e=>e.p&&e.roles.length>1&&e.p[role]>=0.15).sort((a,b)=>b.p[role]-a.p[role]);
  if(un.length){ const L=un.map(e=>{ const g=ctrGet(I,c,e.name,role), b=ctrGet(I,e.name,c,role); return {n:e.name,p:e.p[role],w:g?g[2]:b?100-b[2]:50}; }), P=Math.min(1,L.reduce((t,x)=>t+x.p,0)), av=L.reduce((t,x)=>t+x.p*x.w,0)/L.reduce((t,x)=>t+x.p,0), lo=Math.min(...L.map(x=>x.w));
    const bl=blindability(cfg,c,role), v=P*clamp01(0.5+(0.7*av+0.3*lo-50)/12)+(1-P)*bl, txt=x=>x.n+" "+x.w+"%", main=P>=0.5;
    return {v, good:main?L.filter(x=>x.w>=51).map(txt):[], bad:main&&lo<49?[txt(L.find(x=>x.w===lo))]:[], mode:main?"lane":"blind", blind:bl, laner:main?L[0].n:undefined, swap:main&&L.length>1?{a:[L[0].n,L[0].w],b:[L[1].n,L[1].w]}:undefined}; }
  // v3.7 : bot lane complète — notre support contre leur ADC, notre ADC contre leur support (matchups croisés lolalytics, les deux sens)
  let cross=null; if(role==="S"||role==="A"){ const xr=role==="S"?"A":"S", xe=enemies.find(e=>e.roles.length===1&&e.roles[0]===xr);
    if(xe){ const w=role==="S"?botCross(xe.name,c):botCross(c,xe.name); if(w!=null){ const my=role==="S"?100-w:w; s+=0.7*(my-50)/12; cross=xe.name;
      if(my>=51) good.push(xe.name+" "+(Math.round(my*10)/10)+"%"); else if(my<=49) bad.push(xe.name+" "+(Math.round(my*10)/10)+"%"); } } }
  if(laner||cross) return {v:clamp01(0.5+s), good, bad, mode:"lane", laner:laner?laner.name:cross};
  const bl=blindability(cfg,c,role);
  return {v:bl, good, bad, mode:"blind", blind:bl};
}
function compProfile(names){
  const p={}; AXES.forEach(a=>p[a]=0); let ad=0,ap=0;
  names.forEach(n=>{const c=CHAMPS[n]; if(!c) return; AXES.forEach(a=>p[a]+=c[a]);
    // dégâts réels pondérés par le rôle de dégâts du champion (un tank ou un enchanteur pèse peu) — table DMG validée sur builds pro
    const d=dmgOf(n,null); ap+=d.m*d.w; ad+=(1-d.m-d.t)*d.w; });
  return {p,ad,ap};
}
const AXIS_AVG={}; AXES.forEach(a=>{ AXIS_AVG[a]=CHAMP_NAMES.reduce((s,n)=>s+CHAMPS[n][a],0)/CHAMP_NAMES.length; });

// ---- Déroulé de draft (20 étapes) ----
const STEPS = [
 ["ban","B"],["ban","R"],["ban","B"],["ban","R"],["ban","B"],["ban","R"],
 ["pick","B"],["pick","R"],["pick","R"],["pick","B"],["pick","B"],["pick","R"],
 ["ban","R"],["ban","B"],["ban","R"],["ban","B"],
 ["pick","R"],["pick","B"],["pick","B"],["pick","R"]
];
function teamPicks(draft,team){ return draft.actions.map((a,i)=>({a,i})).filter(x=>x.a&&x.a.name&&STEPS[x.i][0]==="pick"&&STEPS[x.i][1]===team).map(x=>x.a); }
function unavailable(series,draft){ const s=new Set(series.locked); draft.actions.forEach(a=>{ if(a&&a.name) s.add(a.name); }); return s; }
function openRoles(picks){ const taken=new Set(picks.filter(p=>!p.flex&&p.role).map(p=>p.role)); return ROLES.filter(r=>!taken.has(r)); }
function enemyInfo(picks){ return picks.map(p=>({name:p.name, p:p.flex&&p.p||null, roles: p.flex? (p.fxr&&p.fxr.length?p.fxr:CHAMPS[p.name]?CHAMPS[p.name].roles:[p.role]) : [p.role||(CHAMPS[p.name]?CHAMPS[p.name].roles[0]:"M")]})); }

// 4 critères : affinité, méta, synergie (avec nos picks), matchup (contre leurs picks).
// Sans pick allié, la synergie est ignorée ; sans laner adverse connu, le matchup devient la capacité à être blind pick.
// Duos dépendants : un ADC/support qui ne marche vraiment qu'avec 1-2 partenaires (synergie ≥ +2 % avec eux, nettement négative avec le reste)
const _dep={};
function depPartners(cfg,c,role){ const pr={A:"S",S:"A"}[role]; if(!pr) return null; const k=c+"|"+role; if(k in _dep) return _dep[k];
  const L=CHAMP_NAMES.filter(x=>(metaInfo(x,pr).pres||0)>=2).map(x=>{ const q=synVal(cfg,c,role,x,pr); return q&&q.n>=1?[x,q.v]:null; }).filter(Boolean);
  let r=null; if(L.length>=8){ const v=L.map(x=>x[1]).sort((a,b)=>a-b), med=v[v.length>>1], good=L.filter(x=>x[1]>=2).sort((a,b)=>b[1]-a[1]);
    if(good.length&&good.length<=2&&good[0][1]>=3.4&&good[0][1]-med>=4.8&&(L.filter(x=>x[1]>=1).length<=4||good[0][1]>=6)) r={role:pr, list:good.map(x=>x[0]), best:good[0][1], med}; }
  return _dep[k]=r; }
// Note affichée. Picks 1 à 3 : exacte jusqu'à 80, puis de plus en plus serrée vers 94.
// Picks 4 et 5 (v4.18, Bastien) : x y est plus bas pour tout le monde, donc deux repères mesurés sur 52 drafts de l'équipe : [x médian du n°1 → 88, x médian de tous nos champions → 55, « pas adapté »]. À remesurer si l'échelle de x change
const NOTE_REF={4:[88,54],5:[81,55]};
const noteOf=(x,n)=>{ const R=NOTE_REF[n], u=R&&(x-R[0])*33/(R[0]-R[1]); return Math.max(1,Math.round(!R?(x<=80?x:80+14*(1-Math.exp((80-x)/28))):u<=0?88+u:88+6.4*(1-Math.exp(-u/6.4)))); };
// Plus grand x affiché 89 : une lane perdante n'atteint jamais 90 (v4.18, Bastien)
const loseMax=n=>{ const R=NOTE_REF[n]; return R?R[0]+(R[0]-R[1])/33:108; };
const laneTxt=(opp,w)=>w==null?`Matchup contre ${opp} : trop peu de games`:`Matchup ${w>50?"gagnant":w<50?"perdant":"à égalité"} contre ${opp} : ${String(Math.round(w*10)/10).replace(".",",")} %`;
// « Exceptionnel » (règle de Bastien, 23/12) : une simple mention, qui dépend de cette draft précise et jamais des autres scores. Il faut un déclencheur contre leurs picks, un pick qui va avec les nôtres, et aucune alerte.
// Déclencheurs : la mécanique (anti-dash contre 3 champions à dash ou plus), deux de leurs picks battus en dehors de sa lane, ou une lane gagnée à 54 % et plus
function excWhy(cfg,c,role,ctx,mu,sy,coh,cx,dashN,n,x,alert){ if(SIMW||!(ctx.allies||[]).length||noteOf(x,n)<(NOTE_REF[n]?88:80)||sy.v<0.5||/Perd contre|Anti-synergie|Craint|Sans /.test(alert||"")) return null;
  if(dashN>=3) return `bloque leurs ${dashN} dashs`; if(sy.v<0.6&&!(coh>=0.6)) return null; // va avec nos picks : synergie, ou compo sans faiblesse
  const h=cx.hits.filter(y=>y.v>=1); if(h.length>=2&&cx.v>=2.5) return "fort contre "+h.slice(0,2).map(y=>y.name).join(" et ");
  if(mu.mode==="lane"&&!mu.swap&&mu.laner){ const w=laneWR(ctrIndex(cfg),c,mu.laner,role); if(w>=54) return `écrase ${mu.laner} (${String(w).replace(".",",")} %)`; } return null; }
// Risque de réponse (v3.15, idée de Bastien) : champions courants des autres rôles, encore disponibles, qui le gênent. Comparé à la moyenne du rôle pour les mêmes rôles adverses ouverts, × part des picks adverses à venir
const _crk={}, _crAvg={};
function crossRiskList(c,role){ const k=c+"|"+role; if(_crk[k]) return _crk[k]; const L=[]; ROLES.forEach(q=>{ if(q===role) return; const P=CHAMP_NAMES.filter(e=>CHAMPS[e].roles.includes(q)).map(e=>[e,metaInfo(e,q).pres||0]).filter(x=>x[1]>=3), s=P.reduce((t,x)=>t+x[1],0)||1;
    P.forEach(([e,p])=>{ const v=crossVal(c,role,e,q); if(v<0) L.push([e,q,v*p/s]); }); }); return _crk[k]=L.sort((a,b)=>a[2]-b[2]); }
function crossRisk(c,role,ctx){ const after=ctx.enemyAfter||0; if(!after) return {v:0};
  if(!_crAvg[role]){ const cs=CHAMP_NAMES.filter(n=>CHAMPS[n].roles.includes(role)&&(metaInfo(n,role).pres||0)>=5), A=_crAvg[role]={}; cs.forEach(n=>crossRiskList(n,role).forEach(x=>A[x[1]]=(A[x[1]]||0)+x[2]/cs.length)); }
  const open=ctx.theirOpen||ROLES, L=crossRiskList(c,role).filter(x=>open.includes(x[1])&&!(ctx.un&&ctx.un.has(x[0])));
  return {v:(L.reduce((a,x)=>a+x[2],0)-open.reduce((a,q)=>a+(_crAvg[role][q]||0),0))*Math.min(1,after/5)}; }
// Réponse adverse de lane (T12, idées de Bastien) : ce que leur joueur peut encore sortir contre ce champion. Remplace, dans nos conseils, l'absence de counters « en général » du critère Blind.
// Probabilité d'une réponse = picks probables (son pool, sinon la méta) × matchup : ils évitent une lane perdante en réponse (racine carrée : réglage qui prédit le mieux 103 vraies réponses de nos drafts). Risque = 75 % réponse probable + 25 % pire cas plausible, en points de winrate
function laneRisk(cfg,c,role,list,bansAfter){ const I=ctrIndex(cfg);
  const L=list.map(x=>{ const w=laneWR(I,x.name,c,role), e=w==null?0:w-50, pop=clamp01((metaInfo(x.name,role).pres||0)/15); return {n:x.name,e,p:Math.max(x.s,0.2*pop)*Math.sqrt(e<0?Math.max(0.15,1+e):Math.min(3,1+e/2))}; }).filter(x=>x.p>0);
  const S=L.reduce((t,x)=>t+x.p,0); if(!S) return null;
  const T=L.map(x=>({n:x.n,p:x.p/S,e:Math.max(0,x.e)})).sort((a,b)=>b.p*b.e-a.p*a.e), k=i=>bansAfter&&i<2?0.5:1; // une phase de bans suit : on peut encore bannir ses 2 pires counters
  return {v:0.75*T.reduce((t,x,i)=>t+x.p*x.e*k(i),0)+0.25*T.reduce((m,x,i)=>Math.max(m,Math.min(1,x.p/0.08)*x.e*k(i)),0), top:T.filter(x=>x.e>=1&&x.p>=0.05).slice(0,2)}; }
// Référence : même calcul sans adversaire connu ni champion parti, moyenne et dispersion des 20 champions les plus forts du rôle → l'échelle du critère Blind ne bouge pas
const _lrRef={};
function laneRiskRef(cfg,role,bansAfter){ const key=role+(bansAfter?1:0); if(_lrRef[key]) return _lrRef[key];
  const list=enemyCandidates(cfg,{locked:[],games:[]},{side:"B",actions:Array(20).fill(null)},{players:[]},DEF_LINEUP).find(x=>x.role===role).list;
  const R=CHAMP_NAMES.filter(n=>CHAMPS[n].roles.includes(role)).sort((a,b)=>force(cfg,b,role)-force(cfg,a,role)).slice(0,20).map(c=>[laneRisk(cfg,c,role,list,bansAfter).v,blindInfo(cfg,c,role).safety]);
  const sd=k=>{ const m=R.reduce((t,x)=>t+x[k],0)/R.length; return [m,Math.sqrt(R.reduce((t,x)=>t+(x[k]-m)**2,0)/R.length)]; }, [m,d]=sd(0), [sm,sd2]=sd(1);
  return _lrRef[key]={m,sm,k:sd2/Math.max(0.05,d)}; }
// Leçons de nos scrims : duel exact perdu à chaque fois (2 games ou plus, titulaire) avec la lane perdue de 500 or ou plus à 15 min. 5 points au plus, moitié en jungle et en bot
const lessonPen=(h,role)=>h.sg>=2&&!h.sw&&h.gd/h.sg<=-500?5*Math.min(1,h.sr/3)*Math.min(1,-h.gd/h.sg/1500)*(role==="T"||role==="M"?1:0.5):0;
// Jarvan IV (règle de Bastien) : il perd en valeur tant que leurs carries peuvent encore prendre un dash, plus rien dès qu'un carry sans dash est montré
// Bans côté rouge : à partir de quel duel moyen on a une bonne réponse. 53 % partout avant ; les duels étant moins exagérés, un repère par poste garde le même effet moyen
const NO_ANS={T:52.6,J:51.5,M:51.9,A:51.8,S:51.6};
const J4_PEN=4, TOP_ALERT=4; // écart de winrate du counter qui déclenche l'alerte de top en blind (2,5 s'il est un pick probable de leur joueur)
function j4Pen(c,role,ctx){ if(SIMW||c!=="Jarvan IV"||role!=="J") return 0;
  if((ctx.enemies||[]).some(e=>e.roles.every(r=>r==="M"||r==="A")&&e.name!=="Taliyah"/* son E punit les dashs */&&(NODASH.has(e.name)||NODASH_SPEED.has(e.name)))) return 0;
  return J4_PEN*(ctx.theirOpen||[]).filter(r=>r==="M"||r==="A").length; }
function scorePick(cfg,c,role,ctx){
  const W=cfg.weights, pid=ctx.lineup[role];
  if(!SIMW&&ctx.enemyAfter&&ctx.src&&!ctx.foes) addFoes(cfg,ctx);
  const af=affinity(cfg,pid,role,c), fo=(f=>ctx.noAff&&(PRO_FP[c+"|"+role]||[0])[0]<10?(f+0.5)/2:f)(force(cfg,c,role)), sy=synergy(cfg,c,role,ctx.alliesObj), mu=matchup(cfg,c,role,ctx.enemies);
  const duo=(role==="A"||role==="S")&&ctx.alliesRoles.includes(role==="A"?"S":"A");
  // Poids ajustés selon le côté et le moment de la draft
  const n=ctx.pickGrp||ctx.pickNo, side=ctx.side||"B";
  const mMeta=ctx.firstPick?1.25:(n<=2?1.1:SIMW?(ctx.lastPick?0.8:1):[0.9,0.7,0.6][Math.min(2,n-3)]); // la force solo Q ne domine plus les premiers picks : c'est le « prouvé en pro » qui compte
  // Remplaçant : on priorise son confort → son affinité pèse 1,6×
  const isSub=(PLAYERS.find(p=>p.id===pid)||{}).sub;
  // hors pool exceptionnel : jugé uniquement sur la draft (counter, synergie, compo, méta), sans affinité. v4.35 (Bastien) : jamais joué en pro à ce rôle (< 10 games) → sa méta ne vient que du solo Q, tirée à moitié vers le neutre
  const parts=ctx.noAff?[["Méta",fo,W.force*mMeta]]:[["Affinité",af.v,W.affinite*(isSub?1.6:1)],["Méta",fo,W.force*mMeta]];
  if(ctx.allies.length) parts.push(["Synergie",sy.v,W.synergie*(SIMW?1:0.6)*(duo?1.2:1)*(n<=3?1.2:1)]);
  const tW=[1,0.7,0.4,0.15,0][Math.min(4,n-1)]*(ctx.firstPick?1.2:1);
  let tim=null; if(tW>0){ tim=timingScore(cfg,c,role,ctx); /* un confort S/A du joueur peut sortir tôt : le timing pro ne doit pas l'enterrer */ const tt=af.tier; if(tt==="S") tim=Math.max(tim,0.75); else if(tt==="A") tim=Math.max(tim,0.5); parts.push(["Timing",tim,W.force*tW]); }
  let duoPart=null;
  if(ctx.redDuo&&!ctx.allies.length){ // rouge : duo enchaîné en picks 1-2
    for(const r2 of (ctx.open||[])){ if(r2===role) continue; const pid2=ctx.lineup[r2]; if(!pid2) continue;
      const C2=ctx.cfg||cfg, pt=poolOf(C2,pid2,r2).find(b=>!ctx.un.has(b)&&b!==c&&["S","A","B"].includes(tierFor(C2,pid2,r2,b))&&provenDuo(cfg,c,role,b,r2)==="pro"); if(pt){ duoPart=pt; break; } }
    if(duoPart) parts.push(["Duo",1,W.synergie*0.6]);
  }
  // Cohérence de compo (calibrage pro : une compo sans faiblesse est le meilleur prédicteur de victoire)
  // Dès notre 4e pick : au 3e, il reste 2 picks pour combler. Les forces ne comptent pas (v4.17) : sur 12 781 games pro, 0 ou 4 forces gagnent autant. 0,62 = moyenne d'avant, pour garder l'échelle
  let coh=null; if(ctx.allies.length>=3){ const names=ctx.allies.map(a=>a.name||a), lack=compTags(names.concat([c])).lack;
    coh=clamp01(0.62-0.2*lack-0.1*clamp01(lack-compTags(names).lack));
    parts.push(["Compo",coh,W.synergie]); }
  else if(ctx.allies.length===2) parts.push(["Compo",0.7,W.synergie*0.7]); // même valeur pour tous, sans effet sur le classement : garde la moyenne des notes du 3e pick
  // Plan de jeu (familles v2) : le pick suit notre plan principal et/ou apporte l'outil qui manque à CE plan
  // Calibrage pro 2026 : les compos qui mélangent les plans gagnent plus (plan principal < 30 % de la compo : 53 % ; ≥ 50 % : 47 %).
  // → bonus au pick qui apporte un plan absent, malus s'il rend la compo mono-plan ; outil manquant au plan principal : petit bonus (1 manque = 47,6 % en pro).
  let plan=null; if(ctx.allies.length>=2){ const names=ctx.allies.map(a=>a.name||a), R=planRead(names), R2=planRead(names.concat([c])), g=gapFill(c,familyGaps(names));
    // v2.7 (avis de Bastien, games pro) : dive et poke s'assument en famille (poke+poke ×1,12 en pro, ex. Ambessa/Vi/Ahri/Kai'Sa) → pas de malus mono-plan, petit bonus de cohérence, si la compo a ses outils
    const nm2=names.concat([c]), commit=(COMMIT_PLANS.includes(R2.main)||R2.main===ctx.commitPlan)&&!familyGaps(nm2).length, rein=commit&&R.main===R2.main&&famW(c,R2.main)>=2?R2.main:null;
    const add=R2.nf>R.nf?familiesOf(c).find(k=>!names.some(n=>famW(n,k)>=2)):null, mono=nm2.length>=4&&!commit&&R2.share>=50&&R2.share>R.share+2;
    plan={main:R.main,fill:g,add,mono,rein,v:clamp01(0.5+(add?0.25:0)+(g?0.12:0)+(rein?0.2:0)-(mono?0.3:0)-(commit?0:(R2.share-R.share)/100))};
    if(add||g||mono||rein) parts.push(["Plan",plan.v,W.synergie*(SIMW?0.5:0.25)]); }
  // Équilibre des dégâts (profils mesurés lolalytics D+) : à partir de notre 4e pick, une équipe sans vraie source physique ou magique se contre avec un seul type de résistance
  let dmgB=null; if((ctx.alliesObj||[]).length>=3){
    // projection de la compo complète : nos picks + ce champion + pour chaque rôle encore libre, le profil moyen des conforts S/A du joueur
    const exp=r=>{ const pid=ctx.lineup&&ctx.lineup[r]; const P=(poolOf(ctx.cfg||cfg,pid,r)||[]).filter(b=>["S","A"].includes(tierFor(ctx.cfg||cfg,pid,r,b))&&!(ctx.un&&ctx.un.has(b))).slice(0,6); if(!P.length) return {m:0.5,t:0,w:0.8};
      let m=0,t=0,w=0; P.forEach(b=>{ const d=dmgOf(b,r); m+=d.m*d.w; t+=d.t*d.w; w+=d.w; }); return {m:m/w,t:t/w,w:w/P.length}; };
    const taken=new Set(ctx.alliesObj.map(o=>o.role)), rest=ROLES.filter(r=>!taken.has(r)&&r!==role);
    const sh=(L,E)=>{ let ap=0,ad=0; L.forEach(o=>{ const d=dmgOf(o.name,o.role); ap+=d.m*d.w; ad+=(1-d.m-d.t)*d.w; }); E.forEach(d=>{ ap+=d.m*d.w; ad+=(1-d.m-d.t)*d.w; }); return ap+ad?ap/(ap+ad):0.5; };
    const E=rest.map(exp), p0=sh(ctx.alliesObj,E.concat([exp(role)])), p1=sh(ctx.alliesObj.concat([{name:c,role}]),E);
    const bal=x=>clamp01(1-Math.max(0,Math.abs(x-0.475)-0.125)/0.3); // v4.26 : de 35 à 60 % de dégâts magiques, aucun écart de victoire (12 781 games pro) ; avant, s'éloigner de 50 % coûtait déjà. Neutre, il compte quand même : sinon les autres critères pèsent plus d'un champion à l'autre
    dmgB={b0:p0,b1:p1,v:clamp01(0.5+(bal(p1)-bal(p0))*1.2)};
    parts.push(["Dégâts",dmgB.v,W.synergie*(ctx.alliesObj.length>=4?1.1:0.7)]); }
  // Premier pick prouvé en pro (B1 côté bleu ; R1-R2 côté rouge, un peu moins : on répond déjà à leur B1) :
  // pické tôt par les pros à ce rôle (position moyenne), très présent (picks + bans), gagnant (winrate pro, et en B1 si connu), avec assez de games
  let fpv=null, fpr=null;
  if(ctx.firstPick||ctx.redDuo){ const ansK=mu.mode==="lane"?0.2:1; // laner adverse déjà connu : c'est une réponse → critère « premier pick » très réduit, le counter passe devant
  fpr=proFirst(c,role,ctx.side||"B"); fpv=fpr.v;
    parts.push(["1er pick pro",fpv,W.force*(ctx.firstPick?0.85:0.65)*ansK]); }
  let expo=0, lr=null; const topK={T:1.35,M:1.35,S:1.35,A:1.2,J:1.2}[role]||1; // v3.7 (Bastien) : à notre niveau on pick au ressenti du matchup → top/mid/support ×1,35, ADC/jungle ×1,2
  // Une seule unité « Matchup / Blind » (poids 25) : son laner adverse est connu → 100 % counter ; pas encore connu → 100 % blindabilité
  if(mu.mode==="lane") parts.push(["Matchup",mu.v,W.matchup*topK*(SIMW?1:1.3)]);
  else {
    const open=ctx.theirOpen||ROLES; expo=open.includes(role)?Math.min(1,(ctx.enemyAfter||0)/Math.max(1,open.length)):0;
    if(expo>0&&ctx.foes&&ctx.foes[role]){ lr=laneRisk(cfg,c,role,ctx.foes[role],ctx.bansAfter); if(lr){ const f=laneRiskRef(cfg,role,ctx.bansAfter), bi=blindInfo(cfg,c,role), sf=clamp01(f.sm+(f.m-lr.v)*f.k); lr.d=BL_WS*(sf-bi.safety)*(mu.mode==="blind"&&mu.v!==mu.blind?0:1); } }
    if(expo>0) parts.push(["Blind",blindRel(cfg,clamp01(mu.v+(lr?lr.d:0)-(!SIMW&&fpv!=null?BL_WP*(blindInfo(cfg,c,role).pos-0.5):0)),role),W.matchup*topK]); // v3.8 : blind noté par rapport à la moyenne du rôle (le top est structurellement plus counterable)
  }
  // Réponse à leur plan (familles v2, dès leur 2e pick, pondérée par la confiance de la lecture) : bonus si ce pick bat leur plan, malus s'il perd
  const resp=(ctx.enemies||[]).length>=2?exploitOf(c,ctx.enemies.map(x=>x.name)):null, exploit=resp&&resp.v>=0.4?resp:null;
  if(SIMW&&resp) parts.push(["Réponse",clamp01(0.5+0.5*resp.v),W.synergie*(SIMW?0.35:0.15)*resp.conf]);
  const tw=parts.reduce((s,p)=>s+p[2],0)||1;
  const raw=parts.reduce((s,p)=>s+p[1]*p[2],0)/tw;
  const synBest=!ctx.allies.length?0:(coh==null?sy.v:(sy.v+coh)/2);
  const strong=SIMW&&af.v>=0.75&&mu.mode==="lane"&&mu.v>=0.77&&synBest>=0.65; // mu.v ≥ 0,77 = counter à ≈ 53 % ou plus
  let breaker=null;
  if(strong&&(ctx.enemies||[]).length>=3){ const C=CHAMPS[c]||{}, ew=compTags(ctx.enemies.map(x=>x.name)).weak;
    if(ew.includes("Peu de réception")&&(C.engage||0)>=3) breaker="punit leur manque de réception";
    else if(ew.includes("Peu d'engage")&&(C.poke||0)>=2) breaker="les poke sans qu'ils puissent engager";
    else if(ew.includes("Teamfight faible")&&(C.teamfight||0)>=3) breaker="gagne les teamfights contre une compo qui n'en veut pas";
    else if(mu.v>=0.99) breaker="écrase sa lane"; }
  const q=strong?(clamp01((af.v-0.75)/0.25)+clamp01((mu.v-0.77)/0.23)+clamp01((synBest-0.65)/0.35))/3:0;
  // Bonus d'arguments : un pick qui cumule de vrais arguments de draft (vrai counter de sa lane, vraie synergie, punit leur compo, comble un manque) monte au-dessus des autres
  const nArg=3*Math.min(3,(mu.mode==="lane"&&mu.v>=0.65?1:0)+(sy.v>=0.62?1:0)+(exploit&&SIMW?1:0));
  // Début de draft (nos 2 premiers picks, pas de laner adverse connu au rôle) : peu d'infos → toutes les parts restent proches du neutre ; on étire l'échelle pour que les bons picks ressortent à 80-90
  const earlyP=(ctx.allies||[]).length<=1&&!(ctx.enemies||[]).some(e=>e.roles&&e.roles.length===1&&e.roles[0]===role);
  // v3.8 : échelle commune à tous les rôles — ≤ 92 pick normal ; 93-95 vrai counter + synergie/compo + confort ; 96-100 en plus casse leur compo ET complète la nôtre
  const fillsUs=!!(plan&&(plan.fill||plan.add))||(dmgB&&dmgB.v>=0.6);
  const elite=strong&&breaker&&fillsUs&&!(resp&&resp.v<0); // jamais « génie » si le pick perd contre leur plan
  // Counters entre rôles : 1 point de winrate = 2,5 points de note (≈ 3,2 pour un duel de lane), soit ±10 au plus, avant le plafond de 92
  const cx=crossEdge(c,role,ctx.enemies);
  // v3.15 (nos conseils) : la note reste une échelle libre (x) jusqu'à la fin, bonus et malus compris, puis `noteOf` la ramène sur 100. L'adversaire auto garde l'échelle v3.8
  const xf=SIMW?0:crossRisk(c,role,ctx);
  const dashN=!SIMW&&ANTIDASH.has(c)?(ctx.enemies||[]).filter(e=>DASHERS.has(e.name)).length:0;
  // Bonus d'arguments (nos conseils) : progressif autour de l'ancien seuil, sans saut de 3 points
  const rmp=(v,m,d)=>3*clamp01((v-m+d)/(2*d)), argS=Math.min(9,(mu.mode==="lane"?rmp(mu.v,0.65,0.15):0)+0.6*rmp(sy.v,0.62,0.12)+rmp(cx.v,1.5,1));
  let score=!SIMW?55+(raw-0.5)*170+argS+2.5*cx.v+6*xf.v+(dashN>=3?4*dashN-2:0):elite?Math.round(96+4*q):strong?Math.round(93+2*q):(v=>Math.max(1,Math.min(92,Math.round(v>85?85+(v-85)*0.35:v))))(55+(raw-0.5)*170+nArg+2.5*cx.v);
  const j4=j4Pen(c,role,ctx); score-=j4;
  const why=[]; if(j4) why.push("⚠ Leurs carries peuvent encore prendre un dash");
  const ex=[]; if(af.games) ex.push(`${af.games} g. en équipe`); if(af.sq) ex.push(`${af.sq.g} g. en solo Q`);
  why.push(ex.length?"Expérience : "+ex.join(" + "):"Peu joué"+(af.tier!=="-"?` (tier ${af.tier})`:""));
  const m=metaInfo(c,role), p=PRO[c];
  why.push(`Méta : ${p?`${p.p} picks / ${p.b} bans en pro`:"absent en pro"}${m.wr?` · ${m.wr} % WR solo Q`:""}`);
  if(sy.duos&&sy.duos.length) why.push("Duo avéré avec "+sy.duos.join(", "));
  if(sy.why.length) why.push("Synergie "+sy.why.join(", "));
  if(sy.bad.length) why.push("⚠ Anti-synergie "+sy.bad.join(", "));
  if(mu.mode==="lane"){ if(mu.good.length) why.push("Bat "+mu.good.join(", ")); if(mu.bad.length) why.push("⚠ Perd vs "+mu.bad.join(", ")); if(!mu.good.length&&!mu.bad.length&&mu.laner) why.push(laneTxt(mu.laner,laneWR(ctrIndex(cfg),c,mu.laner,role))); }
  else { const bi=blindInfo(cfg,c,role);
    why.push(bi.badge==="B"?"Blindable : pas de gros counter courant":bi.badge==="C"?"⚠ Plutôt en réponse"+(bi.preys.length?" (punit "+bi.preys.join(", ")+")":""):"Blind : moyen");
    if(lr){ if(lr.top.length) why.push("Réponses probables : "+lr.top.map(x=>x.n+" "+(50+x.e).toFixed(1).replace(".",",")+" %").join(", ")); }
    else if(bi.hard.length&&bi.badge!=="B") why.push("Craint "+bi.hard.join(", ")); }
  if(duoPart) why.push("Duo avéré possible avec "+duoPart+" au pick suivant");
  if(mu.mode!=="lane"&&expo>0&&side==="B"&&n>=4) why.push("⚠ Exposé au dernier pick adverse");
  if(mu.mode==="lane"&&ctx.enemyAfter===0) why.push("Dernier pick : ils ne peuvent plus répondre");
  if(elite) why.unshift("★ Pick de génie : "+breaker+" (gros counter, synergie, confiance du joueur)");
  else if(strong) why.unshift("Les 3 critères réunis : gros counter, synergie/compo, confiance du joueur");
  if(ctx.firstPick) why.push("First pick : force et blind prioritaires");
  if(coh!=null&&coh>=0.6) why.push("Compo cohérente avec ce pick"); else if(coh!=null&&coh<=0.3) why.push("⚠ Laisse la compo avec des faiblesses");
  if(tim!=null&&tim<0.5) why.push("Rôle/champion rarement pické aussi tôt");
  { const se=SCRIM_EARLY[c+"|"+role]; if(se) why.push(`En scrim : or d'équipe ${se.gd>=0?"+":""}${se.gd} à 15 min (${se.g} games)`); }
  if(NEXT_DELTA[c]) why.push((NEXT_DELTA[c]>0?"buff ":"nerf ")+PATCH_NEXT.v);
  { const sd=sinceDelta(c,role); if(sd.measured&&Math.abs(sd.pts)>=0.8) why.push(`${sd.pts>0?"plus fort":"plus faible"} qu'aux Worlds (${sd.pts>0?"+":""}${sd.pts} pts de winrate en solo Q)`); else if(!sd.measured&&SINCE_PRO[c]) why.push((SINCE_PRO[c]>0?"buffé":"nerfé")+" depuis les Worlds"); }
  if(resp) why.unshift(`${resp.v>0?"":"⚠ "}${resp.why[0].toUpperCase()+resp.why.slice(1)} (${FAMS[resp.fam].fr})`);
  if(plan&&plan.add) why.push(`Ajoute un plan à la compo (${FAMS[plan.add].s})`);
  if(plan&&plan.fill) why.push(`Apporte ${FAMS[plan.fill].fr.toLowerCase()} à notre ${FAMS[plan.main].s}`);
  if(plan&&plan.mono) why.push("⚠ Rend la compo mono-plan");
  if(plan&&plan.rein) why.push(`Renforce notre ${FAMS[plan.rein].s} assumé (famille que les pros empilent)`);
  // Leur compo est mono-dégâts (≥ 3 picks connus) : petit bonus aux champions qui la contrent naturellement (Galio/Kassadin contre l'AP, Malphite/Rammus/Jax contre l'AD)
  // Progressif, 6 au plus (v4.18, Bastien) : de 50 à 60 % de dégâts magiques, de 56 à 72 % de physiques (nos drafts : une compo sur deux au départ, une sur dix à l'arrivée) ; l'argument s'affiche à mi-pente
  let antiDmg=null, antiPts=0; if(ctx.eDmg){ const {ap,ad}=ctx.eDmg, g=ANTI_AP.has(c)?(ap-0.55)/0.1:ANTI_AD.has(c)?(ad-0.64)/0.16:-1; antiPts=6*clamp01(0.5+g);
    if(g>=0) antiDmg=ANTI_AP.has(c)?`Contre leur compo AP (${Math.round(ap*100)} % de dégâts magiques)`:`Contre leur compo AD (${Math.round(ad*100)} % de dégâts physiques)`; }
  score=SIMW?Math.min(100,score+Math.round(antiPts)):score+antiPts;
  // Premier pick : léger bonus pour nos premiers picks de confiance (sans dépasser un pick réellement meilleur : +4 au plus)
  const tfp=!SIMW&&(ctx.firstPick||ctx.redDuo)&&TEAM_FP[c]&&TEAM_FP[c].roles.includes(role)?TEAM_FP[c]:null; if(tfp) score+=3*tfp.v; // v3.6 : 4 → 9 (« il gagne avec nous » compte au 1er pick)
  // Arguments clés (affichage) : 1 à 3 raisons qui font vraiment monter le score + 1 alerte max. L'affinité compte dans le calcul
  // mais n'est pas un argument (le joueur connaît ses champions) : elle n'apparaît qu'en alerte si le champion est peu joué.
  // v4.35 (Bastien) : « Counter » seulement contre le vis-à-vis direct quand il est connu ; sinon le duel croisé (ex. leur support) peut l'être. Le calcul, lui, garde tout
  const vis=(ctx.enemies||[]).find(e=>e.roles&&e.roles.length===1&&e.roles[0]===role), ctrG=vis?mu.good.filter(g=>g.startsWith(vis.name+" ")):mu.good;
  const key=[], warn=[], fx=x=>String(x).replace(/\s*\(.*$/,"").replace(/\s+\d+(\.\d+)?%$/,"");
  parts.forEach(([lab,v,w])=>{ const im=(v-0.5)*w;
    if(lab==="Matchup"&&mu.swap){ const [A,a]=mu.swap.a,[B,b]=mu.swap.b; const t=`Échange possible : ${A} ${a} % · ${B} ${b} %`; if(Math.min(a,b)>=51) key.push([im+0.01,"Bat les deux : "+t.replace("Échange possible : ","")]); else if(Math.min(a,b)<49) warn.push([Math.min(im,-0.01),t]); else if(a>=51||b>=51) key.push([im,t]); }
    else if(lab==="Matchup"){ if(im>0&&ctrG.length) key.push([im,"Counter "+ctrG[0].replace(/ (\d+(\.\d+)?)%$/," ($1 %)")]); else if(im<0&&mu.bad.length) warn.push([im,"Perd contre "+mu.bad[0].replace(/ (\d+(\.\d+)?)%$/," ($1 % pour lui)")]); }
    else if(lab==="Blind"){ const bi=blindInfo(cfg,c,role), ct=!SIMW&&role==="T"&&lr&&n>=3?lr.top.filter(x=>x.e>=(x.p>=0.15?2.5:TOP_ALERT)):[]; if(ct.length) warn.push([-0.3,"Top en blind : "+ct.map(x=>x.n).join(", ")+" encore possible"+(ct.length>1?"s":"")]); else if(bi.badge==="B") key.push([Math.max(im,0.01)*1.2,"Sûr en blind : pas de gros counter"]); else if(bi.badge==="C") warn.push([Math.min(im,-0.01),"Risqué en blind"+(bi.hard.length?" : craint "+bi.hard.slice(0,2).map(h=>fx(h.n||h)).join(", "):"")]); }
    else if(lab==="Synergie"){ if(sy.duos&&sy.duos.length) key.push([Math.max(im,0.03),"Duo avéré avec "+sy.duos[0]]); else if(im>0&&sy.why.length) key.push([im*(mu.mode==="lane"?0.45:1),"Synergie avec "+String(sy.why[0]).replace(/\s*\+?(\d+(\.\d+)?)%$/," (+$1 %)")]); else if(im<0&&sy.bad.length) warn.push([im,"Anti-synergie avec "+String(sy.bad[0]).replace(/\s*-(\d+(\.\d+)?)%$/," (−$1 %)")]); }
    else if(lab==="Dégâts"&&dmgB){ const t=dmgB.b0>=0.5?"physiques":"magiques"; if(v>=0.62) key.push([im+0.02,`Équilibre les dégâts : apporte des dégâts ${t}`]); else if(v<=0.38) warn.push([im,`Dégâts déséquilibrés : il manque des dégâts ${t}`]); }
    else if(lab==="Compo"&&ctx.allies.length>=2){ const names=ctx.allies.map(a=>a.name||a), bw=compTags(names).weak, aw=compTags(names.concat([c])).weak, fixd=bw.filter(x=>!aw.includes(x));
      if(fixd.length) key.push([Math.max(im,0.02)+0.01*fixd.length,"Comble : "+fixd.join(", ").toLowerCase()]); else if(im<0&&aw.length&&ctx.allies.length>=3) warn.push([im,"Compo : "+aw[0].toLowerCase()]); }
    else if(lab==="Réponse"){ if(im>0) key.push([im*1.3,resp.why[0].toUpperCase()+resp.why.slice(1)]); else warn.push([im,resp.why[0].toUpperCase()+resp.why.slice(1)]); }
    else if(lab==="Plan"){ if(plan.mono) warn.push([Math.min(im,-0.02),"Mono-plan"]); else if(plan.add) key.push([Math.max(im,0.02),"Apporte : "+FAMS[plan.add].s]); else if(plan.fill) key.push([Math.max(im,0.02),"Apporte : "+FAMS[plan.fill].s]); else if(plan.rein) key.push([Math.max(im,0.02),"Renforce : "+FAMS[plan.rein].s]); }
    else if(lab==="Méta"){ if(v>=0.72) key.push([im*0.7,"Très fort en ce moment"+(p&&(p.p+p.b)*proPart(c,role)>=80?` (${Math.round((p.p+p.b)*proPart(c,role))} drafts pro)`:"")]); else if(v<=0.3) warn.push([im,"Faible dans la méta actuelle"]); }
    else if(lab==="1er pick pro"&&fpr.proven){ const bi=blindInfo(cfg,c,role); if(bi.badge!=="C") key.push([im+0.02,"1er pick prouvé en pro"]); }
    else if(lab==="Duo"&&duoPart) key.push([im,"Duo avéré possible avec "+duoPart+" au pick suivant"]);
    else if(lab==="Timing"&&v<0.35) warn.push([im,"Rarement pické aussi tôt"]);
    else if(lab==="Affinité"&&v<0.35) warn.push([im,pid?`Peu joué par ${pid}`:"Peu joué"]); });
  // « Comble : peu d'engage » et « Apporte : engage » disent la même chose : on garde « Comble » (Bastien, 26/12). Affichage seul
  if(key.some(k=>/^Comble : .*peu d'engage/.test(k[1]))){ const i=key.findIndex(k=>k[1]==="Apporte : "+FAMS.E.s); if(i>=0) key.splice(i,1); }
  { const g=cx.hits.filter(h=>h.v>=1), b=cx.hits.filter(h=>h.v<=-1), f=h=>`${h.name} (${h.v>0?"+":"−"}${String(Math.abs(h.v)).replace(".",",")})`;
    if(g.length&&cx.v>0) key.push([0.03*cx.v,"Bon contre "+g.slice(0,2).map(f).join(", ")]); if(b.length&&cx.v<=-2) /* v4.26, Bastien : alerte seulement si le total est important (déjà compté dans la note) */ warn.push([0.03*cx.v,"Craint "+b.slice(0,2).map(f).join(", ")]); }
  if(dashN>=3) key.push([0.2,`Bloque leurs ${dashN} champions à dash`]);
  if(breaker) key.unshift([9,"Pick de génie : "+breaker]);
  if(antiDmg) key.push([0.07,antiDmg]);
  if(tfp) key.push([0.06,tfp.why]);
  if(ctx.lastPick&&mu.mode==="lane"&&ctrG.length&&!key.some(k=>/^Counter/.test(k[1]))) key.push([0.02,"Dernier pick : counter de "+ctrG[0].replace(/ (\d+(\.\d+)?)%$/," ($1 %)")]);
  // Lane à garder pour plus tard : l'adversaire auto garde l'ancienne règle (top seulement, −8)
  if(SIMW&&role==="T"&&(ctx.after!=null?ctx.after>0:(ctx.open||[]).length>=2)&&(ctx.allies||[]).length>=2&&!strong&&!(ctx.enemies||[]).some(e=>e.roles.length===1&&e.roles[0]==="T")){ /* top adverse déjà connu : plus rien à garder */ const bt=blindInfo(cfg,c,"T").badge; if(bt!=="B"){ score=Math.max(1,score-8); warn.push([-0.5,"Top : à garder pour le dernier pick (counter)"]); } }
  // Nos conseils (T12) : la lane la plus exposée se garde, quel que soit le rôle. Malus fluide selon l'écart avec le risque de nos autres rôles ouverts, réduit si un flex adverse occupe peut-être déjà la lane
  if(lr&&ctx.after>0&&(ctx.allies||[]).length>=2){ const o=ctx.open.filter(r=>r!==role&&ctx.poolRisk&&ctx.poolRisk[r]!=null); if(o.length){ const known=(ctx.enemies||[]).reduce((t,e)=>t+(e.p&&e.p[role]||0),0), pen=Math.min(8,4*Math.max(0,lr.v-o.reduce((t,r)=>t+ctx.poolRisk[r],0)/o.length))*(1-Math.min(1,known)); if(pen>=0.5){ score-=pen; if(pen>=3) warn.push([-0.5,"Lane exposée : à garder pour plus tard"]); } } }
  // Notre réponse à leur laner : réussite (winrate lissé au-dessus de 50 %) dans nos scrims/compétitions, plus sûre avec le nombre de games. L'avoir souvent jouée ne rapporte rien
  let habit=null; if(!SIMW&&mu.mode==="lane"){ // SIMW : nos résultats ne profitent pas à l'adversaire auto
    const opp=(ctx.enemies||[]).find(e=>e.roles&&e.roles.length===1&&e.roles[0]===role); const h=opp&&TEAM_VS[c+"|"+role+"|"+opp.name];
    if(h&&h.g>=2){ const pop=Math.min(1,h.gr/5), wr=(h.wr+1)/(h.gr+2), v=clamp01(pop*2*(wr-0.5)); if(v>0.1){ const add=Math.round(7*v); score+=add; habit={opp:opp.name,...h,add}; } }
    const pen=h?lessonPen(h,role):0; if(pen>=0.5){ score-=pen; warn.push([-0.4,`Déjà perdu contre ${opp.name} : 0 V / ${h.sg} games, lane −${(-h.gd/h.sg/1000).toFixed(1).replace(".",",")}k`]); } }
  { const dp=depPartners(cfg,c,role); if(dp&&!(ctx.allies||[]).some(a=>(a.role||null)===dp.role)&&ctx.un&&dp.list.every(x=>ctx.un.has(x))){ score=Math.max(1,score-8); warn.unshift([-99,`Sans ${dp.list.join(" / ")} (indisponible) : bien moins fort`]); } }
  if(habit) key.push([0.05+0.01*habit.add,`Notre réponse à ${habit.opp} : ${habit.w} V / ${habit.g} games`]);
  key.sort((a,b)=>b[0]-a[0]); warn.sort((a,b)=>a[0]-b[0]);
  const args=key.filter((k,i)=>i===0||k[0]>0.004).slice(0,3).map(k=>k[1]), 
    // Alertes (v3.15, Bastien) : seulement ce qui vient des champions déjà pickés ou bannis. Jamais une faiblesse générale sur nos 3 premiers picks (on la connaît) ; jusqu'à 2 alertes aux picks 4-5, où il reste peu de place pour corriger
    GEN=/^(Risqué en blind|Rarement pické|Faible dans la méta|Top : à garder|Lane exposée)/, AW=warn.filter(k=>k[0]<-0.006&&(SIMW||n>=4||!GEN.test(k[1]))), alert=AW.length?AW.slice(0,!SIMW&&n>=4?2:1).map(k=>k[1]).join(" · "):null;
  // Lane connue et perdante : la note s'arrête à 89, « très bon pick » (90+) demande de ne pas perdre sa lane (v4.18, Bastien). Seule exception, l'anti-dash quand la lane est presque à égalité
  const foe=(ctx.enemies||[]).find(e=>e.roles&&e.roles.length===1&&e.roles[0]===role), foeW=foe?laneWR(ctrIndex(cfg),c,foe.name,role):null;
  if(!SIMW&&foeW!=null&&foeW<50&&!(dashN>=3&&foeW>49))score=Math.min(score,loseMax(n));
  if(!SIMW&&cx.v<=-2) score=Math.min(score,loseMax(n)); // v4.33 : même plafond quand il craint nettement leurs autres picks (même seuil que l'alerte « Craint »)
  const x=score, exc=excWhy(cfg,c,role,ctx,mu,sy,coh,cx,dashN,n,x,alert); if(!SIMW) score=noteOf(x,n);
  if(exc&&dashN>=3) score=Math.min(98,score+2*dashN); // la mécanique vaut plus que ses duels pris un par un : +6 pour 3 dashs, +8 pour 4, +10 pour 5
  if(exc) args.unshift("★ Exceptionnel : "+exc), args.splice(3);
  const verdict=exc?"Exceptionnel":score>=85?"Excellent":score>=75?"Très bon":score>=62?"Correct":"À éviter";
  // Toujours affichés en tête d'infobulle : le duel contre son vis-à-vis, puis en botlane la synergie avec notre partenaire
  const botl=foe?[laneTxt(foe.name,foeW)]:[]; if(role==="A"||role==="S"){ const pr=role==="A"?"S":"A", mate=(ctx.alliesObj||[]).find(a=>a.role===pr);
    if(mate){ const q=synVal(cfg,c,role,mate.name||mate,pr); const pd=proDuoInfo(c,role,mate.name||mate,pr), pt=pd&&pd.raw>=20?` · pro ${pd.raw} g. ${Math.round(pd.w/pd.n*100)} %`:"";
      botl.push(q?`Avec notre ${mate.name||mate} : ${q.v>0?"+":""}${q.v} %${q.v>=1.5?" (bon duo)":q.v<=-1.5?" (duo à éviter)":""}${pt}`:`Avec notre ${mate.name||mate} : ≈ neutre${pt}`); } }
  return {name:c, role, score, x, lr, exc:!!exc, counter:!(mu.mode==="lane"&&mu.v<0.48)&&((mu.mode==="lane"&&mu.v>=0.65)||cx.v>=2||dashN>=3), few:(af.games||0)<3&&(af.sq?af.sq.g:0)<20, fits:sy.v>=0.62||!!(plan&&(plan.add||plan.fill)), raw, parts, why, args, alert, verdict, botl, foe:foe&&foeW!=null?foe.name:null, tier:af.tier, badge:pickBadge(c,role), duo:!!(sy.duos&&sy.duos.length), exploit:!!exploit};
}
// Habitudes de l'équipe : jungle/mid/ADC en premier, top en pick 4-5, support après l'ADC
function roleOrderOf(cfg){ const o=(cfg&&cfg.roleOrder&&cfg.roleOrder.length===5)?cfg.roleOrder:["J","A","S","M","T"]; return o; }
// Priorité d'un rôle à ce moment : rôles habituellement pickés tôt d'abord ; le support remonte une fois l'ADC pris
// v3.3 (règle de Bastien) : les picks faits d'affilée sont simultanés (B2-B3, B4-B5, R1-R2) → mêmes bonus/malus de timing.
// end = dernier pick du groupe (sert au timing), after = nos picks encore à venir APRÈS ce groupe (sert aux « à garder pour plus tard »).
function pickGroup(side,n){ const G=side==="B"?[[1],[2,3],[4,5]]:[[1,2],[3],[4],[5]]; const g=G.find(x=>x.includes(n))||[n]; return {end:g[g.length-1], after:5-g[g.length-1]}; }
function rolePriority(pickNo,alliesRoles,cfg,enemyRoles){
  const o=roleOrderOf(cfg).slice(), out={};
  if(!SIMW&&pickNo===1&&o.indexOf("A")>o.indexOf("J")){ o.splice(o.indexOf("A"),1); o.splice(o.indexOf("J"),0,"A"); } // premier pick : l'ADC s'affiche avant la jungle (ordre seulement, aucune note)
  ROLES.forEach(r=>{ let slot=o.indexOf(r)+1; if(r==="S"&&alliesRoles.includes("A")) slot=Math.min(slot,pickNo); out[r]=1-0.15*Math.max(0,slot-1);
    if((enemyRoles||[]).includes(r)) out[r]+=1; }); // rôle déjà pické en face : on connaît leur champion, on répond en priorité
  return out;
}
// Timing : un rôle (et un champion) rarement pickés à ce moment de la draft sont pénalisés au début, puis plus du tout
function timingScore(cfg,c,role,ctx){
  if(ctx.enemies&&ctx.enemies.some(x=>x.roles.length===1&&x.roles[0]===role)) return 1; // répondre à un rôle déjà pické en face : le bon moment
  if(role==="S"&&ctx.alliesRoles.includes("A")) return 1; // le support suit l'ADC
  const side=ctx.side||"B", n=ctx.pickGrp||ctx.pickNo; let v;
  if(side==="B"&&n===1){ const f=PRO_FIRST.B; v=f[role]/Math.max(...Object.values(f)); }          // qui part en B1 aux Worlds
  else if(side==="R"&&n<=2){ const f=PRO_FIRST.R; v=f[role]/Math.max(...Object.values(f)); }     // qui part en R1-R2
  else v=clamp01(1-(PRO_ROLE_SLOT[side][role]-n-0.5)/2);                                          // position moyenne du rôle aux Worlds
  // le champion lui-même : un mid pické très tôt en pro (Orianna, Cassiopeia…) n'est pas pénalisé parce que les mids partent tard en moyenne
  const ps=PRO_SLOT[c+"|"+role]; if(ps&&ps.n>=15){ const vc=clamp01(1-(ps.s-n-1)/2), w=Math.min(1,ps.n/60); v=w*vc+(1-w)*v; }
  if(ctx.firstPick||ctx.redDuo){ const g=(PRO_FP[c+"|"+role]||[0])[0], k=g/(g+25); v=k*v+(1-k)*Math.min(v,0.5); } // pas joué en pro : le rôle part tôt, mais rien ne dit que ce champion part tôt
  return v;
}
function pickContext(draft,lineup,series){
  const us=draft.side, them=us==="B"?"R":"B";
  const allies=teamPicks(draft,us), enemiesRaw=teamPicks(draft,them), enemies=enemyInfo(enemiesRaw);
  const i=draft.actions.findIndex(a=>!a);
  let enemyAfter=0; if(i>=0) for(let k=i;k<20;k++) if(STEPS[k][0]==="pick"&&STEPS[k][1]===them&&!draft.actions[k]) enemyAfter++;
  const theirOpen=openRoles(enemiesRaw.map(p=>({...p,role:p.role||(CHAMPS[p.name]?CHAMPS[p.name].roles[0]:null)})));
  const pickNo=allies.length+1, grp=pickGroup(us,pickNo), eDmg=enemiesRaw.length>=3?teamDmg(enemiesRaw.map(e=>({name:e.name,role:e.flex?null:e.role})),[]):null;
  return {eDmg, allies:allies.map(a=>a.name), alliesObj:allies.map(a=>({name:a.name,role:a.flex?null:a.role})), alliesRoles:allies.filter(a=>!a.flex).map(a=>a.role), enemies, lineup, pickNo, pickGrp:grp.end, after:grp.after, open:openRoles(allies),
    side:us, enemyAfter, theirOpen, firstPick:us==="B"&&pickNo===1, lastPick:us==="R"&&pickNo===5, redDuo:us==="R"&&pickNo<=2,
    un:series?unavailable(series,draft):new Set(), src:series?{series,draft}:null};
}
// Réponses adverses possibles par rôle encore ouvert chez eux, et risque moyen de nos rôles ouverts (5 meilleurs champions disponibles du joueur ; 0 si leur laner est déjà connu)
function addFoes(cfg,ctx){ const {series,draft}=ctx.src, lineup=ctx.lineup, i=draft.actions.findIndex(a=>!a);
  ctx.foes={}; enemyCandidates(cfg,series,draft,prep,lineup).forEach(x=>ctx.foes[x.role]=x.list); ctx.bansAfter=i>=0&&i<12;
  ctx.poolRisk={}; ctx.open.forEach(r=>{ if(!ctx.foes[r]){ ctx.poolRisk[r]=0; return; } const L=poolOf(cfg,lineup[r],r).filter(c=>!ctx.un.has(c)).sort((a,b)=>affinity(cfg,lineup[r],r,b).v-affinity(cfg,lineup[r],r,a).v).slice(0,5).map(c=>laneRisk(cfg,c,r,ctx.foes[r],ctx.bansAfter)).filter(Boolean); if(L.length) ctx.poolRisk[r]=L.reduce((t,x)=>t+x.v,0)/L.length; }); }
function recommendPicks(cfg,series,draft,lineup,per=5){
  const un=unavailable(series,draft); const ctx=pickContext(draft,lineup,series); ctx.cfg=cfg; const out={};
  const prio=rolePriority(ctx.pickNo,ctx.alliesRoles,cfg,(ctx.enemies||[]).filter(x=>x.roles.length===1).map(x=>x.roles[0]));
  ctx.open.slice().sort((a,b)=>prio[b]-prio[a]||roleOrderOf(cfg).indexOf(a)-roleOrderOf(cfg).indexOf(b)).forEach(role=>{
    const pid=lineup[role];
    const list=poolOf(cfg,pid,role).filter(c=>!un.has(c)).filter(c=>!(cfg.excludeD&&tierFor(cfg,pid,role,c)==="D"))
      .map(c=>scorePick(cfg,c,role,ctx)).sort((a,b)=>b.score-a.score||(SIMW?0:b.x-a.x)).slice(0,per) /* la note affichée d'abord : le bonus « Exceptionnel » n'est pas dans x */;
    // Picks 4-5 : ce qui comblerait les faiblesses de NOTRE compo (anneau bleu), y compris 2 champions hors de son pool mais très bons dans la draft actuelle
    const gaps=ctx.allies.length>=3?familyGaps(ctx.allies.map(a=>a.name||a)):[];
    if(gaps.length){ list.forEach(x=>{ const f=gapFill(x.name,gaps); if(f) x.fill=f; });
      const inList=new Set(list.map(x=>x.name)), pool=new Set(poolOf(cfg,pid,role));
      const extra=CHAMP_NAMES.filter(c=>!un.has(c)&&!inList.has(c)&&!pool.has(c)&&CHAMPS[c].roles.includes(role)&&gapFill(c,gaps)&&(metaInfo(c,role).v>=0.55||metaInfo(c,role).pres>=8))
        .map(c=>{ const x=scorePick(cfg,c,role,{...ctx,noAff:true}); x.fill=gapFill(c,gaps); x.offpool=true; x.why.unshift(`Hors de son pool, mais comble notre manque de ${FAMS[x.fill].fr.toLowerCase()}`); return x; })
        .sort((a,b)=>b.score-a.score).slice(0,2);
      const ref=list[4]?list[4].score:0; extra.filter(x=>x.score>=ref-8).forEach((x,k)=>{ let i=list.findIndex(y=>!y.offpool&&y.score<x.score); if(i<0) i=list.length; list.splice(x.score>=ref-8?Math.max(Math.min(i,5+k),Math.min(5+k,list.length)):Math.min(i,7+k),0,x); }); list.forEach(x=>{ if(x.fill&&!x.offpool) x.why.unshift(`Comble notre manque de ${FAMS[x.fill].fr.toLowerCase()}`); }); }
    // Nos flex (discret) : champion aussi joué par un autre de nos joueurs (tier S/A/B) à un autre rôle encore ouvert
    // (les deux joueurs au moins en B, et l'un des deux en S/A : ex. Viktor JH S / Bastien B, Dr. Mundo top/jungle)
    list.forEach(x=>{ const t0=tierFor(cfg,pid,role,x.name), OK=["S","A","B"], HI=["S","A"]; if(!OK.includes(t0)) return;
      const o=ctx.open.filter(r=>{ if(r===role||!lineup[r]) return false; const t1=tierFor(cfg,lineup[r],r,x.name); return OK.includes(t1)&&(HI.includes(t0)||HI.includes(t1)); }); if(o.length) x.ourFlex=o; });
    out[role]={list, prio:prio[role]};
  });
  return out;
}
// Flex surprise (v3.17, idée de Bastien) : aux picks 4-5, un champion déjà pris change de rôle et libère sa lane pour un nouveau pick.
// Ex. : notre Akali est prise, ils répondent Viktor mid → Galio mid et Akali top. On compare la somme des notes libres (x) des deux rôles à celle du plan normal.
const FLEX_MIN=6;
function flexIdeas(cfg,series,draft,lineup){
  const us=draft.side, P=teamPicks(draft,us); if(P.length<3) return [];
  const seat=(d,name,role)=>{ const c=pickContext(d,lineup,series); c.cfg=cfg; ["allies","alliesObj"].forEach(k=>c[k]=c[k].filter(a=>(a.name||a)!==name)); c.alliesRoles=c.alliesRoles.filter(r=>r!==role); return scorePick(cfg,name,role,c); };
  const base=recommendPicks(cfg,series,draft,lineup,3), out=[];
  // v3.18 : le flex doit aussi tenir en fin de draft (lanes et counters des compos entières), sinon il n'est pas proposé
  const slot=STEPS.findIndex((st,i)=>st[0]==="pick"&&st[1]===us&&!draft.actions[i]), fin=(d,name,role)=>analyzeFinal(cfg,{...d,actions:d.actions.map((x,i)=>i===slot?{name,role}:x)},prep,lineup).factors.reduce((t,f)=>t+f.pts,0);
  if(slot<0) return [];
  P.filter(a=>a.role&&!a.flex).forEach(a=>{ const k=draft.actions.indexOf(a), q=a.role, now=seat(draft,a.name,q);
    Object.keys(base).forEach(z=>{ const Z=base[z].list.find(y=>!y.offpool), m=metaInfo(a.name,z), ps=PRO_SLOT[a.name+"|"+z];
      if(!Z||!lineup[z]||!CHAMPS[a.name].roles.includes(z)) return;
      const tz=tierFor(cfg,lineup[z],z,a.name); if(!["S","A","B"].includes(tz)&&!((m.pres||0)>=3&&!m.off)&&!(ps&&ps.n>=10)) return; // rôle joué par notre joueur, ou vraiment joué à ce rôle
      const d={...draft,actions:draft.actions.map((x,i)=>i===k?{...x,role:z}:x)}, moved=seat(d,a.name,z);
      recommendPicks(cfg,series,d,lineup,2)[q].list.filter(y=>!y.offpool).forEach(y=>{ const gain=(moved.x+y.x)-(now.x+Z.x);
        if(gain>=FLEX_MIN&&!out.some(o=>o.move===a.name&&o.pick===y.name)&&fin(d,y.name,q)>=fin(draft,Z.name,z)) out.push({k,move:a.name,from:q,to:z,pick:y.name,gain:Math.round(gain),instead:Z.name,few:!["S","A","B"].includes(tz),
          fooled:(draft.actions.map((x,i)=>({x,i})).find(({x,i})=>x&&i>k&&STEPS[i][0]==="pick"&&STEPS[i][1]!==us&&x.role===q&&!x.flex)||{x:{}}).x.name||null}); }); }); });
  return out.sort((a,b)=>b.gain-a.gain).slice(0,2);
}
// Duo déjà joué par l'équipe (Parthenon) : les deux champions ont des games en équipe
function teamDuo(a,b){ return (STATS[a]&&STATS[a].g>=3)&&(STATS[b]&&STATS[b].g>=3); }
function provenDuo(cfg,a,ra,b,rb){
  // Un duo, c'est une vraie complémentarité : jamais avec une anti-synergie mesurée, et jouer souvent ensemble en pro ne suffit pas
  const pd=proDuoInfo(a,ra,b,rb); if(proDuoNamed(pd)) return "pro"; // duo nommé : l'étiquette reste, le score suit sa performance
  const q=synVal(cfg,a,ra,b,rb); if(q&&q.v<0.2) return null;
  if(proDuoOK(pd)) return "pro";
  // solo Q : seulement si le duo gagne nettement plus ensemble (≥ +1,5 % de WR) sur un gros volume
  // duo avéré solo Q : Émeraude+, ≥ 600 games ensemble et ≥ +1,5 pt une fois le hasard retiré (38 duos ; 156 avant, surtout du hasard)
  // seulement entre rôles qui jouent vraiment ensemble tôt (bot, jungle avec une lane) : sinon c'est une synergie, pas un duo
  const lanePair=(x,y)=>["AS","SA","JS","SJ","JM","MJ","JT","TJ"].includes(x+y);
  const y=(SYN_DP_IDX[a+"|"+b]||[]).filter(z=>lanePair(z.ra,z.rb)).find(z=>(!ra||z.ra===ra)&&(!rb||z.rb===rb)&&z.n>=600&&z.v>=1.5);
  return y?"solo Q":null;
}
// ---- Botlane croisée : la lane se joue à deux ----
function laneWR(I,a,b,role){ const g=ctrGet(I,a,b,role); if(g) return g[2]; const l=ctrGet(I,b,a,role); return l?100-l[2]:null; }
// Avantage estimé d'un duo bot sur le duo adverse : ADC vs ADC + support vs support + écart de synergie des deux duos
function botEdge(cfg,oA,oS,tA,tS){
  const I=ctrIndex(cfg); let v=0; const why=[];
  if(oA&&tA){ const w=laneWR(I,oA,tA,"A"); if(w!=null){ v+=w-50; why.push(`${oA} vs ${tA} ${w} %`); } }
  if(oS&&tS){ const w=laneWR(I,oS,tS,"S"); if(w!=null){ v+=w-50; why.push(`${oS} vs ${tS} ${w} %`); } }
  // croisés : notre ADC contre leur support, notre support contre leur ADC (poids 1/2)
  if(oA&&tS){ const w=botCross(oA,tS); if(w!=null){ v+=0.5*(w-50); why.push(`${oA} vs ${tS} ${Math.round(w*10)/10} %`); } }
  if(oS&&tA){ const w=botCross(tA,oS); if(w!=null){ v-=0.5*(w-50); why.push(`${oS} vs ${tA} ${Math.round((100-w)*10)/10} %`); } }
  const so=oA&&oS?synVal(cfg,oA,"A",oS,"S"):null, st=tA&&tS?synVal(cfg,tA,"A",tS,"S"):null;
  if(so||st){ const d=((so?so.v:0)-(st?st.v:0))*0.5; v+=d; if(Math.abs(d)>=0.5) why.push(`synergie ${d>0?"meilleure":"moins bonne"} que la leur`); }
  return {v:Math.round(v*10)/10, why};
}

// ---- Profil de dégâts et « enfermement » de compo ----
const DMG={}; DMG_RAW.split(";").forEach(t=>{ const a=t.split(":"), w=+a.pop(), tr=+a.pop(), m=+a.pop(), k=a.join(":"); const [n,r]=k.split("|"), c=findChamp(n)||n; DMG[r?c+"|"+r:c]={m:m/100,t:tr/100,w}; });
function dmgOf(c,r){ return DMG[c+"|"+r]||DMG[c]||(CHAMPS[c]&&CHAMPS[c].roles.map(x=>DMG[c+"|"+x]).find(Boolean))||{m:0.5,t:0,w:0.7}; } // mesuré (lolalytics D+ : dégâts moyens aux champions par type, toutes builds confondues)
// Part de dégâts magiques attendue d'une équipe : picks connus + rôles restants pondérés par la probabilité de chaque champion
function teamDmg(known,dists){ let M=0,T=0,W=0;
  known.forEach(k=>{ const d=dmgOf(k.name,k.role); M+=d.m*d.w; T+=d.t*d.w; W+=d.w; });
  (dists||[]).forEach(D=>D.list.forEach(x=>{ const d=dmgOf(x.name,D.role); M+=x.p*d.m*d.w; T+=x.p*d.t*d.w; W+=x.p*d.w; }));
  return W?{ap:M/W, tr:T/W, ad:1-(M+T)/W}:null; }
// Distributions des picks adverses restants (probabilité ∝ score de prédiction, 10 premiers par rôle)
function enemyDists(cands){ return cands.map(R=>{ const L=R.list.slice(0,10).filter(x=>x.s>0), S=L.reduce((t,x)=>t+x.s*x.s,0)||1; return {role:R.role, list:L.map(x=>({name:x.name,p:x.s*x.s/S}))}; }); }
const ANTI_AP=new Set(["Galio","Kassadin"]), ANTI_AD=new Set(["Malphite","Rammus","Jax"]);
// ---- Prédiction des picks adverses restants ----
// Picks probables sans sortir du pool du joueur quand on a sa fiche (v4.33)
const inPool=R=>{ const L=R.list.slice().sort((a,b)=>b.s-a.s), P=L.filter(x=>x.pg>0); return P.length?P:L; };
function predictEnemy(cfg,series,draft,prep,lineup,k=4){ return enemyCandidates(cfg,series,draft,prep,lineup).map(x=>({...x,list:x.list.slice(0,k)})); }
function enemyCandidates(cfg,series,draft,prep,lineup){
  const us=draft.side, them=us==="B"?"R":"B";
  const ours=teamPicks(draft,us), theirs=teamPicks(draft,them);
  const open=openRoles(theirs.map(p=>({...p,role:p.role||(CHAMPS[p.name]?CHAMPS[p.name].roles[0]:null)})));
  const un=unavailable(series,draft), I=ctrIndex(cfg), P=prepPlayers(prep);
  const order=roleOrderOf(cfg);
  return open.slice().sort((a,b)=>order.indexOf(a)-order.indexOf(b)).map(role=>{
    const pl=P.find(p=>p.role===role); const mine=ours.find(p=>!p.flex&&p.role===role);
    const pool={}; if(pl){ // son pool À CE RÔLE parmi ce qui reste disponible : s'ils ont banni/pris son main, le suivant devient son pick probable
      const R=pl.list.filter(x=>x.g>=5&&CHAMPS[x.c]&&CHAMPS[x.c].roles.includes(role)&&!un.has(x.c)), mx=Math.max(1,...R.map(x=>x.g));
      pl.list.forEach(x=>{ if(x.g<1) return; /* 1 à 4 games : gardées, réduites plus bas (×0,6) */ const wr=x.wr==null?0.5:((x.wr/100)*x.g+0.5*15)/(x.g+15); pool[x.c]={com:Math.min(1,Math.log(1+x.g)/Math.log(1+mx))*clamp01(0.75+1.5*(wr-0.5)), g:x.g, wr:x.wr}; }); }
    const cands=new Set(Object.keys(pool));
    CHAMP_NAMES.forEach(c=>{ const m=metaInfo(c,role), pr=PRO[c]; if(!m.off&&(m.pres>=8||(pr&&pr.p+pr.b>=150&&m.pres>=3))) cands.add(c); });
    // champions pro à ce rôle (≥ 5 drafts pro) : un vrai duo de lane avec un de leurs picks entre dans la liste (ex. Ashe avec Seraphine)
    CHAMP_NAMES.forEach(c=>{ const ps=PRO_SLOT[c+"|"+role]; if(!ps||ps.n<5||!CHAMPS[c].roles.includes(role)) return; if(ps.n>=40&&(metaInfo(c,role).pres||0)>=2) cands.add(c);
      else if(theirs.some(t=>{ const q=synVal(cfg,c,role,t.name,t.flex?null:t.role); return q&&q.v>=1.5; })) cands.add(c); });
    if(mine) CHAMP_NAMES.forEach(c=>{ if(CHAMPS[c].roles.includes(role)){ const w=laneWR(I,c,mine.name,role); if(w!=null&&w>=54) cands.add(c); } });
    if(mine&&pl) vsAgainst(pl,mine.name).forEach(x=>{ if(x.g>=2) cands.add(x.c); });
    (series&&series.games||[]).forEach(g=>(g.actions||[]).forEach((a,k)=>{ if(a&&a.name&&STEPS[k][0]==="ban"&&STEPS[k][1]!==g.side&&CHAMPS[a.name]&&CHAMPS[a.name].roles.includes(role)) cands.add(a.name); }));
    draft.actions.forEach((a,k)=>{ if(a&&a.name&&STEPS[k][0]==="ban"&&STEPS[k][1]===them) CHAMP_NAMES.forEach(c=>{ if(CHAMPS[c].roles.includes(role)){ const w=laneWR(I,a.name,c,role); if(w!=null&&w>=52) cands.add(c); } }); });
    // Lecture de leurs bans : bannir les counters d'un champion = le préparer ; un champion qu'ils bannissaient dans une game précédente et qu'ils laissent ouvert = pick prévu
    const myBans=draft.actions.map((a,k)=>a&&a.name&&STEPS[k][0]==="ban"&&STEPS[k][1]===them?{name:a.name,k}:null).filter(Boolean);
    const past=[]; (series&&series.games||[]).forEach((g,gi)=>(g.actions||[]).forEach((a,k)=>{ if(a&&a.name&&STEPS[k][0]==="ban"&&STEPS[k][1]!==g.side) past.push({name:a.name,g:gi+1,side:g.side==="B"?"R":"B"}); }));
    // un ban sur un de NOS conforts (tiers S/A) vise surtout nos joueurs : il compte peu comme signal de leur plan
    // un ban sur un champion que NOUS jouons (tiers S/A, ou joué en solo Q par un de nos joueurs à ce rôle) nous vise : ce n'est pas un signal de leur plan
    const ourSA=n=>ROLES.some(r=>{ if(!CHAMPS[n]||!CHAMPS[n].roles.includes(r)) return false; const t=tierFor(cfg,lineup[r],r,n); const sq=(typeof OUR_SQ!=="undefined"&&OUR_SQ[lineup[r]]||{})[n]; return t==="S"||t==="A"||t==="B"||(sq&&sq.g>=10); });
    const intentOf=c=>{ let v=0; const why=[]; const ctr=myBans.filter(b=>{ if(ourSA(b.name)) return false; const w=laneWR(I,b.name,c,role); return w!=null&&w>=54; });
      if(ctr.length&&(pool[c]||metaInfo(c,role).pres>=6)){ v+=Math.min(0.4,ctr.reduce((t,b)=>t+(b.k>=12?0.2:0.15),0)); why.push(`Ils ont banni ${ctr.length>1?"ses counters":"son counter"} ${ctr.map(b=>b.name).join(", ")} : ils le préparent`); }
      const sa=ourSA(c), pc=pool[c]?pool[c].com:0; const pb=sa&&!pc?[]:past.filter(x=>x.name===c);
      if(pb.length&&!myBans.some(b=>b.name===c)){ const flip=pb.some(x=>x.side!==them)&&them==="B"; v+=flip?0.7:0.4;
        why.push(flip?`Banni par eux en G${pb.map(x=>x.g).join(", G")} (côté rouge), laissé ouvert côté bleu : first pick prévu`:`Banni par eux en G${pb.map(x=>x.g).join(", G")}, laissé ouvert cette fois : ils comptent le jouer`); }
      if(sa&&pb.length) v*=pc; // aussi un de nos conforts : signal pondéré par son attachement au champion
      return {v:Math.min(1,v), why}; };
    // Score = 60 % pool (son op.gg solo Q) + 40 % réflexion : counter de nos picks, synergie avec les leurs, méta, mécaniques qui nous punissent
    const ourObjs=ours.map(o=>({name:o.name,role:o.flex?null:o.role}));
    // rôle réaliste : dans le pool du joueur à ce rôle, ou vraiment joué à ce rôle (rôle principal, ou présence nette en Diamant+) — pas Zac top ni Zac support
    // sans adversaire scouté à ce rôle : on raisonne « équipe pro » (champion déjà joué en pro à ce rôle, ou très présent en Diamant+), pas « solo Q »
    const realRole=c=>{ if(pool[c]&&pool[c].g>=5) return true; const m=metaInfo(c,role), pr=m.pres||0; if(m.off) return false; if(!pl){ const ps=PRO_SLOT[c+"|"+role]; return pr>=2&&((ps&&ps.n>=2)||(pr>=10&&CHAMPS[c].roles[0]===role)); } return CHAMPS[c].roles[0]===role?pr>=1.5:pr>=5; };
    const list=[...cands].filter(c=>!un.has(c)&&CHAMPS[c]&&CHAMPS[c].roles.includes(role)&&realRole(c)).map(c=>{
      const m=metaInfo(c,role), why=[]; let ctxv, cw=null;
      if(mine){ cw=laneWR(I,c,mine.name,role); ctxv=cw==null?0.5:clamp01(0.5+(cw-50)/12); if(cw!=null&&cw>=51) why.push(`Counter de votre ${mine.name} (${cw} %)`); }
      else if(them==="R"&&theirs.length>=3){ ctxv=0.5; } // rouge en picks 4-5 : dernier pick, il contre-pick → blind sans objet
      else { const bi=blindInfo(cfg,c,role); ctxv=bi.v; if(bi.badge==="B") why.push("Blindable"); }
      let syn=0, synW=null; theirs.forEach(t=>{ const q=synVal(cfg,c,role,t.name,t.flex?null:t.role); if(q&&q.v>syn){ syn=q.v; synW=t.name; } });
      if(syn>=2) why.push(`Synergie avec leur ${synW} (+${syn} %)`);
      const td=traitDanger(c,ourObjs); why.push(...td.why);
      const cx=crossEdge(c,role,ourObjs), cxH=cx.hits.filter(h=>h.v>=1); if(cxH.length&&cx.v>0) why.push("Gêne notre "+cxH.slice(0,2).map(h=>`${h.name} (+${String(h.v).replace(".",",")})`).join(", "));
      const reason=clamp01(0.35*ctxv+0.2*clamp01(0.5+syn/8)+0.2*m.v+0.25*td.v+0.04*cx.v);
      const p=pool[c]; let poolV;
      if(p){ poolV=p.com; why.unshift(`${pl.name.split("#")[0]} : ${p.g} g.${p.wr!=null?` (${p.wr} %)`:""}`); }
      else { const pr=PRO[c], pop=Math.max(clamp01((m.pres||0)/25), pr?clamp01((pr.p+pr.b)/400):0); // populaire en solo Q ou en pro
        // hors de son pool : pris en compte légèrement, surtout en fin de draft (picks 4-5) et s'il casse notre compo
        const late=theirs.length>=3, tdv=traitDanger(c,ourObjs).v;
        const psr=PRO_SLOT[c+"|"+role], proR=psr?clamp01(psr.n/80):0; poolV=pl?(late?0.15+0.25*tdv:0.05)*pop:0.5*Math.max(m.v,0.35+0.5*proR); // sans scouting : équipe pro → la présence pro au rôle compte autant que la méta solo Q
        if(pl&&late&&tdv>=0.4&&pop>=0.3) why.push("Hors de son pool, mais punit votre compo"); else if(pl&&pop>=0.5) why.push("Hors de son pool"); }
      const it=intentOf(c); if(it.why.length) why.unshift(...it.why);
      // Ce qu'il joue d'habitude contre notre laner (solo Q) : un pick qu'il connaît dans ce matchup remonte
      let hab=0; const hv=mine?vsHabit(pl,c,mine.name):null;
      if(hv&&hv.g>=2){ hab=Math.min(1,hv.g/6)*(0.6+0.4*clamp01((hv.wr-35)/30)); why.unshift(`Contre votre ${mine.name} en solo Q : ${hv.g} games (${hv.wr} %)`); }
      // Counter direct de notre laner déjà pické : fort signal de ce qu'il va sortir en réponse
      const ctrB=cw!=null&&cw>50?0.5*clamp01((cw-50)/4):0;
      // Équilibre des dégâts de LEUR compo projetée (leurs picks + lui + profil moyen des conforts encore dispos des autres rôles ouverts) :
      // un pick qui les laisserait presque tout physique ou tout magique est peu probable (on n'aurait qu'à acheter armure / résistance magique)
      let lockM=1; if(theirs.length>=2){ const add=(o,ap)=>{ ap[0]+=o.m*o.w; ap[1]+=(1-o.m-o.t)*o.w; };
        const ap=[0,0]; theirs.forEach(t=>add(dmgOf(t.name,t.flex?null:t.role),ap)); add(dmgOf(c,role),ap);
        open.filter(r=>r!==role).forEach(r=>{ const q=P.find(x=>x.role===r); const L=q?q.list.filter(x=>x.g>=10&&CHAMPS[x.c]&&CHAMPS[x.c].roles.includes(r)&&!un.has(x.c)).slice(0,4):[]; if(!L.length){ ap[0]+=0.4; ap[1]+=0.4; return; } const e=[0,0]; L.forEach(x=>add(dmgOf(x.c,r),e)); ap[0]+=e[0]/L.length; ap[1]+=e[1]/L.length; });
        const sh=ap[0]/Math.max(0.01,ap[0]+ap[1]); if(sh<0.25||sh>0.75){ lockM=0.45; why.push(`Peu probable : leur compo serait presque toute ${sh<0.25?"physique":"magique"} (${Math.round(100*(sh<0.25?1-sh:sh))} %), facile à contrer en items`); } }
      const s=(0.6*poolV+0.4*reason+0.45*it.v+0.4*hab+ctrB*(p?1:pl?0.15:0.5))*lockM*(pl?(p?(p.g>=5?1:0.6):0.25):1); // joueur scouté : 0 game → quasi jamais, 1-4 → rare
      // Cercle rouge : bat notre pick du même poste, déjà fait. Les gênes sur d'autres postes restent dans le calcul et au survol (Bastien, 26/12)
      const danger=cw!=null&&cw>=52;
      return {name:c, s, why, cw, lockM, mine:mine?mine.name:null, inPool:!!p, pg:p?p.g:0, scouted:!!pl, pname:pl?pl.name.split("#")[0]:"", intent:it.v, habit:hab, danger};
    }).sort((a,b)=>b.s-a.s);
    return {role, player:pl?pl.name.split("#")[0]:null, list};
  });
}
// ---- Idées de picks pendant la phase de bans 1 : first pick (bleu) ou duo R1-R2 (rouge) ----
function pickIdeas(cfg,series,draft,lineup,n=6){
  const r=recommendPicks(cfg,series,draft,lineup,5), flat=[];
  Object.keys(r).forEach(role=>r[role].list.forEach(x=>flat.push(x)));
  if(draft.side!=="R"||draft.actions[7]){ const seen={}; return {kind:"B", list:flat.sort((a,b)=>b.score-a.score||b.x-a.x).filter(x=>!seen[x.name]&&(seen[x.name]=1)).slice(0,n)}; } // ordre strict du score
  // Paires R1-R2 (v4.31) : nos champions S-A-B ; la valeur d'une paire = moyenne des deux ordres de « A, puis B une fois A pris ». Rien ne se joue entre R1 et R2 : la note de B est celle qu'il aura
  const ok=x=>!x.offpool&&["S","A","B"].includes(x.tier), k=draft.actions.findIndex((a,i)=>!a&&STEPS[i][0]==="pick"&&STEPS[i][1]==="R");
  const top=(q,m)=>Object.keys(q).flatMap(role=>q[role].list.filter(ok).slice(0,m).map(x=>({...x,role}))).sort((a,b)=>b.x-a.x);
  const F=top(r,5).slice(0,9), next=F.map(a=>top(recommendPicks(cfg,series,{...draft,actions:draft.actions.map((x,i)=>i===k?{name:a.name,role:a.role,flex:false}:x)},lineup,5),5));
  const at=(L,x)=>L.findIndex(y=>y.name===x.name&&y.role===x.role), out=[];
  F.forEach((a,i)=>F.forEach((b,j)=>{ if(j<=i||a.role===b.role||a.name===b.name) return; const p=at(next[i],b), q=at(next[j],a); if(p<0||q<0||p>4||q>4) return; // chacun reste dans nos 5 meilleurs picks une fois l'autre pris
    const B2=next[i][p]; out.push({a,b:B2,roles:[a.role,b.role],score:Math.round((a.score+B2.score)/2),raw:(a.x+B2.x+b.x+next[j][q].x)/2}); }));
  const used={}, res=[]; out.sort((p,q)=>q.raw-p.raw);
  for(const x of out){ if(res.length>=n) break; if((used[x.a.name]||0)>=2||(used[x.b.name]||0)>=2) continue; used[x.a.name]=(used[x.a.name]||0)+1; used[x.b.name]=(used[x.b.name]||0)+1; res.push(x); }
  return {kind:"R", list:res};
}

// ---- Préparation des bans (solo Q adverse, multi-op.gg) ----
// prep.players = [{name, rank, role?, champs:[[champion, games, wr], ...]}]
function inferRole(champs){
  const sc={}; champs.forEach(([c,g])=>{ const ch=CHAMPS[findChamp(c)]; if(ch) sc[ch.roles[0]]=(sc[ch.roles[0]]||0)+g; });
  return Object.keys(sc).sort((a,b)=>sc[b]-sc[a])[0]||"M";
}
function roleShares(champs){ const sc={}; let t=0; champs.forEach(([c,g])=>{ const ch=CHAMPS[findChamp(c)]; if(ch){ sc[ch.roles[0]]=(sc[ch.roles[0]]||0)+g; t+=g; } }); ROLES.forEach(r=>sc[r]=t?(sc[r]||0)/t:0); return sc; }
function permutations(a){ if(a.length<=1) return [a]; const o=[]; a.forEach((x,i)=>permutations(a.slice(0,i).concat(a.slice(i+1))).forEach(p=>o.push([x,...p]))); return o; }
// Habitudes en solo Q contre un champion précis (détail « vs » d'op.gg : leur champion → [adversaire de lane, games, WR])
function vsHabit(pl,c,opp){ if(!pl||!pl.vs) return null; let best=null;
  for(const k in pl.vs){ if(findChamp(k)!==c) continue; (pl.vs[k]||[]).forEach(([o,g,wr])=>{ if(findChamp(o)===opp&&(!best||g>best.g)) best={g:+g,wr:+wr}; }); }
  return best; }
function vsAgainst(pl,opp){ const out=[]; if(!pl||!pl.vs) return out;
  for(const k in pl.vs){ const c=findChamp(k); (pl.vs[k]||[]).forEach(([o,g,wr])=>{ if(c&&findChamp(o)===opp) out.push({c,g:+g,wr:+wr}); }); }
  return out.sort((a,b)=>b.g-a.g); }
function prepPlayers(prep){
  const L=(prep&&prep.players||[]).map(p=>{ const champs=(p.champs||[]).map(([c,g,wr,kda])=>({c:findChamp(c),g:+g,wr:wr==null?null:+wr,kda:kda==null?null:+kda})).filter(x=>x.c).sort((a,b)=>b.g-a.g);
    return {...p, role:p.role||inferRole(champs.map(x=>[x.c,x.g])), list:champs, _sh:roleShares(champs.map(x=>[x.c,x.g]))}; });
  // 5 joueurs sans rôle imposé : un rôle chacun, la répartition qui colle le mieux à leurs champions
  if(L.length===5&&!L.some(p=>p.role&&(prep.players.find(q=>q.name===p.name)||{}).role)){
    let best=null,bv=-1; permutations(ROLES).forEach(perm=>{ const v=perm.reduce((s,r,i)=>s+L[i]._sh[r],0); if(v>bv){ bv=v; best=perm; } });
    if(best) L.forEach((p,i)=>p.role=best[i]);
  }
  // On ne garde que les champions jouables au rôle du joueur (ex. les supports d'un mid qui joue aussi support)
  L.forEach(p=>{ p.all=p.list; const f=p.list.filter(x=>CHAMPS[x.c]&&CHAMPS[x.c].roles.includes(p.role)); if(f.length) p.list=f; }); // dès 1 champion à son rôle : un Nautilus support ne devient pas une menace mid
  return L;
}
// Rang op.gg -> valeur numérique (Diamant 4 0 LP = 2400, Maître 0 LP = 2800)
function rankValue(r){
  const t=normName(r||""); const lp=+((String(r||"").replace(/(\d)[,.\u202f ](\d{3})/g,"$1$2").match(/(\d+)\s*LP/i)||[])[1]||0);
  if(/challenger|grandmaitre|grandmaster|maitre|master/.test(t)) return 2800+lp;
  const tiers=[["fer",0],["iron",0],["bronze",400],["argent",800],["silver",800],["or",1200],["gold",1200],["platine",1600],["platinum",1600],["emeraude",2000],["emerald",2000],["diamant",2400],["diamond",2400]];
  const f=tiers.find(([k])=>t.startsWith(k)); if(!f) return null;
  const div=+((String(r).match(/\b([1-4])\b/)||[])[1]||4); return f[1]+(4-div)*100+lp;
}
// Joueur le plus fort en face, dans l'ordre demandé :
// 1) LP actuels et pic nettement au-dessus (> 100 LP d'écart) ; 2) sinon efficacité : WR élevé en peu de games ;
// 3) sinon pool le plus méta + KDA moyen.
function playerStrength(p){
  const cur=rankValue(p.rank), pk=rankValue(p.peak)||cur, lp=cur==null?null:Math.round(0.7*cur+0.3*Math.max(cur,pk||0));
  const g=(p.w||0)+(p.l||0), wr=g?100*p.w/g:(p.wr||null);
  const eff=g&&wr!=null?((wr*g+50*30)/(g+30)-50)+10*Math.log2(300/Math.max(40,g)):0;
  const L=(p.list||[]).slice(0,8), tot=L.reduce((s,x)=>s+x.g,0)||1;
  const meta=L.reduce((s,x)=>s+x.g/tot*metaInfo(x.c,p.role).v,0);
  const kL=L.filter(x=>x.kda!=null), kda=p.kda||(kL.length?kL.reduce((s,x)=>s+x.kda*x.g,0)/kL.reduce((s,x)=>s+x.g,0):null);
  return {lp, cur, peak:pk, games:g||null, wr:wr==null?null:Math.round(wr), eff, meta, kda, s3:meta*10+(kda||2.5)*3};
}
function rankPlayers(P){
  const S=P.map(p=>({p,s:playerStrength(p)}));
  const why=(a,b)=>{ if(a.s.lp!=null&&b.s.lp!=null&&Math.abs(a.s.lp-b.s.lp)>100) return {k:1,d:a.s.lp-b.s.lp};
    if(Math.abs(a.s.eff-b.s.eff)>=5) return {k:2,d:a.s.eff-b.s.eff}; return {k:3,d:a.s.s3-b.s.s3}; };
  S.sort((a,b)=>-why(a,b).d);
  S.forEach((x,i)=>{ x.rank=i+1; const o=S[i===0?1:0]; if(!o){ x.reason=""; return; } const w=why(x,o), n=o.p.name.split("#")[0];
    x.reason=w.k===1?(i===0?`LP et pic nettement au-dessus (${Math.round(x.s.lp-o.s.lp)} pts de plus que ${n})`:"")
      :w.k===2?(i===0?`LP proches de ${n} : meilleur rendement (${x.s.wr} % en ${x.s.games} games contre ${o.s.wr} % en ${o.s.games})`:"")
      :(i===0?`LP et rendement proches de ${n} : pool plus méta${x.s.kda?` et KDA ${x.s.kda.toFixed(2)}`:""}`:""); });
  return S;
}
// Nos counters possibles : champions du pool de notre joueur à ce rôle qui battent c sur ce rôle
function ourCounters(cfg,c,role,lineup){
  if(!lineup||!lineup[role]) return []; const pid=lineup[role], I=ctrIndex(cfg); const out=[];
  poolOf(cfg,pid,role).forEach(x=>{ const t=tierFor(cfg,pid,role,x); const sq=(OUR_SQ[pid]||{})[x]; if(!(t==="S"||t==="A"||(sq&&sq.g>=30))) return;
    const m=ctrGet(I,x,c,role); if(m&&m[2]>=52) out.push({player:pid,champ:x,wr:m[2]}); });
  return out.sort((a,b)=>b.wr-a.wr).slice(0,4);
}
// Choix d'équipe (05/12) : les enchanteurs ne valent pas un ban (on a des réponses en lane et en teamfight) ; un champion jamais vu en pro perd un peu
const ENCHANTERS=new Set(["Janna","Karma","Nami","Lulu","Milio","Seraphine","Sona","Soraka","Yuumi","Renata Glasc","Senna","Zilean","Taric","Bard","Ivern"]);
function banMod(c){ const pr=PRO[c]; const noPro=!pr||((pr.p||0)+(pr.b||0))===0; return {k:(ENCHANTERS.has(c)?0.55:1)*(noPro?0.92:1), ench:ENCHANTERS.has(c), noPro}; }
function banPlan(cfg,prep,lineup,un,tb){
  const out=[]; const PP=prepPlayers(prep);
  const R={}; rankPlayers(PP).forEach(x=>R[x.p.name]=x);
  PP.forEach(pl=>{
    const list=pl.list; if(!list.length) return;
    const total=list.reduce((s,x)=>s+x.g,0)||1, second=list[1];
    list.forEach((x,i)=>{
      const why=[], tags=[]; const share=x.g/total;
      const wrS=x.wr==null?0.5:((x.wr/100)*x.g+0.5*20)/(x.g+20);
      const perf=clamp01((wrS-0.45)/0.12), kd=x.kda==null?0.5:clamp01((x.kda-1.8)/2.2);
      // Un ban vise d'abord un vrai confort du compte (volume + rendement) ; la force sur le patch ne compte que s'il sait le jouer
      const vol=Math.min(1.25,Math.log1p(x.g)/Math.log1p(120)); // au-delà de 120 games, un OTP extrême (800 games) pèse encore un peu plus
      const comfort=vol*(0.55+0.3*perf+0.15*kd)*(0.6+0.4*Math.min(1,share/0.2)); // part de ses games : un 4e champion pèse moins qu'un main
      // Bans 1-3 : on tâte le terrain → uniquement l'affinité du compte avec le champion (pas la méta)
      let s=comfort;
      // Raisons courtes, chacune appuyée par une stat
      const st=`${x.g} games${x.wr!=null?`, ${x.wr} %`:""}`;
      if(i===0 && x.g>=25 && second && x.g>=2.5*Math.max(1,second.g)){ s+=0.25; tags.push("One-trick"); why.push(`One-trick (${st})`); }
      else if(i===0){ tags.push("Main"); why.push(`Son main (${st})`); }
      else why.push(`Confort n°${i+1} (${st})`);
      if(x.g>=20&&x.wr!=null&&x.wr<48) why.push(`Beaucoup joué mais seulement ${x.wr} % de victoires`);
      if(PRO[x.c]&&PRO[x.c].b>=100) why.push(`Très banni en pro (${PRO[x.c].b} bans)`);
      // Ses résultats contre NOS conforts S/A à ce rôle (matchups relevés sur son op.gg) : s'il les bat souvent, le ban vaut plus
      const ourRole=lineup&&lineup[pl.role], beats=((pl.vs||{})[x.c]||[]).map(([o,g,w])=>[findChamp(o),g,w]).filter(([o,g,w])=>o&&!(un&&un.has(o))&&g>=15&&w>=58&&["S","A"].includes(tierFor(cfg,ourRole,pl.role,o)));
      if(beats.length){ s+=Math.min(0.3,0.12*beats.length); why.unshift(`Bat nos conforts : ${beats.slice(0,3).map(([o])=>o).join(", ")}`); tags.push("Bat nos conforts"); }
      const rk=R[pl.name]?R[pl.name].rank:3; s+=[0.12,0.06,0.02,0,-0.04][rk-1]*vol;
      if(rk===1) tags.push("Meilleur joueur");
      // Notre équipe compte aussi : si notre joueur a un vrai counter qu'il maîtrise (et encore dispo), ce confort adverse est moins prioritaire
      const ocAll=ourCounters(cfg,x.c,pl.role,lineup), oc=ocAll.filter(o=>!(un&&un.has(o.champ)));
      // Lecture de leurs bans : s'ils bannissent notre counter de ce champion, ils préparent sans doute ce pick → il remonte
      const hit=tb?ocAll.filter(o=>tb.has(o.champ)):[];
      if(hit.length){ /* s'ils bannissent un de nos conforts S/A, c'est surtout pour nous gêner : signal faible */
        const k=Math.max(...hit.map(o=>{ const t=tierFor(cfg,o.player,pl.role,o.champ); return clamp01((o.wr-51)/5)*affinity(cfg,o.player,pl.role,o.champ).v*(t==="S"||t==="A"?0.35:1); }));
        if(k>=0.12){ s=s*(1+0.5*k)+0.12*k; why.unshift(`⚠ Ils ont banni ${hit.map(o=>o.champ).join(", ")}, notre counter : pick probable`); tags.unshift("Préparé par leurs bans"); } }
      if(oc.length){ const k=Math.max(...oc.map(o=>clamp01((o.wr-51)/5)*affinity(cfg,o.player,pl.role,o.champ).v));
        if(k>0.05){ s*=1-0.3*k*[0.4,0.7,1,1,1][rk-1]; /* le meilleur joueur adverse joue mieux autour d’un counter */ const best=oc.slice().sort((a,b)=>{ const ta=tierFor(cfg,a.player,pl.role,a.champ)==="S"?1:0, tb2=tierFor(cfg,b.player,pl.role,b.champ)==="S"?1:0; return tb2-ta||b.wr-a.wr; }).slice(0,2);
          tags.push(`Contrable par nous : ${best.map(o=>o.champ).join(", ")}`); } }
      { const bm=banMod(x.c); s*=bm.k; if(bm.ench) why.push("Enchanteur : on a les réponses, ban peu rentable"); }
      out.push({name:x.c, top3:list.filter(y=>CHAMPS[y.c]&&CHAMPS[y.c].roles.includes(pl.role)).slice(0,3).some(y=>y.c===x.c), player:pl.name||"", role:pl.role, score:Math.round(100*Math.max(0,s)) /* pas de plafond : vrai ordre de priorité */, why, tags, counters:oc});
    });
  });
  // Croisement des profils : un champion joué par plusieurs de leurs joueurs (flex, ex. Vladimir top + mid) → bannir vaut plus, et on ne peut pas savoir sur quel rôle il sortira
  const by={}; out.forEach(x=>{ (by[x.name]=by[x.name]||[]).push(x); });
  const best={}; Object.entries(by).forEach(([c,L])=>{ L.sort((a,b)=>b.score-a.score); const b=L[0];
    const sec=L.slice(1).filter(x=>x.player!==b.player&&x.score>=25);
    if(sec.length){ const add=Math.round(sec.reduce((s,x)=>s+x.score*(x.top3?0.8:0.35),0)); b.score=b.score+add;
      b.why.unshift(`${sec.some(x=>x.top3)?"Confort de deux joueurs":"Flex"} : ${[b,...sec].map(x=>ROLE_NAMES[(CHAMPS[c]&&!CHAMPS[c].roles.includes(x.role))?CHAMPS[c].roles[0]:x.role].toLowerCase()).join(" + ")}`); b.tags.unshift("Flex"); }
    best[c]=b; });
  // Réflexion globale : pas de quota par joueur ; si un joueur domine avec deux gros conforts, ses deux champions passent devant
  const sorted=Object.values(best).sort((a,b)=>b.score-a.score); sorted.forEach(x=>x.prio=x.score);
  return sorted;
}
// Bans : phase 1 = préparation + bans des pros ; phase 2 = counters encore pickables, faiblesses de notre compo, conforts adverses
function weaknesses(names){
  if(!names.length) return [];
  const p=compProfile(names).p, n=names.length, out=[];
  if(p.peel<0.8*n) out.push("peel"); if(p.engage<0.9*n) out.push("engage"); if(p.early<1.2*n) out.push("early"); if(p.scaling<1.2*n) out.push("scaling");
  return out;
}
// Postes où un champion est vraiment joué : 10 % de ses games ou plus, en solo Q ou chez les pros (Lucian : ADC seulement ; Jayce : top et jungle, mid 7 %). Sert aux bans
const _rr={}; function realRoles(c){ if(_rr[c]) return _rr[c]; const sq=r=>{ const o=(OPGG[c]||{})[r]; return o?(o.m||o.e)[1]:0; }, pn=r=>(PRO_SLOT[c+"|"+r]||{n:0}).n, sum=f=>ROLES.reduce((t,r)=>t+f(r),0), S=sum(sq), P=sum(pn);
  const L=ROLES.filter(r=>(S&&sq(r)/S>=0.1)||(P>=15&&pn(r)/P>=0.1)); return _rr[c]=L.length?L:[CHAMPS[c].roles[0]]; }
// ---- Rôles d'une équipe (v3.31) : on compare toutes les répartitions possibles des picks sur les 5 postes, jamais deux champions au même poste ----
// Part des games d'un champion à chaque poste : moitié solo Q, moitié pros (dès 15 games pro)
const _rs={}; function roleShare(c){ if(_rs[c]) return _rs[c]; const sq=r=>{ const o=(OPGG[c]||{})[r]; return o?(o.m||o.e)[1]:0; }, pn=r=>(PRO_SLOT[c+"|"+r]||{n:0}).n, sum=f=>ROLES.reduce((t,r)=>t+f(r),0), S=sum(sq), P=sum(pn), o={};
  ROLES.forEach(r=>{ const a=S?sq(r)/S:null, b=P>=15?pn(r)/P:null; o[r]=a!=null&&b!=null?(a+b)/2:a!=null?a:b!=null?b:CHAMPS[c]&&CHAMPS[c].roles.includes(r)?1/CHAMPS[c].roles.length:0; }); return _rs[c]=o; }
// Poids d'un champion à un poste. Joueurs connus : leurs games pèsent vite plus lourd que la moyenne (10 games « moyennes » contre les siennes, ramenées à 300)
function roleWeight(c,r,P){ const sh=roleShare(c)[r]||0, C=CHAMPS[c], base=10*sh+(C&&C.roles.includes(r)?0.15:0)+0.02; const p=(P||[]).find(q=>q.role===r); if(!p) return base;
  const L=p.all||p.list||[], x=L.find(y=>y.c===c), tot=Math.max(100,(p.w||0)+(p.l||0)||L.reduce((t,y)=>t+y.g,0)); return base+(x?x.g*300/tot*Math.min(1,sh/0.1):0); }
// picks : [{name, role, lock}], w(c,r) = poids. Renvoie la meilleure répartition et la probabilité de chaque poste pour chaque pick.
function solveRoles(picks,w){ const n=picks.length, W=picks.map(a=>{ const o={}; ROLES.forEach(r=>o[r]=a.lock?(a.role===r?1:1e-9):w(a.name,r)); return o; }), M=picks.map(()=>({T:0,J:0,M:0,A:0,S:0})); let tot=0, best=null;
  const go=(i,used,v,cur)=>{ if(i===n){ tot+=v; cur.forEach((r,k)=>M[k][r]+=v); if(!best||v>best.v) best={v,cur:cur.slice()}; return; }
    ROLES.forEach(r=>{ if(!used.includes(r)) go(i+1,used+r,v*W[i][r],[...cur,r]); }); }; if(n&&n<=5) go(0,"",1,[]);
  return {roles:best?best.cur:[], p:M.map(m=>{ ROLES.forEach(r=>m[r]=tot?m[r]/tot:0); return m; })}; }
const FLEX_SURE=0.9; // mesuré sur 170 équipes de nos games : à 90 % ou plus, 99 % de rôles justes ; entre 80 et 90 %, 65 % seulement. Au-dessus : rôle affiché comme acquis ; en dessous : « flex » avec ses pourcentages, jusqu'au 5e pick
// Nos champions qu'il contre (nos picks, sinon nos S/A encore disponibles), seulement aux postes que l'adversaire peut encore pick
function banHits(cfg,c,open,ours,lineup,un){ const I=ctrIndex(cfg), H=[]; realRoles(c).filter(r=>open.includes(r)).forEach(r=>{ const p=ours.find(o=>!o.flex&&o.role===r);
    (p?[p.name]:CHAMP_NAMES.filter(o=>!un.has(o)&&CHAMPS[o].roles.includes(r)&&["S","A"].includes(tierFor(cfg,lineup[r],r,o)))).forEach(o=>{ const g=o!==c&&ctrGet(I,c,o,r); if(g&&g[2]>=51) H.push([o,g[2],r]); }); });
  return H.sort((a,b)=>b[1]-a[1]); }
const hitsWhy=(H,one)=>`Contre nos ${H.slice(0,3).map(h=>`${h[0]}${one?"":" "+(h[2]==="A"?"ADC":ROLE_NAMES[h[2]].toLowerCase())} (${Math.round((100-h[1])*10)/10} % pour nous)`).join(", ")}`;
// ---- Bans (v4.24) : ce que leur pick attendu à un poste perd si on retire ce champion ----
// gain = chance qu'il sorte × (menace − ce qu'il jouerait à la place). Poids mesurés sur 12 781 games pro : duel 0,8 par point, duel entre postes 0,45, synergie 0,5
const BAN_META=1, BAN_OWN=1.5, LV_K=2.5; // choix, non mesurés
const PRO_LOW={"Zac":58,"Twitch":40,"Talon":17,"Brand":55,"Sona":38,"Riven":39,"Zilean":45,"Kassadin":52,"Samira":49,"Shaco":18,"Illaoi":44,"Urgot":52,"Janna":29,"Rengar":30,"Udyr":57,"Fizz":16,"Vel'Koz":49,"Rammus":10,"Karthus":29,"Malzahar":55,"Taric":35,"Akshan":8,"Nunu & Willump":20,"Kayle":46,"Singed":30,"Bel'Veth":18,"Quinn":10,"Fiddlesticks":17,"Tryndamere":38,"Briar":9,"Master Yi":11,"Warwick":12,"Teemo":4,"Kayn":36,"Nilah":9,"Heimerdinger":11,"Katarina":15,"Evelynn":2}; // champions à moins de 60 games pro en 2026
function banValue(cfg,series,draft,prep,lineup,n=24){
  const us=draft.side, them=us==="B"?"R":"B", ours=teamPicks(draft,us), theirs=teamPicks(draft,them), un=unavailable(series,draft), I=ctrIndex(cfg);
  const E=enemyCandidates(cfg,series,draft,prep,lineup), P=prepPlayers(prep), oursO=ours.map(o=>({name:o.name,role:o.flex?null:o.role})), out=[], f1=x=>(Math.round(x*10)/10).toString().replace(".",",");
  // poste encore ouvert : 1, moins la chance qu'un de leurs flex l'occupe déjà
  const open=r=>theirs.reduce((t,a)=>t*(1-(a.flex&&a.p?a.p[r]||0:a.role===r?1:0)),1);
  // Niveau du joueur visé (v4.26, Bastien : un quart à un tiers de la décision ; vrai OTP moins bien classé : rien à perdre). LP et pic comparés à la moyenne de leur équipe : ×LV_K à +400 LP, ÷LV_K à −400 (choix, non mesuré)
  const LP=P.map(p=>playerStrength(p).lp).filter(x=>x!=null), lpM=LP.reduce((t,x)=>t+x,0)/(LP.length||1);
  const lvK=(pl,sh)=>{ const lp=pl&&playerStrength(pl).lp; if(lp==null) return 1; const d=Math.max(-1,Math.min(1,(lp-lpM)/400)); return LV_K**(d<0?d*(1-Math.min(1,sh/0.5)):d); };
  const known=theirs.map(t=>({name:t.name,role:t.flex?null:t.role})), dmgShare=(c,r)=>{ // part d'AP dans le meilleur des cas pour eux (Bastien, 25/12) : à chaque autre poste ouvert, le pick de leurs 6 plus probables qui équilibre le mieux
    const far=k=>Math.abs(k-0.475), sh=X=>{ const D=teamDmg(X); return D.ap+D.ad?D.ap/(D.ap+D.ad):0.5; }; let best=null;
    const go=(X,Q)=>{ if(!Q.length){ const k=sh(X); if(!best||far(k)<far(best.k)) best={k,by:X.slice(known.length+1).map(y=>y.name)}; return; } const L=inPool(Q[0]).filter(y=>!X.some(z=>z.name===y.name)).slice(0,6); if(!L.length) return go(X,Q.slice(1)); L.forEach(y=>go(X.concat([{name:y.name,role:Q[0].role}]),Q.slice(1))); };
    go(known.concat([{name:c,role:r}]),E.filter(Q=>Q.role!==r)); return best; },
    antiOK=S=>ROLES.some(r=>!ours.some(o=>o.role===r)&&poolOf(cfg,lineup[r],r).some(b=>S.has(b)&&!un.has(b)&&["S","A","B"].includes(tierFor(cfg,lineup[r],r,b)))), aAP=antiOK(ANTI_AP), aAD=antiOK(ANTI_AD);
  E.forEach(R=>{ const r=R.role, pl=P.find(p=>p.role===r), mine=ours.find(o=>!o.flex&&o.role===r), all=pl?(pl.all||pl.list):[], tot=all.reduce((t,x)=>t+x.g,0), avg=tot?all.reduce((t,x)=>t+x.g*(x.wr==null?50:x.wr),0)/tot:50;
    const pool=mine?[]:poolOf(cfg,lineup[r],r).filter(b=>!un.has(b)&&["S","A","B"].includes(tierFor(cfg,lineup[r],r,b)));
    const L=R.list.map(x=>{ const c=x.name, m=metaInfo(c,r), ps=PRO_SLOT[c+"|"+r], pop=(m.off?0:(m.pres||0)/15)+(ps?ps.n/60:0)+0.05, /* avec fiche : prédiction × racine des games */ w=pl?x.s*Math.sqrt(x.pg+1):pop*x.s;
      const T=[]; // [points, argument]
      if(mine){ const q=laneWR(I,c,mine.name,r); if(q!=null) T.push([0.8*(q-50),`${q>=50?"Bat":"Perd contre"} notre ${mine.name} : ${f1(q)} %`]); }
      else { const A=pool.filter(b=>b!==c).map(b=>[b,laneWR(I,b,c,r)]).filter(y=>y[1]!=null).sort((a,b)=>b[1]-a[1]);
        if(A.length>=2){ const best=(A[0][1]+A[1][1])/2, mean=A.reduce((t,y)=>t+y[1],0)/A.length, k=us==="R"?1:0.5; /* rouge : on répond en dernier ; bleu : une fois sur deux */ T.push([-0.8*(k*best+(1-k)*mean-51),`Notre meilleure réponse : ${A[0][0]} ${f1(A[0][1])} %`]); } }
      const cx=crossEdge(c,r,oursO); if(cx.v) T.push([0.45*cx.v,cx.v>0?`Gêne notre ${cx.hits.filter(h=>h.v>0).slice(0,2).map(h=>h.name).join(" et ")}`:`Craint notre ${cx.hits.filter(h=>h.v<0).slice(0,2).map(h=>h.name).join(" et ")}`]);
      theirs.forEach(t=>{ if(t.flex||!["AS","JM","JS"].includes([r,t.role].sort().join(""))) return; const q=synVal(cfg,c,r,t.name,t.role); if(q&&q.v) T.push([0.5*q.v,`${q.v>0?"Synergie":"Va mal"} avec leur ${t.name} (${q.v>0?"+":"−"}${f1(Math.abs(q.v))} %)`]); });
      if(pl){ const z=all.find(y=>y.c===c), g=z?z.g:0, sh=tot?g/tot:0;
        // Maîtrise : 25 profils adverses, écart de winrate avec les autres picks du même joueur : sous 10 % de ses games −1,8 ; 20-35 % +2,7 ; plus de 35 % +4,4. Pente réduite de moitié (peu de profils), corrigée par son vrai winrate dès qu'il a assez de games
        const pri=-1.5+7*Math.min(0.5,sh), q=(150*pri+g*((z&&z.wr!=null?z.wr:50)-avg))/(150+g)-3*Math.exp(-g/10);
        T.push([q,g?`${g} games${z.wr!=null?`, ${z.wr} %`:""}${sh>=0.2?` : ${Math.round(sh*100)} % de ses parties`:""}`:"Jamais vu dans ses parties"]);
        const o1=(OPGG[c]||{})[r], pk=o1?(o1.m||o1.e)[1]:0, rare=sh*(1-Math.min(1,pk/6))*3; /* rare en solo Q mais très joué par lui : on ne sait pas le jouer (idée de Bastien, poids non mesuré) */ if(rare>=0.2) T.push([rare,`Rare en solo Q (${f1(pk)} %) : on le connaît mal`]); }
      if(m.wr!=null&&!m.off) T.push([0.5*(m.wr-50),`${m.wr>=50?"Fort":"Faible"} en ce moment : ${f1(m.wr)} %`]);
      if(m.wr!=null&&!m.off) T.push([0.6*BAN_META*(Math.min(1,Math.sqrt((m.pres||0)/20))+(ps?Math.min(1,Math.sqrt(ps.n/150)):0)-0.9),"Très méta : jouable dans beaucoup de compos"]); // idée de Bastien : ce qui va partout est ce qui est méta
      // Dégâts d'un seul type (idée de Bastien, 25/12) : un pick qui les y enferme nous arrange. Même pente pour l'AP et l'AD autour de 47,5 %. 12 781 games pro : au-dessus de 60 % d'AP −2,8 points (±2,1), de 25 à 35 % −1,5 (±1,9). Un tiers de plus si un de nos postes ouverts a un champion fait pour ça (Malphite contre l'AD, Galio contre l'AP) : 6 points de note ≈ 1 point de victoire
      let mz=0; if(theirs.length>=3){ const B=dmgShare(c,r), k=B.k, ap=k>0.5; mz=3*clamp01((Math.abs(k-0.475)-0.075)/0.15)*((ap?aAP:aAD)?4/3:1); T.push([-mz,`Les enferme en ${ap?"AP":"AD"} : au moins ${Math.round(100*(ap?k:1-k))} %${B.by.length?` même avec ${B.by.join(" et ")}`:""}`]); }
      return {c,w,T,mz,v:T.reduce((t,y)=>t+y[0],0)+mz}; });
    const W=L.reduce((t,x)=>t+x.w,0)||1; L.forEach(x=>x.p=0.8*x.w/W); const V=L.reduce((t,x)=>t+x.p*x.v,0)/0.8, o=open(r);
    L.forEach(x=>{ const rest=L.filter(y=>y!==x), wr=rest.reduce((t,y)=>t+y.w,0)||1, lock=Math.max(0,x.mz-rest.reduce((t,y)=>t+y.w*y.mz,0)/wr) /* retire de l'intérêt à bannir ce qui les enferme, sans en donner aux autres */, next=rest.reduce((t,y)=>t+y.w*y.v,0)/wr, alt=rest.slice().sort((a,b)=>b.p-a.p)[0];
      out.push({name:x.c,role:r,p:o*x.p,threat:x.v,next,gain:lvK(pl,tot?((all.find(y=>y.c===x.c)||{g:0}).g/tot):0)*o*x.p*(x.v-next-lock),alt:alt&&alt.c,why:[...x.T.filter(y=>x.mz>=1&&/^Les enferme/.test(y[1])),...x.T.filter(y=>y[0]>=0.15).sort((a,b)=>b[0]-a[0])].map(y=>y[1]),T:x.T}); }); });
  // Un champion joué par deux de leurs joueurs : un seul ban coupe les deux
  const by={}; out.forEach(x=>{ const y=by[x.name]; if(!y){ by[x.name]=x; return; } const [a,b]=x.gain>y.gain?[x,y]:[y,x]; if(b.gain>0.05){ a.gain+=b.gain; a.why.unshift(`Flex : ${ROLE_NAMES[a.role].toLowerCase()} ou ${ROLE_NAMES[b.role].toLowerCase()}`); } by[x.name]=a; }); const all1=Object.values(by);
  // OTP d'un champion presque absent en pro : moins gênant en équipe, surtout en jungle (avis de Bastien, poids non mesuré ; Shaco : 18 games pro sur 12 781)
  all1.forEach(x=>{ const g=PRO_LOW[x.name]; if(g!=null&&x.gain>0) x.gain*=x.role==="J"?0.3+0.7*g/60:0.7+0.3*g/60; });
  // Se priver soi-même. Avant nos picks : un ban coûte plus au joueur qui a peu de choix (S = 1, A = 0,5, partagé sur ce qui lui reste). Ensuite : l'écart avec notre 2e choix, si c'est notre meilleur pick (6 points de note ≈ 1 point de victoire)
  if(ours.length<3) ROLES.filter(r=>!ours.some(o=>o.role===r)).forEach(r=>{ const W={S:1,A:0.5}, L=CHAMP_NAMES.filter(c=>!un.has(c)&&CHAMPS[c].roles.includes(r)).map(c=>[c,W[tierFor(cfg,lineup[r],r,c)]||0]).filter(x=>x[1]), S=L.reduce((t,x)=>t+x[1],0); L.forEach(([c,w])=>{ const z=by[c]; if(z){ z.cost=(z.cost||0)+BAN_OWN*w/S; z.gain-=BAN_OWN*w/S; } }); });
  else try{ Object.values(recommendPicks(cfg,series,draft,lineup,3)).forEach(Q=>{ const L=Q.list.filter(x=>!x.offpool), z=L.length>1&&by[L[0].name]; if(z){ z.cost=(L[0].x-L[1].x)/6; z.gain-=z.cost; z.why.push("Notre meilleur pick du moment"); } }); }catch(e){}
  // Phase 2 : garder les raisons de compo (ce qui comble ou renforce leur plan) et la lecture de leurs bans
  if(theirs.length>=3||ours.length>=3) bansMeta(cfg,series,draft,prep,lineup,60).forEach(m=>{ const z=by[m.name]; if(!z) return; z.fam=m.fam; (m.why||[]).filter(w=>/^(Compléterait|Renforcerait|Enferme|Ils ont banni|Banni par eux|Nous a souvent|Contre nos)/.test(w)).slice(0,2).forEach(w=>z.why.splice(1,0,w)); });
  // Bans 4-5 : un pick que nos S-tiers battent n'est pas une priorité, on aura encore une réponse (Bastien, 25/12). Il faut autant de réponses que de bans qu'il leur reste, plus une. Réduction de 90 % au plus sur une lane, 50 % en jungle et en bot où le duel décide moins (choix, non mesuré)
  if(ours.length>=3){ const B=draft.actions.map((a,i)=>a&&a.name&&i>=12&&STEPS[i][0]==="ban"&&STEPS[i][1]===them?a.name:null).filter(Boolean), left=STEPS.filter((s,i)=>s[0]==="ban"&&s[1]===them&&!draft.actions[i]).length;
    all1.forEach(x=>{ const r=x.role; if(ours.some(o=>!o.flex&&o.role===r)) return; const beat=b=>{ const w=laneWR(I,b,x.name,r); return w==null?0:clamp01((w-50)/1.3); }, S=b=>b!==x.name&&tierFor(cfg,lineup[r],r,b)==="S";
      const Z=poolOf(cfg,lineup[r],r).filter(b=>S(b)&&!un.has(b)).map(b=>[b,beat(b)]).filter(y=>y[1]>0).sort((a,b)=>b[1]-a[1]), lost=B.filter(b=>S(b)&&beat(b)>=0.5);
      x.ans=Math.min(1,Z.reduce((t,y)=>t+y[1],0)/(1+left)); if(x.gain<=0) return;
      x.gain*=(1-(r==="T"||r==="M"?0.9:0.5)*x.ans)*(lost.length?1+0.5*(1-x.ans):1); // ils ont banni notre réponse et il nous en reste peu : ils préparent ce pick (+50 % au plus, choix)
      if(lost.length&&x.ans<0.6) x.why.unshift(`Ils ont banni notre réponse : ${lost.join(", ")}`); else if(x.ans>=0.6) x.why.unshift(`Nos S-tiers le battent : ${Z.slice(0,3).map(y=>`${y[0]} ${f1(laneWR(I,y[0],x.name,r))} %`).join(", ")}`); }); }
  // Jamais un ban conseillé sans raison : si aucun critère ne ressort, c'est l'écart avec ce qu'ils prendraient à la place
  all1.forEach(x=>{ if(!x.why.length) x.why.push(!x.alt?"Un de leurs picks probables":x.threat>x.next?`Plus gênant que leur suivant : ${x.alt}`:`Le bannir les pousserait vers ${x.alt}`); });
  // Bans 4-5 (v4.33) : exactement leurs picks probables affichés à droite, rangés par ce qu'on gagne à les bannir ; leave = le bannir les pousserait vers mieux, ou c'est notre pick
  const per=E.length<=2?5:E.length===3?4:3, likely=new Set(); if(ours.length>=3) E.forEach(R=>{ inPool(R).map(x=>by[x.name]).filter(x=>x&&x.role===R.role).slice(0,per).forEach(x=>likely.add(x)); });
  const out1=all1.sort((a,b)=>b.gain-a.gain).map(x=>Object.assign(x,{score:Math.round(100*x.gain),head:likely.has(x),leave:x.gain<=0?(x.cost>0.3?"Notre pick":(m=>m?"Full "+(/A[PD]/.exec(m[1])||[""])[0]:"À laisser")(x.T.find(t=>/^Les enferme/.test(t[1])&&t[0]<=-1.5))):x.ans>=0.8&&(x.role==="T"||x.role==="M")?"On le bat":null})).filter(x=>ours.length<3||x.head);
  // « On le bat » : conseillé, jamais dans les 2 premiers tant qu'un autre ban rapporte (Bastien, 25/12)
  const w2=out1.filter(x=>x.leave==="On le bat"), o2=out1.filter(x=>x.leave!=="On le bat"); const k=o2.slice(0,2).filter(x=>x.gain>0).length; return [...o2.slice(0,k),...o2.slice(k).concat(w2).sort((a,b)=>b.gain-a.gain)].slice(0,n); }
// Sans fiche adverse, les 3 premiers bans restent ceux de la méta
function recommendBans(cfg,series,draft,prep,lineup,n=10){ const ph2=draft.actions.filter((a,i)=>a&&STEPS[i][0]==="pick").length>=6; return ph2||prepPlayers(prep).length?banValue(cfg,series,draft,prep,lineup,n):bansMeta(cfg,series,draft,prep,lineup,n); }
function bansMeta(cfg,series,draft,prep,lineup,n=10){
  const us=draft.side, them=us==="B"?"R":"B";
  const ours=teamPicks(draft,us), theirs=teamPicks(draft,them);
  const phase2=draft.actions.filter((a,i)=>a&&STEPS[i][0]==="pick").length>=6;
  const un=unavailable(series,draft); const I=ctrIndex(cfg);
  // Fearless : les champions déjà joués dans la série sortent des pools adverses, leurs conforts restants deviennent les cibles
  const lockedS=new Set(series.locked||[]);
  const prepF=lockedS.size?Object.assign({},prep,{players:(prep.players||[]).map(p=>Object.assign({},p,{champs:(p.champs||[]).filter(x=>!lockedS.has(findChamp(x[0])))}))}):prep;
  const tb=new Set(draft.actions.map((a,i)=>a&&a.name&&STEPS[i][0]==="ban"&&STEPS[i][1]===them?a.name:null).filter(Boolean));
  const planAll=banPlan(cfg,prepF,lineup,un,tb); const P=prepPlayers(prep);
  const played={}; P.forEach(pl=>pl.list.forEach(x=>{ if(x.g>=5&&(!played[x.c]||played[x.c].g<x.g)) played[x.c]={g:x.g,name:pl.name.split("#")[0]}; }));
  const short=w=>w.length>70?w.slice(0,68)+"…":w;
  if(!phase2){
    // Phase 1 : ~80 % préparation (dans l'ordre de priorité), ~20 % bans pro / méta joués un peu par l'adversaire
    const plan=planAll.filter(x=>!un.has(x.name)).map((x,k)=>({name:x.name, prep:true, role:x.role,
      why:[...x.why.slice(0,3).map(short), ...x.tags.filter(t=>!["One-trick","Main","Flex","Bat nos conforts"].includes(t)&&!x.why.slice(0,3).some(w=>w.toLowerCase().startsWith(t.toLowerCase().slice(0,8)))), ...(lockedS.size?["Fearless : un de ses conforts encore disponible"]:[])], player:x.player}));
    const inPlan=new Set(plan.map(x=>x.name));
    // Bans « pro / méta » : 45 % présence pro (picks + bans), 25 % force solo Q, 30 % danger pour nos champions S/A ; côté rouge +25 % blindable
    const PMAX=Math.max(...CHAMP_NAMES.map(c=>PRO[c]?PRO[c].p+PRO[c].b:0))||1;
    const dangerFor=c=>{ const hits=banHits(cfg,c,ROLES,[],lineup,un); return {v:clamp01(hits.reduce((t,h)=>t+clamp01((h[1]-50)/8),0)/3), hits}; };
    const ourT=c=>ROLES.map(r=>tierFor(cfg,lineup[r],r,c)).find(t=>t==="S"||t==="A");
    const pro=CHAMP_NAMES.filter(c=>!un.has(c)&&!inPlan.has(c)).map(c=>{ const p=PRO[c], pres=p?(p.p+p.b)/PMAX:0, m=metaInfo(c,null), dg=dangerFor(c);
      const pl=played[c], mine=ourT(c); let s=0.45*pres+0.25*m.v+0.3*dg.v+(pl?0.25:0)-(mine?0.15:0);
      const th=scrimThreat(c); if(th) s+=0.2;
      const why=["Suggestion pro / méta"]; if(mine) why.push(`Dans nos tiers ${mine} : on préfère le garder pour nous`);
      if(us==="R"){ const bi=blindInfo(cfg,c,CHAMPS[c].roles[0]); s+=0.25*bi.v; if(bi.badge==="B") why.push("Blindable : un first pick de moins pour le côté bleu"); }
      if(p&&p.p+p.b>=150) why.push(`Présent dans ${p.p+p.b} drafts pro (${p.b} bans, ${p.p} picks)`);
      if(dg.hits.length) why.push(hitsWhy(dg.hits));
      if(m.v>=0.6&&m.wr) why.push(`Fort en solo Q Master+ (${m.wr} %)`);
      if(pl) why.push(`Joué par ${pl.name} (${pl.g} games)`);
      if(th) why.push(`Nous a souvent battus en scrim (${th.w} V / ${th.g} games contre)`);
      return {name:c, s, why, prep:false}; }).sort((a,b)=>b.s-a.s);
    if(!plan.length) return pro.slice(0,n);
    // Bans 1-3 (phase 1) : uniquement les conforts adverses ; les suggestions pro/méta ne viennent qu'après, en complément
    return plan.concat(pro).slice(0,n);
  }
  // Phase 2 : un seul calcul avec la prédiction — score = probabilité qu'ils le pickent × danger pour vous
  const weak=weaknesses(ours.map(p=>p.name)); const out=[]; const theirNames=theirs.map(t=>t.name); const strat=banStrategy(cfg,series,draft,lineup,prep);
  const depthOf={}; try{ prepPlayers(prep).forEach(p=>{ depthOf[p.role]=p.list.filter(x=>x.g>=10&&!un.has(x.c)).length; }); }catch(e){}
  const ECands=enemyCandidates(cfg,series,draft,prep,lineup), hasPrep=prepPlayers(prep).length>0, SMAX=Math.max(1e-6,...ECands.flatMap(R=>R.list.map(x=>x.s)));
  // Enfermement : quel ban rend leur compo la plus mono-dégâts (≥ 3 sources du même type) — seulement avec un pool adverse scouté
  const theirKnown=theirs.map(t=>({name:t.name,role:t.flex?null:t.role})), dists=enemyDists(ECands), base=hasPrep?teamDmg(theirKnown,dists):null;
  const ourBansLeft=draft.actions.filter((a,k)=>!a&&STEPS[k][0]==="ban"&&STEPS[k][1]===us).length;
  const sideOf=(n,r)=>{ const d=dmgOf(n,r); return d.m>=0.6?"ap":(d.m+d.t)<=0.35?"ad":null; };
  // Enfermer un joueur : retirer c (et, s'il nous reste 2 bans, son option du même type la plus probable) → il ne lui reste presque que l'autre type de dégâts.
  // Intéressant seulement si toute leur compo bascule alors vers ce type (environ 2,5 grosses sources de dégâts du même type ou plus, en espérance).
  // part de ce type dans les dégâts attendus du joueur (pondérée par le poids offensif : un tank qui ne fait pas de dégâts compte peu)
  const typeP=(L,r,t)=>{ let a=0,W=0; L.forEach(y=>{ const d=dmgOf(y.name,r), share=t==="ap"?d.m:1-d.m-d.t; a+=y.p*d.w*share; W+=y.p*d.w; }); return W?a/W:0; };
  const carries=t=>theirKnown.reduce((x,k)=>x+(dmgOf(k.name,k.role).w>=0.75&&sideOf(k.name,k.role)===t?1:0),0);
  const lockOf=(c,role)=>{ if(!base) return null; const sd=sideOf(c,role); if(!sd) return null; const d0=dists.find(d=>d.role===role); if(!d0||!d0.list.some(x=>x.name===c)) return null;
    const other=sd==="ad"?"ap":"ad";
    const partner=ourBansLeft>=2?(d0.list.filter(x=>x.name!==c&&sideOf(x.name,role)===sd).sort((a,b)=>b.p-a.p)[0]||null):null;
    const rm=new Set([c,partner&&partner.name].filter(Boolean)), L=d0.list.filter(x=>!rm.has(x.name)), S=L.reduce((t,x)=>t+x.p,0)||1, L2=L.map(x=>({name:x.name,p:x.p/S}));
    const before=typeP(d0.list,role,other), after=typeP(L2,role,other); if(after<0.65||after-before<0.05) return null;
    // Condition stricte : après ce(s) ban(s), il ne leur reste presque plus de grosse source de l'autre type dans TOUTE la compo
    // (ex. ADC AP + mid AP connus, top privé de ses options AD → ≤ 1 source physique). Tanks et enchanteurs ne comptent pas comme sources.
    const srcOf=(t,D)=>carries(t)+D.reduce((x,d)=>x+d.list.reduce((y,z)=>y+(sideOf(z.name,d.role)===t&&dmgOf(z.name,d.role).w>=0.75?z.p:0),0),0);
    const Dafter=dists.map(d=>d.role===role?{role,list:L2}:d), minBefore=srcOf(sd,dists), minAfter=srcOf(sd,Dafter), exp=srcOf(other,Dafter);
    // suite d'un enfermement commencé à notre ban précédent (même rôle, même type de dégâts) : on le termine même si l'écart restant est petit
    const prev=draft.actions.find((a,k)=>a&&a.name&&k>=12&&STEPS[k][0]==="ban"&&STEPS[k][1]===us&&CHAMPS[a.name]&&CHAMPS[a.name].roles.includes(role)&&sideOf(a.name,role)===sd);
    if(minAfter>1.35||minBefore-minAfter<(prev?0.08:0.2)||exp<2.2) return null;
    return {g:after-before, role, other, after, before, exp, minAfter, minBefore, partner:partner&&partner.name, cont:prev?prev.name:null}; };
  ECands.forEach(R=>{ R.list.forEach((x,rk)=>{
    const c=x.name, ch=CHAMPS[c], why=[...x.why]; let danger=0, noAns=0;
    // Cohérence avec la prédiction affichée sous leur joueur : son pick le plus probable à ce rôle doit être un ban fort
    if(rk<2&&(x.lockM==null||x.lockM===1)&&x.s>0.25){ danger+=rk===0?0.3:0.15; why.unshift(rk===0?"Son pick le plus probable à ce rôle":"2e pick probable à ce rôle"); }
    if(x.mine&&x.cw!=null&&x.cw>50&&x.inPool&&x.pg>=5&&x.lockM===1){ danger+=0.35*clamp01((x.cw-50)/2); /* en pente : un duel à 50,4 % n'est pas un counter */ why.unshift(`Son pick probable contre votre ${x.mine} : dans son pool et le contre (${x.cw} %)`); for(let i=why.length-1;i>0;i--) if(String(why[i]).startsWith("Counter de votre")) why.splice(i,1); } // notre laner est pické : sa réponse probable passe devant
    if(x.mine&&x.cw!=null&&x.cw>50){ danger+=clamp01((x.cw-50)/8)*(us==="B"?1.2:1); if(!why.some(w=>w.startsWith("Counter")||w.startsWith("Son pick probable"))) why.push(`Counter de votre ${x.mine} (${x.cw} %)`); }
    if(!x.mine&&us==="R"&&lineup[R.role]){ const L=poolOf(cfg,lineup[R.role],R.role).filter(b=>b!==c&&!un.has(b)&&["S","A","B"].includes(tierFor(cfg,lineup[R.role],R.role,b))).map(b=>[b,laneWR(I,b,c,R.role)]).filter(y=>y[1]!=null).sort((p,q)=>q[1]-p[1]).slice(0,2);
      // Nous en rouge : on a le dernier pick. Le ban utile est celui auquel nos joueurs n'ont pas de bonne réponse (v4.20, idée de Bastien) : moyenne de nos 2 meilleurs duels, plein effet à 50 %, nul au repère du poste (NO_ANS)
      if(L.length===2){ noAns=clamp01((NO_ANS[R.role]-(L[0][1]+L[1][1])/2)/(NO_ANS[R.role]-50)); danger+=0.5*noAns; if(noAns>=0.5) why.unshift(`Peu de réponses chez nous : ${L[0][0]} ${L[0][1]} % au mieux`); } }
    if(!x.mine&&us==="R"){ const bi=blindInfo(cfg,c,R.role); danger+=0.6*bi.v; if(bi.badge==="B"&&!why.includes("Blindable")) why.push("Blindable : les forcer sur un pick contrable"); }
    // Nous en bleu : leurs rôles encore ouverts seront pickés en dernier (R5, souvent le top) → ils contre-pickent, le côté blind ne compte pas
    // … ce qui compte : à quel point il contre notre pool à ce rôle (nos conforts S/A encore dispos)
    if(us==="B"&&!x.mine&&lineup[R.role]){ const I2=ctrIndex(cfg), mine=poolOf(cfg,lineup[R.role],R.role).filter(b=>!un.has(b)&&!["B","C"].includes(tierFor(cfg,lineup[R.role],R.role,b))).slice(0,5);
      const ws=mine.map(b=>laneWR(I2,c,b,R.role)).filter(w=>w!=null); if(ws.length>=2){ const avg=ws.reduce((a,b)=>a+b,0)/ws.length; if(avg>=51.5){ danger+=clamp01((avg-50)/5)*0.7; why.unshift(`Contre le pool de notre ${ROLE_NAMES[R.role].toLowerCase()} (${avg.toFixed(1).replace(".",",")} % en moyenne)`); } } }
    if(us==="B"){ for(let i=why.length-1;i>=0;i--) if(String(why[i]).startsWith("Blindable")) why.splice(i,1); }
    if(weak.includes("peel")&&ch.engage>=3&&ch.early>=2){ danger+=0.3; why.push("Punit votre manque de réception"); }
    if(weak.includes("engage")&&ch.poke>=2){ danger+=0.2; why.push("Poke dangereux face à votre manque d'engage"); }
    if(weak.includes("early")&&ch.early>=3){ danger+=0.15; why.push("Fort en early contre vous"); }
    { const td=traitDanger(c,ours.map(o=>({name:o.name,role:o.flex?null:o.role}))); if(td.v){ danger+=td.v; why.push(...td.why); } danger+=0.08*crossEdge(c,R.role,ours.map(o=>({name:o.name,role:o.flex?null:o.role}))).v; if(danger<0) danger=0; }
    // Synergie avec leurs picks : duo de lane (bot+support, jungle+mid/top/support) dès +1,5 %, autre paire dès +2,5 % ; pondéré par la présence pro du champion
    const ps=PRO_SLOT[c+"|"+R.role], proW=ps&&ps.n>=5?1:ps&&ps.n>=2?0.7:0.35; let synB=0;
    theirs.forEach(t=>{ const tr=t.flex?null:t.role, q=synVal(cfg,c,R.role,t.name,tr); if(!q) return; const lane=tr&&[R.role,tr].sort().join("")in{"AS":1,"JM":1,"JS":1}; // jungle-top : rarement décisif aujourd'hui
      if(q.v>=(lane?1.5:2.5)){ const b=(lane?0.3:0.15)*Math.min(2.5,q.v/2)*proW; if(b>synB) synB=b; for(let i=why.length-1;i>=0;i--) if(String(why[i]).includes("avec leur "+t.name)) why.splice(i,1); why.unshift(`${lane?"Duo":"Synergie"} avec leur ${t.name} (+${q.v} %)`); } });
    danger+=synB;
    if(x.intent>=0.4){ danger+=0.5*x.intent; why.unshift("⚠ Pick préparé par leurs bans"); }
    // Familles : leur compo a un trou (pas d'engage / pas de réception) → bannir ce qui le comblerait ; une famille déjà marquée → bannir ce qui la renforce
    if(theirNames.length>=2){ const fc=familiesOf(c), gaps=familyGaps(theirNames), cnt=familyCount(theirNames), mode=strat?strat.mode:"deny";
      // Taille du pool du joueur à ce rôle : un pool large suit la logique de compo ; un pool réduit reste sur ses conforts et ses counters
      const depth=depthOf[R.role]??5, kd=0.3+0.7*clamp01((depth-3)/5);
      const RT=planRead(theirNames), fill=gaps.filter(g=>famW(c,g)>=2), dom=fc.filter(f=>f===RT.main&&RT.conf>=0.45&&cnt[f]>=2);
      if(fill.length){ danger+=(mode==="deny"?0.4:0.15)*kd; why.unshift(`Compléterait leur compo : ${fill.map(f=>FAMS[f].fr).join(", ")} qui leur manque`); x.fam="deny"; }
      else if(dom.length){ danger+=(mode==="synergy"?0.35*proW:0.05)*kd; if(mode==="synergy"){ why.unshift(`Renforcerait leur ${FAMS[dom[0]].fr} (déjà ${cnt[dom[0]]} champions) : synergie à casser`); x.fam="synergy"; } }
      if(x.fam&&depth<=3) why.push(`Pool réduit (${depth} champions à 10 games ou plus) : il restera plutôt sur ses conforts`); }
    const lk=lockOf(c,R.role); if(lk){ danger+=0.25+lk.g+(lk.cont?0.3:0); const t=lk.other==="ap"?"AP":"AD";
      why.unshift(`Enferme en ${t}${lk.partner?` (+ ${lk.partner})`:lk.cont?` (après ${lk.cont})`:""} : ${ROLE_NAMES[lk.role].toLowerCase()} sans option ${lk.other==="ap"?"AD":"AP"}, ≈ ${lk.minAfter.toFixed(1).replace(".",",")} source ${lk.other==="ap"?"AD":"AP"} restante → ${lk.other==="ap"?"RM":"armure"}`); }
    // Fearless : ne pas nous bannir nous-mêmes un confort (tiers S/A) d'un de nos rôles encore ouverts — on a de bonnes chances de le jouer
    const ourOpen=openRoles(ours), mineSA=ourOpen.find(r=>CHAMPS[c]&&CHAMPS[c].roles.includes(r)&&["S","A"].includes(tierFor(cfg,lineup[r],r,c)));
    // … sauf s'il colle mal avec notre partenaire de lane déjà pické (on ne le jouera pas : ex. Ashe avec notre Nautilus) — alors le ban ne nous coûte rien
    const LP={A:"S",S:"A"}, ourMate=mineSA&&LP[mineSA]?ours.find(o=>!o.flex&&o.role===LP[mineSA]):null, mq=ourMate?synVal(cfg,c,mineSA,ourMate.name,ourMate.role):null;
    const unfit=mq&&mq.v<=-1.5;
    // Duo dépendant : s'ils ne peuvent plus avoir son partenaire (pris, banni, fearless) et que le rôle est encore ouvert chez eux → ban peu utile
    { const dp=depPartners(cfg,c,R.role); if(dp&&!theirs.some(t=>t.role===dp.role)&&dp.list.every(x=>un.has(x))){ danger*=0.4; why.unshift(`Sans ${dp.list.join(" / ")} (indisponible) : bien moins fort, ban peu utile`); } }
    // Popularité : un ban « compo » vise ce qu'ils vont vraiment pick → champion rare à ce rôle (ni pro, ni présent en Diamant+) fortement réduit (sauf pool scouté)
    if(x.scouted){ if(!x.inPool) why.unshift(`${x.pname} : aucune game en solo Q, sortie très improbable`); else if(x.pg<5) why.push(`${x.pname} : seulement ${x.pg} games en solo Q`); }
    else if(!x.inPool){ const pres=metaInfo(c,R.role).pres||0, pn=(PRO_SLOT[c+"|"+R.role]||{n:0}).n; danger*=0.35+0.65*clamp01(Math.max(pres/10,pn/50)); }
    // ADC AP alors qu'ils ont déjà un carry AP : double AP → leur dernier pick serait enfermé, peu probable
    if(R.role==="A"&&!x.inPool&&sideOf(c,"A")==="ap"&&carries("ap")>=1){ danger*=0.5; }
    // Cohérence avec les picks probables : un ban vise d'abord ce qu'ils vont vraiment prendre (probabilité relative au pick le plus probable)
    const likely=clamp01(x.s/Math.max(1e-6,SMAX));
    let sc=x.s*(0.4+danger)*(0.35+0.65*likely)*banMod(c).k; if(mineSA&&!unfit){ sc*=Math.max(synB>=0.6?0.9:synB>=0.25?0.6:0.3,0.3+0.5*noAns); /* notre confort, mais sans réponse s'ils le prennent : le ban se défend */ if(synB<0.6) why.push(`Confort de notre ${ROLE_NAMES[mineSA].toLowerCase()} : on préfère le garder`); }
    else if(unfit) why.push(`Peu jouable pour nous avec ${ourMate.name} (${mq.v} %) : le bannir ne nous coûte rien`);
    out.push({name:c, s:sc, p:x.s, danger, why:[...new Set(why)].sort((a,b)=>(String(b).startsWith("Duo avec")?1:0)-(String(a).startsWith("Duo avec")?1:0)), prep:x.inPool, role:R.role, fam:x.fam||null, lock:lk?Math.round(lk.g*100):0, lockInfo:lk||null});
  }); });
  const best={}; out.forEach(x=>{ if(!best[x.name]||best[x.name].s<x.s) best[x.name]=x; });
  // Survol : qui il contre chez nous, en vis-à-vis au poste pour lequel on le bannit (v3.37, Bastien : un jungler n'est pas le counter d'un top). Affichage seulement
  { Object.values(best).forEach(x=>{ if(x.why.some(w=>/^Counter de votre|le contre \(/.test(w))) return; const H=banHits(cfg,x.name,[x.role],ours,lineup,un); if(H.length) x.why.push(hitsWhy(H,true)); }); }
  const list=Object.values(best).sort((a,b)=>b.s-a.s);
  // Alerte : un pick peu probable mais qui casserait votre compo reste visible
  const top=list.slice(0,n), alerts=list.slice(n).filter(x=>x.danger>=0.9).sort((a,b)=>b.danger-a.danger).slice(0,2);
  alerts.forEach((a,k)=>{ a.why.unshift("⚠ Peu probable, mais casserait votre compo"); top.splice(Math.min(top.length,3+k*3),0,a); });
  // Bans 4-5 : chaque rôle peut-être encore ouvert chez eux a ses bans en tête (v4.20, Bastien) : 4 par rôle s'il en reste 2, 3 par rôle s'il en reste 3 (un flex garde ses rôles ouverts). Le n° reste l'ordre de priorité tous rôles confondus
  const per=Math.max(2,Math.floor(9/ECands.length)), cnt={}, head=new Set(list.filter(x=>(cnt[x.role]=(cnt[x.role]||0)+1)<=per));
  return [...top,...[...head].filter(x=>!top.includes(x))].map((x,k)=>({x,k})).sort((p,q)=>head.has(q.x)-head.has(p.x)||p.k-q.k).map(({x})=>Object.assign(x,{head:head.has(x)})).slice(0,n);
}
// ---- Familles v2 (profils dans src/fams.js, validés par Bastien le 15/12) : 6 plans de jeu + 3 outils, poids 0-3 ----
// Plan de compo = somme des poids (carry pondéré : le plan voulu est souvent fixé par lui). Relations entre plans : guides Dignitas, EarlyGame, GuildOrder, GameWitted.
const FAMS={E:{fr:"Engage / teamfight",s:"engage",ic:"⚔"},P:{fr:"Pick",s:"pick",ic:"🎯"},D:{fr:"Dive",s:"dive",ic:"⤵"},K:{fr:"Poke / siège",s:"poke",ic:"☄"},F:{fr:"Front-to-back",s:"F2B",ic:"🛡"},S:{fr:"Split",s:"split",ic:"↯"},
  t:{fr:"Frontline",s:"frontline",ic:"▣"},r:{fr:"Réception",s:"peel",ic:"✚"},i:{fr:"Initiation",s:"initiation",ic:"➹"}};
// « Protège » : enchanteurs, gardiens et champions très utiles aux alliés (classes et notes de Riot), qui font mieux contre les plongeurs en solo Q (+0,3 point ou plus). Étiquette seule, aucune note
const PROTECT=new Set(["Rakan","Braum","Renata Glasc","Poppy","Galio","Shen","Taric","Lulu","K'Sante","Janna","Ivern","Thresh"]);
const PLAN_KEYS=["E","P","D","K","F","S"];
function famW(c,k){ const f=typeof FAM2!=="undefined"&&FAM2[c]; if(!f) return 0; return (PLAN_KEYS.includes(k)?f.plan[k]:f.tool[k])||0; }
// Icônes : les plans notés 2 ou 3 (au plus 2, le plus fort d'abord)
function familiesOf(c){ const f=typeof FAM2!=="undefined"&&FAM2[c]; if(!f) return []; return PLAN_KEYS.filter(k=>(f.plan[k]||0)>=2).sort((a,b)=>f.plan[b]-f.plan[a]).slice(0,2); }
function familyCount(names){ const n={}; PLAN_KEYS.forEach(f=>n[f]=0); names.forEach(c=>familiesOf(c).forEach(f=>n[f]++)); return n; }
// Lecture du plan d'une compo : main/second, confiance (0-1) selon la netteté du plan et le nombre de picks (rien avant 2 picks)
function planRead(names){ const p={}, tools={t:0,r:0,i:0}; PLAN_KEYS.forEach(k=>p[k]=0); let nD=0;
  const seen=new Set(); names.forEach(c=>{ const f=typeof FAM2!=="undefined"&&FAM2[c]; if(!f) return; PLAN_KEYS.forEach(k=>{ if((f.plan[k]||0)>=2) seen.add(k); }); const cw=0.75+0.45*Math.min(1.1,dmgOf(c,null).w);
    PLAN_KEYS.forEach(k=>{ const w=f.plan[k]||0; p[k]+=w*w/3*cw; }); Object.keys(tools).forEach(k=>tools[k]+=f.tool[k]||0); if((f.plan.D||0)>=2) nD++; });
  const ord=PLAN_KEYS.slice().sort((a,b)=>p[b]-p[a]), tot=PLAN_KEYS.reduce((s,k)=>s+p[k],0)||1, share=p[ord[0]]/tot, margin=(p[ord[0]]-p[ord[1]])/tot;
  const conf=names.length<2?0:Math.min(1,Math.min(1,1.1*share+0.5*margin)*Math.min(1,(names.length+1)/6));
  return {p,tools,nD,nf:seen.size,main:ord[0],second:p[ord[1]]>=0.65*p[ord[0]]?ord[1]:null,share:Math.round(share*100),conf,n:names.length}; }
// Relations entre plans MESURÉES en pro (2 678 games 2026, plans nets des deux côtés, cf. docs/analyses/familles-pro-2026.md) :
// le triangle théorique des guides ne prédit rien (49 % quand il donne l'avantage). Seuls écarts nets : engage > poke (72 %, 36 g.),
// pick > front-to-back (61 %, 56 g.), engage > front-to-back (54 %, 117 g.). Le reste ≈ 50 % → neutre.
// Familles qui s'assument quand elles sont empilées (avis de Bastien 15/12 + poke+poke ×1,12 en pro) ; à vérifier famille par famille à la prochaine collecte pro
const COMMIT_PLANS=["D","K"];
const PLAN_EDGE={EK:1,PF:0.6,EF:0.3};
function planEdge(a,b){ if(!a||!b||a===b) return 0; return PLAN_EDGE[a+b]||-(PLAN_EDGE[b+a]||0); }
// Outils qui manquent au plan principal de la compo (affichés seulement s'ils manquent à CE plan)
function familyGaps(names){ if(names.length<2) return []; const R=planRead(names), T=R.tools, g=[];
  if(R.main==="F"){ if(T.t<2) g.push("t"); if(T.r<2) g.push("r"); }
  else if(R.main==="E"){ if(T.i<3) g.push("i"); }
  else if(R.main==="K"){ if(T.r<2) g.push("r"); }
  else if(R.main==="D"){ if(R.nD<2) g.push("D"); }
  else if(R.main==="P"){ if(T.i<2) g.push("i"); }
  return g; }
function gapFill(c,gaps){ return (gaps||[]).find(g=>famW(c,g)>=2)||null; }
// Tempo d'une compo : "early" = tout sur l'early sans scaling, "late" = scaling sans early
// Réponse d'un pick au plan adverse (dès leur 2e pick) : -1 (le plan de ce pick perd) … +1 (il le bat), avec la confiance de la lecture
function exploitOf(c,names){ if(!names||names.length<2) return null; const R=planRead(names); if(R.conf<0.45) return null;
  const f=typeof FAM2!=="undefined"&&FAM2[c]; if(!f) return null; let best=null;
  PLAN_KEYS.forEach(k=>{ const w=f.plan[k]||0; if(w<2) return; const e=planEdge(k,R.main)+(R.second?0.4*planEdge(k,R.second):0);
    const v=w/3*e; if(!best||Math.abs(v)>Math.abs(best.v)||(v>best.v&&Math.abs(v)===Math.abs(best.v))) best={fam:k,v}; });
  let v=best?best.v:0, fam=best?best.fam:null;
  v=Math.max(-1,Math.min(1,v)); if(Math.abs(v)<0.15) return null;
  return {fam,v,conf:R.conf,their:R.main,why:(v>0?"bat leur ":"perd contre leur ")+FAMS[R.main].s}; }
// Indice de dégâts d'une compo (somme des poids de dégâts DMG_RAW)
function dmgIndex(list){ return list.reduce((s,x)=>s+dmgOf(x.name||x,x.role||null).w,0); }
// Stratégie des bans 4-5 : si on a encore de quoi punir leur compo → les priver de la pièce manquante ; sinon → casser leur synergie
function banStrategy(cfg,series,draft,lineup,prep){ const us=draft.side, them=us==="B"?"R":"B";
  const theirN=teamPicks(draft,them).map(p=>p.name); if(theirN.length<3) return null;
  const un=unavailable(series,draft), open=openRoles(teamPicks(draft,us)), tools=[];
  open.forEach(r=>CHAMP_NAMES.forEach(c=>{ if(un.has(c)||!CHAMPS[c].roles.includes(r)) return; const t=tierFor(cfg,lineup[r],r,c); if(t!=="S"&&t!=="A") return; const x=exploitOf(c,theirN); if(x&&x.v>=0.4) tools.push({c,r,...x}); }));
  const gaps=familyGaps(theirN), dom=planRead(theirN).main, gtx=gaps.map(g=>FAMS[g].fr.toLowerCase()).join(" et ");
  // Peuvent-ils encore combler leur trou ? (champions de leur pool, à leurs rôles restants, encore disponibles)
  let fillers=[]; try{ const P=prepPlayers(prep||{}), tOpen=openRoles(teamPicks(draft,them));
    tOpen.forEach(r=>{ const pl=P.find(q=>q.role===r); const pool=pl?pl.list.filter(x=>x.g>=5).map(x=>x.c):CHAMP_NAMES.filter(c=>CHAMPS[c].roles.includes(r)&&metaInfo(c,r).pres>=8);
      pool.forEach(c=>{ if(!un.has(c)&&CHAMPS[c].roles.includes(r)&&gapFill(c,gaps)) fillers.push(c); }); }); }catch(e){}
  if(gaps.length&&!fillers.length) return {mode:"synergy",dom,gaps,tools,label:`Ils ne peuvent plus combler leur manque (${gtx}) : casser leur synergie (${FAMS[dom].fr})`};
  return tools.length>=2&&gaps.length?{mode:"deny",gaps,tools:tools.slice(0,4),label:`Les priver de ce qui manque à leur plan (${gtx}) : vous avez de quoi punir (${tools.slice(0,3).map(t=>t.c).join(", ")})`}
    :{mode:"synergy",dom,gaps,tools,label:`Casser leur synergie (${FAMS[dom].fr}) : ${tools.length?"trop peu de champions chez nous pour punir leur compo":"aucun champion disponible chez nous pour punir leur compo"}`}; }
// ---- Mécaniques qui contrent : grappins contre bot peu mobile, anti-dash contre compo à dashs ----
const HOOKS=new Set(["Pyke","Blitzcrank","Thresh","Nautilus"]), ANTIDASH=new Set(["Poppy","Janna"]);
const DASHERS=new Set("Leona,Vi,Akali,Corki,Rakan,Alistar,Rell,Jarvan IV,Lee Sin,Yone,Yasuo,Irelia,Kai'Sa,Camille,Hecarim,Sejuani,Wukong,Xin Zhao,Pantheon,Gragas,Lucian,Tristana,Kalista,Ambessa,Gwen,Riven,Fiora,Jax,Renekton,Zac,Diana,Kha'Zix,Rengar,Qiyana,Sylas,LeBlanc,Ahri,Galio,Maokai,Vayne,Graves,Kindred,Lillia,Viego,Aatrox".split(","));
const IMMOBILE=new Set("Jinx,Ashe,Varus,Jhin,Miss Fortune,Senna,Smolder,Twitch,Sivir,Aphelios,Kog'Maw,Ziggs,Lulu,Soraka,Sona,Yuumi,Nami,Karma,Milio,Seraphine,Zilean,Janna,Zyra,Xerath,Lux,Morgana,Brand,Vel'Koz,Swain".split(","));
// ---- Attributs affichés en fin de draft (v3.16), sans effet sur la note. Sorts officiels de Riot (16.24) relus à la main ----
// Mobilité : carries ADC et mid seulement. « vitesse » = pas de dash mais un sort ou un passif qui accélère (aide à kite Olaf, pas à sortir de l'ult de Jarvan IV)
const _set=t=>new Set(t.split(","));
const NODASH=_set("Ashe,Varus,Aphelios,Jinx,Kog'Maw,Karthus,Swain,Brand,Vel'Koz,Xerath,Lux,Syndra,Veigar,Malzahar,Anivia,Twisted Fate,Vex,Heimerdinger,Morgana");
const NODASH_SPEED=_set("Miss Fortune,Jhin,Senna,Twitch,Sivir,Draven,Kai'Sa,Yunara,Seraphine,Orianna,Viktor,Cassiopeia,Annie,Hwei,Mel,Ryze,Neeko,Taliyah,Zilean,Karma,Rumble,Kennen");
function traitDanger(c,ours){ // ours = [{name,role}]
  let v=0; const why=[]; const bot=ours.filter(o=>o.role==="A"||o.role==="S").map(o=>o.name);
  if(HOOKS.has(c)){ const im=bot.filter(n=>IMMOBILE.has(n)); if(im.length){ v+=0.35*im.length; why.push(`Grappin : punit votre ${im.join(" + ")}, peu mobile${im.length>1?"s":""}`); } }
  if(ANTIDASH.has(c)){ const ds=ours.map(o=>o.name).filter(n=>DASHERS.has(n)); if(ds.length>=2){ v+=0.2*ds.length; why.push(`Bloque les dashs de ${ds.join(", ")}`); } }
  return {v:Math.min(1,v), why};
}
// ---- Analyse des compos : forces, faiblesses, lanes, plan de jeu ----
// Poids des manques. v4.23, 12 781 games pro, points de victoire par manque : engage −2,9 (±3,1), scaling −0,9, early −1,0, réception +0,1 (±1,6). Sans la réception, le total mesuré (−1,2 ±1,2 par manque) correspond à ce que la note retire (≈ 6 points)
// v4.46 : early et scaling retirés (accord de Bastien). Cinq versions essayées sur les mêmes games, notes à la main et winrates par durée, extrêmes compris (2 % les plus early : +1,8 ±4,8 ; les plus late : +0,5 ±4,8) : aucune n'annonce la victoire. Le winrate de chaque champion compte déjà ses parties courtes et longues
// Réception à 0 : nos notes la décrivent mal, et le besoin de l'ADC est déjà compté par la synergie ADC-support
const LACK_W={engage:1.5,peel:0,early:0,scaling:0};
function compTags(names){
  if(!names.length) return {strong:[],weak:[],lack:0};
  const p=compProfile(names).p, n=names.length, rel={}; AXES.forEach(a=>rel[a]=p[a]/(AXIS_AVG[a]*n));
  const strong=[], weak=[];
  // lack : les mêmes faiblesses, comptées progressivement (0 à 1 chacune, 0,5 au seuil) pour la note ; weak reste l'étiquette affichée
  let lack=0; const ramp=(gap,h,w=1)=>{ lack+=w*clamp01(0.5+gap/(2*h)); };
  if(rel.engage>=1.25&&rel.teamfight>=1.1) strong.push("Engage / teamfight"); else if(rel.engage>=1.25) strong.push("Engage");
  if(rel.poke>=1.4) strong.push(rel.peel>=1.1?"Poke / siège":"Poke");
  if(rel.engage>=1.15&&rel.early>=1.15) strong.push("Pick / dive");
  if(rel.teamfight>=1.25&&!strong.some(x=>x.includes("teamfight"))) strong.push("Teamfight");
  if(rel.early>=1.25) strong.push("Early game"); if(rel.scaling>=1.25) strong.push("Scaling");
  if(rel.peel>=1.3) strong.push("Réception / protection");
  if(n>=3){ if(rel.peel<0.7) weak.push("Peu de réception"); if(rel.engage<0.7) weak.push("Peu d'engage"); if(rel.teamfight<0.8) weak.push("Teamfight faible");
    [["peel",0.7],["engage",0.7],["teamfight",0.8]].forEach(([a,s])=>ramp(s*AXIS_AVG[a]*n-p[a],1,LACK_W[a]??1)); // en points de profil : un point = une demi-faiblesse au plus
    // seulement sur une compo complète : avant, le dernier pick (souvent le top) peut encore équilibrer
    if(n>=5){ const c=compProfile(names); const t=c.ad+c.ap; if(t>=2.5&&c.ad/t>0.8) weak.push("Dégâts presque tous physiques"); if(t>=2.5&&c.ap/t>0.8) weak.push("Dégâts presque tous magiques"); if(t>=2.5) ramp(Math.max(c.ad,c.ap)/t-0.8,0.05); } }
  return {strong,weak,lack};
}
// Côté rouge, 4e pick, deux postes à prendre : lequel garder pour le 5e, qui répond à toute leur draft ?
// Pour chaque poste : duel moyen si on répond (notre meilleur choix contre chaque pick probable) moins duel moyen si on se montre maintenant (un seul choix contre tous)
function lastPick(cfg,series,draft,prep,lineup){
  const ours=teamPicks(draft,"R"), open=openRoles(ours); if(draft.side!=="R"||ours.length!==3||open.length!==2||ours.some(p=>p.flex)) return null;
  const theirs=teamPicks(draft,"B"), I=ctrIndex(cfg), E=enemyCandidates(cfg,series,draft,prep,lineup), rec=recommendPicks(cfg,series,draft,lineup,8);
  const R=open.map(r=>{ const known=theirs.find(t=>!t.flex&&t.role===r); if(known) return {r,known:known.name,gain:0};
    const L=(rec[r]?rec[r].list:[]).filter(x=>!x.offpool), mine=L.filter(x=>x.score>=L[0].score-10).slice(0,6).map(x=>x.name), foe=((E.find(x=>x.role===r)||{}).list||[]).filter(x=>!mine.includes(x.name)||mine.length>1).slice(0,6);
    if(!mine.length||!foe.length) return {r,gain:0};
    const wr=(a,b)=>{ const w=a===b?null:laneWR(I,a,b,r); return w==null?50:w; }, W=foe.reduce((t,x)=>t+x.s,0)||1;
    const ans=foe.map(f=>{ const b=mine.slice().sort((x,y)=>wr(y,f.name)-wr(x,f.name))[0]; return {f:f.name,b,w:wr(b,f.name),p:f.s/W}; }), rep=ans.reduce((t,x)=>t+x.p*x.w,0);
    const show=mine.map(b=>({b,w:foe.reduce((t,f)=>t+f.s/W*wr(b,f.name),0),bad:foe.map(f=>({f:f.name,w:wr(b,f.name)})).sort((x,y)=>x.w-y.w)[0]})).sort((x,y)=>y.w-x.w)[0];
    return {r,gain:rep-show.w,rep,show,ans}; }).sort((a,b)=>b.gain-a.gain);
  if(R.every(x=>x.known)||R[0].known) return null;
  return {keep:R[0],now:R[1]}; }
function analyzeDraft(cfg,draft){
  const us=draft.side, them=us==="B"?"R":"B"; const I=ctrIndex(cfg);
  const ours=teamPicks(draft,us), theirs=teamPicks(draft,them);
  const lanes=[];
  // Les 4 lanes sont toujours affichées (top, jungle, mid, botlane), même proches de 50 % ; sans duel mesuré, estimation par l'écart de winrate des deux champions (marquée ≈)
  const pick=(L,r)=>(L.find(p=>p.role===r&&!p.flex)||L.find(p=>p.role===r)||{}).name;
  const est=(a,b,r)=>{ const x=metaInfo(a,r).wr, y=metaInfo(b,r).wr; return x&&y?Math.round((50+(x-y)/2)*10)/10:50; };
  ["T","J","M"].forEach(r=>{ const a=pick(ours,r), b=pick(theirs,r); if(!a||!b) return;
    const g=ctrGet(I,a,b,r), l=ctrGet(I,b,a,r); const wr=g?g[2]:l?100-l[2]:null;
    lanes.push({role:r,ours:a,theirs:b,wr:wr!=null?Math.round(wr*10)/10:est(a,b,r),est:wr==null}); });
  { const A={o:pick(ours,"A"),t:pick(theirs,"A")}, S={o:pick(ours,"S"),t:pick(theirs,"S")};
    if(A.o&&S.o&&A.t&&S.t){ const b=botEdge(cfg,A.o,S.o,A.t,S.t);
      lanes.push(b.why.length?{role:"B",ours:A.o,ours2:S.o,theirs:A.t,theirs2:S.t,wr:Math.round((50+b.v/2)*10)/10,detail:b.why.join(" · ")}
        :{role:"B",ours:A.o,ours2:S.o,theirs:A.t,theirs2:S.t,wr:Math.round(((est(A.o,A.t,"A")+est(S.o,S.t,"S"))/2)*10)/10,est:true}); } }
  return {us:compTags(ours.map(p=>p.name)), them:compTags(theirs.map(p=>p.name)), lanes};
}
// ---- Analyse de fin de draft : forces, faiblesses et estimation des chances de victoire ----
function teamEval(cfg,picks,lineup,prepPl){
  const roles=picks.map(p=>({name:p.name, role:p.flex?(CHAMPS[p.name]||{roles:["M"]}).roles[0]:p.role}));
  const meta=roles.reduce((s,p)=>s+force(cfg,p.name,p.role),0)/Math.max(1,roles.length);
  let syn=0; const synList=[];
  for(let a=0;a<roles.length;a++) for(let b=a+1;b<roles.length;b++){ const x=synVal(cfg,roles[a].name,roles[a].role,roles[b].name,roles[b].role); if(x){ const w=synRoleW(roles[a].role,roles[b].role); syn+=x.v*w; if(Math.abs(x.v)>=2&&w>=0.6) synList.push(`${roles[a].name} + ${roles[b].name} (${x.v>0?"+":""}${x.v} %)`); } }
  // expérience des joueurs sur leurs champions
  let aff=0;
  roles.forEach(p=>{ if(lineup) aff+=affinity(cfg,lineup[p.role],p.role,p.name).v;
    else { const pl=(prepPl||[]).find(q=>q.role===p.role); const x=pl&&pl.list.find(z=>z.c===p.name); aff+= x? clamp01(1-Math.exp(-x.g/70)) : 0.35; } });
  aff/=Math.max(1,roles.length);
  if(!lineup&&!(prepPl||[]).length) aff=null;
  return {meta, syn, synList, aff, tags:compTags(roles.map(p=>p.name)), prof:compProfile(roles.map(p=>p.name))};
}
function analyzeFinal(cfg,draft,prep,lineup){
  const us=draft.side, them=us==="B"?"R":"B";
  const ours=teamPicks(draft,us), theirs=teamPicks(draft,them);
  const A=analyzeDraft(cfg,draft); const P=prepPlayers(prep);
  const U=teamEval(cfg,ours,lineup,null), T=teamEval(cfg,theirs,null,P);
  // Poids réglés sur 12 781 games pro 2026, force des champions neutralisée (v3.17, docs/analyses/pro-2026-criteres.md) : lanes et duels entre rôles annoncent la victoire, les plans de jeu presque pas
  const factors=[];
  const add=(label,pts,detail,out)=>factors.push({label,pts:Math.round(pts*10)/10,detail,...(out?{out}:{})}); // out : gardé pour les conseils de flex, hors du pourcentage (Bastien, 26/12)
  if(T.aff!=null) add("Expérience des joueurs",(U.aff-T.aff)*14, `Vous ${Math.round(U.aff*100)} · eux ${Math.round(T.aff*100)} (sur 100 : vos games vs leur solo Q préparée)`,true);
  else add("Expérience des joueurs",0, "Pas de préparation adverse : facteur non comparé",true);
  add("Méta / force des picks",(U.meta-T.meta)*20, `Vous ${Math.round(U.meta*100)} · eux ${Math.round(T.meta*100)}`);
  add("Synergies",Math.max(-5,Math.min(5,(U.syn-T.syn)*0.45)), `Vous ${U.syn>0?"+":""}${Math.round(U.syn*10)/10} % · eux ${T.syn>0?"+":""}${Math.round(T.syn*10)/10} %`);
  const lanePts=A.lanes.reduce((s,l)=>s+(l.wr-50)*(l.role==="T"?0.9:0.6)*(l.est?0.4:1),0);
  add("Matchups de lane",Math.max(-12,Math.min(12,1.6*lanePts)), A.lanes.length?A.lanes.map(l=>`${l.role==="B"?"Botlane":ROLE_NAMES[l.role]} ${l.est?"≈":""}${l.wr} %`).join(" · "):"Pas de donnée de matchup sur ces lanes");
  // Duels entre rôles différents (hors bot croisée, déjà dans les lanes) : jungle contre ADC, top contre mid…
  const cxA=ours.filter(p=>p.role&&!p.flex).map(p=>({p,x:crossEdge(p.name,p.role,theirs.filter(t=>t.role&&!t.flex))})), cxH=cxA.flatMap(o=>o.x.hits.map(h=>({a:o.p.name,b:h.name,v:h.v}))).filter(h=>Math.abs(h.v)>=0.5).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)).slice(0,3);
  const cxT=theirs.filter(t=>t.role&&!t.flex).reduce((s,t)=>s+crossEdge(t.name,t.role,ours.filter(p=>p.role&&!p.flex)).v,0); // vu des deux camps puis moyenné : la borne par champion ne doit pas favoriser un côté
  add("Counters entre rôles",Math.max(-9,Math.min(9,(cxA.reduce((s,o)=>s+o.x.v,0)-cxT)/2*0.9)),cxH.length?cxH.map(h=>h.v>0?`${h.a} punit ${h.b} (+${h.v})`:`${h.b} punit ${h.a} (${h.v})`).join(" · "):"Aucun duel marquant");
  const wk=t=>t.weak.reduce((n,x)=>n+(x==="Peu d'engage"?1.5:x==="Peu de réception"?0:1),0); // mêmes poids que LACK_W ; les forces ne comptent plus (aucun effet mesuré)
  add("Cohérence de compo",(wk(T.tags)-wk(U.tags))*1.5, `${U.tags.weak.length} faiblesse(s) chez vous · ${T.tags.weak.length} chez eux`);
  // Plans de jeu (familles v2, calibrés sur 2 678 games pro 2026) : surtout le mélange des plans (compo moins mono-plan que l adversaire), puis les relations mesurées ; ±6
  const on=ours.map(p=>p.name), tn=theirs.map(p=>p.name), RU=planRead(on), RT=planRead(tn);
  let plans=null; if(on.length>=4&&tn.length>=4){ const c=Math.min(RU.conf,RT.conf), e=planEdge(RU.main,RT.main)+(RU.second?0.4*planEdge(RU.second,RT.main):0)-(RT.second?0.4*planEdge(RT.second,RU.main):0);
    // Calibrage pro : moins concentrée que l'adversaire (écart de part ≥ 8 pts) = 53 % contre 47 % → l'écart de concentration pèse le plus
    const gU=familyGaps(on).length, gT=familyGaps(tn).length, cU=COMMIT_PLANS.includes(RU.main)&&!gU, cT=COMMIT_PLANS.includes(RT.main)&&!gT;
    // v2.7 : un dive/poke équipé n'est pas pénalisé pour sa concentration (et ne nous rapporte rien chez l'adversaire)
    let dc=RT.share-RU.share; if(cU&&dc<0) dc=0; if(cT&&dc>0) dc=0;
    const pts=Math.max(-6,Math.min(6,dc*0.45+e*2.5*Math.max(0.4,c)+(gT-gU)*0.8));
    const hint={E:"grouper et engager dès qu'un objectif apparaît",P:"contrôler la vision et attraper les joueurs isolés",D:"plonger sur leur backline dès que l'engage part",K:"poke avant chaque objectif, ne pas prendre le combat de face",F:"jouer autour du carry : tuer leur frontline d'abord, protéger le carry",S:"pression en side lane, éviter le 5c5"};
    plans={us:RU.main,them:RT.main,edge:e,how:hint[RU.main]};
    add("Plans de jeu",0.4*pts,`${FAMS[RU.main].s}${RU.second?" + "+FAMS[RU.second].s:""} vs ${FAMS[RT.main].s}${RT.second?" + "+FAMS[RT.second].s:""}${cU?` · ${FAMS[RU.main].s} assumé`:RU.share<=RT.share-8?" · compo plus mixte":RU.share>=RT.share+8?" · compo plus mono-plan":""}${e>0.2?" · plan favorable":e<-0.2?" · plan défavorable":""}${gU?` · manque ${familyGaps(on).map(g=>FAMS[g].s).join("+")}`:""} → ${hint[RU.main]}`); }
  // Dégâts (indice DMG_RAW, quartile bas ≈ 4,1) + leurs 2 menaces principales
  const dU=dmgIndex(ours), dT=dmgIndex(theirs);
  const threats=theirs.map(p=>({name:p.name,d:dmgOf(p.name,p.role)})).sort((a,b)=>b.d.w-a.d.w).slice(0,2).map(x=>`${x.name} ${x.d.m>=0.6?"AP":x.d.m+x.d.t<=0.35?"AD":"mixte"}`);
  if(ours.length>=5&&theirs.length>=5) add("Dégâts",0,`Vous ${dU.toFixed(1).replace(".",",")} · eux ${dT.toFixed(1).replace(".",",")} · menaces : ${threats.join(", ")}`);
  const total=factors.reduce((s,f)=>s+(f.out?0:f.pts),0);
  // Calibrage pro 2026 : l'écart prédit était trop large (40 % annoncé → 46 % réel) → resserré, borné 35–65 %
  const win=Math.round(Math.max(35,Math.min(65,50+0.6*total)));
  return {win, exp:T.aff==null?null:[U.aff,T.aff].map(x=>Math.round(x*100)), factors, us:U, them:T, lanes:A.lanes, plans, threats};
}

// ---- Analyse de la game (timeline exportée du client) : phases, lanes à 10/15 min, objectifs, lecture draft / gameplay ----
const _RK={}; try{ RIOT_KEYS_RAW.split("|").forEach(t=>{ const [k,n]=t.split(":"); _RK[k]=findChamp(n)||n; }); }catch(err){}
function gameAnalysis(cfg,s,gi,pp){
  const g=s.games[gi], st=g.stats, T=st&&st.tl; if(!T||!T.g||!T.p) return null;
  const side=g.side, roleOf={};
  (g.actions||[]).forEach((a,i)=>{ if(a&&a.name&&STEPS[i][0]==="pick") roleOf[(STEPS[i][1]===side?"u":"t")+a.name]=a.role; });
  const P=T.p.map(([sd,c],i)=>{ const n=_RK[String(c)]||String(c); return {i,sd,name:n,role:roleOf[(sd===0?"u":"t")+n]||null}; });
  const n=Math.max(...T.g.map(a=>a.length)), at=(arr,m)=>arr[Math.min(m,arr.length-1)]||0;
  const team=(sd,m,k)=>P.filter(p=>p.sd===sd).reduce((a,p)=>a+at(T[k][p.i],m),0);
  const gdc=[]; for(let m=0;m<n;m++) gdc.push(team(0,m,"g")-team(1,m,"g"));
  const min=n-1, GD=m=>m<=min?gdc[m]:null;
  const by=(sd,r)=>P.find(p=>p.sd===sd&&p.role===r);
  const lane=(rs,m,k)=>{ const u=rs.map(r=>by(0,r)), t=rs.map(r=>by(1,r)); if(u.some(x=>!x)||t.some(x=>!x)||m>min) return null; return u.reduce((a,p)=>a+at(T[k][p.i],m),0)-t.reduce((a,p)=>a+at(T[k][p.i],m),0); };
  const LR=[["T",["T"]],["J",["J"]],["M",["M"]],["A",["A"]],["S",["S"]],["B",["A","S"]]];
  const lanes=LR.map(([r,rs])=>{ const u=rs.map(x=>by(0,x)), t=rs.map(x=>by(1,x)); const xp=(rs.length===1&&u[0]&&t[0]&&T.x15)?(T.x15[u[0].i]-T.x15[t[0].i]):null;
    return {role:r,ours:u.map(x=>x&&x.name).join(" + "),theirs:t.map(x=>x&&x.name).join(" + "),gd10:lane(rs,10,"g"),gd15:lane(rs,15,"g"),cs15:lane(rs,15,"c"),xp15:min>=15?xp:null}; });
  const ev=(T.ev||[]).map(([t,ty,sd,x])=>({t,ty,sd,x}));
  const kills=ph=>[0,1].map(sd=>ev.filter(e=>e.ty==="K"&&e.sd===sd&&e.t>=ph[0]*60&&e.t<ph[1]*60).length);
  const phases=[["Early","0-15",0,15],["Mid","15-25",15,25],["Late","25+",25,999]].filter(p=>p[2]<min).map(([nm,lb,a,b])=>{ const e=Math.min(b,min); return {name:nm,label:lb,delta:gdc[e]-gdc[a],kills:kills([a,b]),obj:[0,1].map(sd=>ev.filter(x=>x.sd===sd&&"DHBVA".includes(x.ty)&&x.t>=a*60&&x.t<b*60).length)}; });
  const fb=ev.find(e=>e.ty==="K"), ft=ev.find(e=>e.ty==="T");
  const deaths15=P.filter(p=>p.sd===0).map(p=>({name:p.name,role:p.role,d:ev.filter(e=>e.ty==="K"&&e.sd===1&&e.x===p.i&&e.t<900).length})).filter(x=>x.d>=2);
  // lecture : plan de draft vs déroulé
  let f=null; try{ f=analyzeFinal(cfg,{side,actions:g.actions},pp||{players:[]},s.lineup||{}); }catch(err){}
  const notes=[], ue=f&&f.us&&f.us.prof?f.us.prof.p:null, te=f&&f.them&&f.them.prof?f.them.prof.p:null;
  const g15=GD(15), win=g.result==="W";
  if(ue&&te&&g15!=null){ const eu=ue.early-ue.scaling, et=te.early-te.scaling;
    if(eu>et+2) notes.push(g15>=1000?`Plan early respecté : notre compo plus forte tôt a pris ${Math.round(g15/100)/10}k d'avance à 15 min.`:`Plan early raté : notre compo devait prendre l'avantage tôt, mais ${g15>=0?"+":""}${Math.round(g15/100)/10}k à 15 min.`);
    else if(et>eu+2) notes.push(g15>=-1500?`Early tenu face à une compo plus forte tôt (${g15>=0?"+":""}${Math.round(g15/100)/10}k à 15 min) : le scaling devait jouer pour nous.`:`Early perdu nettement face à leur compo early (${Math.round(g15/100)/10}k à 15 min).`); }
  if(f&&f.lanes) f.lanes.forEach(l=>{ const L=lanes.find(x=>x.role===l.role); if(!L||L.gd15==null) return;
    if(l.wr>=52&&L.gd15<=-500) notes.push(`${l.role==="B"?"Botlane":ROLE_NAMES[l.role]} prévue gagnante (${l.wr} %) mais ${Math.round(L.gd15/100)/10}k à 15 min : exécution à revoir.`);
    if(l.wr<=48&&L.gd15<=-500) notes.push(`${l.role==="B"?"Botlane":ROLE_NAMES[l.role]} prévue perdante (${l.wr} %) et perdue (${Math.round(L.gd15/100)/10}k à 15 min) : la draft a pesé.`);
    if(l.wr<=48&&L.gd15>=500) notes.push(`${l.role==="B"?"Botlane":ROLE_NAMES[l.role]} prévue perdante (${l.wr} %) mais gagnée (+${Math.round(L.gd15/100)/10}k à 15 min).`); });
  const lead=Math.max(...gdc), deficit=Math.min(...gdc);
  if(!win&&lead>=2500) notes.push(`Avance de ${Math.round(lead/100)/10}k à ${gdc.indexOf(lead)} min non convertie.`);
  if(win&&deficit<=-2500) notes.push(`Retour après ${Math.round(-deficit/100)/10}k de retard (${gdc.indexOf(deficit)} min).`);
  deaths15.forEach(x=>notes.push(`${x.name} (${ROLE_NAMES[x.role]||"?"}) : ${x.d} morts avant 15 min.`));
  let verdict=null; if(f){ const fav=f.win>=52, unf=f.win<=48;
    verdict=win?(unf?"Victoire malgré une draft défavorable : le gameplay a compensé.":fav?"Victoire avec une draft favorable : plan exécuté.":"Victoire, draft équilibrée."):(fav?"Défaite malgré une draft favorable : regarder l'exécution d'abord.":unf?"Défaite avec une draft défavorable : la draft a pesé.":"Défaite, draft équilibrée : le gameplay a fait la différence."); }
  return {min,gdc,gd10:GD(10),gd15:g15,gd20:GD(20),gd25:GD(25),gdEnd:gdc[min],lanes,phases,fb:fb?{t:fb.t,sd:fb.sd}:null,ft:ft?{t:ft.t,sd:ft.sd,x:ft.x}:null,
    obj:ev.filter(e=>"DHBVA".includes(e.ty)).map(e=>({t:e.t,ty:e.ty,sd:e.sd,x:e.x})),notes,verdict,draftWin:f?f.win:null}; }

// ---- Revue de draft (après coup) : nos picks face aux conseils de l'outil, lanes prévues face à l'or réel ----
function draftReview(cfg,s,gi,pp){
  const g=s.games[gi], side=g.side, them=side==="B"?"R":"B", lineup=s.lineup||{};
  const locked=[]; s.games.slice(0,gi).forEach(x=>(x.actions||[]).forEach((a,i)=>{ if(a&&a.name&&STEPS[i][0]==="pick") locked.push(a.name); }));
  const ser={locked,games:s.games.slice(0,gi)}, idx={};
  (g.actions||[]).forEach((a,i)=>{ if(a&&a.name&&STEPS[i][0]==="pick") idx[a.name]=i; });
  const picks=[];
  (g.actions||[]).forEach((a,i)=>{ if(!a||!a.name||STEPS[i][0]!=="pick"||STEPS[i][1]!==side||!a.role) return;
    const d={side,actions:g.actions.map((x,j)=>j<i?x:null)}; let R; try{ R=recommendPicks(cfg,ser,d,lineup,40); }catch(err){ return; }
    const L=(R[a.role]&&R[a.role].list||[]).filter(x=>!x.offpool), k=L.findIndex(x=>x.name===a.name);
    const LG=((g.log||{})[i]||{})[a.role]; // conseils réellement affichés pendant la draft (v3.12) : ils priment sur le recalcul
    if(LG&&LG.length){ const q=LG.findIndex(x=>x[0]===a.name); let b0=null; for(const r in g.log[i]){ const y=g.log[i][r][0]; if(y&&(!b0||y[1]>b0.score)) b0={name:y[0],role:r,score:y[1]}; }
      picks.push({i,name:a.name,role:a.role,rank:q>=0?q+1:null,score:q>=0?LG[q][1]:null,top:{name:LG[0][0],score:LG[0][1]},best:b0,live:true}); return; }
    let sc=k>=0?L[k].score:null; if(sc==null){ try{ const c=pickContext(d,lineup,ser); c.cfg=cfg; sc=scorePick(cfg,a.name,a.role,c).score; }catch(err){} }
    let best=null; for(const r in R){ const y=(R[r].list||[]).find(x=>!x.offpool); if(y&&(!best||y.score>best.score)) best={name:y.name,role:r,score:y.score}; }
    picks.push({i,name:a.name,role:a.role,rank:k>=0?k+1:null,score:sc,top:L[0]?{name:L[0].name,score:L[0].score}:null,best}); });
  let f=null; try{ f=analyzeFinal(cfg,{side,actions:g.actions},pp||{players:[]},lineup); }catch(err){}
  const st=g.stats, gold=(t,r)=>st&&st[t]&&st[t][r]?st[t][r].gold:null;
  let GA=null; try{ GA=gameAnalysis(cfg,s,gi,pp); }catch(err){}
  const lanes=(f&&f.lanes||[]).map(l=>{ const rs=l.role==="B"?["A","S"]:[l.role]; let gd=null, at15=false;
    const L=GA&&GA.lanes.find(x=>x.role===l.role); if(L&&L.gd15!=null){ gd=L.gd15; at15=true; }
    else if(st&&rs.every(r=>gold("us",r)!=null&&gold("them",r)!=null)) gd=rs.reduce((a,r)=>a+gold("us",r)-gold("them",r),0);
    const first=idx[l.ours]!=null&&idx[l.theirs]!=null&&idx[l.ours]<idx[l.theirs];
    return {role:l.role,ours:l.ours,theirs:l.theirs,ours2:l.ours2,theirs2:l.theirs2,wr:l.wr,gd,at15,counterpicked:first&&l.wr<=47.5}; });
  const notes=[];
  lanes.filter(l=>l.counterpicked).forEach(l=>notes.push(`${l.ours} pické avant ${l.theirs} : lane contrée (${l.wr} %)`));
  (g.actions||[]).forEach((a,i)=>{ if(a&&a.name&&STEPS[i][0]==="pick"&&STEPS[i][1]===them&&i<=8){ const C=CHAMPS[a.name]; const l=lanes.find(x=>x.theirs===a.name||x.theirs2===a.name);
    if(C&&l&&!C.roles.includes(l.role==="B"?(l.theirs===a.name?"A":"S"):l.role)) notes.push(`${a.name} pické tôt puis joué hors de son rôle habituel : flex`); } });
  return {win:f?f.win:null,result:g.result||null,picks,lanes,notes}; }
// Bilan sur tout l'historique : l'outil a-t-il raison, et le suivons-nous ?
function reviewSummary(cfg,S,prepFor,rev){
  const rows=[]; (S||[]).forEach((s,si)=>(s.games||[]).forEach((g,gi)=>{ if(!g.result||!(g.actions||[]).some(Boolean)) return;
    let r; try{ r=rev?rev(s,gi):draftReview(cfg,s,gi,prepFor(s)); }catch(err){ return; } if(!r) return; rows.push({si,gi,date:s.date,opp:s.opponent,r}); }));
  const W=a=>a.filter(x=>x.r.result==="W").length, grp=f=>{ const a=rows.filter(f); return {n:a.length,w:W(a)}; };
  const P=rows.flatMap(x=>x.r.picks), top3=P.filter(p=>p.rank&&p.rank<=3).length;
  const follow=x=>x.r.picks.length&&x.r.picks.filter(p=>p.rank&&p.rank<=3).length>=Math.ceil(x.r.picks.length*0.6);
  const L=rows.flatMap(x=>x.r.lanes).filter(l=>l.gd!=null);
  const lf=L.filter(l=>l.wr>=52), lu=L.filter(l=>l.wr<=48);
  const series=[]; rows.forEach(x=>{ let s=series.find(y=>y.si===x.si); if(!s) series.push(s={si:x.si,date:x.date,opp:x.opp,n:0,w:0,win:0,p:0,t3:0});
    s.n++; if(x.r.result==="W") s.w++; s.win+=x.r.win||50; s.p+=x.r.picks.length; s.t3+=x.r.picks.filter(p=>p.rank&&p.rank<=3).length; });
  return {games:rows.length, fav:grp(x=>x.r.win>=53), neu:grp(x=>x.r.win>47&&x.r.win<53), unf:grp(x=>x.r.win<=47),
    picks:P.length, top3, followed:grp(follow), notFollowed:grp(x=>!follow(x)),
    laneFav:{n:lf.length,ok:lf.filter(l=>l.gd>0).length}, laneUnf:{n:lu.length,ok:lu.filter(l=>l.gd<0).length},
    series:series.map(s=>({date:s.date,opp:s.opp,n:s.n,w:s.w,win:Math.round(s.win/s.n),t3:s.p?Math.round(100*s.t3/s.p):null})).reverse()}; }
