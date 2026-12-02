@echo off
rem Retire la veille automatique (lancement au demarrage) et l'arrete si elle tourne.
del "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\BBJ veille fin de serie.vbs" 2>nul
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='powershell.exe'\" | Where-Object { $_.CommandLine -like '*bbj-veille.ps1*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }"
echo Veille retiree : plus rien ne tourne en arriere-plan.
pause
