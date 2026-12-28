@echo off
setlocal
title Agenda DeCao
cd /d "%~dp0.."
set "PATH=%CD%\..\.ferramentas\node-v22.22.0-win-x64;%PATH%"
set "SITE=http://127.0.0.1:5173/"
call :verificar
if not errorlevel 1 goto abrir
echo Iniciando a agenda da DeCao. Aguarde a abertura do navegador...
start "Agenda DeCao - mantenha esta janela aberta" node.exe scripts\run-framework.mjs dev --hostname 127.0.0.1
for /L %%i in (1,1,30) do (
  timeout /t 1 /nobreak >nul
  call :verificar
  if not errorlevel 1 goto abrir
)
echo Nao foi possivel iniciar a agenda. Confira a janela do servidor.
pause
exit /b 1

:verificar
curl.exe --noproxy "*" -fs --max-time 2 "%SITE%agenda-local.html" | findstr.exe /i /c:"decao-agenda-local" >nul
exit /b %errorlevel%

:abrir
start "" "%SITE%"
