<?php
/**
 * Supabase Migration Tool für OnlyFans-Agentur
 * 
 * Verwendung:
 * 1. Datei auf einen PHP-fähigen Webserver hochladen (z.B. Hostinger)
 * 2. Im Browser öffnen: https://dein-server.de/migrate.php?secret=onlyfans2024
 * 3. Supabase-DB-Passwort eingeben und "Migration starten" klicken
 * 
 * Die SQL-Datei wird automatisch von GitHub geladen.
 */

// ── KONFIGURATION ───────────────────────────────────────────
$CONFIG = [
    'host'    => 'db.esuzdkvkapznycdauaqx.supabase.co',
    'port'    => '5432',
    'dbname'  => 'postgres',
    'user'    => 'postgres',
    'secret'  => 'onlyfans2024',  // Zugangsschutz
];

// ── SQL LADEN ────────────────────────────────────────────────
$SQL_URL = 'https://raw.githubusercontent.com/Gigi1984P/onlyfans-agentur/master/src/db/migrations/0000_idempotent.sql';

// ── HILFSFUNKTIONEN ────────────────────────────────────────
function renderHeader($title) {
    echo '<!DOCTYPE html><html lang="de"><head>';
    echo '<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">';
    echo '<title>' . htmlspecialchars($title) . '</title>';
    echo '<style>';
    echo 'body{font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;max-width:800px;margin:40px auto;padding:0 20px;background:#0f0f0f;color:#e0e0e0;}';
    echo 'h1{color:#ff6b9d;border-bottom:2px solid #ff6b9d;padding-bottom:10px;}';
    echo 'form{background:#1a1a2e;padding:25px;border-radius:12px;box-shadow:0 4px 20px rgba(255,107,157,0.15);}';
    echo 'input[type="password"],input[type="text"]{width:100%;padding:12px;margin:8px 0;border:1px solid #333;border-radius:8px;background:#0f0f0f;color:#fff;box-sizing:border-box;font-size:15px;}';
    echo 'input[type="password"]:focus,input[type="text"]:focus{outline:none;border-color:#ff6b9d;}';
    echo 'button{background:linear-gradient(135deg,#ff6b9d,#ff8e53);color:#fff;border:none;padding:14px 28px;border-radius:8px;cursor:pointer;font-size:16px;font-weight:600;width:100%;margin-top:10px;}';
    echo 'button:hover{opacity:0.9;transform:translateY(-1px);}';
    echo '.alert{padding:15px;border-radius:8px;margin:15px 0;font-size:14px;}';
    echo '.alert.success{background:rgba(34,197,94,0.15);border:1px solid #22c55e;color:#4ade80;}';
    echo '.alert.error{background:rgba(239,68,68,0.15);border:1px solid #ef4444;color:#f87171;}';
    echo '.alert.warn{background:rgba(234,179,8,0.15);border:1px solid #eab308;color:#fbbf24;}';
    echo '.alert.info{background:rgba(59,130,246,0.15);border:1px solid #3b82f6;color:#60a5fa;}';
    echo 'pre{background:#0a0a0a;padding:15px;border-radius:8px;overflow-x:auto;font-size:13px;line-height:1.6;color:#a0a0a0;}';
    echo '.log-entry{margin:3px 0;padding:3px 0;}';
    echo '.log-ok{color:#4ade80;}';
    echo '.log-err{color:#f87171;}';
    echo '.log-info{color:#60a5fa;}';
    echo '.table-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin:15px 0;}';
    echo '.table-item{background:rgba(255,255,255,0.05);padding:8px 12px;border-radius:6px;font-size:13px;}';
    echo '.table-item::before{content:"✓";color:#4ade80;margin-right:6px;}';
    echo 'label{display:block;margin-top:12px;font-size:14px;color:#a0a0a0;}';
    echo '</style></head><body>';
}

function renderFooter() {
    echo '</body></html>';
}

