// Contrôles qui évitent les erreurs déjà faites : fichier du site déplacé, doc périmée, index.html pas reconstruit. Lancé par tools/release.sh.
const fs=require("fs"), path=require("path"), {execSync}=require("child_process"), R=path.join(__dirname,".."), rd=f=>fs.readFileSync(R+"/"+f,"utf8"), ok=f=>fs.existsSync(R+"/"+f), E=[];
const src=fs.readdirSync(R+"/src").filter(f=>f.endsWith(".js")).map(f=>rd("src/"+f)).join("\n"), ui=rd("src/ui.js"), tpl=rd("src/template.html"), site=rd("index.html");
// 1. Tout fichier que le site ou le favori charge doit exister (le 15/12, relay/overlay.js déplacé = favori Drafter muet pendant une semaine)
const files=new Set([...ui.matchAll(/fetch\("([^"]+)"/g)].map(m=>m[1])); [...ui.matchAll(/U\+'([^'?]+)/g)].forEach(m=>files.add(m[1])); [...tpl.matchAll(/url\(["']?([^"')]+\.webp)/g)].forEach(m=>files.add(m[1]));
files.forEach(f=>{ if(!ok(f)) E.push(`fichier chargé par le site mais absent : ${f}`); }); if(files.size<4) E.push("contrôle des fichiers du site : moins de 4 fichiers trouvés, le motif de recherche ne marche plus");
// 1 bis. Deux fonctions du même nom : la dernière écrase l'autre sans erreur (24/12, les bans de la draft ne s'affichaient plus)
{ const N=[...src.matchAll(/^function ([\w$]+)/gm)].map(m=>m[1]), D=[...new Set(N.filter((x,i)=>N.indexOf(x)!==i))]; if(D.length) E.push("fonction définie deux fois : "+D.join(", ")); }
// 2. index.html = src/ assemblé
const last=ui.trim().split("\n").pop(); if(!site.includes(last)||!site.includes(rd("src/engine.js").trim().slice(-400))) E.push("index.html n'est pas à jour : python3 build.py");
// 3. Les docs ne citent que des fichiers et des fonctions qui existent
const docs=["CLAUDE.md","README.md","docs/CONTEXTE.md","docs/EQUIPE.md","db/README.md",...fs.readdirSync(R+"/.claude/skills").map(d=>`.claude/skills/${d}/SKILL.md`)];
for(const f of docs){ const t=rd(f).replace(/```[\s\S]*?```/g,"");
  for(const m of t.matchAll(/`((?:src|docs|tools|tests|scripts|db|archive|relay|guides)\/[\w./-]*)`/g)) if(!ok(m[1])) E.push(`${f} cite ${m[1]}, qui n'existe pas`);
  if(f==="CLAUDE.md"||f==="docs/CONTEXTE.md") for(const m of t.matchAll(/`([a-z]\w*[A-Z]\w*|[A-Z][A-Z0-9_]{3,})`/g)) if(!new RegExp("(?<![\\w$])"+m[1]+"(?![\\w$])").test(src)) E.push(`${f} cite ${m[1]}, absent du code`); }
// 4. Version : la même partout ; la doc du moteur suit le moteur
const V=(tpl.match(/<small>v([\d.]+)/)||[])[1], C=(rd("docs/CONTEXTE.md").match(/vérifié pour la v([\d.]+)/)||[])[1], H=(rd("CHANGELOG.md").match(/^## v([\d.]+)/m)||[])[1];
if(H!==V) E.push(`version affichée v${V}, changelog v${H}`);
let ch=""; try{ ch=execSync("git diff --name-only HEAD",{cwd:R}).toString(); }catch(e){}
if(/src\/engine\.js/.test(ch)&&C!==V) E.push(`engine.js change mais docs/CONTEXTE.md est vérifié pour la v${C} : relire les passages concernés, puis mettre « vérifié pour la v${V} »`);
if(rd("CLAUDE.md").length>7500) E.push("CLAUDE.md dépasse 7,5 Ko : déplacer du détail vers docs/ (il est relu à chaque message)");
if(fs.statSync(R+"/team.json").size>8e5) E.push("team.json dépasse 800 Ko : l'import du PC casse à 1 Mo (limite de l'API GitHub), archiver les vieilles séries (db/README.md)");
if(E.length){ console.log("Contrôle : "+E.length+" problème(s)\n- "+E.join("\n- ")); process.exitCode=1; } else console.log("Contrôle : OK (fichiers du site, docs, versions)");
