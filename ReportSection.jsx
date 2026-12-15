import React, { useState } from 'react';
import { FileText, Download, Printer } from 'lucide-react';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default function ReportSection({ readings, wifiSsid, cloudMode }) {
  const [studentName, setStudentName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [institution, setInstitution] = useState('');
  const [submissionDate, setSubmissionDate] = useState(
    () => new Date().toISOString().split('T')[0]
  );
  const temps = readings.map((r) => r.temp);
  const hums = readings.map((r) => r.humidity);
  const minT = temps.length ? Math.min(...temps).toFixed(1) : '--';
  const maxT = temps.length ? Math.max(...temps).toFixed(1) : '--';
  const avgT = temps.length ? (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1) : '--';
  const minH = hums.length ? Math.min(...hums).toFixed(0) : '--';
  const maxH = hums.length ? Math.max(...hums).toFixed(0) : '--';
  const avgH = hums.length ? (hums.reduce((a, b) => a + b, 0) / hums.length).toFixed(0) : '--';

  const recentRows = readings.slice(-10);

  const handleDownloadHtmlReport = () => {
    const rowsHtml = recentRows
      .map(
        (r, i) =>
          `<tr><td>${i + 1}</td><td>${r.time}</td><td>${r.temp.toFixed(1)} °C</td><td>${Math.round(
            r.humidity
          )}%</td><td>${r.status}</td></tr>`
      )
      .join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>IoT Lab Report - ESP32 DHT11 ThingSpeak</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 900px; margin: 32px auto; color: #0f172a; line-height: 1.6; padding: 0 20px; }
  h1 { color: #0369a1; border-bottom: 2px solid #0284c7; padding-bottom: 8px; }
  h2 { color: #0f172a; margin-top: 24px; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; }
  th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
  th { background: #e0f2fe; }
</style>
</head>
<body>
  <h1>Experiment Report: IoT-Based Temperature and Humidity Monitoring System using ESP32, DHT11 and ThingSpeak</h1>
  <p><strong>Student Name:</strong> ${escapeHtml(studentName || 'N/A')} &nbsp;|&nbsp; <strong>ID / Roll No:</strong> ${escapeHtml(rollNumber || 'N/A')} &nbsp;|&nbsp; <strong>Institution:</strong> ${escapeHtml(institution || 'N/A')} &nbsp;|&nbsp; <strong>Date:</strong> ${escapeHtml(submissionDate)}</p>
  <h2>1. Aim</h2>
  <p>To design, simulate, and verify an IoT-based environmental monitoring system using the ESP32 microcontroller, DHT11 temperature &amp; humidity sensor, Wi-Fi connectivity, and ThingSpeak cloud analytics.</p>
  <h2>2. Components Required</h2>
  <ul>
    <li>ESP32 DevKit V1 Microcontroller (3.3V logic, built-in Wi-Fi)</li>
    <li>DHT11 Digital Temperature &amp; Humidity Sensor</li>
    <li>400-Point Solderless Breadboard</li>
    <li>Jumper Wires (VCC→3V3, GND→GND, DATA→GPIO 15)</li>
    <li>ThingSpeak Cloud Channel (${cloudMode === 'simulation' ? 'Simulation Mode' : 'Live Cloud API'})</li>
  </ul>
  <h2>3. Theory</h2>
  <p>The DHT11 senses temperature via an NTC thermistor and relative humidity via a capacitive sensing element. It transmits a 40-bit digital signal over GPIO 15 to the ESP32. The ESP32 connects to Wi-Fi (${wifiSsid}) and sends HTTP GET requests to ThingSpeak Field 1 (Temperature) and Field 2 (Humidity).</p>
  <h2>4. Procedure</h2>
  <ol>
    <li>Place ESP32, DHT11, and breadboard onto the workspace.</li>
    <li>Connect DHT11 VCC to ESP32 3V3, GND to GND, and DATA to GPIO 15.</li>
    <li>Connect simulated Wi-Fi and start the experiment.</li>
    <li>Observe live readings, serial logs, and ThingSpeak graphs.</li>
  </ol>
  <h2>5. Observations Table (Latest ${recentRows.length} Samples)</h2>
  <table>
    <thead><tr><th>#</th><th>Timestamp</th><th>Temperature (°C)</th><th>Humidity (%)</th><th>Status</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <h2>6. Result</h2>
  <p>Recorded ${readings.length} samples. Temperature ranged from ${minT}°C to ${maxT}°C (Average: ${avgT}°C). Relative humidity ranged from ${minH}% to ${maxH}% (Average: ${avgH}%).</p>
  <h2>7. Applications</h2>
  <p>Smart agriculture &amp; greenhouses, pharmaceutical cold-chain storage, server room thermal protection, warehouse mold prevention, and smart home HVAC automation.</p>
  <h2>8. Conclusion</h2>
  <p>The ESP32 and DHT11 successfully acquired real-time temperature and humidity data and published telemetry to the ThingSpeak cloud dashboard for live visualization and threshold alerting.</p>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'IoT_Temp_Humidity_Lab_Report.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    const header = 'Index,Timestamp,Temperature_C,Humidity_Percent,Status\n';
    const body = readings
      .map((r, i) => `${i + 1},${r.time},${r.temp.toFixed(1)},${Math.round(r.humidity)},${r.status}`)
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dht11_observations.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="panel" aria-label="Experiment Report">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <FileText size={17} color="#22d3ee" />
            Laboratory Experiment Report
          </h2>
          <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: 2 }}>
            IoT-Based Temperature and Humidity Monitoring System using ESP32, DHT11 and ThingSpeak
          </div>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-cyan btn-sm" onClick={handleDownloadHtmlReport}>
            <Download size={14} />
            Download Report (.html)
          </button>
          <button type="button" className="btn btn-sm" onClick={handleDownloadCsv}>
            <Download size={14} />
            Export Observations (.csv)
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.print()}>
            <Printer size={14} />
            Print / Save PDF
          </button>
        </div>
      </div>

      <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', fontSize: '0.88rem', lineHeight: 1.65 }}>
        {/* Student Submission Metadata */}
        <div
          style={{
            padding: '0.85rem',
            borderRadius: 10,
            background: 'rgba(6, 12, 23, 0.75)',
            border: '1px solid rgba(56, 189, 248, 0.18)',
          }}
        >
          <div style={{ fontSize: '0.76rem', fontWeight: 600, color: '#22d3ee', marginBottom: '0.55rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Student / Internship Submission Details (Included in Export &amp; Print)
          </div>
          <div className="grid-4">
            <div>
              <label style={{ display: 'block', fontSize: '0.73rem', color: '#94a3b8', marginBottom: 3 }}>
                Student Name
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="Enter your full name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.73rem', color: '#94a3b8', marginBottom: 3 }}>
                Roll No / Intern ID
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. IOT-2026-042"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.73rem', color: '#94a3b8', marginBottom: 3 }}>
                College / Organization
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Dept. of ECE / IoT Lab"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.73rem', color: '#94a3b8', marginBottom: 3 }}>
                Experiment Date
              </label>
              <input
                type="date"
                className="input-field"
                value={submissionDate}
                onChange={(e) => setSubmissionDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div>
          <h3 style={{ color: '#22d3ee', margin: '0 0 0.3rem', fontSize: '0.96rem' }}>1. Experiment Title</h3>
          <p style={{ margin: 0, color: '#e2e8f0' }}>
            IoT-Based Temperature and Humidity Monitoring System using ESP32, DHT11 and ThingSpeak.
          </p>
        </div>

        <div>
          <h3 style={{ color: '#22d3ee', margin: '0 0 0.3rem', fontSize: '0.96rem' }}>2. Aim</h3>
          <p style={{ margin: 0, color: '#cbd5e1' }}>
            To interface a DHT11 digital temperature and humidity sensor with an ESP32 microcontroller, establish Wi-Fi connectivity, log real-time environmental readings on the Serial Monitor, and publish telemetry to the ThingSpeak IoT cloud platform.
          </p>
        </div>

        <div>
          <h3 style={{ color: '#22d3ee', margin: '0 0 0.3rem', fontSize: '0.96rem' }}>3. Components Required</h3>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#cbd5e1' }}>
            <li>ESP32 DevKit V1 (30-pin Wi-Fi Microcontroller)</li>
            <li>DHT11 Temperature and Humidity Sensor Module</li>
            <li>400-Point Solderless Breadboard</li>
            <li>Jumper Wires (VCC → 3V3, GND → GND, DATA → GPIO 15)</li>
            <li>ThingSpeak Cloud Platform (Simulation Mode or Live Channel)</li>
          </ul>
        </div>

        <div>
          <h3 style={{ color: '#22d3ee', margin: '0 0 0.3rem', fontSize: '0.96rem' }}>4. Theory</h3>
          <p style={{ margin: 0, color: '#cbd5e1' }}>
            The DHT11 uses an internal Negative Temperature Coefficient (NTC) thermistor to measure temperature and a capacitive humidity element to detect moisture in the air. An onboard 8-bit MCU converts these readings into a single-wire digital packet read by ESP32 GPIO 15. Using its integrated IEEE 802.11 Wi-Fi radio, the ESP32 transmits Field 1 (Temperature) and Field 2 (Humidity) values via HTTP requests to ThingSpeak for cloud storage, visualization, and alert monitoring.
          </p>
        </div>

        <div>
          <h3 style={{ color: '#22d3ee', margin: '0 0 0.5rem', fontSize: '0.96rem' }}>5. Block Diagram</h3>
          <svg
            viewBox="0 0 760 110"
            style={{
              width: '100%',
              background: '#050a14',
              borderRadius: 10,
              border: '1px solid rgba(56,189,248,0.2)',
            }}
          >
            {[
              { x: 16, title: 'DHT11 Sensor', sub: 'Temp & Humidity' },
              { x: 204, title: 'ESP32 DevKit', sub: 'GPIO 15 + Wi-Fi' },
              { x: 392, title: 'Wi-Fi Router', sub: '2.4 GHz Network' },
              { x: 580, title: 'ThingSpeak Cloud', sub: 'Graphs & Alerts' },
            ].map((b, idx) => (
              <g key={b.title}>
                <rect x={b.x} y="20" width="160" height="70" rx="10" fill="#0f172a" stroke="#22d3ee" strokeWidth="1.6" />
                <text x={b.x + 80} y="49" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">
                  {b.title}
                </text>
                <text x={b.x + 80} y="70" textAnchor="middle" fill="#94a3b8" fontSize="10">
                  {b.sub}
                </text>
                {idx < 3 && (
                  <path
                    d={`M ${b.x + 162} 55 L ${b.x + 186} 55`}
                    stroke="#38bdf8"
                    strokeWidth="2.5"
                    markerEnd="url(#arrow)"
                  />
                )}
              </g>
            ))}
            <defs>
              <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#38bdf8" />
              </marker>
            </defs>
          </svg>
        </div>

        <div>
          <h3 style={{ color: '#22d3ee', margin: '0 0 0.3rem', fontSize: '0.96rem' }}>6. Procedure</h3>
          <ol style={{ margin: 0, paddingLeft: '1.2rem', color: '#cbd5e1' }}>
            <li>Place the ESP32 DevKit V1, DHT11 sensor, and Breadboard in the Virtual Lab workspace.</li>
            <li>Connect DHT11 VCC to ESP32 3V3, GND to GND, and DATA to GPIO 15.</li>
            <li>Verify pin continuity and connect the ESP32 to Wi-Fi ({wifiSsid}).</li>
            <li>Click START EXPERIMENT to read sensor values periodically and observe Serial Monitor logs.</li>
            <li>Test temperature (15–40°C) and humidity (20–90%) changes and inspect ThingSpeak graphs.</li>
          </ol>
        </div>

        <div>
          <h3 style={{ color: '#22d3ee', margin: '0 0 0.5rem', fontSize: '0.96rem' }}>
            7. Observations Table (Latest {recentRows.length} Recorded Readings)
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="lab-table">
              <thead>
                <tr>
                  <th>Sl. No</th>
                  <th>Timestamp</th>
                  <th>Temperature (°C)</th>
                  <th>Humidity (%)</th>
                  <th>Alert Status</th>
                </tr>
              </thead>
              <tbody>
                {recentRows.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ color: '#94a3b8' }}>
                      No observations recorded yet. Start the experiment to log readings.
                    </td>
                  </tr>
                ) : (
                  recentRows.map((row, idx) => (
                    <tr key={`${row.time}-${idx}`}>
                      <td className="mono">{idx + 1}</td>
                      <td className="mono">{row.time}</td>
                      <td className="mono" style={{ color: '#22d3ee' }}>{row.temp.toFixed(1)} °C</td>
                      <td className="mono" style={{ color: '#60a5fa' }}>{Math.round(row.humidity)}%</td>
                      <td>
                        <span className={`status-pill ${row.status === 'ALERT' ? 'connecting' : 'running'}`}>
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid-2">
          <div>
            <h3 style={{ color: '#22d3ee', margin: '0 0 0.3rem', fontSize: '0.96rem' }}>8. Result</h3>
            <p style={{ margin: 0, color: '#cbd5e1' }}>
              Across <strong>{readings.length}</strong> recorded samples, ambient temperature measured between{' '}
              <strong>{minT}°C</strong> and <strong>{maxT}°C</strong> (average <strong>{avgT}°C</strong>), while relative humidity measured between{' '}
              <strong>{minH}%</strong> and <strong>{maxH}%</strong> (average <strong>{avgH}%</strong>).
            </p>
          </div>

          <div>
            <h3 style={{ color: '#22d3ee', margin: '0 0 0.3rem', fontSize: '0.96rem' }}>9. Applications</h3>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#cbd5e1' }}>
              <li>Smart greenhouse &amp; precision agriculture climate control</li>
              <li>Server room &amp; data center overheat prevention</li>
              <li>Pharmaceutical cold-chain &amp; food storage monitoring</li>
              <li>Warehouse mold prevention &amp; smart home HVAC automation</li>
            </ul>
          </div>
        </div>

        <div>
          <h3 style={{ color: '#22d3ee', margin: '0 0 0.3rem', fontSize: '0.96rem' }}>10. Conclusion</h3>
          <p style={{ margin: 0, color: '#cbd5e1' }}>
            The IoT-Based Temperature and Humidity Monitoring System using ESP32, DHT11, and ThingSpeak was successfully simulated and verified. Real-time sensor acquisition, Wi-Fi transmission, threshold-based problem alerts, and cloud time-series graphing functioned accurately without hardware errors.
          </p>
        </div>
      </div>
    </section>
  );
}
