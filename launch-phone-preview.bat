@echo off
title Amal Mobile Preview Popup
echo Launching Amal (আমল) Mobile Phone Popup...
start "" "chrome.exe" --app="http://localhost:8081" --window-size=430,920 --window-position=120,60
if errorlevel 1 (
    start "" "msedge.exe" --app="http://localhost:8081" --window-size=430,920 --window-position=120,60
)
echo Done! Phone window should now be open.
