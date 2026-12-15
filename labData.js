export const NAV_ITEMS = [
  { id: 'lab', label: 'Virtual Lab' },
  { id: 'circuit', label: 'Circuit' },
  { id: 'monitor', label: 'Sensor Monitor' },
  { id: 'cloud', label: 'Cloud Dashboard' },
  { id: 'guide', label: 'Experiment Guide' },
  { id: 'learn', label: 'Learn' },
  { id: 'report', label: 'Report' },
  { id: 'settings', label: 'Settings' },
];

export const COMPONENTS_CATALOG = [
  {
    id: 'esp32',
    name: 'ESP32 DevKit V1',
    shortName: 'ESP32',
    category: 'Microcontroller & Wi-Fi SoC',
    voltage: '3.3V Logic (5V via Micro-USB)',
    purpose:
      'Dual-core 32-bit microcontroller with integrated 2.4 GHz Wi-Fi and Bluetooth. Reads digital pulses from DHT11 on GPIO 15 and transmits HTTP packets to ThingSpeak.',
    specs: [
      { label: 'Processor', value: 'Xtensa Dual-Core LX6 @ 240 MHz' },
      { label: 'Wi-Fi', value: 'IEEE 802.11 b/g/n (2.4 GHz)' },
      { label: 'Operating Voltage', value: '3.3V (VIN accepts 5V USB)' },
      { label: 'GPIO Pins', value: '30 pins (3V3, GND, GPIO 15 used)' },
    ],
    pins: [
      { name: '3V3', role: '3.3V regulated power output', connectTo: 'DHT11 VCC' },
      { name: 'GND', role: 'Common circuit ground reference', connectTo: 'DHT11 GND' },
      { name: 'GPIO 15', role: 'Digital I/O data pin', connectTo: 'DHT11 DATA' },
      { name: 'GPIO 2', role: 'Onboard status/alert LED', connectTo: 'Internal LED' },
    ],
  },
  {
    id: 'dht11',
    name: 'DHT11 Sensor Module',
    shortName: 'DHT11',
    category: 'Digital Environmental Sensor',
    voltage: '3.3V – 5.5V DC',
    purpose:
      'Measures ambient temperature using an internal NTC thermistor and relative humidity using a capacitive humidity element, outputting a calibrated single-wire digital signal.',
    specs: [
      { label: 'Temperature Range', value: '0°C to 50°C (±2°C accuracy)' },
      { label: 'Humidity Range', value: '20% to 90% RH (±5% accuracy)' },
      { label: 'Interface', value: 'Single-wire digital protocol' },
      { label: 'Sampling Rate', value: 'Max 1 reading per second (1 Hz)' },
    ],
    pins: [
      { name: 'VCC (+)', role: 'Positive power supply input', connectTo: 'ESP32 3V3' },
      { name: 'DATA (OUT)', role: 'Serial digital temperature & humidity signal', connectTo: 'ESP32 GPIO 15' },
      { name: 'GND (-)', role: 'Ground return connection', connectTo: 'ESP32 GND' },
    ],
  },
  {
    id: 'breadboard',
    name: '400-Point Solderless Breadboard',
    shortName: 'Breadboard',
    category: 'Prototyping Base',
    voltage: 'Passive Interconnect',
    purpose:
      'Allows tool-free prototyping without soldering. Power rails (+ / -) run horizontally while 5-hole terminal strips connect vertically across columns.',
    specs: [
      { label: 'Tie Points', value: '400 interconnected spring clips' },
      { label: 'Power Rails', value: '2 Positive (+) & 2 Negative (-) rails' },
      { label: 'Pitch', value: '2.54 mm (0.1 inch standard)' },
      { label: 'Usage', value: 'Mounts ESP32 & DHT11 securely' },
    ],
    pins: [
      { name: '+ Rail (Red)', role: '3.3V power distribution bus', connectTo: 'ESP32 3V3 & DHT11 VCC' },
      { name: '- Rail (Blue)', role: 'Common ground bus', connectTo: 'ESP32 GND & DHT11 GND' },
      { name: 'Row Strips', role: '5-pin node strips for signal routing', connectTo: 'GPIO 15 <-> DATA' },
    ],
  },
  {
    id: 'wires',
    name: 'Jumper Wire Set (M-M / F-M)',
    shortName: 'Jumper Wires',
    category: 'Signal & Power Interconnect',
    voltage: 'Low-voltage hookup',
    purpose:
      'Color-coded insulated copper wires carrying 3.3V power (Red), Ground (Black), and the DHT11 digital data stream (Cyan) between ESP32 and DHT11.',
    specs: [
      { label: 'Red Wire', value: 'DHT11 VCC → ESP32 3V3' },
      { label: 'Black Wire', value: 'DHT11 GND → ESP32 GND' },
      { label: 'Cyan Wire', value: 'DHT11 DATA → ESP32 GPIO 15' },
      { label: 'Length', value: '10 cm – 20 cm flexible dupont cables' },
    ],
    pins: [
      { name: 'VCC Wire', role: '3.3V Supply', connectTo: 'DHT11 VCC → ESP32 3V3' },
      { name: 'GND Wire', role: 'Ground Reference', connectTo: 'DHT11 GND → ESP32 GND' },
      { name: 'DATA Wire', role: '1-Wire Data Bus', connectTo: 'DHT11 DATA → ESP32 GPIO 15' },
    ],
  },
];

