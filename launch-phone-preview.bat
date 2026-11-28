@echo off
title Amal Mobile Preview Popup
echo Launching Amal (আমল) Mobile Phone Popup...
start "" "chrome.exe" --new-window --app="http://localhost:8081/(tabs)" --window-size=420,860 --window-position=120,50
if errorlevel 1 (
    start "" "msedge.exe" --new-window --app="http://localhost:8081/(tabs)" --window-size=420,860 --window-position=120,50
)
echo Done! Phone window should now be open.
