import React from 'react';
import { BookOpen, ArrowRight, Cpu, Thermometer, Wifi, Cloud, Monitor } from 'lucide-react';
import { LEARN_TOPICS } from '../data/labData';

export default function LearnSection() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      {/* Visual Sensor-to-Cloud Pipeline */}
      <section className="panel" aria-label="How Sensor Data Travels to Cloud">
        <div className="panel-header">
          <h2 className="panel-title">
            <BookOpen size={16} color="#22d3ee" />
            How Sensor Data Travels From Sensor to Cloud
          </h2>
          <span className="status-pill cyan">Beginner Architecture</span>
        </div>
        <div className="panel-body">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.65rem',
              flexWrap: 'wrap',
              padding: '1rem',
              borderRadius: 12,
              background: 'rgba(6, 12, 23, 0.85)',
              border: '1px solid rgba(56, 189, 248, 0.2)',
            }}
          >
            {[
              { icon: Thermometer, title: '1. DHT11 Sensor', sub: 'Reads Temp & Humidity via GPIO 15' },
              { icon: Cpu, title: '2. ESP32 Board', sub: 'Formats values & checks alerts' },
              { icon: Wifi, title: '3. Wi-Fi Router', sub: '2.4 GHz wireless internet link' },
              { icon: Cloud, title: '4. ThingSpeak Cloud', sub: 'Stores Field 1 & Field 2 via HTTP' },
              { icon: Monitor, title: '5. Live Dashboard', sub: 'Plots graphs & triggers alerts' },
            ].map((stage, i, arr) => {
              const Icon = stage.icon;
              return (
                <React.Fragment key={stage.title}>
                  <div
                    style={{
                      flex: '1 1 150px',
                      padding: '0.75rem',
                      borderRadius: 10,
                      background: 'rgba(15, 23, 42, 0.85)',
                      border: '1px solid rgba(34, 211, 238, 0.22)',
                      textAlign: 'center',
                    }}
                  >
                    <Icon size={22} color="#22d3ee" style={{ marginBottom: 6 }} />
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f8fafc' }}>
                      {stage.title}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 4 }}>{stage.sub}</div>
                  </div>
                  {i < arr.length - 1 && (
                    <ArrowRight size={18} color="#38bdf8" style={{ flexShrink: 0 }} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </section>

      {/* Educational Concept Cards */}
      <div className="grid-2">
        {LEARN_TOPICS.map((topic) => (
          <section key={topic.id} className="panel">
            <div className="panel-header">
              <h3 className="panel-title">{topic.title}</h3>
              <span className="status-pill cyan">{topic.badge}</span>
            </div>
            <div className="panel-body">
              <p style={{ margin: '0 0 0.7rem', fontSize: '0.86rem', color: '#e2e8f0', lineHeight: 1.55 }}>
                {topic.summary}
              </p>
              <ul style={{ margin: 0, paddingLeft: '1.15rem', color: '#94a3b8', fontSize: '0.81rem', lineHeight: 1.6 }}>
                {topic.points.map((pt, idx) => (
                  <li key={idx}>{pt}</li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
