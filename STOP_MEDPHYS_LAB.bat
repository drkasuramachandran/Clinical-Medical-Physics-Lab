
@echo off
setlocal EnableExtensions
title Stop Clinical Medical Physics Lab

echo.
echo ============================================================
echo       STOPPING CLINICAL MEDICAL PHYSICS LAB
echo ============================================================
echo.

for %%P in (8000 5173) do (
    echo Checking port %%P...

    for /f "tokens=5" %%A in ('netstat -ano ^| findstr ":%%P " ^| findstr "LISTENING"') do (
        echo Stopping process %%A...
        taskkill /PID %%A /T /F >nul 2>nul
    )
)

echo.
echo Medical Physics Lab services stopped.
echo.

pause
endlocal

