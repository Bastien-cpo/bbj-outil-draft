@echo off
rem Importe les series enregistrees par "Fin de serie" (Telechargements) : parties retrouvees dans l'historique LoL puis publiees sur GitHub.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0bbj-importer.ps1"
echo.
pause
