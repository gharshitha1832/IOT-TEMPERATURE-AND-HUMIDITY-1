# Virtual IoT Laboratory — ESP32, DHT11 & ThingSpeak

A complete **Virtual Electronics & IoT Laboratory** + **Real Hardware Firmware** project for:
**"IoT-Based Temperature and Humidity Monitoring System using ESP32, DHT11 and ThingSpeak."**

---

## Features Included (Software + Hardware)

1. **Interactive Virtual Lab Workbench** — Drag/place the ESP32 DevKit V1, DHT11 sensor, and 400-point breadboard, and wire `VCC → 3V3`, `GND → GND`, `DATA → GPIO 15`.
2. **DHT11 Sensor & Problem-Solving Simulator** — Adjust temperature (15°C–40°C) and humidity (20%–90%), test real-world scenarios (Greenhouse Heat Stress, Warehouse Mold Risk, Server Room Overheat), and observe threshold alerts.
3. **Arduino-Style ESP32 Serial Monitor** — Timestamped boot, Wi-Fi, sensor, alert, and cloud upload logs.
4. **Wi-Fi & ThingSpeak Cloud Dashboard** — Works out-of-the-box in **Simulation Mode** (zero API keys needed) with live Recharts graphs (`Temperature vs Time` and `Humidity vs Time`) + Min/Max/Avg telemetry.
5. **Optional Real ThingSpeak Cloud + Safe Backend Proxy** — Includes `server/proxy.js` so your Write API Key stays safely inside `.env` on the server instead of frontend source code.
6. **Real Hardware Arduino Sketch** — Ready-to-flash code in `firmware/esp32_dht11_thingspeak/esp32_dht11_thingspeak.ino` (also viewable & downloadable from the **Circuit** tab).
7. **Experiment Guide, Learn Section & Exportable Lab Report** — Step-by-step checklist, beginner explanations, and downloadable HTML/CSV/Printable PDF lab report.

---

## How to Run the Web Application

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open the local URL shown in the terminal (usually `http://localhost:5173`).

---

## Optional: Real ThingSpeak Cloud via Safe Backend Proxy

1. Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```
2. Add your `THINGSPEAK_CHANNEL_ID` and `THINGSPEAK_WRITE_API_KEY` inside `.env`.
3. Run the proxy server in a second terminal:
   ```bash
   npm run proxy
   ```
4. In the app, go to **Settings** → choose **Real ThingSpeak via Safe Backend Proxy**.

---

## Real Hardware Assembly (ESP32 + DHT11)

| DHT11 Pin | ESP32 Pin | Purpose |
| :--- | :--- | :--- |
| **VCC (+)** | **3V3** | 3.3V Power Supply |
| **GND (-)** | **GND** | Common Ground |
| **DATA** | **GPIO 15** | 1-Wire Digital Sensor Signal |

Open `firmware/esp32_dht11_thingspeak/esp32_dht11_thingspeak.ino` in Arduino IDE, install **DHT sensor library** & **Adafruit Unified Sensor**, fill in your Wi-Fi and ThingSpeak placeholders, and upload to your ESP32!
