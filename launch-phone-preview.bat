@echo off
title Amal Mobile Preview Popup
echo Launching Amal (আমল) Mobile Phone Popup...

powershell -NoProfile -Command "try { Invoke-WebRequest -Uri 'http://localhost:8081' -UseBasicParsing -TimeoutSec 2 | Out-Null; exit 0 } catch { exit 1 }"
if errorlevel 1 (
    echo Starting Expo Web server on port 8081...
    start "Amal Metro Server" /MIN cmd /c "cd /d \"%~dp0amal\" && npx expo start --web --port 8081"
    powershell -NoProfile -Command "$i=0; while ($i -lt 30) { try { Invoke-WebRequest -Uri 'http://localhost:8081' -UseBasicParsing -TimeoutSec 2 | Out-Null; exit 0 } catch { Start-Sleep -Seconds 1; $i++ } }"
)

start "" "chrome.exe" --new-window --app="http://localhost:8081/" --window-size=420,860 --window-position=120,50
if errorlevel 1 (
    start "" "msedge.exe" --new-window --app="http://localhost:8081/" --window-size=420,860 --window-position=120,50
)
echo Done! Phone window should now be open.
