#!/bin/sh
# Sortie de version en une commande : synchro → build → tests moteur → contrôle version/changelog → commit → push.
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
V=$(grep -o 'BBJ OUTIL DRAFT <small>v[0-9.]*' src/template.html | sed 's/.*<small>//')
head -12 CHANGELOG.md | grep -q "^## $V" || echo "ATTENTION : pas d'entrée « ## $V » en tête de CHANGELOG.md"
git add -A
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -q -m "$MSG" -m "Co-Authored-By: Claude <noreply@anthropic.com>"
[ -n "$NOPUSH" ] && { echo "Commit local (NOPUSH)."; exit 0; }
git -c push.negotiate=true push -q origin main && echo "Poussé : site à jour dans 1-2 min (https://bastien-cpo.github.io/bbj-outil-draft/)"