export const REQUIRED_WIRES = [
  {
    id: 'vcc',
    label: 'DHT11 VCC → ESP32 3V3',
    fromComponent: 'dht11',
    fromPin: 'VCC',
    toComponent: 'esp32',
    toPin: '3V3',
    color: '#ef4444',
    description: 'Supplies regulated 3.3V DC power to the DHT11 sensor.',
  },
  {
    id: 'gnd',
    label: 'DHT11 GND → ESP32 GND',
    fromComponent: 'dht11',
    fromPin: 'GND',
    toComponent: 'esp32',
    toPin: 'GND',
    color: '#94a3b8',
    description: 'Establishes a common 0V ground reference between ESP32 and DHT11.',
  },
  {
    id: 'data',
    label: 'DHT11 DATA → ESP32 GPIO 15',
    fromComponent: 'dht11',
    fromPin: 'DATA',
    toComponent: 'esp32',
    toPin: 'GPIO 15',
    color: '#22d3ee',
    description: 'Carries calibrated digital temperature and humidity packets to ESP32.',
  },
];

export const SCENARIO_PRESETS = [
  {
    id: 'normal',
    name: 'Normal Lab Room',
    temp: 25.0,
    humidity: 55,
    tempMax: 32,
    humidityMax: 75,
    problem: 'Baseline comfortable indoor environment — ideal for electronics lab operation.',
    mitigation: 'No corrective action needed; system monitors continuously.',
  },
  {
    id: 'greenhouse',
    name: 'Greenhouse Heat Stress',
    temp: 36.5,
    humidity: 32,
    tempMax: 32,
    humidityMax: 75,
    problem: 'High temperature and dry air can wilt crops and reduce yield.',
    mitigation: 'Triggers Cooling Fan + Misting Valve alert when Temp > 32°C.',
  },
  {
    id: 'mold',
    name: 'Warehouse Mold Risk',
    temp: 29.0,
    humidity: 84,
    tempMax: 32,
    humidityMax: 75,
    problem: 'Excessive humidity (>75%) causes fungal growth, corrosion, and spoilage.',
    mitigation: 'Triggers Dehumidifier + Exhaust Ventilation alert.',
  },
  {
    id: 'server',
    name: 'Server Room Overheat',
    temp: 34.0,
    humidity: 42,
    tempMax: 28,
    humidityMax: 65,
    problem: 'Elevated rack temperatures throttle CPUs and risk hardware failure.',
    mitigation: 'Triggers HVAC Boost + Admin Cloud Alert immediately.',
  },
];

