// Étude des games pro archivées (archive/sources/pro-games-2026.txt.gz) avec les vraies fonctions de l'outil. Usage : node tools/pro-etude.js
// Chaque groupe : winrate réel, winrate attendu d'après la force des champions (sans compter la game jugée) et le côté, écart et marge à 95 %.
const fs=require("fs"), zlib=require("zlib"), path=require("path"); const {run}=require("../tests/harnais")();
// Attributs des compos : retirés de l'outil en v4.2, gardés ici pour les mesures
run(`const ATTRS=[
  ["Longue portée",_set("Caitlyn,Ashe,Varus,Senna,Kog'Maw,Ezreal,Jhin,Corki,Ziggs,Xerath,Vel'Koz,Lux,Jayce,Hwei,Nidalee,Zoe,Mel,Seraphine")], // attaque à 600 ou plus, ou sort de dégâts à 1000 ou plus
  ["Global",_set("Ashe,Draven,Ezreal,Jinx,Senna,Gangplank,Karthus,Soraka,Shen,Twisted Fate,Nocturne,Galio,Pantheon,Taliyah,Briar,Xerath,Ziggs")], // agit à 4000 ou plus
  ["Zones au sol",_set("Anivia,Caitlyn,Zyra,Jhin,Heimerdinger,Teemo,Maokai,Shaco,Gangplank,Viktor,Rumble,Veigar")],
  ["Vision",_set("Fiddlesticks,Ashe,Twisted Fate,Quinn,Kalista,Maokai,Teemo")]];
function attrsOf(L){ const out=[], nd=L.filter(p=>(p.role==="A"||p.role==="M")&&(NODASH.has(p.name)||NODASH_SPEED.has(p.name)));
  if(nd.length) out.push(["Carry sans dash",nd.map(p=>p.name+(NODASH_SPEED.has(p.name)?" (vitesse)":""))]);
  ATTRS.forEach(([k,S])=>{ const l=L.filter(p=>S.has(p.name)).map(p=>p.name); if(l.length) out.push([k,l]); });
  if(L.length>=5&&!out.some(x=>x[0]==="Longue portée")&&compTags(L.map(p=>p.name)).weak.includes("Peu d'engage")) out.push(["⚠ Ni portée ni engage",[]]);
  return out; }`);
const RAW=zlib.gunzipSync(fs.readFileSync(path.join(__dirname,"../archive/sources/pro-games-2026.txt.gz"))).toString().split("\n").filter(l=>l&&l[0]!=="#");
const T1=/^(LCK 2026|LCK Cup|LPL 2026|LEC 2026|LCS 2026|LCP 2026|CBLOL 2026|First Stand|MSI|Worlds 2026|EWC|Esports World Cup)/;
const names=[...new Set(RAW.flatMap(l=>l.split("|").slice(4,6).join(",").split(",")))];
const map=JSON.parse(run(`JSON.stringify(Object.fromEntries(${JSON.stringify(names)}.map(n=>[n,findChamp(n)||null])))`));
const bad=names.filter(n=>!map[n]); if(bad.length) console.log("Noms inconnus :",bad.join(", "));
const R="TJMAS";
const G=RAW.map(l=>{ const [d,t,p,w,a,b,oa,ob]=l.split("|"); const f=x=>x.split(",").map(n=>map[n]); return {d,t1:T1.test(t),w:w==="1",a:f(a),b:f(b),oa,ob}; }).filter(g=>g.a.length===5&&g.b.length===5&&[...g.a,...g.b].every(Boolean));
// lecture des compos par l'outil
const comps=[...new Set(G.flatMap(g=>[g.a.join("|"),g.b.join("|")]))];
const F={}; for(let i=0;i<comps.length;i+=2000) Object.assign(F,JSON.parse(run(`JSON.stringify(Object.fromEntries(${JSON.stringify(comps.slice(i,i+2000))}.map(k=>{ const n=k.split("|"), P=planRead(n), L=n.map((c,i)=>({name:c,role:"TJMAS"[i]})), A=Object.fromEntries(attrsOf(L)), w=compTags(n).weak, s=compTags(n).strong, pr=compProfile(n).p;
  return [k,{main:P.main,share:P.share,nf:P.nf,range:(A["Longue portée"]||[]).length,glob:(A["Global"]||[]).length,zone:(A["Zones au sol"]||[]).length,vis:(A["Vision"]||[]).length,nodash:(A["Carry sans dash"]||[]).length,gaps:familyGaps(n).length,noEng:w.includes("Peu d'engage"),noPeel:w.includes("Peu de réception"),eng:pr.engage,peel:pr.peel,nweak:w.length,dash:n.filter(c=>DASHERS.has(c)).length,anti:n.some(c=>c==="Poppy"||c==="Janna")}]; })))`)));
