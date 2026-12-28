@echo off
rem Magaza anons sayfasini acar. Baslangic klasorune koyulursa Windows acilinca calisir.
timeout /t 15 /nobreak >nul
set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
start "" "%CHROME%" --user-data-dir="%LOCALAPPDATA%\MagazaAnons" --autoplay-policy=no-user-gesture-required --no-first-run --no-default-browser-check --app=https://www.netmesai.xyz/anons/
