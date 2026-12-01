@echo off
rem Lance la veille "Fin de serie" a chaque demarrage de Windows (dossier Demarrage, sans droits administrateur) et la demarre tout de suite.
set "VBS=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\BBJ veille fin de serie.vbs"
> "%VBS%" echo CreateObject("WScript.Shell").Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File ""%~dp0bbj-veille.ps1""", 0, False
start "" wscript.exe "%VBS%"
echo Veille installee : elle tourne maintenant et se relancera a chaque demarrage de Windows.
echo Le detail de chaque import est dans log.txt
pause
