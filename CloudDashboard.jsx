import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import {
  Cloud,
  Thermometer,
  Droplets,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Send,
  ExternalLink,
  Code2,
} from 'lucide-react';

function calcStats(values) {
  if (!values.length) return { latest: '--', min: '--', max: '--', avg: '--' };
  const latest = values[values.length - 1];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  return {
    latest: latest.toFixed(1),
    min: min.toFixed(1),
    max: max.toFixed(1),
    avg: avg.toFixed(1),
  };
}

export default function CloudDashboard({
  readings,
  onClearGraphs,
  cloudStatus,
  cloudMode,
  channelId,
  lastUploadTime,
  uploadCount,
  lastCloudError,
  lastPayload,
  currentTemp,
  currentHumidity,
  tempMax = 32,
  humidityMax = 75,
  onTestUpload,
  onOpenSettings,
}) {
  const tempStats = calcStats(readings.map((r) => r.temp));
  const humStats = calcStats(readings.map((r) => r.humidity));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      {/* ThingSpeak Cloud Panel */}
      <section className="panel" aria-label="ThingSpeak Cloud Status">
        <div className="panel-header">
          <h2 className="panel-title">
            <Cloud size={16} color="#22d3ee" />
            ThingSpeak Cloud Telemetry Panel
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span
              className={`status-pill ${
                cloudStatus === 'Connected'
                  ? 'running'
                  : cloudStatus === 'Uploading...'
                  ? 'connecting'
                  : cloudStatus === 'Error'
                  ? 'error'
                  : ''
              }`}
            >
              {cloudStatus === 'Error' ? <AlertCircle size={13} /> : <CheckCircle2 size={13} />}
              {cloudStatus}
            </span>
            <button type="button" className="btn btn-cyan btn-sm" onClick={onTestUpload}>
              <Send size={13} />
              Send Packet Now
            </button>
            <button type="button" className="btn btn-sm" onClick={onOpenSettings}>
              Configure Cloud API
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClearGraphs}>
              <Trash2 size={13} />
              Clear Graph Data
            </button>
          </div>
        </div>

        <div className="panel-body">
          <div className="grid-4">
            <div className="metric-card">
              <div className="metric-label">Channel Status</div>
              <div className="metric-value" style={{ fontSize: '1.05rem', color: '#34d399' }}>
                {cloudMode === 'simulation' ? 'Simulation Active' : `Channel #${channelId || 'Unset'}`}
              </div>
              <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>
                  Mode: {cloudMode === 'simulation' ? 'Built-in Simulator' : cloudMode === 'proxy' ? 'Safe Backend Proxy' : 'Direct Browser API'}
                </span>
                {cloudMode !== 'simulation' && channelId && (
                  <a
                    href={`https://thingspeak.com/channels/${encodeURIComponent(channelId)}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: '#22d3ee', display: 'inline-flex', alignItems: 'center', gap: 2 }}
                  >
                    Open <ExternalLink size={11} />
                  </a>
                )}
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-label">Field 1 — Temperature</div>
              <div className="metric-value" style={{ color: '#22d3ee' }}>
                {currentTemp.toFixed(1)} °C
              </div>
              <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: 4 }}>
                ThingSpeak Field 1
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-label">Field 2 — Humidity</div>
              <div className="metric-value" style={{ color: '#60a5fa' }}>
                {Math.round(currentHumidity)}%
              </div>
              <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: 4 }}>
                ThingSpeak Field 2
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-label">Last Cloud Upload</div>
              <div className="metric-value" style={{ fontSize: '1.05rem', color: '#e2e8f0' }}>
                <Clock size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                {lastUploadTime || 'Not yet'}
              </div>
              <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: 4 }}>
                Total Packets Sent: {uploadCount}
              </div>
            </div>
          </div>

          {lastCloudError && (
            <div
              style={{
                marginTop: '0.85rem',
                padding: '0.7rem 0.9rem',
                borderRadius: 8,
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                color: '#fca5a5',
                fontSize: '0.8rem',
              }}
            >
              <strong>Cloud Notice:</strong> {lastCloudError}
            </div>
          )}
        </div>
      </section>

      {/* Two Live Graphs */}
      <div className="grid-2">
        {/* Temperature vs Time */}
        <section className="panel" aria-label="Temperature Graph">
          <div className="panel-header">
            <h3 className="panel-title">
              <Thermometer size={16} color="#22d3ee" />
              Temperature vs Time (°C)
            </h3>
            <span className="mono" style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              {readings.length} pts
            </span>
          </div>
          <div className="panel-body">
            <div className="grid-4" style={{ marginBottom: '0.9rem' }}>
              <div className="metric-card" style={{ padding: '0.55rem 0.7rem' }}>
                <div className="metric-label">Latest</div>
                <div className="mono" style={{ fontSize: '1rem', fontWeight: 700, color: '#22d3ee' }}>
                  {tempStats.latest}°C
                </div>
              </div>
              <div className="metric-card" style={{ padding: '0.55rem 0.7rem' }}>
                <div className="metric-label">Min</div>
                <div className="mono" style={{ fontSize: '1rem', fontWeight: 700 }}>
                  {tempStats.min}°C
                </div>
              </div>
              <div className="metric-card" style={{ padding: '0.55rem 0.7rem' }}>
                <div className="metric-label">Max</div>
                <div className="mono" style={{ fontSize: '1rem', fontWeight: 700, color: '#fbbf24' }}>
                  {tempStats.max}°C
                </div>
              </div>
              <div className="metric-card" style={{ padding: '0.55rem 0.7rem' }}>
                <div className="metric-label">Average</div>
                <div className="mono" style={{ fontSize: '1rem', fontWeight: 700, color: '#34d399' }}>
                  {tempStats.avg}°C
                </div>
              </div>
            </div>

            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <AreaChart data={readings} margin={{ top: 10, right: 14, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(56, 189, 248, 0.1)" strokeDasharray="3 3" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                  <YAxis domain={[10, 45]} stroke="#64748b" fontSize={11} unit="°C" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#09101d',
                      border: '1px solid rgba(34,211,238,0.4)',
                      borderRadius: 8,
                      color: '#f8fafc',
                    }}
                  />
                  <ReferenceLine
                    y={tempMax}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    label={{ value: `Alert ${tempMax}°C`, fill: '#fbbf24', fontSize: 10, position: 'insideTopRight' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="temp"
                    name="Temperature (°C)"
                    stroke="#22d3ee"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#tempGrad)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Humidity vs Time */}
        <section className="panel" aria-label="Humidity Graph">
          <div className="panel-header">
            <h3 className="panel-title">
              <Droplets size={16} color="#60a5fa" />
              Humidity vs Time (%)
            </h3>
            <span className="mono" style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              {readings.length} pts
            </span>
          </div>
          <div className="panel-body">
            <div className="grid-4" style={{ marginBottom: '0.9rem' }}>
              <div className="metric-card" style={{ padding: '0.55rem 0.7rem' }}>
                <div className="metric-label">Latest</div>
                <div className="mono" style={{ fontSize: '1rem', fontWeight: 700, color: '#60a5fa' }}>
                  {humStats.latest}%
                </div>
              </div>
              <div className="metric-card" style={{ padding: '0.55rem 0.7rem' }}>
                <div className="metric-label">Min</div>
                <div className="mono" style={{ fontSize: '1rem', fontWeight: 700 }}>
                  {humStats.min}%
                </div>
              </div>
              <div className="metric-card" style={{ padding: '0.55rem 0.7rem' }}>
                <div className="metric-label">Max</div>
                <div className="mono" style={{ fontSize: '1rem', fontWeight: 700, color: '#fbbf24' }}>
                  {humStats.max}%
                </div>
              </div>
              <div className="metric-card" style={{ padding: '0.55rem 0.7rem' }}>
                <div className="metric-label">Average</div>
                <div className="mono" style={{ fontSize: '1rem', fontWeight: 700, color: '#34d399' }}>
                  {humStats.avg}%
                </div>
              </div>
            </div>

            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <AreaChart data={readings} margin={{ top: 10, right: 14, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="humGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(56, 189, 248, 0.1)" strokeDasharray="3 3" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                  <YAxis domain={[15, 100]} stroke="#64748b" fontSize={11} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#09101d',
                      border: '1px solid rgba(59,130,246,0.4)',
                      borderRadius: 8,
                      color: '#f8fafc',
                    }}
                  />
                  <ReferenceLine
                    y={humidityMax}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    label={{ value: `Alert ${humidityMax}%`, fill: '#fbbf24', fontSize: 10, position: 'insideTopRight' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="humidity"
                    name="Humidity (%)"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#humGrad)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </div>

      {/* ThingSpeak HTTP Packet Inspector */}
      <section className="panel" aria-label="ThingSpeak HTTP Payload Inspector">
        <div className="panel-header">
          <h3 className="panel-title">
            <Code2 size={16} color="#22d3ee" />
            ThingSpeak HTTP Telemetry Packet Inspector
          </h3>
          <span className="status-pill">
            {lastPayload ? `HTTP ${lastPayload.statusCode} • Entry #${lastPayload.entryId}` : 'Awaiting Packet'}
          </span>
        </div>
        <div className="panel-body">
          <pre className="code-block" style={{ maxHeight: 160 }}>
            {lastPayload
              ? JSON.stringify(
                  {
                    transport: lastPayload.mode,
                    endpoint: lastPayload.endpoint,
                    timestamp: lastPayload.timestamp,
                    fields: {
                      field1_temperature_c: lastPayload.field1,
                      field2_humidity_pct: lastPayload.field2,
                    },
                    response: {
                      httpStatus: lastPayload.statusCode,
                      entryId: lastPayload.entryId,
                    },
                  },
                  null,
                  2
                )
              : '// Click START EXPERIMENT or "Send Packet Now" to inspect the ThingSpeak HTTP telemetry payload.'}
          </pre>
        </div>
      </section>
    </div>
  );
}
