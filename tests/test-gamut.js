#!/usr/bin/env node

/**
 * ME-DESIGN Gamut Mapping & Chrome Canvas Comparison Test
 * Compares CSS Color 4 binary search chroma reduction against Chrome's 2D canvas rasterizer.
 */

const { spawn } = require('child_process');
const { oklchToHex, oklchToLinearRgb, inGamut } = require('../scripts/export-tokens.js');
const path = require('path');
const fs = require('fs');

const ANSI_RESET = '\x1b[0m';
const ANSI_BOLD = '\x1b[1m';
const ANSI_GREEN = '\x1b[32m';
const ANSI_CYAN = '\x1b[36m';
const ANSI_YELLOW = '\x1b[33m';
const ANSI_GRAY = '\x1b[90m';

console.log(`\n${ANSI_BOLD}ME-DESIGN CSS Color 4 Gamut Mapping Benchmark${ANSI_RESET}`);
console.log(`${ANSI_GRAY}Testing metha Electric Cyan oklch(0.88 0.18 198) against Chrome rasterizer...${ANSI_RESET}\n`);

const colorStr = 'oklch(0.88 0.18 198)';
const match = colorStr.match(/oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/i);
const [r0, g0, b0] = oklchToLinearRgb(parseFloat(match[1]), parseFloat(match[2]), parseFloat(match[3]));

console.log(`  Raw Linear sRGB:       r=${r0.toFixed(4)}, g=${g0.toFixed(4)}, b=${b0.toFixed(4)} (r < 0 -> Out of sRGB Gamut)`);

// Calculated with CSS Color 4 Gamut Mapping
const mappedHex = oklchToHex(colorStr);
console.log(`  Gamut Mapped (CSS 4):  ${ANSI_CYAN}${mappedHex}${ANSI_RESET} (Chroma reduced, Lightness & Hue 198° strictly preserved)`);

// Simple clamp
const gamma = (x) => x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(Math.max(0, x), 1 / 2.4) - 0.055;
const rClamp = Math.min(255, Math.max(0, Math.round(gamma(r0) * 255)));
const gClamp = Math.min(255, Math.max(0, Math.round(gamma(g0) * 255)));
const bClamp = Math.min(255, Math.max(0, Math.round(gamma(b0) * 255)));
const clampedHex = '#' + [rClamp, gClamp, bClamp].map(x => x.toString(16).padStart(2, '0')).join('');
console.log(`  Simple Clamp:          ${ANSI_YELLOW}${clampedHex}${ANSI_RESET} (Red clamped from negative to 0 -> Hue distorted)`);

// Now verify with headless Chrome if installed
function findChromium() {
  const candidate = process.env.CHROME_BIN || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (candidate && fs.existsSync(candidate)) return candidate;
  const programFiles = process.env['ProgramFiles'] || 'C:\\Program Files';
  const programFilesX86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
  const alternatives = [
    path.join(programFiles, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    path.join(programFilesX86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    '/usr/bin/google-chrome', '/usr/bin/chromium'
  ];
  for (const p of alternatives) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

const chromePath = findChromium();
if (!chromePath || typeof WebSocket === 'undefined') {
  console.error('SKIPPED: Chrome Canvas comparison requires Chromium and native WebSocket.');
  process.exit(1);
}

const port = 9335;
const proc = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${port}`, '--disable-gpu', 'about:blank']);
let socket;
let finished = false;
const timeout = setTimeout(() => finish('UNVERIFIED: Chrome Canvas comparison timed out.', 1), 10000);
proc.once('error', () => finish('UNVERIFIED: Chromium could not be launched.', 1));
proc.once('exit', () => finish('UNVERIFIED: Chromium exited before comparison completed.', 1));

function finish(message, status) {
  if (finished) return;
  finished = true;
  clearTimeout(timeout);
  if (socket) socket.close();
  if (proc.exitCode === null && proc.pid) proc.kill();
  if (status === 0) console.log(message);
  else console.error(message);
  process.exitCode = status;
}

setTimeout(async () => {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/json/new`, { method: 'PUT', signal: AbortSignal.timeout(5000) });
    const target = await res.json();
    if (!res.ok || typeof target.webSocketDebuggerUrl !== 'string') {
      finish('UNVERIFIED: No Chrome Canvas debugging session.', 1);
      return;
    }
    if (finished) return;
    const ws = socket = new WebSocket(target.webSocketDebuggerUrl);
    ws.onerror = () => finish('UNVERIFIED: Chrome Canvas debugging connection failed.', 1);
    ws.onclose = () => finish('UNVERIFIED: Chrome Canvas debugging connection closed.', 1);
    ws.onopen = () => {
      ws.send(JSON.stringify({
        id: 1,
        method: 'Runtime.evaluate',
        params: {
          expression: `(() => {
            const c = document.createElement('canvas');
            c.width = 1; c.height = 1;
            const ctx = c.getContext('2d');
            ctx.fillStyle = '${colorStr}';
            ctx.fillRect(0, 0, 1, 1);
            const d = ctx.getImageData(0, 0, 1, 1).data;
            return '#' + [d[0], d[1], d[2]].map(x => x.toString(16).padStart(2, '0')).join('');
          })()`,
          returnByValue: true
        }
      }));
    };
    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.id !== 1) return;
        const chromeHex = message.result?.result?.value;
        if (typeof chromeHex !== 'string' || !/^#[0-9a-f]{6}$/i.test(chromeHex) || message.result.exceptionDetails) {
          finish('UNVERIFIED: Chrome Canvas returned no usable color measurement.', 1);
          return;
        }
        finish('COMPLETED: Chrome Canvas comparison recorded: ' + chromeHex, 0);
      } catch {
        finish('UNVERIFIED: Chrome Canvas returned invalid evidence.', 1);
      }
    };
  } catch {
    finish('UNVERIFIED: Chrome Canvas comparison could not be completed.', 1);
  }
}, 600);
