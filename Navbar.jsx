import React from 'react';
import {
  Cpu,
  Play,
  Square,
  RotateCcw,
  Wifi,
  Cloud,
  FlaskConical,
  Cable,
  Activity,
  BookOpen,
  ClipboardList,
  FileText,
  Settings,
} from 'lucide-react';
import { NAV_ITEMS } from '../data/labData';

const NAV_ICONS = {
  lab: FlaskConical,
  circuit: Cable,
  monitor: Activity,
  cloud: Cloud,
  guide: ClipboardList,
  learn: BookOpen,
  report: FileText,
  settings: Settings,
};

export default function Navbar({
  activeTab,
  setActiveTab,
  isRunning,
  experimentState = 'idle',
  wifiStatus,
  cloudMode,
  onStart,
  onStop,
  onReset,
}) {
  const espLabel =
    experimentState === 'running'
      ? 'RUNNING'
      : experimentState === 'stopped'
      ? 'STOPPED'
      : 'IDLE';

  return (
    <header className="topbar">
      <div className="topbar-row">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <Cpu size={21} />
          </div>
          <div>
            <h1 className="brand-title">Virtual IoT Engineering Lab</h1>
            <p className="brand-subtitle">
              ESP32 + DHT11 + ThingSpeak Temperature &amp; Humidity Monitoring System
            </p>
          </div>
        </div>

        <div className="topbar-controls">
          <span
            className={`status-pill ${
              experimentState === 'running'
                ? 'running'
                : experimentState === 'stopped'
                ? 'error'
                : ''
            }`}
            title="ESP32 Microcontroller Runtime Status"
          >
            <span
              className={`led-dot ${
                experimentState === 'running'
                  ? 'green'
                  : experimentState === 'stopped'
                  ? 'red'
                  : ''
              }`}
            />
            ESP32: {espLabel}
          </span>

          <span
            className={`status-pill ${
              wifiStatus === 'Connected'
                ? 'cyan'
                : wifiStatus === 'Connecting'
                ? 'connecting'
                : ''
            }`}
            title="Wi-Fi Connection State"
          >
            <Wifi size={13} />
            {wifiStatus}
          </span>

          <span className="status-pill" title="Cloud Transport Mode">
            <Cloud size={13} />
            {cloudMode === 'simulation' ? 'Sim Cloud' : 'Real ThingSpeak'}
          </span>

          {!isRunning ? (
            <button
              type="button"
              className="btn btn-start btn-sm"
              onClick={onStart}
              title="Power on ESP32 and start periodic sensor readings"
            >
              <Play size={14} />
              START EXPERIMENT
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-stop btn-sm"
              onClick={onStop}
              title="Stop periodic sensor simulation and graph updates"
            >
              <Square size={14} />
              STOP EXPERIMENT
            </button>
          )}

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onReset}
            title="Reset readings, graphs, serial logs, and status"
          >
            <RotateCcw size={14} />
            RESET
          </button>
        </div>
      </div>

      <nav className="nav-strip" aria-label="Laboratory Navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = NAV_ICONS[item.id] || FlaskConical;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-tab ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={15} />
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
