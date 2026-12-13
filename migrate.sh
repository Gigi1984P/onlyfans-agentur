#!/bin/bash
# Supabase Migration Runner für Linux/Mac
# Verwendung: bash migrate.sh

set -e

echo "======================================"
echo "Supabase Migration - OnlyFans Agentur"
echo "======================================"
echo ""

# Prüfe Python
if ! command -v python3 &> /dev/null; then
    echo "❌ python3 nicht gefunden. Bitte installiere Python 3:"
    echo "   https://www.python.org/downloads/"
    exit 1
fi

echo "✅ Python3 gefunden: $(python3 --version)"

# Prüfe pip
if ! command -v pip3 &> /dev/null; then
    echo "❌ pip3 nicht gefunden."
    exit 1
fi

# Installiere psycopg2 falls nötig
echo ""
echo "📦 Prüfe psycopg2..."
if python3 -c "import psycopg2" 2>/dev/null; then
    echo "✅ psycopg2 ist installiert"
else
    echo "📦 Installiere psycopg2-binary..."
    pip3 install --user psycopg2-binary
    echo "✅ psycopg2-binary installiert"
fi

echo ""
echo "🚀 Starte Migration..."
echo ""

# Führe Migration aus
python3 supabase_migrate.py
