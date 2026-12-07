@echo off
title uncompiled.om — Stream Studio Server
cd /d "%~dp0"

if not exist "studio\.next" (
  echo [uncompiled.om] First-time setup: building Next.js Stream Studio...
  call npm run studio:build
)

echo.
echo  uncompiled.om Stream Studio starting on http://0.0.0.0:3456
echo  Open http://127.0.0.1:3456/dashboard on PC (or your Wi-Fi IP on Phone)
echo.

start "" cmd /c "timeout /t 2 /nobreak >nul && start http://127.0.0.1:3456/dashboard"
call npm run studio:start
