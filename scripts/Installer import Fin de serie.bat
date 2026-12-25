@echo off
rem Enregistre le lien bbj-import:// pour ce compte Windows (pas besoin d'etre administrateur).
rem Le bouton "Fin de serie" de l'outil l'ouvre : bbj-importer.ps1 fait UNE passe (import + publication) puis s'arrete. Rien ne tourne en arriere-plan.
set "PS1=%~dp0bbj-importer.ps1"
reg add "HKCU\Software\Classes\bbj-import" /ve /d "URL:BBJ Import Fin de serie" /f >nul
reg add "HKCU\Software\Classes\bbj-import" /v "URL Protocol" /d "" /f >nul
reg add "HKCU\Software\Classes\bbj-import\shell\open\command" /ve /d "powershell.exe -NoProfile -ExecutionPolicy Bypass -File \"%PS1%\" -Lien \"%%1\"" /f >nul
echo Import automatique installe : "Fin de serie" lancera %PS1%
echo Pour le retirer : "Desinstaller import Fin de serie.bat"
pause
