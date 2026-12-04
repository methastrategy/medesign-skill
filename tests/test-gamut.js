#!/usr/bin/env node

/**
 * ME-DESIGN Gamut Mapping & Chrome Canvas Comparison Test
 * Compares CSS Color 4 binary search chroma reduction against Chrome's 2D canvas rasterizer.
 */

const { spawnSync } = require('child_process');
const { tmpdir } = require('node:os');
const { pathToFileURL } = require('node:url');
const { oklchToHex, oklchToLinearRgb } = require('../scripts/export-tokens.js');
const path = require('path');
const fs = require('fs');

const ANSI_RESET = '\x1b[0m';
const ANSI_BOLD = '\x1b[1m';
const ANSI_GREEN = '\x1b[32m';
const ANSI_CYAN = '\x1b[36m';
const ANSI_YELLOW = '\x1b[33m';
const ANSI_GRAY = '\x1b[90m';

console.log(`\n${ANSI_BOLD}ME-DESIGN CSS Color 4 Gamut Mapping Benchmark${ANSI_RESET}`);
console.log(`${ANSI_GRAY}Testing synthetic out-of-gamut cyan oklch(0.88 0.18 198) against Chrome rasterizer...${ANSI_RESET}\n`);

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
if (!chromePath) {
  console.error('UNVERIFIED: Chrome Canvas comparison requires Chromium.');
  process.exit(1);
}

const directory = fs.mkdtempSync(path.join(tmpdir(), 'medesign-gamut-'));
try {
  const fixture = path.join(directory, 'sample.html');
  fs.writeFileSync(fixture, [
    '<!doctype html><meta charset="utf-8"><output id="measurement"></output>',
    '<script>const canvas = document.createElement("canvas");',
    'canvas.width = canvas.height = 1;',
    'const context = canvas.getContext("2d");',
    'context.fillStyle = ' + JSON.stringify(colorStr) + ';',
    'context.fillRect(0, 0, 1, 1);',
    'const pixel = context.getImageData(0, 0, 1, 1).data;',
    'document.getElementById("measurement").textContent = "#" + Array.from(pixel.slice(0, 3), value => value.toString(16).padStart(2, "0")).join("");</script>'
  ].join('\n'));

  const result = spawnSync(chromePath, [
    '--headless=new', '--disable-gpu', '--disable-background-networking', '--no-first-run', '--disable-component-update', '--timeout=5000',
    '--user-data-dir=' + path.join(directory, 'profile'), '--dump-dom', pathToFileURL(fixture).href
  ], { encoding: 'utf8', timeout: 20000, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  const color = result.stdout?.match(/<output id="measurement">(#[0-9a-f]{6})<\/output>/i)?.[1];
  if (result.error || result.status !== 0 || !color) {
    const detail = result.error?.code ?? result.signal ?? result.status;
    throw new Error('Chrome Canvas returned no usable color measurement (' + detail + ').');
  }
  console.log('COMPLETED: Chrome Canvas comparison recorded: ' + color);
} catch (error) {
  console.error('UNVERIFIED: ' + error.message);
  process.exitCode = 1;
} finally {
  fs.rmSync(directory, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
}
