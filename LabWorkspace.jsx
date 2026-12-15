import React, { useRef, useState } from 'react';
import {
  Zap,
  CheckCircle2,
  AlertTriangle,
  Wand2,
  RotateCcw,
  Trash2,
  Thermometer,
  Droplets,
  Wifi,
} from 'lucide-react';
import { REQUIRED_WIRES } from '../data/labData';

const DEFAULT_POSITIONS = {
  breadboard: { x: 40, y: 180 },
  esp32: { x: 110, y: 70 },
  dht11: { x: 540, y: 120 },
};

// Pin anchor offsets relative to each component's top-left (x, y)
const PIN_ANCHORS = {
  esp32: {
    '3V3': { dx: 18, dy: 214 },
    GND: { dx: 52, dy: 214 },
    'GPIO 15': { dx: 196, dy: 214 },
  },
  dht11: {
    VCC: { dx: 36, dy: 162 },
    DATA: { dx: 74, dy: 162 },
    GND: { dx: 112, dy: 162 },
  },
};

export default function LabWorkspace({
  placedComponents,
  wires,
  onPlaceComponent,
  onToggleWire,
  onAutoAssemble,
  onClearWorkspace,
  selectedComponentId,
  onSelectComponent,
  isRunning,
  wifiStatus,
  currentTemp,
  currentHumidity,
  positions,
  setPositions,
  tempMax,
  humidityMax,
}) {
  const svgRef = useRef(null);
  const [dragging, setDragging] = useState(null);
  const [activePinStart, setActivePinStart] = useState(null);
  const [pointerPos, setPointerPos] = useState(null);

  const allPlaced = placedComponents.esp32 && placedComponents.dht11;
  const allWired = REQUIRED_WIRES.every((w) => wires[w.id]);
  const circuitReady = allPlaced && allWired;

  const getSvgCoords = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const scaleX = 820 / rect.width;
    const scaleY = 460 / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDownComp = (e, compId) => {
    e.stopPropagation();
    onSelectComponent(compId);
    const pt = getSvgCoords(e.clientX, e.clientY);
    const pos = positions[compId] || DEFAULT_POSITIONS[compId];
    setDragging({
      compId,
      offsetX: pt.x - pos.x,
      offsetY: pt.y - pos.y,
    });
  };

  const handlePointerMove = (e) => {
    const pt = getSvgCoords(e.clientX, e.clientY);
    if (activePinStart) {
      setPointerPos(pt);
    }
    if (!dragging) return;
    const clampedX = Math.max(10, Math.min(640, pt.x - dragging.offsetX));
    const clampedY = Math.max(10, Math.min(280, pt.y - dragging.offsetY));
    setPositions((prev) => ({
      ...prev,
      [dragging.compId]: { x: clampedX, y: clampedY },
    }));
  };

  const handlePointerUp = () => {
    setDragging(null);
  };

  const handleDropFromSidebar = (e) => {
    e.preventDefault();
    const compId = e.dataTransfer.getData('text/plain');
    if (compId === 'wires') {
      onAutoAssemble();
      return;
    }
    if (!compId || !DEFAULT_POSITIONS[compId]) return;
    const pt = getSvgCoords(e.clientX, e.clientY);
    onPlaceComponent(compId, {
      x: Math.max(20, Math.min(620, pt.x - 80)),
      y: Math.max(20, Math.min(260, pt.y - 70)),
    });
  };

  const handlePinClick = (e, compId, pinName) => {
    e.stopPropagation();
    if (!activePinStart) {
      setActivePinStart({ compId, pinName });
      setPointerPos(getPinPoint(compId, pinName));
      return;
    }

    if (activePinStart.compId === compId && activePinStart.pinName === pinName) {
      setActivePinStart(null);
      setPointerPos(null);
      return;
    }

    const match = REQUIRED_WIRES.find(
      (w) =>
        (w.fromComponent === activePinStart.compId &&
          w.fromPin === activePinStart.pinName &&
          w.toComponent === compId &&
          w.toPin === pinName) ||
        (w.toComponent === activePinStart.compId &&
          w.toPin === activePinStart.pinName &&
          w.fromComponent === compId &&
          w.fromPin === pinName)
    );

    if (match) {
      onToggleWire(match.id);
    }
    setActivePinStart(null);
    setPointerPos(null);
  };

  const getPinPoint = (compId, pinName) => {
    const pos = positions[compId] || DEFAULT_POSITIONS[compId];
    const offset = PIN_ANCHORS[compId]?.[pinName] || { dx: 0, dy: 0 };
    return { x: pos.x + offset.dx, y: pos.y + offset.dy };
  };

  const isAlert = currentTemp > tempMax || currentHumidity > humidityMax;

  return (
    <section className="panel" aria-label="Virtual Lab Workspace">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <Zap size={16} color="#22d3ee" />
            Interactive Virtual Electronics Workbench
          </h2>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 2 }}>
            Place components, drag to arrange, and click matching pins (or Auto-Assemble) to wire the circuit.
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-cyan btn-sm"
            onClick={onAutoAssemble}
            title="Place ESP32, DHT11, Breadboard and connect all 3 jumper wires automatically"
          >
            <Wand2 size={14} />
            Auto-Assemble &amp; Wire
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setPositions(DEFAULT_POSITIONS)}
            title="Reset component positions"
          >
            <RotateCcw size={13} />
            Align
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClearWorkspace}
            title="Clear components and wires from workbench"
          >
            <Trash2 size={13} />
            Clear Bench
          </button>
        </div>
      </div>

      <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {/* Circuit Continuity Banner */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            padding: '0.65rem 0.9rem',
            borderRadius: 10,
            border: `1px solid ${
              circuitReady ? 'rgba(16, 185, 129, 0.4)' : 'rgba(245, 158, 11, 0.35)'
            }`,
            background: circuitReady ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.82rem' }}>
            {circuitReady ? (
              <>
                <CheckCircle2 size={17} color="#34d399" />
                <span style={{ color: '#a7f3d0', fontWeight: 600 }}>
                  Circuit Verified: DHT11 VCC→3V3, GND→GND, DATA→GPIO 15 connected.
                </span>
              </>
            ) : (
              <>
                <AlertTriangle size={17} color="#fbbf24" />
                <span style={{ color: '#fde68a' }}>
                  {!allPlaced
                    ? 'Place ESP32 and DHT11 from the Component Panel (or click Auto-Assemble & Wire).'
                    : activePinStart
                    ? `Selected ${activePinStart.compId.toUpperCase()} ${activePinStart.pinName} — now click its destination pin!`
                    : 'Wire missing connections: click a pin on DHT11 then click the matching pin on ESP32.'}
                </span>
              </>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {REQUIRED_WIRES.map((wire) => (
              <button
                key={wire.id}
                type="button"
                onClick={() => onToggleWire(wire.id)}
                className="btn btn-sm"
                disabled={!allPlaced}
                style={{
                  borderColor: wires[wire.id] ? wire.color : 'rgba(148,163,184,0.25)',
                  background: wires[wire.id] ? 'rgba(15, 23, 42, 0.95)' : 'rgba(15, 23, 42, 0.5)',
                  color: wires[wire.id] ? '#f8fafc' : '#94a3b8',
                  fontSize: '0.72rem',
                }}
                title={`Click to toggle wire: ${wire.label}`}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: wires[wire.id] ? wire.color : '#475569',
                  }}
                />
                {wire.label}
              </button>
            ))}
          </div>
        </div>

        {/* SVG Electronics Workbench */}
        <div
          className="workbench-stage lab-grid-bg"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDropFromSidebar}
        >
          <svg
            ref={svgRef}
            viewBox="0 0 820 460"
            className="workbench-svg"
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onClick={() => {
              setActivePinStart(null);
              setPointerPos(null);
            }}
          >
            <defs>
              <filter id="glowCyan" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Empty Bench Helper */}
            {!placedComponents.breadboard && !placedComponents.esp32 && !placedComponents.dht11 && (
              <g>
                <rect
                  x="200"
                  y="165"
                  width="420"
                  height="120"
                  rx="14"
                  fill="rgba(15, 23, 42, 0.85)"
                  stroke="rgba(34, 211, 238, 0.35)"
                  strokeDasharray="6 6"
                />
                <text
                  x="410"
                  y="215"
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="16"
                  fontWeight="600"
                >
                  Workspace is Ready
                </text>
                <text x="410" y="242" textAnchor="middle" fill="#94a3b8" fontSize="12">
                  Add ESP32, DHT11 &amp; Breadboard from the left panel or click "Auto-Assemble &amp; Wire"
                </text>
              </g>
            )}

            {/* 1. BREADBOARD */}
            {placedComponents.breadboard && (
              <g
                transform={`translate(${positions.breadboard.x}, ${positions.breadboard.y})`}
                onPointerDown={(e) => handlePointerDownComp(e, 'breadboard')}
                style={{ cursor: 'grab' }}
              >
                <rect
                  x="0"
                  y="0"
                  width="720"
                  height="230"
                  rx="12"
                  fill="#0e1729"
                  stroke={selectedComponentId === 'breadboard' ? '#22d3ee' : '#334155'}
                  strokeWidth={selectedComponentId === 'breadboard' ? 2.5 : 1.5}
                />
                {/* Power rails */}
                <line
                  x1="25"
                  y1="22"
                  x2="695"
                  y2="22"
                  stroke="#ef4444"
                  strokeWidth={wires.vcc && isRunning ? 3 : 2}
                  opacity={wires.vcc && isRunning ? 0.95 : 0.65}
                />
                <text x="12" y="26" fill="#ef4444" fontSize="12" fontWeight="bold">+</text>
                <line
                  x1="25"
                  y1="38"
                  x2="695"
                  y2="38"
                  stroke="#3b82f6"
                  strokeWidth={wires.gnd && isRunning ? 3 : 2}
                  opacity={wires.gnd && isRunning ? 0.95 : 0.65}
                />
                <text x="13" y="42" fill="#3b82f6" fontSize="12" fontWeight="bold">-</text>

                <line
                  x1="25"
                  y1="194"
                  x2="695"
                  y2="194"
                  stroke="#ef4444"
                  strokeWidth={wires.vcc && isRunning ? 3 : 2}
                  opacity={wires.vcc && isRunning ? 0.95 : 0.65}
                />
                <text x="12" y="198" fill="#ef4444" fontSize="12" fontWeight="bold">+</text>
                <line
                  x1="25"
                  y1="210"
                  x2="695"
                  y2="210"
                  stroke="#3b82f6"
                  strokeWidth={wires.gnd && isRunning ? 3 : 2}
                  opacity={wires.gnd && isRunning ? 0.95 : 0.65}
                />
                <text x="13" y="214" fill="#3b82f6" fontSize="12" fontWeight="bold">-</text>

                {/* Center trench */}
                <rect x="20" y="108" width="680" height="14" rx="4" fill="#060b14" />

                {/* Tie points */}
                {Array.from({ length: 28 }).map((_, col) => {
                  const cx = 36 + col * 24;
                  return (
                    <g key={col}>
                      {[58, 72, 86, 100, 132, 146, 160, 174].map((cy, rIdx) => (
                        <rect
                          key={rIdx}
                          x={cx - 2.5}
                          y={cy - 2.5}
                          width="5"
                          height="5"
                          rx="1"
                          fill="#1e293b"
                          stroke="#334155"
                          strokeWidth="0.6"
                        />
                      ))}
                    </g>
                  );
                })}

                <text
                  x="615"
                  y="119"
                  fill="#475569"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  400-PT BREADBOARD
                </text>
              </g>
            )}

            {/* 2. ESP32 DEVKIT V1 */}
            {placedComponents.esp32 && (
              <g
                transform={`translate(${positions.esp32.x}, ${positions.esp32.y})`}
                onPointerDown={(e) => handlePointerDownComp(e, 'esp32')}
                style={{ cursor: 'grab' }}
              >
                {/* PCB Board */}
                <rect
                  x="0"
                  y="0"
                  width="240"
                  height="228"
                  rx="12"
                  fill="#0b1322"
                  stroke={selectedComponentId === 'esp32' ? '#22d3ee' : '#475569'}
                  strokeWidth={selectedComponentId === 'esp32' ? 2.5 : 1.5}
                />
                {/* Gold Antenna trace */}
                <rect x="20" y="10" width="52" height="24" rx="4" fill="#1e293b" stroke="#eab308" strokeWidth="1" />
                <path
                  d="M28 28 V16 H38 V28 H48 V16 H60"
                  fill="none"
                  stroke="#eab308"
                  strokeWidth="2"
                />
                {/* ESP-WROOM-32 Metal Shield */}
                <rect
                  x="22"
                  y="38"
                  width="138"
                  height="96"
                  rx="6"
                  fill="#334155"
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                />
                <text
                  x="91"
                  y="78"
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  ESP-WROOM-32
                </text>
                <text
                  x="91"
                  y="98"
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                >
                  Wi-Fi + BLE 240MHz
                </text>

                {/* Micro USB Connector */}
                <rect x="196" y="70" width="48" height="44" rx="4" fill="#64748b" stroke="#cbd5e1" strokeWidth="1.2" />
                <text x="220" y="96" textAnchor="middle" fill="#0f172a" fontSize="9" fontWeight="700">
                  USB
                </text>

                {/* EN & BOOT Buttons */}
                <rect x="174" y="24" width="22" height="16" rx="3" fill="#1e293b" stroke="#64748b" />
                <text x="185" y="50" textAnchor="middle" fill="#94a3b8" fontSize="8">EN</text>
                <rect x="174" y="132" width="22" height="16" rx="3" fill="#1e293b" stroke="#64748b" />
                <text x="185" y="160" textAnchor="middle" fill="#94a3b8" fontSize="8">BOOT</text>

                {/* Power & Status LEDs */}
                <circle
                  cx="185"
                  cy="74"
                  r="5"
                  fill={isRunning ? '#ef4444' : '#450a0a'}
                  filter={isRunning ? 'url(#glowCyan)' : undefined}
                />
                <text x="168" y="77" textAnchor="end" fill="#94a3b8" fontSize="8">PWR</text>

                <circle
                  cx="185"
                  cy="112"
                  r="5"
                  fill={isAlert ? '#f59e0b' : isRunning ? '#22d3ee' : '#0f172a'}
                  filter={isRunning ? 'url(#glowCyan)' : undefined}
                />
                <text x="168" y="115" textAnchor="end" fill="#94a3b8" fontSize="8">IO2</text>

                {/* Board Label */}
                <text
                  x="110"
                  y="162"
                  textAnchor="middle"
                  fill="#22d3ee"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  ESP32 DEVKIT V1
                </text>

                {/* Bottom Header Pins */}
                {[
                  { name: '3V3', dx: 18, color: '#ef4444', interactive: true },
                  { name: 'GND', dx: 52, color: '#94a3b8', interactive: true },
                  { name: 'D13', dx: 88, color: '#475569', interactive: false },
                  { name: 'D12', dx: 124, color: '#475569', interactive: false },
                  { name: 'D14', dx: 160, color: '#475569', interactive: false },
                  { name: 'GPIO 15', dx: 196, color: '#22d3ee', interactive: true },
                ].map((pin) => {
                  const isSelectedPin =
                    activePinStart?.compId === 'esp32' && activePinStart?.pinName === pin.name;
                  return (
                    <g
                      key={pin.name}
                      onPointerDown={(e) => pin.interactive && e.stopPropagation()}
                      onClick={(e) => pin.interactive && handlePinClick(e, 'esp32', pin.name)}
                      style={{ cursor: pin.interactive ? 'pointer' : 'default' }}
                    >
                      <title>
                        {pin.interactive
                          ? `ESP32 ${pin.name} — Click to connect/disconnect jumper wire`
                          : `ESP32 ${pin.name}`}
                      </title>
                      <text
                        x={pin.dx}
                        y="192"
                        textAnchor="middle"
                        fill={pin.interactive ? '#f8fafc' : '#64748b'}
                        fontSize="9"
                        fontWeight={pin.interactive ? '700' : '400'}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {pin.name}
                      </text>
                      {pin.interactive && <circle cx={pin.dx} cy="214" r="13" fill="transparent" />}
                      <circle
                        cx={pin.dx}
                        cy="214"
                        r={isSelectedPin ? 9 : 6.5}
                        fill="#0f172a"
                        stroke={isSelectedPin ? '#fbbf24' : pin.color}
                        strokeWidth={isSelectedPin ? 3 : 2}
                      />
                      <circle cx={pin.dx} cy="214" r="2.2" fill="#eab308" />
                    </g>
                  );
                })}
              </g>
            )}

            {/* 3. DHT11 SENSOR MODULE */}
            {placedComponents.dht11 && (
              <g
                transform={`translate(${positions.dht11.x}, ${positions.dht11.y})`}
                onPointerDown={(e) => handlePointerDownComp(e, 'dht11')}
                style={{ cursor: 'grab' }}
              >
                {/* Breakout PCB */}
                <rect
                  x="0"
                  y="85"
                  width="148"
                  height="92"
                  rx="8"
                  fill="#0f172a"
                  stroke={selectedComponentId === 'dht11' ? '#22d3ee' : '#475569'}
                  strokeWidth={selectedComponentId === 'dht11' ? 2.5 : 1.5}
                />
                {/* Blue DHT11 Housing */}
                <rect
                  x="24"
                  y="0"
                  width="100"
                  height="98"
                  rx="7"
                  fill="#0284c7"
                  stroke="#38bdf8"
                  strokeWidth="1.8"
                />
                {/* Sensor Grill Grid */}
                {[0, 1, 2, 3].map((row) =>
                  [0, 1, 2, 3].map((col) => (
                    <rect
                      key={`${row}-${col}`}
                      x={38 + col * 20}
                      y={14 + row * 16}
                      width="12"
                      height="9"
                      rx="2"
                      fill="#075985"
                    />
                  ))
                )}
                <text
                  x="74"
                  y="90"
                  textAnchor="middle"
                  fill="#e0f2fe"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  DHT11
                </text>

                {/* Module LED & Pull-up resistor */}
                <rect x="20" y="110" width="20" height="8" rx="2" fill="#334155" />
                <text x="30" y="128" textAnchor="middle" fill="#94a3b8" fontSize="7">10K</text>
                <circle
                  cx="118"
                  cy="115"
                  r="4.5"
                  fill={isRunning && allWired ? '#10b981' : '#1e293b'}
                  filter={isRunning && allWired ? 'url(#glowCyan)' : undefined}
                />
                <text x="118" y="129" textAnchor="middle" fill="#94a3b8" fontSize="7">ACT</text>

                {/* Pins: VCC, DATA, GND */}
                {[
                  { name: 'VCC', dx: 36, color: '#ef4444' },
                  { name: 'DATA', dx: 74, color: '#22d3ee' },
                  { name: 'GND', dx: 112, color: '#94a3b8' },
                ].map((pin) => {
                  const isSelectedPin =
                    activePinStart?.compId === 'dht11' && activePinStart?.pinName === pin.name;
                  return (
                    <g
                      key={pin.name}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => handlePinClick(e, 'dht11', pin.name)}
                      style={{ cursor: 'pointer' }}
                    >
                      <title>{`DHT11 ${pin.name} — Click to connect/disconnect jumper wire`}</title>
                      <text
                        x={pin.dx}
                        y="147"
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontSize="9"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {pin.name}
                      </text>
                      <circle cx={pin.dx} cy="162" r="13" fill="transparent" />
                      <circle
                        cx={pin.dx}
                        cy="162"
                        r={isSelectedPin ? 9 : 6.5}
                        fill="#0f172a"
                        stroke={isSelectedPin ? '#fbbf24' : pin.color}
                        strokeWidth={isSelectedPin ? 3 : 2}
                      />
                      <circle cx={pin.dx} cy="162" r="2.2" fill="#eab308" />
                    </g>
                  );
                })}
              </g>
            )}

            {/* 4. VIRTUAL JUMPER WIRES */}
            {allPlaced &&
              REQUIRED_WIRES.map((wire, idx) => {
                if (!wires[wire.id]) return null;
                const p1 = getPinPoint(wire.fromComponent, wire.fromPin);
                const p2 = getPinPoint(wire.toComponent, wire.toPin);
                const sagY = Math.max(p1.y, p2.y) + 46 + idx * 24;
                const pathD = `M ${p1.x} ${p1.y} C ${p1.x} ${sagY}, ${p2.x} ${sagY}, ${p2.x} ${p2.y}`;
                const midX = (p1.x + p2.x) / 2;
                const midY = sagY - 10;

                return (
                  <g key={wire.id} onClick={() => onToggleWire(wire.id)} style={{ cursor: 'pointer' }}>
                    <title>{`${wire.label} — Click to disconnect wire`}</title>
                    {/* Outer dark casing */}
                    <path d={pathD} fill="none" stroke="#020617" strokeWidth="7" strokeLinecap="round" />
                    {/* Wire core */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke={wire.color}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      opacity="0.92"
                    />
                    {/* Animated data/power pulse when running */}
                    {isRunning && (
                      <path
                        d={pathD}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="2"
                        strokeLinecap="round"
                        className="wire-pulse"
                        opacity="0.7"
                      />
                    )}
                    {/* Wire badge */}
                    <rect
                      x={midX - 54}
                      y={midY - 10}
                      width="108"
                      height="18"
                      rx="9"
                      fill="#09101d"
                      stroke={wire.color}
                      strokeWidth="1"
                    />
                    <text
                      x={midX}
                      y={midY + 2}
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize="8.5"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {wire.fromPin} → {wire.toPin}
                    </text>
                  </g>
                );
              })}

            {/* Live interactive wire-drawing preview */}
            {activePinStart && pointerPos && (
              <line
                x1={getPinPoint(activePinStart.compId, activePinStart.pinName).x}
                y1={getPinPoint(activePinStart.compId, activePinStart.pinName).y}
                x2={pointerPos.x}
                y2={pointerPos.y}
                stroke="#fbbf24"
                strokeWidth="3"
                strokeDasharray="6 5"
                pointerEvents="none"
              />
            )}

            {/* Live HUD Overlay inside SVG */}
            <g transform="translate(600, 14)">
              <rect
                x="0"
                y="0"
                width="206"
                height="86"
                rx="10"
                fill="rgba(7, 13, 24, 0.9)"
                stroke="rgba(34, 211, 238, 0.35)"
              />
              <text x="12" y="20" fill="#94a3b8" fontSize="9.5" fontWeight="600">
                LIVE TELEMETRY HUD
              </text>
              <text
                x="12"
                y="45"
                fill="#22d3ee"
                fontSize="16"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                {currentTemp.toFixed(1)} °C
              </text>
              <text
                x="114"
                y="45"
                fill="#60a5fa"
                fontSize="16"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                {Math.round(currentHumidity)}% RH
              </text>
              <text x="12" y="70" fill={isRunning ? '#34d399' : '#94a3b8'} fontSize="10" fontFamily="JetBrains Mono, monospace">
                STATE: {isRunning ? 'SAMPLING' : 'STANDBY'} | WIFI: {wifiStatus.toUpperCase()}
              </text>
            </g>
          </svg>
        </div>

        {/* Bottom quick telemetry strip */}
        <div className="grid-3">
          <div className="metric-card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Thermometer size={22} color="#22d3ee" />
            <div>
              <div className="metric-label">Temperature (DHT11)</div>
              <div className="metric-value" style={{ fontSize: '1.3rem', color: '#22d3ee' }}>
                {currentTemp.toFixed(1)} °C
              </div>
            </div>
          </div>

          <div className="metric-card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Droplets size={22} color="#60a5fa" />
            <div>
              <div className="metric-label">Humidity (DHT11)</div>
              <div className="metric-value" style={{ fontSize: '1.3rem', color: '#60a5fa' }}>
                {Math.round(currentHumidity)}%
              </div>
            </div>
          </div>

          <div className="metric-card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Wifi size={22} color={wifiStatus === 'Connected' ? '#34d399' : '#f59e0b'} />
            <div>
              <div className="metric-label">Network &amp; Alert State</div>
              <div
                className="metric-value"
                style={{
                  fontSize: '1.05rem',
                  color: isAlert ? '#fbbf24' : wifiStatus === 'Connected' ? '#34d399' : '#94a3b8',
                }}
              >
                {isAlert ? 'THRESHOLD ALERT' : wifiStatus}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
