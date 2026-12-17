@echo off
title Sonolife - servidor local
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo O Node.js nao esta instalado.
  echo Baixe em https://nodejs.org ^(versao LTS^), instale e abra este arquivo de novo.
  start https://nodejs.org
  pause
  exit /b
)
echo Abrindo a pagina no navegador...
start "" http://localhost:3000
node server.js
pause
