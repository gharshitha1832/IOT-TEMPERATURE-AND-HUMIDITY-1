import React, { useState } from 'react';
import { Settings, ShieldCheck, Cloud, AlertTriangle, Server, Send } from 'lucide-react';

export default function SettingsSection({
  cloudMode,
  setCloudMode,
  channelId,
  setChannelId,
  writeApiKey,
  setWriteApiKey,
  sampleIntervalMs,
  setSampleIntervalMs,
  tempMax,
  setTempMax,
  humidityMax,
  setHumidityMax,
  onTestUpload,
}) {
  const [proxyHealth, setProxyHealth] = useState(null);
  const [testResult, setTestResult] = useState(null);

  const handleTestUpload = async () => {
    if (!onTestUpload) return;
    setTestResult({ ok: null, message: 'Sending test telemetry packet...' });
    const res = await onTestUpload();
    if (res?.ok) {
      setTestResult({
        ok: true,
        message: res.entryId
          ? `Upload succeeded! ThingSpeak Entry ID: #${res.entryId}`
          : 'Simulated cloud upload succeeded!',
      });
    } else {
      setTestResult({
        ok: false,
        message: res?.error || 'Upload failed. Check settings and try again.',
      });
    }
  };

  const checkProxyHealth = async () => {
    try {
      const res = await fetch('/api/health');
      const data = await res.json();
      setProxyHealth({
        ok: true,
        message: `Proxy running! .env Write Key configured: ${data.configuredFromEnv ? 'YES' : 'NO'}`,
      });
    } catch {
      setProxyHealth({
        ok: false,
        message: 'Local proxy is not running. Start it in another terminal with: npm run proxy',
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="grid-2">
        {/* Cloud Integration Mode */}
        <section className="panel" aria-label="ThingSpeak Integration Settings">
          <div className="panel-header">
            <h2 className="panel-title">
              <Cloud size={16} color="#22d3ee" />
              ThingSpeak Cloud Integration
            </h2>
            <span className="status-pill cyan">
              {cloudMode === 'simulation' ? 'Simulation Mode' : 'Real Cloud Mode'}
            </span>
          </div>

          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6 }}>
                Select Cloud Operating Mode
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {[
                  {
                    id: 'simulation',
                    title: 'Simulation Mode (Recommended for Beginners)',
                    desc: 'Works immediately with zero API keys or external accounts.',
                  },
                  {
                    id: 'proxy',
                    title: 'Real ThingSpeak via Safe Backend Proxy (Recommended for Real Cloud)',
                    desc: 'Sends updates via local Node server (/api/thingspeak/update) using .env credentials so your Write API Key is never exposed in frontend code.',
                  },
                  {
                    id: 'direct',
                    title: 'Real ThingSpeak Direct Browser API (Local Testing Only)',
                    desc: 'Calls api.thingspeak.com directly from your browser using the key entered below (stored only in memory).',
                  },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    style={{
                      display: 'flex',
                      gap: '0.65rem',
                      alignItems: 'flex-start',
                      padding: '0.7rem',
                      borderRadius: 10,
                      cursor: 'pointer',
                      background:
                        cloudMode === opt.id ? 'rgba(34, 211, 238, 0.1)' : 'rgba(15, 23, 42, 0.65)',
                      border: `1px solid ${
                        cloudMode === opt.id ? 'rgba(34, 211, 238, 0.5)' : 'rgba(56, 189, 248, 0.15)'
                      }`,
                    }}
                  >
                    <input
                      type="radio"
                      name="cloudMode"
                      checked={cloudMode === opt.id}
                      onChange={() => setCloudMode(opt.id)}
                      style={{ marginTop: 3 }}
                    />
                    <div>
                      <div style={{ fontSize: '0.83rem', fontWeight: 600, color: '#f8fafc' }}>{opt.title}</div>
                      <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: 2 }}>{opt.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {cloudMode !== 'simulation' && (
              <>
                <div>
                  <label htmlFor="ts-channel" style={{ display: 'block', fontSize: '0.78rem', color: '#94a3b8', marginBottom: 4 }}>
                    ThingSpeak Channel ID
                  </label>
                  <input
                    id="ts-channel"
                    type="text"
                    className="input-field mono"
                    placeholder="e.g. 2458910"
                    value={channelId}
                    onChange={(e) => setChannelId(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="ts-apikey" style={{ display: 'block', fontSize: '0.78rem', color: '#94a3b8', marginBottom: 4 }}>
                    ThingSpeak Write API Key (kept in session memory only, never hardcoded)
                  </label>
                  <input
                    id="ts-apikey"
                    type="password"
                    className="input-field mono"
                    placeholder={
                      cloudMode === 'proxy'
                        ? 'Leave blank if set in .env, or enter for local test'
                        : 'Enter your ThingSpeak Write API Key'
                    }
                    value={writeApiKey}
                    onChange={(e) => setWriteApiKey(e.target.value)}
                  />
                </div>
              </>
            )}

            {cloudMode === 'proxy' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <button type="button" className="btn btn-cyan btn-sm" onClick={checkProxyHealth}>
                  <Server size={14} />
                  Test Local Proxy Connection
                </button>
                {proxyHealth && (
                  <div
                    style={{
                      fontSize: '0.77rem',
                      padding: '0.55rem 0.75rem',
                      borderRadius: 8,
                      background: proxyHealth.ok ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.12)',
                      color: proxyHealth.ok ? '#a7f3d0' : '#fde68a',
                    }}
                  >
                    {proxyHealth.message}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button type="button" className="btn btn-sm" onClick={handleTestUpload}>
                <Send size={14} />
                Send Test Cloud Upload
              </button>
              {testResult && (
                <div
                  style={{
                    fontSize: '0.77rem',
                    padding: '0.55rem 0.75rem',
                    borderRadius: 8,
                    background:
                      testResult.ok === true
                        ? 'rgba(16,185,129,0.1)'
                        : testResult.ok === false
                        ? 'rgba(239,68,68,0.12)'
                        : 'rgba(56,189,248,0.1)',
                    color:
                      testResult.ok === true
                        ? '#a7f3d0'
                        : testResult.ok === false
                        ? '#fca5a5'
                        : '#bae6fd',
                  }}
                >
                  {testResult.message}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Security Explanation + Lab Parameters */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <section className="panel">
            <div className="panel-header">
              <h2 className="panel-title">
                <ShieldCheck size={16} color="#10b981" />
                API Key Security &amp; Rate Limits
              </h2>
            </div>
            <div className="panel-body" style={{ fontSize: '0.82rem', color: '#cbd5e1', lineHeight: 1.6 }}>
              <p style={{ marginTop: 0 }}>
                <strong>Why not put API keys directly in frontend React code?</strong> Any key bundled into browser JavaScript can be viewed by anyone opening DevTools. For real deployments, store your <code>THINGSPEAK_WRITE_API_KEY</code> in a server-side <code>.env</code> file and run our safe backend proxy (<code>npm run proxy</code>).
              </p>
              <div
                style={{
                  padding: '0.7rem',
                  borderRadius: 8,
                  background: 'rgba(245, 158, 11, 0.1)',
                  border: '1px solid rgba(245, 158, 11, 0.35)',
                  color: '#fde68a',
                  display: 'flex',
                  gap: '0.5rem',
                  alignItems: 'flex-start',
                }}
              >
                <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  <strong>ThingSpeak 15-Second Rate Limit:</strong> Free ThingSpeak channels accept at most one update every 15 seconds. When Real Cloud Mode is active, the lab automatically enforces a 16-second upload cooldown while continuing local sensor graphing smoothly.
                </span>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2 className="panel-title">
                <Settings size={16} color="#22d3ee" />
                Simulation &amp; Alert Thresholds
              </h2>
            </div>
            <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: '#94a3b8', marginBottom: 4 }}>
                  Sensor Sampling Interval
                </label>
                <select
                  className="input-field"
                  value={sampleIntervalMs}
                  onChange={(e) => setSampleIntervalMs(Number(e.target.value))}
                >
                  <option value={1500}>Fast (1.5 seconds)</option>
                  <option value={2500}>Standard Lab (2.5 seconds)</option>
                  <option value={5000}>Relaxed (5 seconds)</option>
                </select>
              </div>

              <div className="grid-2">
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: '#94a3b8', marginBottom: 4 }}>
                    High Temp Alert (°C)
                  </label>
                  <input
                    type="number"
                    className="input-field"
                    value={tempMax}
                    min={15}
                    max={45}
                    onChange={(e) => setTempMax(Number(e.target.value) || 32)}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: '#94a3b8', marginBottom: 4 }}>
                    High Humidity Alert (%)
                  </label>
                  <input
                    type="number"
                    className="input-field"
                    value={humidityMax}
                    min={20}
                    max={95}
                    onChange={(e) => setHumidityMax(Number(e.target.value) || 75)}
                  />
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
