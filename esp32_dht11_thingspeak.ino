/*
 * ============================================================================
 *  IoT-Based Temperature and Humidity Monitoring System
 *  Hardware: ESP32 DevKit V1 + DHT11 Sensor + ThingSpeak Cloud
 * ============================================================================
 *
 *  WIRING CONNECTIONS:
 *    DHT11 VCC  ---> ESP32 3V3
 *    DHT11 GND  ---> ESP32 GND
 *    DHT11 DATA ---> ESP32 GPIO 15  (with 10k-ohm pull-up resistor to 3V3 if bare sensor)
 *
 *  OPTIONAL PROBLEM-SOLVER ALERT OUTPUT:
 *    Built-in LED (GPIO 2) turns ON when Temperature or Humidity exceeds safe limits.
 *
 *  REQUIRED ARDUINO IDE LIBRARIES:
 *    1. "DHT sensor library" by Adafruit
 *    2. "Adafruit Unified Sensor"
 *    3. Built-in ESP32 libraries: WiFi.h, HTTPClient.h
 *
 *  SECURITY NOTE:
 *    Never commit your real Wi-Fi password or ThingSpeak Write API Key to public repositories.
 * ============================================================================
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include "DHT.h"

// -------------------- USER CONFIGURATION --------------------
const char* WIFI_SSID     = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// ThingSpeak Settings (Find your Write API Key under Channel -> API Keys)
const char* THINGSPEAK_SERVER = "http://api.thingspeak.com/update";
const char* THINGSPEAK_API_KEY = "YOUR_THINGSPEAK_WRITE_API_KEY";

// -------------------- HARDWARE PIN SETUP --------------------
#define DHTPIN   15      // DHT11 DATA connected to ESP32 GPIO 15
#define DHTTYPE  DHT11   // Sensor model: DHT11
#define ALERT_LED_PIN 2  // ESP32 built-in status/alert LED

// -------------------- ALERT THRESHOLDS ----------------------
const float TEMP_MAX_THRESHOLD = 32.0; // Celsius
const float HUMIDITY_MAX_THRESHOLD = 75.0; // Percentage

// ThingSpeak free tier requires at least 15 seconds between updates
const unsigned long UPLOAD_INTERVAL_MS = 20000;

DHT dht(DHTPIN, DHTTYPE);
unsigned long lastUploadTime = 0;

void connectToWiFi() {
  Serial.println("Connecting to Wi-Fi...");
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  Serial.println();

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("Wi-Fi connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("Wi-Fi connection failed. Will retry in next loop.");
  }
}

void setup() {
  Serial.begin(115200);
  delay(500);

  pinMode(ALERT_LED_PIN, OUTPUT);
  digitalWrite(ALERT_LED_PIN, LOW);

  Serial.println("==========================================");
  Serial.println("ESP32 + DHT11 IoT Monitoring System Boot");
  Serial.println("Initializing DHT11 sensor...");
  dht.begin();

  connectToWiFi();
}

void loop() {
  unsigned long currentMillis = millis();

  if (currentMillis - lastUploadTime >= UPLOAD_INTERVAL_MS || lastUploadTime == 0) {
    lastUploadTime = currentMillis;

    // Read humidity (%) and temperature (Celsius)
    float humidity = dht.readHumidity();
    float temperature = dht.readTemperature();

    // Check if any reads failed
    if (isnan(humidity) || isnan(temperature)) {
      Serial.println("[ERROR] Failed to read from DHT11 sensor! Check GPIO 15 wiring.");
      return;
    }

    Serial.print("Temperature: ");
    Serial.print(temperature, 1);
    Serial.println(" °C");

    Serial.print("Humidity: ");
    Serial.print(humidity, 0);
    Serial.println("%");

    // Local problem-solving threshold alert
    if (temperature > TEMP_MAX_THRESHOLD || humidity > HUMIDITY_MAX_THRESHOLD) {
      digitalWrite(ALERT_LED_PIN, HIGH);
      Serial.println("[ALERT] Threshold exceeded! Alert indicator activated.");
    } else {
      digitalWrite(ALERT_LED_PIN, LOW);
    }

    // Reconnect Wi-Fi if dropped
    if (WiFi.status() != WL_CONNECTED) {
      connectToWiFi();
    }

    // Upload readings to ThingSpeak Cloud
    if (WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      String url = String(THINGSPEAK_SERVER) +
                   "?api_key=" + String(THINGSPEAK_API_KEY) +
                   "&field1=" + String(temperature, 1) +
                   "&field2=" + String(humidity, 0);

      Serial.println("Sending data to cloud...");
      http.begin(url);
      int httpResponseCode = http.GET();

      if (httpResponseCode > 0) {
        String response = http.getString();
        if (httpResponseCode == 200 && response != "0") {
          Serial.print("Data uploaded successfully. ThingSpeak Entry ID: ");
          Serial.println(response);
        } else {
          Serial.print("[WARN] ThingSpeak returned code: ");
          Serial.print(httpResponseCode);
          Serial.print(" Body: ");
          Serial.println(response);
        }
      } else {
        Serial.print("[ERROR] HTTP request failed: ");
        Serial.println(http.errorToString(httpResponseCode));
      }
      http.end();
    }
  }
}
