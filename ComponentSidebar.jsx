import React from 'react';
import { Cpu, Thermometer, Grid3x3, Cable, Plus, Check, Trash2, Info } from 'lucide-react';
import { COMPONENTS_CATALOG, REQUIRED_WIRES } from '../data/labData';

const COMPONENT_ICONS = {
  esp32: Cpu,
  dht11: Thermometer,
  breadboard: Grid3x3,
  wires: Cable,
};

export default function ComponentSidebar({
  selectedComponentId,
  onSelectComponent,
  placedComponents,
  onTogglePlaceComponent,
  wires,
  onAutoWire,
  onDragStartComponent,
}) {
  const selected =
    COMPONENTS_CATALOG.find((c) => c.id === selectedComponentId) || COMPONENTS_CATALOG[0];

  const allWiresConnected = REQUIRED_WIRES.every((w) => wires[w.id]);

  return (
    <aside className="panel" aria-label="Component Library and Inspector">
      <div className="panel-header">
        <h2 className="panel-title">
          <Cpu size={16} color="#22d3ee" />
          Component Panel
        </h2>
        <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Drag or Click</span>
      </div>

      <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="component-list">
          {COMPONENTS_CATALOG.map((comp) => {
            const Icon = COMPONENT_ICONS[comp.id] || Cpu;
            const isPlaced =
              comp.id === 'wires' ? allWiresConnected : Boolean(placedComponents[comp.id]);
            const isSelected = selectedComponentId === comp.id;

            return (
              <div
                key={comp.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', comp.id);
                  onDragStartComponent?.(comp.id);
                }}
                className={`component-card ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelectComponent(comp.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectComponent(comp.id);
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 8,
                      background: 'rgba(34, 211, 238, 0.12)',
                      border: '1px solid rgba(34, 211, 238, 0.25)',
                      display: 'grid',
                      placeItems: 'center',
                      color: '#22d3ee',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={17} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#f1f5f9' }}>
                      {comp.shortName}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{comp.category}</div>
                  </div>
                </div>

                {comp.id === 'wires' ? (
                  <button
                    type="button"
                    className={`btn btn-sm ${isPlaced ? 'btn-cyan' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onAutoWire();
                    }}
                    title="Connect all 3 required jumper wires"
                  >
                    {isPlaced ? <Check size={13} /> : <Plus size={13} />}
                    {isPlaced ? 'Wired' : 'Wire All'}
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`btn btn-sm ${isPlaced ? 'btn-ghost' : 'btn-cyan'}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onTogglePlaceComponent(comp.id);
                    }}
                    title={isPlaced ? 'Remove from workspace' : 'Place on workspace'}
                  >
                    {isPlaced ? <Trash2 size={13} /> : <Plus size={13} />}
                    {isPlaced ? 'Remove' : 'Add'}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Selected Component Inspector */}
        <div
          style={{
            background: 'rgba(6, 12, 23, 0.85)',
            border: '1px solid rgba(56, 189, 248, 0.2)',
            borderRadius: 10,
            padding: '0.85rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '0.4rem',
            }}
          >
            <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#22d3ee' }}>
              {selected.name}
            </span>
            <Info size={14} color="#64748b" />
          </div>
          <p style={{ fontSize: '0.78rem', color: '#cbd5e1', lineHeight: 1.5, margin: '0 0 0.7rem' }}>
            {selected.purpose}
          </p>

          <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '0.55rem' }}>
            <strong>Operating Voltage:</strong> {selected.voltage}
          </div>

          {selected.specs?.length > 0 && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: '0.3rem',
                marginBottom: '0.65rem',
                padding: '0.45rem 0.55rem',
                borderRadius: 8,
                background: 'rgba(15, 23, 42, 0.7)',
                border: '1px solid rgba(56, 189, 248, 0.1)',
              }}
            >
              {selected.specs.map((spec) => (
                <div
                  key={spec.label}
                  style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem', fontSize: '0.71rem' }}
                >
                  <span style={{ color: '#94a3b8' }}>{spec.label}:</span>
                  <span style={{ color: '#e2e8f0', textAlign: 'right', fontWeight: 500 }}>{spec.value}</span>
                </div>
              ))}
            </div>
          )}

          <div
            style={{
              fontSize: '0.72rem',
              fontWeight: 600,
              color: '#38bdf8',
              marginBottom: '0.35rem',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            Pinout &amp; Connections
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {selected.pins.map((pin) => (
              <div
                key={pin.name}
                style={{
                  background: 'rgba(15, 23, 42, 0.9)',
                  border: '1px solid rgba(56, 189, 248, 0.12)',
                  borderRadius: 6,
                  padding: '0.38rem 0.55rem',
                  fontSize: '0.73rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem' }}>
                  <span className="mono" style={{ color: '#22d3ee', fontWeight: 600 }}>
                    {pin.name}
                  </span>
                  <span className="mono" style={{ color: '#fbbf24', fontSize: '0.7rem' }}>
                    {pin.connectTo}
                  </span>
                </div>
                <div style={{ color: '#94a3b8', fontSize: '0.7rem', marginTop: 2 }}>{pin.role}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
