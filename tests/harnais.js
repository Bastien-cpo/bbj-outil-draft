// Charge tout le code du site (src/*.js, dans l'ordre de build.py) sans navigateur. Un seul endroit : les tests voient le même moteur que l'équipe.
// Usage : const {run, team}=require("./harnais")();  run("scorePick(...)") évalue du code dans l'outil.
const fs=require("fs"), path=require("path"), vm=require("vm"), R=path.join(__dirname,"..");
module.exports=function(){
  const order=[...fs.readFileSync(R+"/build.py","utf8").matchAll(/'([a-z0-9]+\.js)'/g)].map(m=>m[1]);
  // Faux navigateur : tout objet du DOM répond « rien », seul le calcul nous intéresse
  const el=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>"":k==="length"?0:k==="children"||k==="forEach"?[]:k in t?t[k]:el(), set:()=>true, apply:()=>el()});
  const store={}, team=JSON.parse(fs.readFileSync(R+"/team.json","utf8"));
  const ctx={console,URL,URLSearchParams,TextEncoder,TextDecoder,module:{exports:{}},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,
    fetch:()=>Promise.resolve({ok:false}),location:{search:"",hash:"",pathname:"/"},innerWidth:1280,scrollY:0,
    localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},
    document:{hidden:false,activeElement:null,body:el(),documentElement:el(),querySelector:()=>el(),querySelectorAll:()=>[],getElementById:()=>null,createElement:()=>el(),addEventListener(){}},
    addEventListener(){}};
  ctx.window=ctx; vm.createContext(ctx);
  vm.runInContext(order.map(f=>fs.readFileSync(R+"/src/"+f,"utf8")).join("\n"),ctx,{filename:"outil.js"});
  const run=c=>vm.runInContext(c,ctx);
  // Profil de l'équipe : sans lui l'affinité est neutre et les notes sont fausses (piège déjà rencontré en v3.6)
  ctx.__team=team; ctx.__arch=JSON.parse(fs.readFileSync(R+"/db/archive-parthenon.json","utf8")).series.map(s=>({...s,arch:true}));
  run("cfg=migrate(Object.assign(defaultConfig(),__team.config)); history=__team.history; fixNames(); ARCH=__arch; prep.lineup={...DEF_LINEUP}; refreshTeamFP();");
  return {run, team, ctx};
};
