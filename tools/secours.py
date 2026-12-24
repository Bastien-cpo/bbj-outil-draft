# Copie de secours : un seul fichier qui s'ouvre d'un double-clic si GitHub Pages tombe. Sans le favori Drafter : bans et picks se cliquent à la main.
# python3 tools/secours.py [sortie.html]
import base64, json, re, sys
b64=lambda f: "data:image/webp;base64,"+base64.b64encode(open(f,'rb').read()).decode()
t=open('index.html',encoding='utf-8').read()
for f in ('champs.webp','items.webp'):
    assert f"url({f})" in t, f; t=t.replace(f"url({f})",f"url({b64(f)})")
F={f: json.load(open(f,encoding='utf-8')) for f in ('team.json','db/archive-parthenon.json')}
data=json.dumps(F,ensure_ascii=False).replace('</','<\\/')
pre='<script>const SECOURS='+data+';{const f0=window.fetch;window.fetch=(u,o)=>SECOURS[u]?Promise.resolve(new Response(JSON.stringify(SECOURS[u]))):f0(u,o);}</script>'
i=t.index('<script'); t=t[:i]+pre+t[i:]
out=sys.argv[1] if len(sys.argv)>1 else 'BBJ-secours.html'
open(out,'w',encoding='utf-8').write(t); print(out, len(t)//1024, 'Ko')
