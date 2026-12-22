#!/bin/sh
# Sortie de version en une commande : synchro → build → tests moteur → contrôles (fichiers du site, docs, versions) → notes qui ont bougé → commit → push.
# Usage : tools/release.sh "Message de commit"            (50 drafts)
#         N=300 tools/release.sh "Message"                 (passe complète, avant un match officiel)
#         NOPUSH=1 tools/release.sh "Message"              (commit local seulement)
set -e
cd "$(dirname "$0")/.."
MSG="${1:?Message de commit manquant}"
git pull --rebase --autostash -q origin main                      # le script du PC pousse team.json et db/raw
python3 build.py
OUT=$(node tests/engine_fuzz.js); echo "$OUT"
echo "$OUT" | grep -q "Moteur : OK" || { echo "ÉCHEC des tests moteur : rien n'est commité."; exit 1; }
node tests/cas.js || { echo "Un bug déjà corrigé est revenu : rien n'est commité."; exit 1; }
if ! git diff --quiet HEAD -- src/ui.js src/template.html src/engine.js relay; then python3 tests/ui_scenarios.py 2>/dev/null || { echo "Affichage ou favori en panne : rien n'est commité."; exit 1; }; fi
node tests/controle.js || { echo "Rien n'est commité."; exit 1; }
node tests/notes.js                                               # n'arrête pas : à montrer à Bastien si des notes ont bougé
git add -A
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -q -m "$MSG" -m "Co-Authored-By: Claude <noreply@anthropic.com>"
[ -n "$NOPUSH" ] && { echo "Commit local (NOPUSH)."; exit 0; }
git -c push.negotiate=true push -q origin main && echo "Poussé : site à jour dans 1-2 min (https://bastien-cpo.github.io/bbj-outil-draft/)"