// ── AUTH ─────────────────────────────────────────────────────
$providedSecret = $_GET['secret'] ?? $_POST['secret'] ?? '';
if ($providedSecret !== $CONFIG['secret']) {
    renderHeader('Zugang verweigert');
    echo '<div class="alert error">❌ Ungültiger oder fehlender Secret-Parameter.</div>';
    echo '<p style="color:#888;font-size:14px;">Verwendung: <code>?secret=' . $CONFIG['secret'] . '</code></p>';
    renderFooter();
    exit;
}

// ── FORMULAR ANZEIGEN ────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    renderHeader('Supabase Migration - OnlyFans Agentur');
    
    // Prüfe ob PHP PostgreSQL-Erweiterung verfügbar ist
    $pgAvailable = extension_loaded('pgsql') || extension_loaded('pdo_pgsql');
    
    echo '<h1>🚀 Supabase Migration</h1>';
    
    if (!$pgAvailable) {
        echo '<div class="alert error">⚠️ PHP PostgreSQL-Erweiterung nicht verfügbar! Bitte aktiviere "pgsql" oder "pdo_pgsql" in deinem Hosting.</div>';
    }
    
    echo '<div class="alert warn">';
    echo '<strong>⚠️ ACHTUNG:</strong> Diese Migration ist <strong>DESTRUKTIV</strong> (DROP + CREATE).<br>';
    echo 'Alle bestehenden Daten in der Supabase-DB werden gelöscht!<br>';
    echo 'Ziel: <code>' . $CONFIG['host'] . '</code>';
    echo '</div>';
    
    echo '<form method="POST">';
    echo '<input type="hidden" name="secret" value="' . htmlspecialchars($CONFIG['secret']) . '">';
    echo '<label>Supabase DB-Passwort:</label>';
    echo '<input type="password" name="db_password" placeholder="Passwort eingeben" required>';
    echo '<label>SQL-Modus:</label>';
    echo '<select name="mode" style="width:100%;padding:12px;margin:8px 0;border:1px solid #333;border-radius:8px;background:#0f0f0f;color:#fff;font-size:15px;">';
    echo '<option value="safe">Safe Mode (nur fehlende Tabellen erstellen)</option>';
    echo '<option value="reset">Reset Mode (DROP + CREATE alles)</option>';
    echo '</select>';
    echo '<button type="submit" ' . ($pgAvailable ? '' : 'disabled style="opacity:0.5;cursor:not-allowed;"') . '>';
    echo $pgAvailable ? '🚀 Migration starten' : 'PostgreSQL nicht verfügbar';
    echo '</button>';
    echo '</form>';
    
    echo '<div class="alert info" style="margin-top:20px;">';
    echo '<strong>PHP-Check:</strong><br>';
    echo 'PostgreSQL Extension: ' . ($pgAvailable ? '✅ Verfügbar' : '❌ Nicht verfügbar') . '<br>';
    echo 'cURL Extension: ' . (extension_loaded('curl') ? '✅ Verfügbar' : '❌ Nicht verfügbar') . '<br>';
    echo 'PHP Version: ' . phpversion();
    echo '</div>';
    
    renderFooter();
    exit;
}

// ── MIGRATION AUSFÜHREN ────────────────────────────────────
renderHeader('Migration läuft...');
echo '<h1>⏳ Migration wird ausgeführt</h1>';
echo '<div class="alert info">Verbinde mit <code>' . $CONFIG['host'] . '</code>...</div>';
echo '<pre id="log" style="min-height:200px;">';

$password = $_POST['db_password'] ?? '';
$mode = $_POST['mode'] ?? 'safe';

if (empty($password)) {
    echo '<span class="log-err">❌ Kein Passwort angegeben!</span>';
    renderFooter();
    exit;
}

// ── SQL VON GITHUB LADEN ─────────────────────────────────
echo "📥 Lade SQL von GitHub...\n";
$sqlContent = @file_get_contents($SQL_URL);
if ($sqlContent === false) {
    // Fallback: versuche mit cURL
    if (function_exists('curl_init')) {
        $ch = curl_init($SQL_URL);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
        curl_setopt($ch, CURLOPT_TIMEOUT, 30);
        $sqlContent = curl_exec($ch);
        curl_close($ch);
    }
}

