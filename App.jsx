import React, { useEffect, useRef, useState, useCallback } from 'react';
import Navbar from './components/Navbar';
import ComponentSidebar from './components/ComponentSidebar';
import LabWorkspace from './components/LabWorkspace';
import CircuitView from './components/CircuitView';
import SensorMonitor from './components/SensorMonitor';
import CloudDashboard from './components/CloudDashboard';
import ExperimentGuide from './components/ExperimentGuide';
import LearnSection from './components/LearnSection';
import ReportSection from './components/ReportSection';
import SettingsSection from './components/SettingsSection';
import { REQUIRED_WIRES, SAMPLE_INITIAL_READINGS } from './data/labData';

const INITIAL_POSITIONS = {
  breadboard: { x: 40, y: 180 },
  esp32: { x: 110, y: 70 },
  dht11: { x: 540, y: 120 },
};

function formatTime(date = new Date()) {
  return date.toTimeString().split(' ')[0];
}

export default function App() {
  const [activeTab, setActiveTab] = useState('lab');

  // Workbench & Component State
  const [selectedComponentId, setSelectedComponentId] = useState('esp32');
  const [placedComponents, setPlacedComponents] = useState({
    esp32: true,
    dht11: true,
    breadboard: true,
  });
  const [positions, setPositions] = useState(INITIAL_POSITIONS);
  const [wires, setWires] = useState({
    vcc: true,
    gnd: true,
    data: true,
  });

  // Sensor & Simulation State
  const [experimentState, setExperimentState] = useState('idle'); // 'idle' | 'running' | 'stopped'
  const isRunning = experimentState === 'running';
  const [targetTemp, setTargetTemp] = useState(29.4);
  const [targetHumidity, setTargetHumidity] = useState(62);
  const [currentTemp, setCurrentTemp] = useState(29.4);
  const [currentHumidity, setCurrentHumidity] = useState(62);
  const [manualLock, setManualLock] = useState(false);
  const [sampleIntervalMs, setSampleIntervalMs] = useState(2500);
  const [tempMax, setTempMax] = useState(32);
  const [humidityMax, setHumidityMax] = useState(75);

  // Wi-Fi State
  const [wifiSsid, setWifiSsid] = useState('Campus_IoT_Lab_2.4G');
  const [wifiStatus, setWifiStatus] = useState('Disconnected');
  const [wifiRssi, setWifiRssi] = useState(-52);

  // Cloud & ThingSpeak State
  const [cloudMode, setCloudMode] = useState('simulation'); // 'simulation' | 'proxy' | 'direct'
  const [channelId, setChannelId] = useState('');
  const [writeApiKey, setWriteApiKey] = useState('');
  const [cloudStatus, setCloudStatus] = useState('Standby');
  const [lastUploadTime, setLastUploadTime] = useState(null);
  const [uploadCount, setUploadCount] = useState(0);
  const [lastCloudError, setLastCloudError] = useState('');
  const [lastPayload, setLastPayload] = useState(null);

  // Telemetry & Logs
  const [readings, setReadings] = useState(SAMPLE_INITIAL_READINGS);
  const [serialLogs, setSerialLogs] = useState([
    {
      id: 1,
      timestamp: formatTime(),
      message: 'Virtual ESP32 Lab ready. Click START EXPERIMENT to begin.',
      level: 'info',
    },
  ]);

  // Experiment Guide Progress
  const [manualSteps, setManualSteps] = useState({});
  const [hasObservedSerial, setHasObservedSerial] = useState(false);
  const [hasViewedCloud, setHasViewedCloud] = useState(false);

  // Refs for fresh state inside interval callbacks
  const logIdRef = useRef(2);
  const lastRealThingSpeakPushRef = useRef(0);
  const wifiTimerRef = useRef(null);
  const pendingSampleOnWifiRef = useRef(false);
  const stateRef = useRef({});

  stateRef.current = {
    targetTemp,
    targetHumidity,
    manualLock,
    wifiStatus,
    cloudMode,
    channelId,
    writeApiKey,
    tempMax,
    humidityMax,
  };

  const addSerialLog = useCallback((message, level = 'info') => {
    const id = logIdRef.current++;
    const now = new Date();
    const ms = String(now.getMilliseconds()).padStart(3, '0');
    const timestamp = `${formatTime(now)}.${ms}`;
    setSerialLogs((prev) => [...prev.slice(-149), { id, timestamp, message, level }]);
  }, []);

  const allPlaced = placedComponents.esp32 && placedComponents.dht11;
  const allWired = REQUIRED_WIRES.every((w) => wires[w.id]);
  const circuitReady = allPlaced && allWired;

  // Auto-stop if circuit becomes incomplete while running
  useEffect(() => {
    if (isRunning && !circuitReady) {
      setExperimentState('stopped');
      addSerialLog('[ERROR] Circuit disconnected! Experiment stopped.', 'error');
    }
  }, [isRunning, circuitReady, addSerialLog]);

  // Clean up Wi-Fi timeout on unmount
  useEffect(() => {
    return () => {
      if (wifiTimerRef.current) clearTimeout(wifiTimerRef.current);
    };
  }, []);

  const pushToCloud = useCallback(
    async (tempVal, humVal, forcePush = false) => {
      const { cloudMode: mode, channelId: chId, writeApiKey: apiKey, wifiStatus: wf } =
        stateRef.current;

      if (wf !== 'Connected') {
        setCloudStatus('Offline');
        addSerialLog('[WARN] Cannot upload to cloud: Wi-Fi is disconnected.', 'warn');
        return { ok: false, error: 'Wi-Fi is disconnected.' };
      }

      const nowStr = formatTime();

      if (mode === 'simulation') {
        addSerialLog('Sending data to cloud...', 'info');
        setCloudStatus('Connected');
        setLastCloudError('');
        setLastUploadTime(nowStr);
        setUploadCount((c) => {
          const nextCount = c + 1;
          setLastPayload({
            mode: 'Simulation',
            endpoint: 'https://api.thingspeak.com/update (Simulated)',
            field1: tempVal.toFixed(1),
            field2: String(Math.round(humVal)),
            entryId: 1000 + nextCount,
            statusCode: 200,
            timestamp: nowStr,
          });
          return nextCount;
        });
        addSerialLog('Data uploaded successfully.', 'success');
        return { ok: true };
      }

      // Enforce ThingSpeak free tier 15-second minimum upload interval unless user tests manually
      const now = Date.now();
      const elapsed = now - lastRealThingSpeakPushRef.current;
      if (!forcePush && elapsed < 16000) {
        return { ok: true, skippedRateLimit: true };
      }

      if (mode === 'direct' && !apiKey.trim()) {
        const msg = 'Missing Write API Key in Settings.';
        setCloudStatus('Error');
        setLastCloudError(msg);
        addSerialLog('[ERROR] ThingSpeak Write API Key is missing.', 'error');
        return { ok: false, error: msg };
      }

      lastRealThingSpeakPushRef.current = now;
      setCloudStatus('Uploading...');
      addSerialLog('Sending data to ThingSpeak cloud...', 'info');

      try {
        if (mode === 'proxy') {
          const res = await fetch('/api/thingspeak/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              temperature: tempVal,
              humidity: humVal,
              channelId: chId,
              writeApiKey: apiKey || undefined,
            }),
          });
          const data = await res.json();
          if (!res.ok || !data.ok) {
            throw new Error(data.error || 'Proxy upload failed');
          }
          setCloudStatus('Connected');
          setLastCloudError('');
          setLastUploadTime(nowStr);
          setUploadCount((c) => c + 1);
          setLastPayload({
            mode: 'Safe Proxy',
            endpoint: '/api/thingspeak/update -> api.thingspeak.com/update',
            field1: tempVal.toFixed(1),
            field2: String(Math.round(humVal)),
            entryId: data.entryId,
            statusCode: 200,
            timestamp: nowStr,
          });
          addSerialLog(
            `Data uploaded successfully to ThingSpeak (Entry #${data.entryId}).`,
            'success'
          );
          return { ok: true, entryId: data.entryId };
        } else {
          const query = new URLSearchParams({
            api_key: apiKey.trim(),
            field1: tempVal.toFixed(1),
            field2: String(Math.round(humVal)),
          }).toString();
          const res = await fetch(`https://api.thingspeak.com/update?${query}`);
          const text = (await res.text()).trim();
          if (!res.ok || text === '0') {
            throw new Error(
              text === '0'
                ? 'ThingSpeak returned 0 (check Write API Key or 15s rate limit).'
                : `HTTP ${res.status}`
            );
          }
          setCloudStatus('Connected');
          setLastCloudError('');
          setLastUploadTime(nowStr);
          setUploadCount((c) => c + 1);
          setLastPayload({
            mode: 'Direct API',
            endpoint: 'https://api.thingspeak.com/update',
            field1: tempVal.toFixed(1),
            field2: String(Math.round(humVal)),
            entryId: Number(text),
            statusCode: 200,
            timestamp: nowStr,
          });
          addSerialLog(`Data uploaded successfully to ThingSpeak (Entry #${text}).`, 'success');
          return { ok: true, entryId: Number(text) };
        }
      } catch (err) {
        setCloudStatus('Error');
        setLastCloudError(err.message);
        addSerialLog(`[ERROR] Cloud upload failed: ${err.message}`, 'error');
        return { ok: false, error: err.message };
      }
    },
    [addSerialLog]
  );

  const sampleOnce = useCallback(() => {
    const {
      targetTemp: tTarget,
      targetHumidity: hTarget,
      manualLock: locked,
      tempMax: tLim,
      humidityMax: hLim,
    } = stateRef.current;

    const jitterT = locked ? 0 : (Math.random() - 0.5) * 0.4;
    const jitterH = locked ? 0 : (Math.random() - 0.5) * 1.6;

    const nextT = Math.min(40, Math.max(15, Number((tTarget + jitterT).toFixed(1))));
    const nextH = Math.min(90, Math.max(20, Math.round(hTarget + jitterH)));

    setCurrentTemp(nextT);
    setCurrentHumidity(nextH);
    setHasObservedSerial(true);

    const status = nextT > tLim || nextH > hLim ? 'ALERT' : 'OK';
    const timeLabel = formatTime();

    setReadings((prev) => [
      ...prev.slice(-39),
      { time: timeLabel, temp: nextT, humidity: nextH, status },
    ]);

    addSerialLog(`Temperature: ${nextT.toFixed(1)} °C`, 'data');
    addSerialLog(`Humidity: ${nextH}%`, 'data');

    if (status === 'ALERT') {
      addSerialLog(
        `[ALERT] Environmental threshold exceeded (Limit: ${tLim}°C / ${hLim}%).`,
        'warn'
      );
    }

    pushToCloud(nextT, nextH);
  }, [addSerialLog, pushToCloud]);

  const connectWifi = useCallback(
    (onConnected) => {
      if (wifiTimerRef.current) clearTimeout(wifiTimerRef.current);
      setWifiStatus('Connecting');
      stateRef.current.wifiStatus = 'Connecting';
      addSerialLog(`Connecting to Wi-Fi (${wifiSsid})...`, 'info');
      wifiTimerRef.current = setTimeout(() => {
        // Update stateRef synchronously so immediate callbacks see 'Connected'
        stateRef.current.wifiStatus = 'Connected';
        setWifiStatus('Connected');
        setWifiRssi(-48 - Math.floor(Math.random() * 12));
        addSerialLog('Wi-Fi connected!', 'success');
        addSerialLog('IP Address: 192.168.1.100', 'success');
        onConnected?.();
        if (pendingSampleOnWifiRef.current) {
          pendingSampleOnWifiRef.current = false;
          sampleOnce();
        }
      }, 900);
    },
    [addSerialLog, wifiSsid, sampleOnce]
  );

  const handleToggleWifi = () => {
    if (wifiStatus === 'Connected') {
      if (wifiTimerRef.current) clearTimeout(wifiTimerRef.current);
      pendingSampleOnWifiRef.current = false;
      stateRef.current.wifiStatus = 'Disconnected';
      setWifiStatus('Disconnected');
      setCloudStatus('Offline');
      addSerialLog('Wi-Fi disconnected.', 'warn');
    } else if (wifiStatus === 'Disconnected') {
      connectWifi();
    }
  };

  // Periodic sampling timer while experiment is running
  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      sampleOnce();
    }, sampleIntervalMs);
    return () => clearInterval(timer);
  }, [isRunning, sampleIntervalMs, sampleOnce]);

  // Immediate preview update when user drags slider while idle or locked
  useEffect(() => {
    if (!isRunning || manualLock) {
      setCurrentTemp(targetTemp);
      setCurrentHumidity(targetHumidity);
    }
  }, [targetTemp, targetHumidity, isRunning, manualLock]);

  const handleStart = () => {
    if (!circuitReady) {
      addSerialLog(
        '[ERROR] Cannot start: Verify ESP32, DHT11, and all 3 wires (VCC→3V3, GND→GND, DATA→GPIO 15).',
        'error'
      );
      setActiveTab('lab');
      return;
    }

    addSerialLog('Initializing DHT11 sensor...', 'info');
    setExperimentState('running');

    if (wifiStatus === 'Disconnected') {
      connectWifi(() => {
        sampleOnce();
      });
    } else if (wifiStatus === 'Connecting') {
      pendingSampleOnWifiRef.current = true;
    } else {
      sampleOnce();
    }
  };

  const handleStop = () => {
    pendingSampleOnWifiRef.current = false;
    setExperimentState('stopped');
    addSerialLog('Experiment stopped. Sampling halted.', 'warn');
  };

  const handleReset = () => {
    if (wifiTimerRef.current) clearTimeout(wifiTimerRef.current);
    pendingSampleOnWifiRef.current = false;
    lastRealThingSpeakPushRef.current = 0;
    stateRef.current.wifiStatus = 'Disconnected';
    setExperimentState('idle');
    setTargetTemp(29.4);
    setTargetHumidity(62);
    setCurrentTemp(29.4);
    setCurrentHumidity(62);
    setWifiStatus('Disconnected');
    setCloudStatus('Standby');
    setLastUploadTime(null);
    setUploadCount(0);
    setLastCloudError('');
    setLastPayload(null);
    setReadings([]);
    setSerialLogs([
      {
        id: logIdRef.current++,
        timestamp: formatTime(),
        message: 'Lab reset complete. Ready for new experiment.',
        level: 'info',
      },
    ]);
  };

  const handleTestCloudUpload = async () => {
    if (wifiStatus !== 'Connected') {
      stateRef.current.wifiStatus = 'Connected';
      setWifiStatus('Connected');
      addSerialLog('Wi-Fi connected!', 'success');
      addSerialLog('IP Address: 192.168.1.100', 'success');
    }
    return pushToCloud(currentTemp, currentHumidity, true);
  };

  const handleTogglePlaceComponent = (compId) => {
    setPlacedComponents((prev) => ({
      ...prev,
      [compId]: !prev[compId],
    }));
    setSelectedComponentId(compId);
  };

  const handlePlaceComponent = (compId, pos) => {
    setPlacedComponents((prev) => ({ ...prev, [compId]: true }));
    if (pos) {
      setPositions((prev) => ({ ...prev, [compId]: pos }));
    }
    setSelectedComponentId(compId);
  };

  const handleToggleWire = (wireId) => {
    setWires((prev) => ({ ...prev, [wireId]: !prev[wireId] }));
  };

  const handleAutoAssemble = () => {
    setPlacedComponents({ esp32: true, dht11: true, breadboard: true });
    setPositions(INITIAL_POSITIONS);
    setWires({ vcc: true, gnd: true, data: true });
    addSerialLog('Circuit auto-assembled: DHT11 (VCC, GND, DATA) wired to ESP32 (3V3, GND, GPIO 15).', 'success');
  };

  const handleClearWorkspace = () => {
    setExperimentState('idle');
    setPlacedComponents({ esp32: false, dht11: false, breadboard: false });
    setWires({ vcc: false, gnd: false, data: false });
    addSerialLog('Workbench cleared.', 'warn');
  };

  const handleApplyPreset = (preset) => {
    setTargetTemp(preset.temp);
    setTargetHumidity(preset.humidity);
    setCurrentTemp(preset.temp);
    setCurrentHumidity(preset.humidity);
    setTempMax(preset.tempMax);
    setHumidityMax(preset.humidityMax);
    addSerialLog(`Loaded scenario "${preset.name}" (${preset.temp}°C, ${preset.humidity}%).`, 'info');
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'cloud') setHasViewedCloud(true);
    if (tab === 'monitor') setHasObservedSerial(true);
  };

  // Compute experiment step completion
  const completedSteps = {
    1: Boolean(placedComponents.esp32) || Boolean(manualSteps[1]),
    2: Boolean(placedComponents.dht11) || Boolean(manualSteps[2]),
    3: allPlaced && allWired ? true : Boolean(manualSteps[3]),
    4: circuitReady || Boolean(manualSteps[4]),
    5: wifiStatus === 'Connected' || Boolean(manualSteps[5]),
    6: isRunning || uploadCount > 0 || Boolean(manualSteps[6]),
    7: readings.length > 0 || Boolean(manualSteps[7]),
    8: hasObservedSerial || serialLogs.length > 2 || Boolean(manualSteps[8]),
    9: uploadCount > 0 || Boolean(manualSteps[9]),
    10: hasViewedCloud || Boolean(manualSteps[10]),
  };

  return (
    <div className="app-shell">
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        isRunning={isRunning}
        experimentState={experimentState}
        wifiStatus={wifiStatus}
        cloudMode={cloudMode}
        onStart={handleStart}
        onStop={handleStop}
        onReset={handleReset}
      />

      <main className="main-content">
        {activeTab === 'lab' && (
          <div className="lab-layout">
            <ComponentSidebar
              selectedComponentId={selectedComponentId}
              onSelectComponent={setSelectedComponentId}
              placedComponents={placedComponents}
              onTogglePlaceComponent={handleTogglePlaceComponent}
              wires={wires}
              onAutoWire={handleAutoAssemble}
              onDragStartComponent={setSelectedComponentId}
            />

            <div className="lab-main-stack">
              <LabWorkspace
                placedComponents={placedComponents}
                wires={wires}
                onPlaceComponent={handlePlaceComponent}
                onToggleWire={handleToggleWire}
                onAutoAssemble={handleAutoAssemble}
                onClearWorkspace={handleClearWorkspace}
                selectedComponentId={selectedComponentId}
                onSelectComponent={setSelectedComponentId}
                isRunning={isRunning}
                wifiStatus={wifiStatus}
                currentTemp={currentTemp}
                currentHumidity={currentHumidity}
                positions={positions}
                setPositions={setPositions}
                tempMax={tempMax}
                humidityMax={humidityMax}
              />

              <SensorMonitor
                compact
                targetTemp={targetTemp}
                setTargetTemp={setTargetTemp}
                targetHumidity={targetHumidity}
                setTargetHumidity={setTargetHumidity}
                currentTemp={currentTemp}
                currentHumidity={currentHumidity}
                manualLock={manualLock}
                setManualLock={setManualLock}
                isRunning={isRunning}
                circuitReady={circuitReady}
                wifiSsid={wifiSsid}
                setWifiSsid={setWifiSsid}
                wifiStatus={wifiStatus}
                wifiRssi={wifiRssi}
                onToggleWifi={handleToggleWifi}
                serialLogs={serialLogs}
                onClearLogs={() => setSerialLogs([])}
                tempMax={tempMax}
                setTempMax={setTempMax}
                humidityMax={humidityMax}
                setHumidityMax={setHumidityMax}
                onApplyPreset={handleApplyPreset}
              />
            </div>
          </div>
        )}

        {activeTab === 'circuit' && (
          <CircuitView wires={wires} placedComponents={placedComponents} />
        )}

        {activeTab === 'monitor' && (
          <SensorMonitor
            targetTemp={targetTemp}
            setTargetTemp={setTargetTemp}
            targetHumidity={targetHumidity}
            setTargetHumidity={setTargetHumidity}
            currentTemp={currentTemp}
            currentHumidity={currentHumidity}
            manualLock={manualLock}
            setManualLock={setManualLock}
            isRunning={isRunning}
            circuitReady={circuitReady}
            wifiSsid={wifiSsid}
            setWifiSsid={setWifiSsid}
            wifiStatus={wifiStatus}
            wifiRssi={wifiRssi}
            onToggleWifi={handleToggleWifi}
            serialLogs={serialLogs}
            onClearLogs={() => setSerialLogs([])}
            tempMax={tempMax}
            setTempMax={setTempMax}
            humidityMax={humidityMax}
            setHumidityMax={setHumidityMax}
            onApplyPreset={handleApplyPreset}
          />
        )}

        {activeTab === 'cloud' && (
          <CloudDashboard
            readings={readings}
            onClearGraphs={() => setReadings([])}
            cloudStatus={cloudStatus}
            cloudMode={cloudMode}
            channelId={channelId}
            lastUploadTime={lastUploadTime}
            uploadCount={uploadCount}
            lastCloudError={lastCloudError}
            lastPayload={lastPayload}
            currentTemp={currentTemp}
            currentHumidity={currentHumidity}
            tempMax={tempMax}
            humidityMax={humidityMax}
            onTestUpload={handleTestCloudUpload}
            onOpenSettings={() => handleTabChange('settings')}
          />
        )}

        {activeTab === 'guide' && (
          <ExperimentGuide
            completedSteps={completedSteps}
            onToggleManualStep={(id) =>
              setManualSteps((prev) => ({ ...prev, [id]: !prev[id] }))
            }
            onResetChecklist={() => {
              setManualSteps({});
              setHasObservedSerial(false);
              setHasViewedCloud(false);
            }}
            onNavigate={handleTabChange}
          />
        )}

        {activeTab === 'learn' && <LearnSection />}

        {activeTab === 'report' && (
          <ReportSection
            readings={readings}
            wifiSsid={wifiSsid}
            cloudMode={cloudMode}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsSection
            cloudMode={cloudMode}
            setCloudMode={setCloudMode}
            channelId={channelId}
            setChannelId={setChannelId}
            writeApiKey={writeApiKey}
            setWriteApiKey={setWriteApiKey}
            sampleIntervalMs={sampleIntervalMs}
            setSampleIntervalMs={setSampleIntervalMs}
            tempMax={tempMax}
            setTempMax={setTempMax}
            humidityMax={humidityMax}
            setHumidityMax={setHumidityMax}
            onTestUpload={handleTestCloudUpload}
          />
        )}
      </main>
    </div>
  );
}
