@echo off
REM Supabase Migration Runner für Windows
REM Verwendung: doppelklick auf migrate.bat oder: migrate.bat

echo ======================================
echo Supabase Migration - OnlyFans Agentur
echo ======================================
echo.

REM Prüfe Python
python --version > nul 2>&1
if errorlevel 1 (
    echo ❌ Python nicht gefunden. Bitte installiere Python 3:
    echo    https://www.python.org/downloads/
    echo    WICHTIG: Beim Setup "Add Python to PATH" ankreuzen!
    pause
    exit /b 1
)

echo ✅ Python gefunden
for /f "tokens=*" %%a in ('python --version') do (
    echo    %%a
)

REM Prüfe pip
python -m pip --version > nul 2>&1
if errorlevel 1 (
    echo ❌ pip nicht gefunden.
    pause
    exit /b 1
)

REM Installiere psycopg2 falls nötig
echo.
echo 📦 Prüfe psycopg2...
python -c "import psycopg2" > nul 2>&1
if errorlevel 1 (
    echo 📦 Installiere psycopg2-binary...
    python -m pip install psycopg2-binary
    if errorlevel 1 (
        echo ❌ Installation fehlgeschlagen.
        pause
        exit /b 1
    )
    echo ✅ psycopg2-binary installiert
) else (
    echo ✅ psycopg2 ist installiert
)

echo.
echo 🚀 Starte Migration...
echo.

REM Führe Migration aus
python supabase_migrate.py

pause
