@echo off
title FixMyCity - iniciar API y web
echo Encendiendo la API (puerto 4000) y la web (puerto 3000)...
start "FixMyCity API" cmd /k "cd /d %~dp0api && npm run dev"
start "FixMyCity Web" cmd /k "cd /d %~dp0web && npm run dev"
echo.
echo Se abrieron dos ventanas. Cuando la web diga "Ready", abre http://localhost:3000
echo Para apagar todo, cierra esas dos ventanas (o Ctrl + C en cada una).
timeout /t 6 >nul