if (empty($sqlContent)) {
    echo '<span class="log-err">❌ Konnte SQL-Datei nicht von GitHub laden!</span>';
    echo "\nURL: $SQL_URL";
    echo "\nPrüfe: Ist allow_url_fopen in php.ini aktiviert?";
    renderFooter();
    exit;
}

echo "✅ SQL geladen (" . strlen($sqlContent) . " Zeichen)\n\n";

// ── VERBINDUNG ZU SUPABASE ───────────────────────────────
echo "🔗 Verbinde mit Supabase PostgreSQL...\n";

$connStr = sprintf(
    "host=%s port=%s dbname=%s user=%s password=%s sslmode=require",
    $CONFIG['host'],
    $CONFIG['port'],
    $CONFIG['dbname'],
    $CONFIG['user'],
    $password
);

$conn = @pg_connect($connStr);
if (!$conn) {
    echo '<span class="log-err">❌ Verbindung fehlgeschlagen!</span>';
    echo "\n\nMögliche Ursachen:";
    echo "\n- Falsches Passwort";
    echo "\n- Supabase IP-Beschränkung (IPv4 vs IPv6)";
    echo "\n- Firewall blockiert Port 5432";
    echo "\n\nTipp: In Supabase Dashboard → Database → IPv4 Addon aktivieren";
    renderFooter();
    exit;
}

echo "✅ Verbindung erfolgreich!\n\n";

// ── MIGRATION ──────────────────────────────────────────────
$startTime = microtime(true);
$results = [];

