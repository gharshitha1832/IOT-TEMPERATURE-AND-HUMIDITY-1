import React, { useEffect, useRef, useState } from 'react';
import {
  Thermometer,
  Droplets,
  Wifi,
  Terminal,
  Trash2,
  ShieldAlert,
  CheckCircle2,
  Fan,
  Lock,
  Unlock,
  Download,
} from 'lucide-react';
import { SCENARIO_PRESETS } from '../data/labData';

function computeDewPoint(tempC, rh) {
  const a = 17.27;
  const b = 237.7;
  const gamma = (a * tempC) / (b + tempC) + Math.log(Math.max(1, rh) / 100);
  return (b * gamma) / (a - gamma);
}

function computeHeatIndex(tempC, rh) {
  if (tempC < 26.7 || rh < 40) return tempC;
  const tF = (tempC * 9) / 5 + 32;
  const hiF =
    -42.379 +
    2.04901523 * tF +
    10.14333127 * rh -
    0.22475541 * tF * rh -
    0.00683783 * tF * tF -
    0.05481717 * rh * rh +
    0.00122874 * tF * tF * rh +
    0.00085282 * tF * rh * rh -
    0.00000199 * tF * tF * rh * rh;
  return ((hiF - 32) * 5) / 9;
}

export default function SensorMonitor({
  targetTemp,
  setTargetTemp,
  targetHumidity,
  setTargetHumidity,
  currentTemp,
  currentHumidity,
  manualLock,
  setManualLock,
  isRunning,
  circuitReady,
  wifiSsid,
  setWifiSsid,
  wifiStatus,
  wifiRssi,
  onToggleWifi,
  serialLogs,
  onClearLogs,
  tempMax,
  setTempMax,
  humidityMax,
  setHumidityMax,
  onApplyPreset,
  compact = false,
}) {
  const consoleRef = useRef(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (autoScroll && consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [serialLogs, autoScroll]);

  const dewPoint = computeDewPoint(currentTemp, currentHumidity);
  const heatIndex = computeHeatIndex(currentTemp, currentHumidity);

  const handleDownloadLogs = () => {
    const text = serialLogs
      .map((entry) => `[${entry.timestamp}] [${(entry.level || 'info').toUpperCase()}] ${entry.message}`)
      .join('\n');
    const blob = new Blob([text || 'No serial logs recorded.'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'esp32_serial_monitor.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const tempAlert = currentTemp > tempMax;
  const humidityAlert = currentHumidity > humidityMax;
  const anyAlert = tempAlert || humidityAlert;

  const sensorStatus = !circuitReady
    ? 'Wiring Incomplete'
    : !isRunning
    ? 'Standby'
    : anyAlert
    ? 'Threshold Alert'
    : 'Active (Normal)';

  const signalQuality =
    wifiStatus !== 'Connected'
      ? 'Offline'
      : wifiRssi > -60
      ? 'Excellent'
      : wifiRssi > -75
      ? 'Good'
      : 'Fair';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      {/* Top Grid: Sensor Controls + Wi-Fi Panel */}
      <div className={compact ? 'lab-bottom-grid' : 'grid-2'}>
        {/* DHT11 Sensor Simulator */}
        <section className="panel" aria-label="DHT11 Sensor Simulation">
          <div className="panel-header">
            <h2 className="panel-title">
              <Thermometer size={16} color="#22d3ee" />
              DHT11 Sensor Simulation
            </h2>
            <span
              className={`status-pill ${
                !circuitReady
                  ? 'error'
                  : isRunning
                  ? anyAlert
                    ? 'connecting'
                    : 'running'
                  : ''
              }`}
            >
              <span
                className={`led-dot ${
                  !circuitReady ? 'red' : isRunning ? (anyAlert ? 'amber' : 'green') : ''
                }`}
              />
              {sensorStatus}
            </span>
          </div>

          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Live Readings */}
            <div className="grid-2">
              <div className="metric-card">
                <div className="metric-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Thermometer size={13} color="#22d3ee" />
                  Temperature (°C)
                </div>
                <div className="metric-value" style={{ color: tempAlert ? '#fbbf24' : '#22d3ee' }}>
                  {currentTemp.toFixed(1)} °C
                </div>
                <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: 4 }}>
                  Target: {targetTemp.toFixed(1)}°C | Limit: {tempMax}°C
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Droplets size={13} color="#60a5fa" />
                  Relative Humidity (%)
                </div>
                <div className="metric-value" style={{ color: humidityAlert ? '#fbbf24' : '#60a5fa' }}>
                  {Math.round(currentHumidity)}%
                </div>
                <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: 4 }}>
                  Target: {Math.round(targetHumidity)}% | Limit: {humidityMax}%
                </div>
              </div>
            </div>

            {/* Derived Psychrometric Telemetry */}
            <div className="grid-2">
              <div
                style={{
                  background: 'rgba(6, 12, 23, 0.7)',
                  border: '1px solid rgba(56, 189, 248, 0.14)',
                  borderRadius: 8,
                  padding: '0.45rem 0.7rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.76rem',
                }}
              >
                <span style={{ color: '#94a3b8' }}>Heat Index (Feels Like)</span>
                <span className="mono" style={{ color: '#f8fafc', fontWeight: 600 }}>
                  {heatIndex.toFixed(1)} °C
                </span>
              </div>
              <div
                style={{
                  background: 'rgba(6, 12, 23, 0.7)',
                  border: '1px solid rgba(56, 189, 248, 0.14)',
                  borderRadius: 8,
                  padding: '0.45rem 0.7rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.76rem',
                }}
              >
                <span style={{ color: '#94a3b8' }}>Dew Point (Magnus)</span>
                <span className="mono" style={{ color: '#38bdf8', fontWeight: 600 }}>
                  {dewPoint.toFixed(1)} °C
                </span>
              </div>
            </div>

            {/* Temperature Slider (15°C to 40°C) */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <label htmlFor="temp-slider" style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                  Set Ambient Temperature (15°C – 40°C)
                </label>
                <span className="mono" style={{ color: '#22d3ee', fontSize: '0.84rem' }}>
                  {targetTemp.toFixed(1)} °C
                </span>
              </div>
              <input
                id="temp-slider"
                type="range"
                min="15"
                max="40"
                step="0.5"
                value={targetTemp}
                onChange={(e) => setTargetTemp(Number(e.target.value))}
                className="range-slider"
              />
            </div>

            {/* Humidity Slider (20% to 90%) */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <label htmlFor="hum-slider" style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                  Set Ambient Humidity (20% – 90%)
                </label>
                <span className="mono" style={{ color: '#60a5fa', fontSize: '0.84rem' }}>
                  {Math.round(targetHumidity)}%
                </span>
              </div>
              <input
                id="hum-slider"
                type="range"
                min="20"
                max="90"
                step="1"
                value={targetHumidity}
                onChange={(e) => setTargetHumidity(Number(e.target.value))}
                className="range-slider"
              />
            </div>

            {/* Manual Lock Toggle + Real-world Problem Presets */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button
                type="button"
                className={`btn btn-sm ${manualLock ? 'btn-cyan' : 'btn-ghost'}`}
                onClick={() => setManualLock(!manualLock)}
                title="Toggle between realistic sensor noise and exact manual slider value"
              >
                {manualLock ? <Lock size={13} /> : <Unlock size={13} />}
                {manualLock ? 'Exact Manual Value Locked' : 'Realistic Micro-Variations ON'}
              </button>

              <span style={{ fontSize: '0.73rem', color: '#94a3b8' }}>
                {manualLock ? 'Uses exact slider reading' : 'Adds ±0.2°C / ±1% sensor jitter'}
              </span>
            </div>

            {/* Real-World Problem Solver Presets */}
            <div
              style={{
                borderTop: '1px solid rgba(56, 189, 248, 0.14)',
                paddingTop: '0.8rem',
              }}
            >
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.45rem' }}>
                REAL-WORLD PROBLEM SCENARIOS (CLICK TO TEST):
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {SCENARIO_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onApplyPreset(preset)}
                    title={preset.problem}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Automated Problem-Solving Alert Banner */}
            <div
              style={{
                padding: '0.72rem 0.85rem',
                borderRadius: 10,
                background: anyAlert ? 'rgba(245, 158, 11, 0.12)' : 'rgba(16, 185, 129, 0.08)',
                border: `1px solid ${
                  anyAlert ? 'rgba(245, 158, 11, 0.45)' : 'rgba(16, 185, 129, 0.3)'
                }`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.8rem' }}>
                {anyAlert ? <ShieldAlert size={18} color="#fbbf24" /> : <CheckCircle2 size={18} color="#34d399" />}
                <div>
                  <strong style={{ color: anyAlert ? '#fde68a' : '#a7f3d0' }}>
                    {anyAlert ? 'Environmental Problem Detected!' : 'Environment Safe'}
                  </strong>
                  <div style={{ fontSize: '0.74rem', color: '#cbd5e1' }}>
                    {tempAlert && humidityAlert
                      ? 'High Temp & High Humidity! Activate Cooling Fan + Dehumidifier.'
                      : tempAlert
                      ? `Temp exceeds ${tempMax}°C — Recommended action: Turn ON Cooling Fan / Ventilation.`
                      : humidityAlert
                      ? `Humidity exceeds ${humidityMax}% — Recommended action: Turn ON Dehumidifier / Exhaust.`
                      : `Within safe limits (≤${tempMax}°C, ≤${humidityMax}%).`}
                  </div>
                </div>
              </div>

              <span className={`status-pill ${anyAlert ? 'connecting' : 'running'}`}>
                <Fan size={13} />
                Relay: {anyAlert ? 'ON' : 'OFF'}
              </span>
            </div>

            {!compact && (
              <div className="grid-2">
                <div>
                  <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Max Temp Alert (°C)</label>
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
                  <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Max Humidity Alert (%)</label>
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
            )}
          </div>
        </section>

        {/* Wi-Fi Simulation Panel */}
        <section className="panel" aria-label="Wi-Fi Simulation">
          <div className="panel-header">
            <h2 className="panel-title">
              <Wifi size={16} color="#22d3ee" />
              ESP32 Wi-Fi Connectivity
            </h2>
            <span
              className={`status-pill ${
                wifiStatus === 'Connected'
                  ? 'running'
                  : wifiStatus === 'Connecting'
                  ? 'connecting'
                  : 'error'
              }`}
            >
              <span
                className={`led-dot ${
                  wifiStatus === 'Connected'
                    ? 'green'
                    : wifiStatus === 'Connecting'
                    ? 'amber'
                    : 'red'
                }`}
              />
              {wifiStatus}
            </span>
          </div>

          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            <div>
              <label htmlFor="wifi-ssid" style={{ display: 'block', fontSize: '0.78rem', color: '#94a3b8', marginBottom: 4 }}>
                Simulated Wi-Fi Network (SSID)
              </label>
              <input
                id="wifi-ssid"
                type="text"
                className="input-field mono"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                disabled={wifiStatus === 'Connected' || wifiStatus === 'Connecting'}
              />
            </div>

            <div className="grid-2">
              <div className="metric-card">
                <div className="metric-label">Signal Strength (RSSI)</div>
                <div className="metric-value" style={{ fontSize: '1.25rem', color: '#34d399' }}>
                  {wifiStatus === 'Connected' ? `${wifiRssi} dBm` : '-- dBm'}
                </div>
                <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: 4 }}>
                  Quality: {signalQuality}
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-label">Assigned Local IP</div>
                <div className="metric-value" style={{ fontSize: '1.1rem', color: '#22d3ee' }}>
                  {wifiStatus === 'Connected' ? '192.168.1.100' : '0.0.0.0'}
                </div>
                <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: 4 }}>
                  Band: 2.4 GHz (802.11n)
                </div>
              </div>
            </div>

            {/* Animated Signal Bars */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem 0.9rem',
                borderRadius: 10,
                background: 'rgba(6, 12, 23, 0.85)',
                border: '1px solid rgba(56, 189, 248, 0.16)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 24 }}>
                {[10, 15, 20, 25].map((h, idx) => {
                  const active =
                    wifiStatus === 'Connected' &&
                    (idx === 0 ||
                      (idx === 1 && wifiRssi > -80) ||
                      (idx === 2 && wifiRssi > -68) ||
                      (idx === 3 && wifiRssi > -58));
                  return (
                    <span
                      key={h}
                      style={{
                        width: 6,
                        height: h,
                        borderRadius: 2,
                        background: active ? '#22d3ee' : '#1e293b',
                        transition: 'background 0.25s',
                      }}
                    />
                  );
                })}
                <span style={{ fontSize: '0.78rem', color: '#cbd5e1', marginLeft: 8 }}>
                  {wifiStatus === 'Connected'
                    ? `Connected to ${wifiSsid}`
                    : wifiStatus === 'Connecting'
                    ? 'Performing WPA2 handshake...'
                    : 'Disconnected — cloud upload paused'}
                </span>
              </div>

              <button
                type="button"
                className={`btn btn-sm ${wifiStatus === 'Connected' ? 'btn-stop' : 'btn-cyan'}`}
                onClick={onToggleWifi}
                disabled={wifiStatus === 'Connecting'}
              >
                {wifiStatus === 'Connected'
                  ? 'Disconnect'
                  : wifiStatus === 'Connecting'
                  ? 'Connecting...'
                  : 'Connect Wi-Fi'}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* ESP32 Arduino-style Serial Monitor */}
      <section className="panel" aria-label="ESP32 Serial Monitor">
        <div className="panel-header">
          <h2 className="panel-title">
            <Terminal size={16} color="#22d3ee" />
            ESP32 Serial Monitor (Arduino IDE Console)
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="status-pill">115200 baud</span>
            <button
              type="button"
              className={`btn btn-sm ${autoScroll ? 'btn-cyan' : 'btn-ghost'}`}
              onClick={() => setAutoScroll((v) => !v)}
              title="Toggle automatic scrolling to latest log"
            >
              Auto-scroll: {autoScroll ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={handleDownloadLogs}
              title="Export serial console output as a .txt file"
            >
              <Download size={13} />
              Save Log
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClearLogs}>
              <Trash2 size={13} />
              Clear Output
            </button>
          </div>
        </div>
        <div className="panel-body">
          <div ref={consoleRef} className="serial-console" role="log" aria-live="polite">
            {serialLogs.length === 0 ? (
              <div style={{ color: '#64748b' }}>
                [Serial Monitor ready @ 115200 baud] Click START EXPERIMENT to view ESP32 logs...
              </div>
            ) : (
              serialLogs.map((entry) => (
                <div key={entry.id} className="serial-line">
                  <span className="serial-time">[{entry.timestamp}]</span>
                  <span className={`serial-msg ${entry.level || 'info'}`}>{entry.message}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
