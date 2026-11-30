@echo off
chcp 65001 >nul
title Florauna - Jogo
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo ============================================
  echo  Node.js nao encontrado neste computador.
  echo.
  echo  1^) Abra https://nodejs.org
  echo  2^) Baixe a versao LTS e instale ^(Next, Next, Finish^)
  echo  3^) De dois cliques neste arquivo de novo
  echo ============================================
  echo.
  pause
  exit /b
)

if not exist "node_modules" (
  echo.
  echo Instalando as dependencias do jogo. Aguarde alguns minutos...
  echo.
  call npm install
  if errorlevel 1 (
    echo.
    echo Deu erro no npm install. Tire uma foto desta janela e mostre ao assistente.
    pause
    exit /b
  )
)

echo.
echo Abrindo o jogo no navegador...
echo ^(para parar o jogo, feche esta janela^)
echo.
call npm run dev -- --open
pause
