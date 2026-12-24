// Refait la table PRO_FP_RAW de src/engine.js (premiers picks et blind en pro, par poste). Usage : node tools/premiers-picks.js            compare à la table en place
//        node tools/premiers-picks.js --maj       l'écrit dans src/engine.js. À relancer quand archive/sources/pro-games-2026.txt.gz est complété
const fs=require("fs"), zlib=require("zlib"), path=require("path"), D=path.join(__dirname,".."), F=D+"/src/engine.js", HL=30; // poids d'une game divisé par deux tous les 30 jours : le réglage prédit mieux les B1 suivants que l'année entière
const G=zlib.gunzipSync(fs.readFileSync(D+"/archive/sources/pro-games-2026.txt.gz")).toString().split("\n").filter(l=>l&&l[0]!=="#").map(l=>l.split("|"));
const R="TJMAS", TB=[0,2,2,5,5], TR=[1,1,3,4,6], t0=Math.max(...G.map(g=>Date.parse(g[0]))), S={}; let W=0; // tours : B1 · R1-R2 · B2-B3 · R3 · R4 · B4-B5 · R5
const at=k=>S[k]=S[k]||{n:0,p:0,b1:0,bl:0,r12:0,rr:0,tot:0,no:0,avant:0};
for(const [d,,,,a,b,oa,ob] of G){ const z=0.5**((t0-Date.parse(d))/864e5/HL), A=a.split(","), B=b.split(","); W+=z;
  [A,B].forEach(X=>X.forEach((c,i)=>{ const x=at(c+"|"+R[i]); x.n++; x.p+=z; })); if((oa||"").length!==5||(ob||"").length!==5) continue;
  for(let r=0;r<5;r++){ const i=oa.indexOf(r), j=ob.indexOf(r), x=at(A[r]+"|"+R[r]), y=at(B[r]+"|"+R[r]); x.no++; y.no++; x.bl+=z; y.rr+=z; if(!i){ x.b1+=z; x.tot++; } if(j<2){ y.r12+=z; y.tot++; } if(TB[i]<TR[j]) x.avant++; else y.avant++; } }
const f=x=>String(+x.toFixed(1)), raw=Object.entries(S).filter(([,x])=>x.n>=5).sort((a,b)=>a[0]<b[0]?-1:1).map(([k,x])=>k+":"+[x.n,f(100*x.p/W),f(x.b1),f(x.bl),f(x.r12),f(x.rr),x.tot,x.no,x.no?Math.round(100*x.avant/x.no):50].join(",")).join(";");
const src=fs.readFileSync(F,"utf8"), re=/const PRO_FP_RAW="([^"]*)"/, old=new Set(src.match(re)[1].split(";")), diff=raw.split(";").filter(x=>!old.has(x));
console.log(`${old.size} lignes en place, ${raw.split(";").length} calculées, ${diff.length} différentes`); diff.slice(0,8).forEach(x=>console.log("  "+x));
if(process.argv.includes("--maj")){ fs.writeFileSync(F,src.replace(re,()=>`const PRO_FP_RAW="${raw}"`)); console.log("src/engine.js mis à jour"); }