// force de chaque champion à son rôle : écart lissé (60 games), côté bleu retiré ; la game jugée est exclue
const S={}, blue=G.filter(g=>g.w).length/G.length; const add=(c,r,x)=>{ const s=S[c+r]=S[c+r]||{n:0,x:0}; s.n++; s.x+=x; };
G.forEach(g=>{ const x=(g.w?1:0)-blue; g.a.forEach((c,i)=>add(c,i,x)); g.b.forEach((c,i)=>add(c,i,-x)); });
const dev=(c,r,x)=>{ const s=S[c+r]; return (s.x-x)/(s.n-1+60); };
const T=[]; G.forEach(g=>{ const x=(g.w?1:0)-blue, e=g.a.reduce((s,c,i)=>s+dev(c,i,x),0)-g.b.reduce((s,c,i)=>s+dev(c,i,-x),0), exp=Math.max(0.1,Math.min(0.9,blue+e));
  T.push({me:F[g.a.join("|")],op:F[g.b.join("|")],c:g.a,o:g.b,ord:g.oa,win:g.w?1:0,exp,t1:g.t1,side:"B"}); T.push({me:F[g.b.join("|")],op:F[g.a.join("|")],c:g.b,o:g.a,ord:g.ob,win:g.w?0:1,exp:1-exp,t1:g.t1,side:"R"}); });
const pc=x=>(100*x).toFixed(1).replace(".",",");
function group(title,f,min=80){ console.log("\n## "+title); for(const [lab,L] of [["toutes ligues",T],["1re division",T.filter(x=>x.t1)]]){ const o={}; L.forEach(x=>{ const k=f(x); if(k==null) return; const z=o[k]=o[k]||{n:0,w:0,e:0}; z.n++; z.w+=x.win; z.e+=x.exp; });
    console.log("  "+lab); Object.entries(o).filter(([,z])=>z.n>=min).sort((a,b)=>a[0]<b[0]?-1:1).forEach(([k,z])=>console.log(`    ${k} : ${z.n} compos, ${pc(z.w/z.n)} % (attendu ${pc(z.e/z.n)}) → ${z.w>=z.e?"+":""}${pc((z.w-z.e)/z.n)} ±${pc(1.96*0.5/Math.sqrt(z.n))}`)); } }
module.exports={T,F,G,group,pc,run};
if(require.main===module){
  console.log(G.length+" games, dont "+G.filter(g=>g.t1).length+" de 1re division ; bleu "+pc(blue)+" %");
  // H1 (Bastien) : sans portée ni engage, on perd, surtout contre portée + réception
  group("H1a. Portée et engage de la compo",x=>(x.me.range?"avec portée":"sans portée")+", "+(x.me.noEng?"peu d'engage":"engage"));
  group("H1b. Sans portée ni engage, selon l'adversaire",x=>x.me.range||!x.me.noEng?null:(x.op.range?"contre portée":"contre pas de portée")+(x.op.noPeel?", sans réception":", avec réception"),40);
  group("H1c. Nombre de champions à longue portée",x=>String(Math.min(3,x.me.range)));
  // H2 : compos concentrées, famille par famille
  group("H2a. Part du plan principal",x=>x.me.share<30?"a <30":x.me.share<36?"b 30-36":x.me.share<42?"c 36-42":x.me.share<50?"d 42-50":"e 50+");
  group("H2b. Compo à 50 % ou plus sur un plan, par famille",x=>x.me.share>=50?x.me.main:null,60);
  group("H2c. Même chose, avec les outils du plan",x=>x.me.share>=50?x.me.main+(x.me.gaps?" outil manquant":" équipée"):null,60);
  group("H2d. Écart de concentration avec l'adversaire",x=>{ const d=x.me.share-x.op.share; return d<-8?"a moins concentrée":d>8?"c plus concentrée":"b égale"; });
  // H3 : globaux ; H4 : anti-dash ; H5 : carries sans dash
  group("H3. Globaux dans la compo",x=>String(Math.min(3,x.me.glob)));
  group("H4. Poppy ou Janna selon les dashs d'en face",x=>x.me.anti?(x.op.dash>=5?"5+ dashs":x.op.dash+" dashs"):null,40);
  const TR=new Set(["Jarvan IV","Olaf"]); group("H5. Jarvan IV ou Olaf en face, selon nos carries sans dash",x=>x.o.some(c=>TR.has(c))?x.me.nodash+" sans dash":null);
  group("H6. Relations entre plans nets (part 36 et plus des deux côtés)",x=>x.me.share>=36&&x.op.share>=36&&x.me.main!==x.op.main?x.me.main+">"+x.op.main:null,120);
}
if(require.main===module){
  // H7 : flex. Rôle inhabituel (moins de 30 % des games du champion, 80 games au moins), selon qu'il est pris tôt (3 premiers) ou tard
  const N={}, NR={}; T.forEach(x=>x.c.forEach((c,i)=>{ N[c]=(N[c]||0)+1; NR[c+i]=(NR[c+i]||0)+1; }));
  const flexed=x=>{ let e=null; x.ord.split("").forEach((r,k)=>{ const c=x.c[+r]; if(N[c]>=80&&NR[c+r]/N[c]<0.3&&NR[c+r]>=15) e=e==="tôt"?e:(k<3?"tôt":"tard"); }); return e; };
  group("H7a. Champion joué à un rôle inhabituel",x=>flexed(x)||"aucun");
  const multi=c=>[0,1,2,3,4].filter(r=>N[c]>=80&&(NR[c+r]||0)/N[c]>=0.2).length>=2;
  group("H7b. Champions à deux rôles courants parmi nos 3 premiers picks",x=>String(Math.min(2,x.ord.slice(0,3).split("").filter(r=>multi(x.c[+r])).length)));
}