export const EXPERIMENT_STEPS = [
  { id: 1, title: 'Add ESP32 to the virtual workspace', detail: 'Select or drag the ESP32 DevKit V1 onto the laboratory workbench.' },
  { id: 2, title: 'Add DHT11 sensor', detail: 'Place the DHT11 temperature & humidity sensor module onto the workspace.' },
  { id: 3, title: 'Connect the sensor to ESP32', detail: 'Wire VCC → 3V3, GND → GND, and DATA → GPIO 15 using virtual jumper wires.' },
  { id: 4, title: 'Verify the pin connections', detail: 'Confirm all 3 pin connections pass the circuit continuity check.' },
  { id: 5, title: 'Configure simulated Wi-Fi', detail: 'Connect the ESP32 to the simulated Wi-Fi network in Sensor Monitor or top bar.' },
  { id: 6, title: 'Start the experiment', detail: 'Click START EXPERIMENT to power the ESP32 and begin periodic sampling.' },
  { id: 7, title: 'Observe temperature and humidity readings', detail: 'Adjust Temperature (15–40°C) and Humidity (20–90%) sliders and watch live telemetry.' },
  { id: 8, title: 'Observe serial-monitor output', detail: 'Inspect timestamped Arduino-style boot, sensor, and upload logs.' },
  { id: 9, title: 'Connect to ThingSpeak', detail: 'Verify uploads to ThingSpeak (Simulation Mode or your real Channel in Settings).' },
  { id: 10, title: 'View cloud graphs', detail: 'Analyze Temperature vs Time and Humidity vs Time charts and statistics.' },
];

export const SAMPLE_INITIAL_READINGS = [
  { time: '12:40:00', temp: 28.2, humidity: 58, status: 'OK' },
  { time: '12:40:04', temp: 28.5, humidity: 59, status: 'OK' },
  { time: '12:40:08', temp: 29.1, humidity: 61, status: 'OK' },
  { time: '12:40:12', temp: 29.4, humidity: 62, status: 'OK' },
];

export const LEARN_TOPICS = [
  {
    id: 'iot',
    title: 'What is IoT (Internet of Things)?',
    badge: 'Foundation',
    summary:
      'IoT means connecting everyday physical objects—like sensors, appliances, or machines—to the internet so they can collect data and share it automatically.',
    points: [
      'Instead of checking a thermometer in person, an IoT device reads it and sends updates straight to your phone or computer.',
      'An IoT system has 4 main parts: Sensors (sense the world), Microcontroller (processes data), Network (Wi-Fi), and Cloud (stores & visualizes data).',
    ],
  },
  {
    id: 'esp32',
    title: 'What is ESP32?',
    badge: 'Hardware Brain',
    summary:
      'The ESP32 is a tiny, affordable microcontroller board with built-in Wi-Fi and Bluetooth. Think of it as the brain of our IoT project.',
    points: [
      'It runs C++ code (often written in Arduino IDE) in a continuous loop.',
      'It has GPIO (General Purpose Input/Output) pins—like GPIO 15—to talk to sensors, LEDs, and relays.',
      'Unlike older Arduino Uno boards, ESP32 includes Wi-Fi right on the chip, so no extra Wi-Fi module is needed.',
    ],
  },
  {
    id: 'dht11',
    title: 'What is DHT11?',
    badge: 'Sensor',
    summary:
      'The DHT11 is a beginner-friendly digital sensor that measures both ambient temperature and relative humidity inside one small blue package.',
    points: [
      'Inside, it uses a thermistor (changes resistance with heat) and a humidity-sensing capacitor.',
      'A tiny chip inside the DHT11 converts those analog measurements into clean digital 1s and 0s sent over a single DATA wire.',
      'It works on 3.3V power from the ESP32 and measures 0–50°C and 20–90% humidity.',
    ],
  },
  {
    id: 'temperature',
    title: 'What is Temperature?',
    badge: 'Measurement',
    summary:
      'Temperature measures how hot or cold the air is, recorded in degrees Celsius (°C) in scientific and IoT systems.',
    points: [
      'Normal room comfort is typically 20°C to 26°C.',
      'Monitoring temperature prevents food spoilage, protects server rooms from overheating, and keeps greenhouses healthy.',
    ],
  },
  {
    id: 'humidity',
    title: 'What is Humidity?',
    badge: 'Measurement',
    summary:
      'Relative Humidity (%) tells us how much water vapor is in the air compared to the maximum amount the air can hold at that temperature.',
    points: [
      'Low humidity (<30%) feels very dry and can dry out crops or cause static electricity.',
      'High humidity (>75%) encourages mold growth, rusting, and condensation damage.',
    ],
  },
  {
    id: 'wifi',
    title: 'What is Wi-Fi?',
    badge: 'Connectivity',
    summary:
      'Wi-Fi uses 2.4 GHz radio waves to connect the ESP32 wirelessly to your router and the internet without Ethernet cables.',
    points: [
      'The ESP32 connects using a network name (SSID) and password.',
      'Once connected, the router assigns an IP address (like 192.168.1.100) so the ESP32 can send web requests.',
    ],
  },
  {
    id: 'thingspeak',
    title: 'What is ThingSpeak?',
    badge: 'Cloud Platform',
    summary:
      'ThingSpeak is an open IoT cloud platform by MathWorks that receives sensor values over HTTP and turns them into live charts.',
    points: [
      'Each project has a Channel with numbered Fields (Field 1 = Temperature, Field 2 = Humidity).',
      'A Write API Key acts like a secret password so only your ESP32 can post new readings to your Channel.',
    ],
  },
];

