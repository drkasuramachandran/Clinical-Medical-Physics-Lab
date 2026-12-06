@echo off
setlocal EnableExtensions
title Clinical Medical Physics Interactive Lab
cd /d "%~dp0"

:: ============================================================
:: SETTINGS
:: Leave SITE_URL empty to open the local app.
:: To open your live website instead, set it, e.g.
::   set "SITE_URL=https://medphys.yourdomain.com"
:: ============================================================
set "SITE_URL="
set "LOCAL_URL=http://127.0.0.1:5173"
set "API_URL=http://127.0.0.1:8000"

echo.
echo ============================================================
echo       CLINICAL MEDICAL PHYSICS INTERACTIVE LAB
echo ============================================================

:: If the live website is requested, open it straight away.
if defined SITE_URL (
    echo Opening %SITE_URL% ...
    start "" "%SITE_URL%"
    exit /b 0
)

:: Already running? Go straight to the site.
call :PING "%LOCAL_URL%/"
if not errorlevel 1 (
    call :PING "%API_URL%/api/health"
    if not errorlevel 1 (
        echo App is already running. Opening it now...
        start "" "%LOCAL_URL%"
        exit /b 0
    )
)

echo.
echo [1/6] Checking Node.js and npm...
where node >nul 2>&1 || (echo [ERROR] Node.js not installed: https://nodejs.org/ & goto ERROR)
where npm >nul 2>&1 || (echo [ERROR] npm not available. & goto ERROR)

echo [2/6] Detecting Python...
set "PY_CMD="
where py >nul 2>&1
if not errorlevel 1 (
    py -3.12 --version >nul 2>&1 && set "PY_CMD=py -3.12"
    if not defined PY_CMD py -3.11 --version >nul 2>&1 && set "PY_CMD=py -3.11"
    if not defined PY_CMD py -3 --version >nul 2>&1 && set "PY_CMD=py -3"
)
if not defined PY_CMD (
    where python >nul 2>&1 && set "PY_CMD=python"
)
if not defined PY_CMD (
    echo [ERROR] Python 3.11 or 3.12 not found. Install it and tick "Add Python to PATH".
    goto ERROR
)

echo [3/6] Checking project files...
for %%F in ("server\main.py" "server\requirements.txt" "client\package.json") do (
    if not exist %%F (echo [ERROR] Missing %%~F & goto ERROR)
)

echo [4/6] Preparing backend (first run installs packages)...
if not exist "server\.venv\Scripts\python.exe" (
    %PY_CMD% -m venv "server\.venv" || (echo [ERROR] Could not create virtual environment. & goto ERROR)
    if exist "server\.venv\.deps_ok" del "server\.venv\.deps_ok"
)
if not exist "server\.venv\.deps_ok" (
    "server\.venv\Scripts\python.exe" -m pip install --upgrade pip
    "server\.venv\Scripts\python.exe" -m pip install -r "server\requirements.txt" || (echo [ERROR] Backend install failed. & goto ERROR)
    echo ok> "server\.venv\.deps_ok"
)

echo [5/6] Preparing frontend...
if not exist "client\node_modules" (
    pushd client
    if exist package-lock.json (call npm ci) else (call npm install)
    if errorlevel 1 (popd & echo [ERROR] Frontend install failed. & goto ERROR)
    popd
)

echo [6/6] Starting services...
netstat -ano | findstr /R /C:":8000 .*LISTENING" >nul && (echo [ERROR] Port 8000 is in use. Run STOP_MEDPHYS_LAB.bat first. & goto ERROR)
netstat -ano | findstr /R /C:":5173 .*LISTENING" >nul && (echo [ERROR] Port 5173 is in use. Run STOP_MEDPHYS_LAB.bat first. & goto ERROR)

start "MedPhys API" cmd /k "cd /d ""%~dp0server"" && ""%~dp0server\.venv\Scripts\python.exe"" -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload"
start "MedPhys Web App" cmd /k "cd /d ""%~dp0client"" && npm run dev -- --host 127.0.0.1"

echo Waiting for the app to come up...
call :WAIT "%LOCAL_URL%/"
if errorlevel 1 (echo [ERROR] Frontend did not start. Check the "MedPhys Web App" window. & goto ERROR)

:: Open the website as soon as the frontend answers.
start "" "%LOCAL_URL%"

call :WAIT "%API_URL%/api/health"
if errorlevel 1 echo [WARNING] API not responding yet. Check the "MedPhys API" window.

echo.
echo ============================================================
echo   Running:  %LOCAL_URL%     API docs: %API_URL%/docs
echo   Keep the two service windows open. Stop with STOP_MEDPHYS_LAB.bat
echo ============================================================
timeout /t 4 >nul
endlocal
exit /b 0

:PING
powershell -NoProfile -Command "try{$r=Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 '%~1';if($r.StatusCode -eq 200){exit 0}else{exit 1}}catch{exit 1}" >nul 2>&1
exit /b %errorlevel%

:WAIT
for /L %%I in (1,1,30) do (
    call :PING "%~1"
    if not errorlevel 1 exit /b 0
    timeout /t 2 /nobreak >nul
)
exit /b 1

:ERROR
echo.
echo ============================================================
echo                       STARTUP FAILED
echo ============================================================
echo Fix the issue above and run this file again.
pause
endlocal
exit /b 1
