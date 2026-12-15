import React, { useState } from 'react';
import { Cable, Copy, Check, Download, Cpu, CheckCircle2 } from 'lucide-react';
import { REQUIRED_WIRES, HARDWARE_BOM, ESP32_FIRMWARE_CODE } from '../data/labData';

export default function CircuitView({ wires, placedComponents }) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(ESP32_FIRMWARE_CODE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadIno = () => {
    const blob = new Blob([ESP32_FIRMWARE_CODE], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'esp32_dht11_thingspeak.ino';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      {/* Schematic & Wiring Table */}
      <div className="grid-2">
        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <Cable size={16} color="#22d3ee" />
              Schematic Wiring Diagram
            </h2>
            <span className="status-pill cyan">3-Wire Interface</span>
          </div>
          <div className="panel-body">
            <svg
              viewBox="0 0 540 280"
              style={{
                width: '100%',
                background: '#050a14',
                borderRadius: 10,
                border: '1px solid rgba(56,189,248,0.2)',
              }}
            >
              {/* ESP32 Block */}
              <rect x="28" y="34" width="180" height="210" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
              <text x="118" y="64" textAnchor="middle" fill="#22d3ee" fontSize="14" fontWeight="700">
                ESP32 DevKit V1
              </text>
              <text x="118" y="84" textAnchor="middle" fill="#94a3b8" fontSize="10">
                3.3V Logic Microcontroller
              </text>

              {/* ESP32 Pins */}
              <circle cx="208" cy="115" r="6" fill="#ef4444" />
              <text x="195" y="119" textAnchor="end" fill="#f8fafc" fontSize="11" fontFamily="JetBrains Mono">3V3</text>

              <circle cx="208" cy="160" r="6" fill="#22d3ee" />
              <text x="195" y="164" textAnchor="end" fill="#f8fafc" fontSize="11" fontFamily="JetBrains Mono">GPIO 15</text>

              <circle cx="208" cy="205" r="6" fill="#94a3b8" />
              <text x="195" y="209" textAnchor="end" fill="#f8fafc" fontSize="11" fontFamily="JetBrains Mono">GND</text>

              {/* DHT11 Block */}
              <rect x="342" y="54" width="170" height="175" rx="10" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="2" />
              <text x="427" y="84" textAnchor="middle" fill="#e0f2fe" fontSize="14" fontWeight="700">
                DHT11 Sensor
              </text>
              <text x="427" y="102" textAnchor="middle" fill="#bae6fd" fontSize="10">
                Temp &amp; Humidity Module
              </text>

              <circle cx="342" cy="115" r="6" fill="#ef4444" />
              <text x="355" y="119" fill="#f8fafc" fontSize="11" fontFamily="JetBrains Mono">VCC (+)</text>

              <circle cx="342" cy="160" r="6" fill="#22d3ee" />
              <text x="355" y="164" fill="#f8fafc" fontSize="11" fontFamily="JetBrains Mono">DATA</text>

              <circle cx="342" cy="205" r="6" fill="#94a3b8" />
              <text x="355" y="209" fill="#f8fafc" fontSize="11" fontFamily="JetBrains Mono">GND (-)</text>

              {/* Wires */}
              <line x1="208" y1="115" x2="342" y2="115" stroke="#ef4444" strokeWidth="3.5" />
              <text x="275" y="108" textAnchor="middle" fill="#fca5a5" fontSize="10" fontFamily="JetBrains Mono">3.3V Power</text>

              <line x1="208" y1="160" x2="342" y2="160" stroke="#22d3ee" strokeWidth="3.5" />
              <text x="275" y="153" textAnchor="middle" fill="#67e8f9" fontSize="10" fontFamily="JetBrains Mono">1-Wire Data</text>

              <line x1="208" y1="205" x2="342" y2="205" stroke="#94a3b8" strokeWidth="3.5" />
              <text x="275" y="198" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="JetBrains Mono">Ground (0V)</text>
            </svg>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <CheckCircle2 size={16} color="#10b981" />
              Pin-to-Pin Connection Verification
            </h2>
          </div>
          <div className="panel-body">
            <table className="lab-table">
              <thead>
                <tr>
                  <th>DHT11 Pin</th>
                  <th>ESP32 Pin</th>
                  <th>Wire Color</th>
                  <th>Virtual Bench Status</th>
                </tr>
              </thead>
              <tbody>
                {REQUIRED_WIRES.map((w) => {
                  const connected = placedComponents.esp32 && placedComponents.dht11 && wires[w.id];
                  return (
                    <tr key={w.id}>
                      <td className="mono" style={{ color: '#f8fafc' }}>{w.fromPin}</td>
                      <td className="mono" style={{ color: '#22d3ee' }}>{w.toPin}</td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ width: 10, height: 10, borderRadius: '50%', background: w.color }} />
                          {w.id === 'vcc' ? 'Red' : w.id === 'gnd' ? 'Black/Gray' : 'Cyan'}
                        </span>
                      </td>
                      <td>
                        <span className={`status-pill ${connected ? 'running' : 'connecting'}`}>
                          {connected ? 'Connected' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div
              style={{
                marginTop: '1rem',
                padding: '0.75rem',
                borderRadius: 8,
                background: 'rgba(34, 211, 238, 0.08)',
                border: '1px solid rgba(34, 211, 238, 0.22)',
                fontSize: '0.8rem',
                color: '#cbd5e1',
              }}
            >
              <strong>Hardware Tip:</strong> If you use a bare 4-pin blue DHT11 sensor (instead of a 3-pin PCB module), connect a <strong>10 kΩ pull-up resistor</strong> between the DATA pin and 3V3.
            </div>
          </div>
        </section>
      </div>

      {/* Hardware BOM + Real ESP32 Arduino Code */}
      <div className="grid-2">
        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <Cpu size={16} color="#22d3ee" />
              Real Hardware Bill of Materials (BOM)
            </h2>
          </div>
          <div className="panel-body">
            <table className="lab-table">
              <thead>
                <tr>
                  <th>Component</th>
                  <th>Qty</th>
                  <th>Purpose</th>
                </tr>
              </thead>
              <tbody>
                {HARDWARE_BOM.map((row) => (
                  <tr key={row.item}>
                    <td style={{ fontWeight: 600, color: '#f8fafc' }}>
                      {row.item}
                      <div style={{ fontSize: '0.73rem', color: '#94a3b8', fontWeight: 400 }}>{row.notes}</div>
                    </td>
                    <td className="mono">{row.qty}</td>
                    <td style={{ color: '#cbd5e1' }}>{row.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              Real ESP32 Arduino Sketch (`esp32_dht11_thingspeak.ino`)
            </h2>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" className="btn btn-sm" onClick={handleCopyCode}>
                {copied ? <Check size={13} color="#34d399" /> : <Copy size={13} />}
                {copied ? 'Copied' : 'Copy Code'}
              </button>
              <button type="button" className="btn btn-cyan btn-sm" onClick={handleDownloadIno}>
                <Download size={13} />
                Download .ino
              </button>
            </div>
          </div>
          <div className="panel-body">
            <pre className="code-block">{ESP32_FIRMWARE_CODE}</pre>
          </div>
        </section>
      </div>
    </div>
  );
}
