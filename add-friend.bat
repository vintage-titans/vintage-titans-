@echo off
setlocal

if not exist "%~dp0server.js" (
  echo Could not find server.js next to this script.
  pause
  exit /b 1
)

set "SERVER_URL=http://localhost:3000"
set "FROM="
set "TO="

if not "%~1"=="" set "FROM=%~1"
if not "%~2"=="" set "TO=%~2"

if "%FROM%"=="" set /p "FROM=Your TikTok username or handle: "
if "%TO%"=="" set /p "TO=Friend's TikTok username or handle: "

if "%FROM%"=="" (
  echo Your handle cannot be empty.
  pause
  exit /b 1
)

if "%TO%"=="" (
  echo Friend handle cannot be empty.
  pause
  exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0add-friend.ps1" -ServerUrl "%SERVER_URL%" -From "%FROM%" -To "%TO%"

if errorlevel 1 pause
exit /b %errorlevel%
