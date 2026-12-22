---
name: grill-me
description: Interroger Bastien avant de coder une idée encore floue de l'outil de draft (nouvelle règle de note, famille, onglet). À utiliser quand il dit « grill-me », « questionne-moi » ou « challenge mon idée ».
---

# Grill-me

Adapté de github.com/mattpocock/skills (`grill-me` + `grilling`, commit 6634aff, licence MIT). Changements : 3 questions par tour au lieu de toutes, pas de sous-agent (coût), réponses écrites dans les décisions.

Le but est une compréhension commune avant d'écrire du code : une règle mal comprise coûte une version à refaire.

1. **Chercher les faits soi-même** (code, `team.json`, `decisions.md`). Ne demander à Bastien que des décisions, jamais ce qui se vérifie.
2. **Poser 3 questions au maximum par tour**, celles dont les autres dépendent. Une question qui dépend d'une autre encore ouverte attend le tour suivant.
3. Pour chaque question, donner la réponse recommandée, tournée pour que « oui » suffise :
   ```
   ❓ Q1 - <titre> : <question, avec un exemple de draft concret>
   ➡️ <réponse recommandée et pourquoi>
   ```
4. Chercher les cas qui cassent l'idée : blue et red, flex, adversaire non préparé, champion rare, effet sur l'adversaire auto.
5. S'arrêter dès que plus rien d'important n'est supposé. Résumer en 5 lignes : règle, exemples qui serviront de tests, ce qui ne change pas. Attendre le « oui » avant de coder.
6. Écrire les décisions dans `claude/decisions.md` (projet Claude) dans le même tour, avec la raison.

Ne pas l'utiliser pour une prépa adverse, un import ou une correction évidente : là, agir.
