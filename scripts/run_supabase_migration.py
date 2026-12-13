#!/usr/bin/env python3
"""
Supabase Migration Runner für OnlyFans-Agentur
===============================================

Führt alle SQL-Migrationen in der richtigen Reihenfolge auf Supabase aus.

Verwendung:
    export SUPABASE_DB_PASSWORD="dein-passwort"
    python3 scripts/run_supabase_migration.py

Oder interaktiv:
    python3 scripts/run_supabase_migration.py
    → Passwort wird abgefragt
"""

import os
import sys
import subprocess
import time
import getpass

# ============================================================
# KONFIGURATION
# ============================================================
SUPABASE_HOST = "db.yvwxpqjhqstrkpaecvty.supabase.co"
SUPABASE_PORT = "5432"
SUPABASE_DB = "postgres"
SUPABASE_USER = "postgres"

# Migrationen in Reihenfolge
MIGRATION_FILES = [
    "src/db/migrations/0000_idempotent.sql",
    "src/db/migrations/20241211_add_2fa_backup_codes.sql",
    "src/db/migrations/20241213_add_docusign_contract_fields.sql",
    "src/db/migrations/20241213_add_sevdesk_fields.sql",
    "src/db/migrations/20241213_add_lexoffice_fields.sql",
]


def ensure_psycopg2():
    try:
        import psycopg2
        return True
    except ImportError:
        print("📦 psycopg2 nicht installiert. Installiere jetzt...")
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "psycopg2-binary"])
            import psycopg2
            print("✅ psycopg2-binary installiert!")
            return True
        except Exception as e:
            print(f"❌ Installation fehlgeschlagen: {e}")
            print("Bitte manuell installieren: pip3 install psycopg2-binary")
            return False


def read_sql_file(filepath):
    """Liest eine SQL-Datei und entfernt Drizzle-Kommentare."""
    if not os.path.exists(filepath):
        print(f"⚠️  Datei nicht gefunden: {filepath}")
        return None

    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    # Drizzle statement-breakpoint Kommentare entfernen
    lines = content.split("\n")
    cleaned = []
    for line in lines:
        if "--> statement-breakpoint" in line:
            continue
        cleaned.append(line)

    return "\n".join(cleaned)


def run_migration():
    import psycopg2

    password = os.environ.get("SUPABASE_DB_PASSWORD")
    if not password:
        password = getpass.getpass("Supabase DB Passwort eingeben: ")

    conn_params = {
        'host': SUPABASE_HOST,
        'port': SUPABASE_PORT,
        'dbname': SUPABASE_DB,
        'user': SUPABASE_USER,
        'password': password,
        'sslmode': 'require',
        'connect_timeout': 30
    }

    print("=" * 60)
    print("SUPABASE MIGRATION RUNNER")
    print("=" * 60)
    print(f"Host: {SUPABASE_HOST}")
    print(f"Datenbank: {SUPABASE_DB}")
    print()

    # Verbindung testen
    try:
        conn = psycopg2.connect(**conn_params)
        cur = conn.cursor()
        print("✅ Verbindung erfolgreich!")
        print()
    except Exception as e:
        print(f"❌ Verbindung fehlgeschlagen: {e}")
        sys.exit(1)

    # Jede Migration ausführen
    total_files = len(MIGRATION_FILES)
    for i, filepath in enumerate(MIGRATION_FILES, 1):
        sql = read_sql_file(filepath)
        if not sql:
            continue

        filename = os.path.basename(filepath)
        print(f"[{i}/{total_files}] Führe aus: {filename} ...")

        try:
            start = time.time()
            cur.execute(sql)
            conn.commit()
            elapsed = time.time() - start
            print(f"   ✅ OK ({elapsed:.1f}s)")
        except Exception as e:
            conn.rollback()
            print(f"   ❌ FEHLER: {e}")
            # Bei fatalen Fehlern abbrechen, sonst weitermachen
            if "already exists" not in str(e).lower():
                retry = input("   Weitermachen? (y/n): ").strip().lower()
                if retry != 'y':
                    sys.exit(1)
            else:
                print("   ℹ️  Objekt existiert bereits – übersprungen.")

    # Erfolgsprüfung
    print()
    print("=" * 60)
    print("PRÜFUNG")
    print("=" * 60)

    cur.execute("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public'")
    table_count = cur.fetchone()[0]

    cur.execute("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name")
    tables = [row[0] for row in cur.fetchall()]

    cur.execute("SELECT COUNT(*) FROM plans")
    plans_count = cur.fetchone()[0]

    print(f"📊 Tabellen: {table_count}")
    print(f"🌱 Tarife (plans): {plans_count}")
    print()
    print("Tabellen:")
    for t in tables:
        print(f"  ✓ {t}")

    print()
    print("=" * 60)
    print("✅ MIGRATION ABGESCHLOSSEN!")
    print("=" * 60)
    print()
    print("Health-Check:")
    print("  https://onlyfans-agentur.vercel.app/api/health/db")

    cur.close()
    conn.close()


if __name__ == "__main__":
    if ensure_psycopg2():
        run_migration()
    else:
        sys.exit(1)
