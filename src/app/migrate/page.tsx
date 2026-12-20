'use client';

import { useState } from 'react';
import { useI18n } from '@/lib/i18n/provider';

export default function MigratePage() {
  const { t } = useI18n();
  const [secret, setSecret] = useState('onlyfans-migrate-2024');
  const [mode, setMode] = useState('safe');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{status: string; html: string; type: 'ok' | 'err' | 'warn'} | null>(null);

  async function runMigration() {
    if (!secret.trim()) {
      alert(t('errors.secretRequired'));
      return;
    }

    setLoading(true);
    setResult({ status: '⏳ ' + t('common.loadingDots'), html: t('common.connectSupabase'), type: 'warn' });

    try {
      const res = await fetch(`/api/admin/migrate?token=${encodeURIComponent(secret.trim())}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode })
      });

      const data = await res.json();

      if (res.ok && data.status && data.status.includes('✅')) {
        setResult({
          status: '✅ Erfolgreich',
          html: formatSuccess(data),
          type: 'ok'
        });
      } else if (data.status && data.status.includes('⚠️')) {
        setResult({
          status: 'ℹ️ ' + t('common.alreadyComplete'),
          html: formatSuccess(data),
          type: 'ok'
        });
      } else {
        setResult({
          status: '❌ Fehler',
          html: formatError(data),
          type: 'err'
        });
      }
    } catch (err: any) {
      setResult({
        status: '❌ Netzwerkfehler',
        html: `<span class="log-err">${err.message}</span><br><br>Tipp: Prüfe ob der Migration-Endpoint erreichbar ist.`,
        type: 'err'
      });
    } finally {
      setLoading(false);
    }
  }

  function formatSuccess(data: any) {
    let html = '';
    html += `<span class="log-ok">Status: ${data.status || 'OK'}</span><br>`;
    if (data.mode) html += `Modus: ${data.mode}<br>`;
    if (data.duration) html += `Dauer: ${data.duration}<br>`;
    html += `<br>📊 Tabellen: ${data.tables?.total || 0}<br>`;

    if (data.tables?.list?.length) {
      html += `<div class="table-grid">`;
      data.tables.list.forEach((t: string) => {
        html += `<div class="table-item">${t}</div>`;
      });
      html += `</div>`;
    }

    if (data.enums?.total) {
      html += `<br>📋 Enums: ${data.enums.total}<br>`;
      data.enums.list.forEach((e: string) => {
        html += `  <span class="log-ok">✓</span> ${e}<br>`;
      });
    }

    if (data.healthCheck) {
      html += `<br>🔗 <a href="${data.healthCheck}" target="_blank" style="color:#60a5fa">{t('common.openHealthCheck')}</a>`;
    }

    return html;
  }

  function formatError(data: any) {
    let html = `<span class="log-err">Status: ${data.status || 'Fehler'}</span><br>`;
    if (data.error) html += `<br>Fehler: ${data.error}<br>`;
    if (data.hint) html += `<br>Hinweis: ${data.hint}<br>`;
    return html;
  }

  return (
    <>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0}
        body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#0a0a0a;color:#e0e0e0}
        .migrate-wrap{display:flex;align-items:center;justify-content:center;min-height:100vh;padding:20px}
        .migrate-container{width:100%;max-width:500px;background:#141420;border:1px solid #222;border-radius:16px;padding:35px;box-shadow:0 8px 32px rgba(255,107,157,0.1)}
        .migrate-h1{font-size:1.5rem;color:#ff6b9d;margin-bottom:8px}
        .migrate-sub{color:#888;font-size:0.9rem;margin-bottom:25px}
        .migrate-group{margin-bottom:18px}
        .migrate-label{display:block;font-size:0.85rem;color:#aaa;margin-bottom:6px}
        .migrate-input, .migrate-select{width:100%;padding:12px 14px;background:#0a0a0a;border:1px solid #333;border-radius:8px;color:#fff;font-size:1rem}
        .migrate-input:focus, .migrate-select:focus{outline:none;border-color:#ff6b9d}
        .migrate-btn{width:100%;padding:14px;background:linear-gradient(135deg,#ff6b9d,#ff8e53);border:none;border-radius:8px;color:#fff;font-size:1rem;font-weight:600;cursor:pointer;margin-top:8px}
        .migrate-btn:hover{opacity:0.9}
        .migrate-btn:disabled{opacity:0.4;cursor:not-allowed}
        .migrate-result{margin-top:25px;padding:18px;background:#0a0a0a;border:1px solid #222;border-radius:10px}
        .migrate-result.ok{border-color:#22c55e}
        .migrate-result.err{border-color:#ef4444}
        .migrate-result.warn{border-color:#eab308}
        .migrate-pre{font-size:0.8rem;color:#aaa;white-space:pre-wrap;word-break:break-all;margin-top:10px;line-height:1.6;max-height:400px;overflow-y:auto}
        .migrate-log-ok{color:#4ade80}
        .migrate-log-err{color:#f87171}
        .migrate-log-info{color:#60a5fa}
        @keyframes spin{to{transform:rotate(360deg)}
        .migrate-spinner{display:inline-block;width:16px;height:16px;border:2px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 1s linear infinite;margin-right:8px;vertical-align:middle}
        .migrate-badge{display:inline-block;padding:4px 12px;border-radius:6px;font-size:0.75rem;font-weight:600;margin-bottom:15px}
        .migrate-badge.ok{background:rgba(34,197,94,0.15);color:#4ade80}
        .migrate-badge.err{background:rgba(239,68,68,0.15);color:#f87171}
        .migrate-badge.warn{background:rgba(234,179,8,0.15);color:#fbbf24}
        .migrate-footer{margin-top:20px;text-align:center;font-size:0.75rem;color:#555}
        .migrate-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px;margin:10px 0}
        .migrate-grid-item{background:rgba(255,255,255,0.05);padding:6px 10px;border-radius:6px;font-size:0.8rem}
        .migrate-grid-item::before{content:"✓";color:#4ade80;margin-right:6px}
      `}</style>
      <div className="migrate-wrap">
        <div className="migrate-container">
          <h1 className="migrate-h1">🚀 Supabase Migration</h1>
          <p className="migrate-sub">Influencer-Agentur Datenbank einrichten</p>

          <div className="migrate-group">
            <label className="migrate-label">Migration Secret</label>
            <input
              className="migrate-input"
              type="text"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
            />
          </div>

          <div className="migrate-group">
            <label className="migrate-label">Modus</label>
            <select className="migrate-select" value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="safe">Safe Mode – nur fehlende Tabellen erstellen</option>
              <option value="reset">⚠️ Reset Mode – DROP + CREATE (alles löschen)</option>
            </select>
          </div>

          <button className="migrate-btn" onClick={runMigration} disabled={loading}>
            {loading ? (
              <>
                <span className="migrate-spinner"></span>
                {t('common.migrationRunning')}
              </>
            ) : 'Migration starten'}
          </button>

          {result && (
            <div className={`migrate-result ${result.type}`}>
              <div className={`migrate-badge ${result.type}`}>{result.status}</div>
              <div className="migrate-pre" dangerouslySetInnerHTML={{ __html: result.html }} />
            </div>
          )}

          <div className="migrate-footer">
            Target: db.esuzdkvkapznycdauaqx.supabase.co
          </div>
        </div>
      </div>
    </>
  );
}
