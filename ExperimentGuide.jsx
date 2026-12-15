import React from 'react';
import { ClipboardList, CheckCircle2, Circle, ArrowRight, RotateCcw } from 'lucide-react';
import { EXPERIMENT_STEPS } from '../data/labData';

export default function ExperimentGuide({
  completedSteps,
  onToggleManualStep,
  onResetChecklist,
  onNavigate,
}) {
  const doneCount = EXPERIMENT_STEPS.filter((s) => completedSteps[s.id]).length;
  const pct = Math.round((doneCount / EXPERIMENT_STEPS.length) * 100);

  return (
    <section className="panel" aria-label="Experiment Guide">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <ClipboardList size={17} color="#22d3ee" />
            IoT-Based Temperature and Humidity Monitoring System
          </h2>
          <p style={{ margin: '0.35rem 0 0', fontSize: '0.82rem', color: '#cbd5e1' }}>
            <strong>Objective:</strong> To monitor environmental temperature and humidity using the DHT11
            sensor and ESP32 and transmit readings to a cloud platform.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span className="status-pill cyan">
            Progress: {doneCount} / {EXPERIMENT_STEPS.length} ({pct}%)
          </span>
          {onResetChecklist && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={onResetChecklist}>
              <RotateCcw size={13} />
              Reset Checklist
            </button>
          )}
        </div>
      </div>

      <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Progress Bar */}
        <div
          style={{
            height: 10,
            borderRadius: 999,
            background: '#060c17',
            border: '1px solid rgba(56, 189, 248, 0.2)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${pct}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #22d3ee, #10b981)',
              transition: 'width 0.3s ease',
            }}
          />
        </div>

        {/* 10 Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          {EXPERIMENT_STEPS.map((step) => {
            const done = Boolean(completedSteps[step.id]);
            const targetTab =
              step.id <= 4
                ? 'lab'
                : step.id <= 8
                ? 'monitor'
                : 'cloud';

            return (
              <div
                key={step.id}
                onClick={() => onToggleManualStep(step.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onToggleManualStep(step.id);
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.85rem',
                  padding: '0.78rem 0.95rem',
                  borderRadius: 10,
                  cursor: 'pointer',
                  background: done ? 'rgba(16, 185, 129, 0.08)' : 'rgba(15, 23, 42, 0.65)',
                  border: `1px solid ${
                    done ? 'rgba(16, 185, 129, 0.38)' : 'rgba(56, 189, 248, 0.15)'
                  }`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {done ? (
                    <CheckCircle2 size={20} color="#34d399" style={{ flexShrink: 0 }} />
                  ) : (
                    <Circle size={20} color="#475569" style={{ flexShrink: 0 }} />
                  )}
                  <div>
                    <div style={{ fontSize: '0.86rem', fontWeight: 600, color: done ? '#d1fae5' : '#f1f5f9' }}>
                      Step {step.id}: {step.title}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: 2 }}>{step.detail}</div>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigate(targetTab);
                  }}
                >
                  Open
                  <ArrowRight size={13} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
