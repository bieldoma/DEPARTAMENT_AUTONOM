@echo off
REM Abre OpenCode asegurando que OpenDesign esté en marcha (doble clic o con argumentos).
chcp 65001 >NUL
powershell -NoProfile -File "%~dp0opencode-opendesign.ps1" %*
exit /b %ERRORLEVEL%
