#!/bin/sh
# Passe de test avant chaque version : moteur (50 drafts aléatoires, N=300 pour une passe complète) puis affichage (drafts complètes, fiches à chaque étape)
cd "$(dirname "$0")/.." && node tests/engine_fuzz.js && python3 tests/ui_scenarios.py