export const HARDWARE_BOM = [
  { item: 'ESP32 DevKit V1 (30-pin)', qty: '1', purpose: 'Wi-Fi microcontroller & HTTP client', notes: 'Uses 3.3V logic' },
  { item: 'DHT11 Sensor Module (3-pin PCB)', qty: '1', purpose: 'Digital temperature & humidity sensing', notes: 'Built-in pull-up resistor on PCB module' },
  { item: '400-Point Solderless Breadboard', qty: '1', purpose: 'Prototyping mount for ESP32 & DHT11', notes: 'Optional if using F-F jumpers directly' },
  { item: 'Jumper Wires (M-M / F-M)', qty: '3+', purpose: 'Connect VCC, GND, and DATA lines', notes: 'Red (3V3), Black (GND), Cyan (GPIO 15)' },
  { item: 'Micro-USB Data Cable', qty: '1', purpose: 'Power ESP32 & upload Arduino code', notes: 'Must be a data-capable USB cable' },
];

export const ESP32_FIRMWARE_CODE = `/*
 * IoT Temperature & Humidity Monitoring System
 * Board: ESP32 DevKit V1 | Sensor: DHT11 (GPIO 15) | Cloud: ThingSpeak
 */
#include <WiFi.h>
#include <HTTPClient.h>
#include "DHT.h"

const char* WIFI_SSID          = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD      = "YOUR_WIFI_PASSWORD";
const char* THINGSPEAK_SERVER  = "http://api.thingspeak.com/update";
const char* THINGSPEAK_API_KEY = "YOUR_THINGSPEAK_WRITE_API_KEY";

#define DHTPIN 15
#define DHTTYPE DHT11
#define ALERT_LED_PIN 2

DHT dht(DHTPIN, DHTTYPE);
unsigned long lastUploadTime = 0;
const unsigned long UPLOAD_INTERVAL_MS = 20000; // 20s (ThingSpeak min 15s)

void setup() {
  Serial.begin(115200);
  pinMode(ALERT_LED_PIN, OUTPUT);
  Serial.println("Initializing DHT11 sensor...");
  dht.begin();

  Serial.println("Connecting to Wi-Fi...");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\\nWi-Fi connected!");
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());
}

void loop() {
  if (millis() - lastUploadTime >= UPLOAD_INTERVAL_MS || lastUploadTime == 0) {
    lastUploadTime = millis();
    float h = dht.readHumidity();
    float t = dht.readTemperature();

    if (isnan(h) || isnan(t)) {
      Serial.println("[ERROR] Failed to read DHT11 sensor!");
      return;
    }

    Serial.printf("Temperature: %.1f °C\\n", t);
    Serial.printf("Humidity: %.0f%%\\n", h);
    digitalWrite(ALERT_LED_PIN, (t > 32.0 || h > 75.0) ? HIGH : LOW);

    if (WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      String url = String(THINGSPEAK_SERVER) + "?api_key=" + THINGSPEAK_API_KEY +
                   "&field1=" + String(t, 1) + "&field2=" + String(h, 0);
      Serial.println("Sending data to cloud...");
      http.begin(url);
      int code = http.GET();
      if (code == 200) Serial.println("Data uploaded successfully.");
      else Serial.printf("[WARN] HTTP Code: %d\\n", code);
      http.end();
    }
  }
}`;
