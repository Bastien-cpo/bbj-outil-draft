const d=require('/tmp/v/d.json'),k=x=>[x.id,x.opp,x.i,x.r].join('|'),M=new Map(d.B.filter(x=>!x.ban).map(x=>[k(x),x]));
const L=d.A.filter(x=>!x.ban).map(a=>({a,b:M.get(k(a))})).filter(p=>p.a.l[0].n!==p.b.l[0].n&&p.a.joue!==undefined)
.map(p=>{const old=p.b.l.find(y=>y.n===p.a.l[0].n),nw=p.a.l.find(y=>y.n===p.b.l[0].n);return{...p,old,nw,g:p.b.l[0].s-(old?old.s:0)}}).sort((x,y)=>y.g-x.g);
const seen=new Set(),ct={};let n=0;for(const p of L){const key=p.a.l[0].n+p.b.l[0].n;if(seen.has(key)||(ct[p.a.r]||0)>=2)continue;seen.add(key);ct[p.a.r]=(ct[p.a.r]||0)+1;
console.log(`${p.a.opp} ${p.a.id} ${p.a.r} | nous ${p.a.us} | eux ${p.a.them}\n  avant ${p.a.l[0].n} ${p.a.l[0].s} [${p.a.l[0].a.join('; ')} ${p.a.l[0].b}] -> ${p.old&&p.old.s}\n  après ${p.b.l[0].n} ${p.b.l[0].s} (avant ${p.nw&&p.nw.s}) [${p.b.l[0].a.join('; ')} ${p.b.l[0].b}]\n  old now [${p.old&&p.old.a.join('; ')} ${p.old&&p.old.b}]`);if(++n>=10)break}
