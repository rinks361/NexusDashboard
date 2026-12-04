@echo off
title NEXUS // OS Local Server
cd /d "%~dp0"
node server.mjs
if %errorlevel% neq 0 (
  echo.
  echo Server exited with an error. Press any key to close...
  pause >nul
)
