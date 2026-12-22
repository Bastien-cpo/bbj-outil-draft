---
name: relais
description: Clore une séance BBJ et écrire le relais pour la conversation suivante. À utiliser quand une tâche complète est finie, quand la conversation devient longue (vers 15 échanges) ou quand Bastien dit « fais le relais ».
---

# Fin de séance

Les fichiers sont dans le projet Claude « Outil de draft BBJ », dossier `claude/`, jamais dans ce dépôt : il est public.

1. **Questions d'abord.** Poser celles qui restent AVANT de clore. Jamais une question et « tu peux ouvrir une nouvelle conversation » dans le même message.
2. **Journal** : créer `journal/AAAA-MM-JJ.md` (fait, constaté, ouvert). Un fichier par séance (suffixe `-2` si le jour existe déjà), pour ne pas avoir à relire les anciens.
3. **Tâches** : dans `etat.json`, changer seulement `statut` et `maj` (écriture par `edits`, après un `project_read` du fichier dans la conversation, sinon refusée). « fait » = le critère `fini_quand` a été vérifié sur le résultat réel.
4. **Décisions** : elles sont déjà dans `decisions.md`, écrites au moment où Bastien les a données. Vérifier qu'aucune ne manque.
5. **Archive** : copier `relais-outil-draft.md` tel quel dans `archives/relais-AAAA-MM-JJ.md`. Le projet n'a pas de retour arrière.
6. **Nouveau relais** : le réécrire à partir de `etat.json` et du journal, pas de l'ancien relais (un résumé de résumé perd des détails). L'écrire dans un fichier local avec l'outil Write (un fichier créé en Bash est refusé à l'envoi tant qu'il n'a pas été relu), vérifier `wc -c` ≤ 4096, puis l'envoyer avec `local_path`. Trop long : déplacer vers `fiches/`, ne pas résumer.
7. **Dépôt** : `git status` propre et poussé.
8. Finir par : « ✅ Relais enregistré. Tu peux ouvrir une nouvelle conversation avec : *BBJ relais* ».