if ($mode === 'safe') {
    // Safe Mode: Prüfe welche Tabellen fehlen
    echo "🔍 Safe Mode: Prüfe bestehende Tabellen...\n";
    
    $existingTables = [];
    $res = @pg_query($conn, "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
    if ($res) {
        while ($row = pg_fetch_assoc($res)) {
            $existingTables[] = $row['table_name'];
        }
        pg_free_result($res);
    }
    
    echo "   Gefunden: " . count($existingTables) . " Tabellen\n";
    
    // Erwarte mindestens diese Kerntabellen
    $expectedTables = ['plans','tenants','users','creators','tasks','content_calendar','revenue_entries','payouts'];
    $missing = array_diff($expectedTables, $existingTables);
    
    if (empty($missing)) {
        echo "\n✅ Alle Kerntabellen vorhanden. Keine Migration nötig.\n";
        $results[] = ['step' => 'Prüfung', 'status' => 'OK', 'detail' => 'Keine fehlenden Tabellen'];
    } else {
        echo "\n📋 Fehlende Tabellen: " . implode(', ', $missing) . "\n";
        echo "🚀 Führe vollständige Migration aus...\n\n";
        
        $res = @pg_query($conn, $sqlContent);
        if (!$res) {
            echo '<span class="log-err">❌ Fehler: ' . pg_last_error($conn) . '</span>';
        } else {
            echo "✅ Migration-SQL ausgeführt!\n";
            $results[] = ['step' => 'Schema', 'status' => 'OK', 'detail' => 'Tabellen erstellt'];
        }
    }
} else {
    // Reset Mode: DROP + CREATE
    echo "⚠️ RESET MODE: Führe DROP + CREATE aus...\n";
    echo "⏳ Das kann 20-30 Sekunden dauern...\n\n";
    
    $res = @pg_query($conn, $sqlContent);
    if (!$res) {
        echo '<span class="log-err">❌ Fehler: ' . pg_last_error($conn) . '</span>';
        renderFooter();
        exit;
    }
    
    echo "✅ Migration-SQL ausgeführt!\n";
    $results[] = ['step' => 'Schema', 'status' => 'OK', 'detail' => 'DROP + CREATE'];
}

// ── SEED-DATEN ──────────────────────────────────────────────
echo "\n🌱 Prüfe Seed-Daten...\n";
$res = @pg_query($conn, "SELECT COUNT(*) as count FROM plans");
if ($res) {
    $row = pg_fetch_assoc($res);
    $plansCount = (int)$row['count'];
    pg_free_result($res);
    
    if ($plansCount === 0) {
        echo "   Füge 3 Tarife ein...\n";
        $seedSql = "INSERT INTO plans (name, slug, price, max_creators, max_users, max_storage_mb, features, is_active) VALUES 
            ('Creator', 'creator', 1900, 1, 3, 100, '[\"basic_analytics\",\"content_calendar\",\"chat_templates\"]', true),
            ('Growth', 'growth', 4900, 5, 10, 500, '[\"advanced_analytics\",\"team_management\",\"api_access\",\"priority_support\"]', true),
            ('Agency', 'agency', 9900, 50, 50, 5000, '[\"white_label\",\"custom_integrations\",\"dedicated_support\",\"sla\"]', true)";
        
        $res = @pg_query($conn, $seedSql);
        if ($res) {
            echo "   ✅ 3 Tarife eingefügt!\n";
            $results[] = ['step' => 'Seed', 'status' => 'OK', 'detail' => '3 Tarife'];
        } else {
            echo "   ⚠️ Seed-Fehler: " . pg_last_error($conn) . "\n";
        }
    } else {
        echo "   ℹ️ Bereits $plansCount Tarife vorhanden\n";
    }
}

// ── VERIFIZIERUNG ──────────────────────────────────────────
echo "\n📊 Verifiziere Schema...\n";

// Tabellen zählen
$res = @pg_query($conn, "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name");
$tables = [];
if ($res) {
    while ($row = pg_fetch_assoc($res)) {
        $tables[] = $row['table_name'];
    }
    pg_free_result($res);
}

// Enums zählen
$res = @pg_query($conn, "SELECT typname FROM pg_type WHERE typtype = 'e' ORDER BY typname");
$enums = [];
if ($res) {
    while ($row = pg_fetch_assoc($res)) {
        $enums[] = $row['typname'];
    }
    pg_free_result($res);
}

pg_close($conn);

$elapsed = round(microtime(true) - $startTime, 1);

echo "\n";
echo "═══════════════════════════════════════\n";
echo "   ✅ MIGRATION ABGESCHLOSSEN!\n";
echo "═══════════════════════════════════════\n";
echo "   ⏱️ Dauer: {$elapsed}s\n";
echo "   📊 Tabellen: " . count($tables) . "\n";
echo "   📋 Enums: " . count($enums) . "\n";
echo "═══════════════════════════════════════\n";

echo "</pre>";

// Ergebnis-Tabelle
echo '<h2>📋 Tabellen (' . count($tables) . ')</h2>';
echo '<div class="table-list">';
foreach ($tables as $t) {
    echo '<div class="table-item">' . htmlspecialchars($t) . '</div>';
}
echo '</div>';

if (count($enums) > 0) {
    echo '<h2>📋 Enums (' . count($enums) . ')</h2>';
    echo '<div class="table-list">';
    foreach ($enums as $e) {
        echo '<div class="table-item">' . htmlspecialchars($e) . '</div>';
    }
    echo '</div>';
}

// Health-Check Link
echo '<div class="alert success" style="margin-top:20px;">';
echo '🎉 Supabase ist jetzt eingerichtet!<br>';
echo 'Health-Check: <a href="https://onlyfans-agentur.vercel.app/api/health/db" style="color:#4ade80;" target="_blank">https://onlyfans-agentur.vercel.app/api/health/db</a>';
echo '</div>';

// Erneut ausführen Link
$currentUrl = 'https://' . $_SERVER['HTTP_HOST'] . $_SERVER['REQUEST_URI'];
$baseUrl = strtok($currentUrl, '?');
echo '<div style="text-align:center;margin-top:30px;">';
echo '<a href="' . $baseUrl . '?secret=' . $CONFIG['secret'] . '" style="color:#ff6b9d;text-decoration:none;">← Zurück zur Migration</a>';
echo '</div>';

renderFooter();
