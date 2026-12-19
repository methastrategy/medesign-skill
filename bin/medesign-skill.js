#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const rootDir = path.resolve(__dirname, '..');
const pkg = require(path.join(rootDir, 'package.json'));

const REQUIRED_REFS = [
  'anti-slop.md',
  'visual-craft.md',
  'typography-thai-latin.md',
  'motion-craft.md',
  'layout-and-states.md',
  'components-and-stack.md',
  'design-md-protocol.md',
  'quality-gate.md',
  'prompts.md'
];

function printHelp() {
  console.log(`medesign-skill v${pkg.version} — Anti-AI-Slop Frontend Craft CLI

Usage:
  medesign-skill <command> [options]

Commands:
  lint <file> [--format text|json|sarif]   Static craft + Anti-Slop linter (MD001-MD312)
  audit <file> [--json] [--stress]         Browser DOM slop & a11y audit (requires Chrome)
  doctor [--json]                          Verify skill integrity and local runtime
  --help, -h                               Show this help
  --version, -v                            Show version`);
}

function runScript(relPath, extraArgs) {
  const scriptPath = path.join(rootDir, relPath);
  const res = spawnSync(process.execPath, [scriptPath, ...extraArgs], {
    stdio: 'inherit'
  });
  process.exit(res.status ?? 1);
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  ].filter(Boolean);
  return candidates.find(p => fs.existsSync(p)) || null;
}

function runDoctor(args) {
  const json = args.includes('--json');
  const skillOk = fs.existsSync(path.join(rootDir, 'SKILL.md'));
  const linterOk = fs.existsSync(path.join(rootDir, 'tests', 'linter.js'));
  const auditOk = fs.existsSync(path.join(rootDir, 'tests', 'browser-audit.js'));
  const missingRefs = REQUIRED_REFS.filter(
    name => !fs.existsSync(path.join(rootDir, 'references', name))
  );
  const chromePath = findChrome();
  const healthy = skillOk && linterOk && auditOk && missingRefs.length === 0;
  const payload = {
    version: pkg.version,
    node: process.version,
    healthy,
    checks: {
      skillMd: skillOk,
      linter: linterOk,
      browserAudit: auditOk,
      referencesPresent: REQUIRED_REFS.length - missingRefs.length,
      referencesExpected: REQUIRED_REFS.length,
      missingReferences: missingRefs,
      chromeAvailable: Boolean(chromePath),
      chromePath
    }
  };
  if (json) {
    console.log(JSON.stringify(payload, null, 2));
  } else {
    console.log(`medesign-skill Doctor (v${pkg.version})`);
    console.log(`  Node:        ${payload.node}`);
    console.log(`  SKILL.md:    ${skillOk ? 'OK' : 'MISSING'}`);
    console.log(`  References:  ${payload.checks.referencesPresent}/${REQUIRED_REFS.length}`);
    console.log(`  Linter:      ${linterOk ? 'OK' : 'MISSING'}`);
    console.log(`  Audit:       ${auditOk ? 'OK' : 'MISSING'}`);
    console.log(`  Chrome:      ${chromePath ? chromePath : 'Not detected (static lint still available)'}`);
    console.log(`  Status:      ${healthy ? 'HEALTHY' : 'UNHEALTHY'}`);
  }
  process.exit(healthy ? 0 : 1);
}

const rawArgs = process.argv.slice(2);
const command = rawArgs[0];

if (!command || command === '--help' || command === '-h' || command === 'help') {
  printHelp();
  process.exit(0);
}
if (command === '--version' || command === '-v') {
  console.log(pkg.version);
  process.exit(0);
}

switch (command) {
  case 'lint':
    runScript('tests/linter.js', rawArgs.slice(1));
    break;
  case 'audit':
    runScript('tests/browser-audit.js', rawArgs.slice(1));
    break;
  case 'doctor':
    runDoctor(rawArgs.slice(1));
    break;
  default:
    console.error(`Unknown command: ${command}\nRun "medesign-skill --help" for valid commands.`);
    process.exit(2);
}
