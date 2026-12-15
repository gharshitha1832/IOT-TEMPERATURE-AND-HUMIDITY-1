/**
 * Safe Local ThingSpeak Proxy Server (Zero external dependencies)
 *
 * Why use a backend proxy?
 * In production web apps, placing a ThingSpeak Write API Key inside frontend
 * JavaScript exposes the key to anyone inspecting browser network traffic or source.
 * This lightweight Node.js proxy reads credentials from `.env` on the server side
 * (or optional request headers during local testing) and forwards updates safely to ThingSpeak.
 *
 * Usage:
 *   1. Copy .env.example to .env and add THINGSPEAK_WRITE_API_KEY & THINGSPEAK_CHANNEL_ID
 *   2. Run: npm run proxy
 */

import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function loadEnvFile() {
  const envPath = path.join(rootDir, '.env');
  const envVars = {};
  if (!fs.existsSync(envPath)) return envVars;

  const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    envVars[key] = val;
  }
  return envVars;
}

const fileEnv = loadEnvFile();
const PORT = Number(process.env.PROXY_PORT || fileEnv.PROXY_PORT || 5000);

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

function forwardToThingSpeak(apiKey, field1, field2) {
  return new Promise((resolve, reject) => {
    const query = new URLSearchParams({
      api_key: apiKey,
      field1: String(field1),
      field2: String(field2),
    }).toString();

    const url = `https://api.thingspeak.com/update?${query}`;
    https
      .get(url, (tsRes) => {
        let body = '';
        tsRes.on('data', (chunk) => {
          body += chunk;
        });
        tsRes.on('end', () => {
          resolve({
            statusCode: tsRes.statusCode || 500,
            body: body.trim(),
          });
        });
      })
      .on('error', (err) => {
        reject(err);
      });
  });
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  if (req.url === '/api/health' && req.method === 'GET') {
    const hasEnvKey = Boolean(
      process.env.THINGSPEAK_WRITE_API_KEY || fileEnv.THINGSPEAK_WRITE_API_KEY
    );
    const channelId =
      process.env.THINGSPEAK_CHANNEL_ID || fileEnv.THINGSPEAK_CHANNEL_ID || null;
    sendJson(res, 200, {
      ok: true,
      service: 'ThingSpeak Safe Proxy',
      configuredFromEnv: hasEnvKey,
      channelId,
    });
    return;
  }

  if (req.url === '/api/thingspeak/update' && req.method === 'POST') {
    let rawBody = '';
    req.on('data', (chunk) => {
      rawBody += chunk;
      if (rawBody.length > 16 * 1024) {
        req.destroy();
      }
    });

    req.on('end', async () => {
      try {
        const parsed = JSON.parse(rawBody || '{}');
        const temperature = Number(parsed.temperature);
        const humidity = Number(parsed.humidity);

        if (Number.isNaN(temperature) || Number.isNaN(humidity)) {
          sendJson(res, 400, {
            ok: false,
            error: 'Invalid temperature or humidity value.',
          });
          return;
        }

        // Prefer server-side .env API key; fall back to optional user-supplied key in local dev
        const apiKey =
          process.env.THINGSPEAK_WRITE_API_KEY ||
          fileEnv.THINGSPEAK_WRITE_API_KEY ||
          parsed.writeApiKey ||
          '';

        if (!apiKey) {
          sendJson(res, 400, {
            ok: false,
            error:
              'Missing ThingSpeak Write API Key. Add THINGSPEAK_WRITE_API_KEY to .env or enter it in Settings.',
          });
          return;
        }

        const result = await forwardToThingSpeak(
          apiKey,
          temperature.toFixed(1),
          Math.round(humidity)
        );

        // ThingSpeak returns "0" when rate-limited (<15s between updates) or invalid key
        if (result.statusCode !== 200 || result.body === '0') {
          sendJson(res, 429, {
            ok: false,
            entryId: 0,
            error:
              result.body === '0'
                ? 'ThingSpeak rejected update (rate limit: wait 15s between uploads, or verify Write API Key).'
                : `ThingSpeak returned HTTP ${result.statusCode}`,
          });
          return;
        }

        sendJson(res, 200, {
          ok: true,
          entryId: Number(result.body),
          channelId:
            process.env.THINGSPEAK_CHANNEL_ID ||
            fileEnv.THINGSPEAK_CHANNEL_ID ||
            parsed.channelId ||
            'Configured',
          timestamp: new Date().toISOString(),
        });
      } catch (err) {
        sendJson(res, 500, {
          ok: false,
          error: err.message || 'Proxy error while contacting ThingSpeak.',
        });
      }
    });
    return;
  }

  sendJson(res, 404, { ok: false, error: 'Route not found' });
});

server.listen(PORT, () => {
  console.log(`[ThingSpeak Proxy] Listening on http://localhost:${PORT}`);
  console.log(
    `[ThingSpeak Proxy] .env Write Key configured: ${Boolean(
      process.env.THINGSPEAK_WRITE_API_KEY || fileEnv.THINGSPEAK_WRITE_API_KEY
    )}`
  );
});
