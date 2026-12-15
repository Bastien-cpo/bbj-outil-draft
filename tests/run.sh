#!/bin/sh
# Passe de test avant chaque version : moteur (50 drafts, N=300 avant un match officiel) puis affichage (Playwright + python3 -m http.server 8765) (drafts complètes, fiches à chaque étape)
cd "$(dirname "$0")/.." && node tests/engine_fuzz.js && python3 tests/ui_scenarios.py
