#!/usr/bin/env node
'use strict';

// Regression coverage: hard invariants must remain blocking despite config or inline suppressions.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const linterPath = path.join(__dirname, 'linter.js');
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'medesign-skill-hard-gate-'));

function runLint(source, configSource) {
  const sourcePath = path.join(tempDir, `fixture-${Math.random().toString(16).slice(2)}.html`);
  fs.writeFileSync(sourcePath, source, 'utf8');
  let args = [linterPath, sourcePath, '--json'];
  if (configSource) {
    const configPath = path.join(tempDir, `config-${Math.random().toString(16).slice(2)}.js`);
    fs.writeFileSync(configPath, configSource, 'utf8');
    args = args.concat(['--config', configPath]);
  }
  const result = spawnSync(process.execPath, args, { encoding: 'utf8', cwd: tempDir, timeout: 10000, windowsHide: true });
  let report;
  try {
    report = JSON.parse(result.stdout);
  } catch (error) {
    throw new Error(`Linter did not return JSON. stderr=${result.stderr}; stdout=${result.stdout}`);
  }
  return { result, report };
}

function assertHardFailure(report, scenario) {
  const finding = report.diagnostics.find(item => item.ruleId === 'MD001');
  assert(finding, `${scenario}: MD001 diagnostic is present`);
  assert.strictEqual(finding.severity, 'error', `${scenario}: MD001 severity remains error`);
  assert.strictEqual(finding.hardInvariant, true, `${scenario}: MD001 remains a hard invariant`);
  assert(report.hardFailures.some(item => item.ruleId === 'MD001'), `${scenario}: MD001 is included in hardFailures`);
  assert.strictEqual(report.passed, false, `${scenario}: report cannot pass`);
  assert.notStrictEqual(report.qScore, undefined, `${scenario}: report includes a static score`);
}

try {
  const noFocus = '<!doctype html><html><body><button>Continue</button></body></html>';

  const configuredOff = runLint(noFocus, `module.exports = { rules: { MD001: 'off' } };`);
  assert.strictEqual(configuredOff.result.status, 2, 'explicit config is denied');
  assert.strictEqual(configuredOff.report.verdict, 'INCOMPLETE');
  assert.strictEqual(configuredOff.report.passed, false);
  assertHardFailure(runLint(noFocus).report, 'built-in defaults');

  const nextLineSuppression = runLint(`<!doctype html><html><head><style>\n/* medesign-skill-disable-next-line MD001 */\nbutton { color: red; }\n</style></head><body><button>Continue</button></body></html>`);
  assertHardFailure(nextLineSuppression.report, 'next-line suppression');

  const blockSuppression = runLint(`<!doctype html><html><head><style>\n/* medesign-skill-disable MD001 */\nbutton { color: red; }\n/* medesign-skill-enable MD001 */\n</style></head><body><button>Continue</button></body></html>`);
  assertHardFailure(blockSuppression.report, 'block suppression');

  const md312Suppressed = runLint(`<!doctype html><html><head><style>:focus-visible { outline: 2px solid #000; } button:hover { opacity: 0.9; }</style></head><body><!-- medesign-skill-disable-next-line MD312 -- try bypass --><button style="height: 24px">Tiny</button></body></html>`);
  assert(md312Suppressed.report.hardFailures.some(i => i.ruleId === 'MD312'), 'MD312 cannot be suppressed');
  assert.strictEqual(md312Suppressed.report.passed, false, 'MD312 failure blocks pass');

  const md301Suppressed = runLint(`<!doctype html><html><head><style>:root { --font-body: system-ui; } body { font-family: var(--font-body); } :focus-visible { outline: 2px solid #000; } button:hover { opacity: 0.9; }\n/* medesign-skill-disable-next-line MD301 -- Brand exception */\n.hero { background: linear-gradient(135deg, #6366f1, #a855f7); }\n</style></head><body><h1>Title</h1><button style="min-height:44px">Action</button></body></html>`);
  assert(!md301Suppressed.report.diagnostics.some(i => i.ruleId === 'MD301'), 'MD301 can be suppressed with documented reason');
  assert.strictEqual(md301Suppressed.report.slopSummary.count, 0, 'Suppressed MD301 does not penalize slopSummary');

  console.log('PASS hard-invariant & anti-slop policy regression tests');
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
