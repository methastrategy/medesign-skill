#!/usr/bin/env node
'use strict';

const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const rootDir = path.resolve(__dirname, '..');
const cliPath = path.join(rootDir, 'bin', 'medesign-skill.js');
const pkg = require('../package.json');
assert.strictEqual(pkg.name, 'medesign-skill');
assert.strictEqual(pkg.bin[pkg.name], 'bin/medesign-skill.js');
assert.match(require('node:fs').readFileSync(path.join(rootDir, 'SKILL.md'), 'utf8'), /^name: medesign-skill\r?$/m);
const slopFixture = path.join(__dirname, 'fixtures', 'invalid', 'ai-slop-saas.html');
const craftFixture = path.join(__dirname, 'fixtures', 'valid', 'craft-editorial.html');

function runCli(args) {
  return spawnSync(process.execPath, [cliPath, ...args], {
    encoding: 'utf8',
    cwd: rootDir,
    timeout: 15000,
    windowsHide: true
  });
}

// 1. --help and --version
const helpRes = runCli(['--help']);
assert.strictEqual(helpRes.status, 0, '--help exits 0');
assert(helpRes.stdout.includes('lint') && helpRes.stdout.includes('audit') && helpRes.stdout.includes('doctor'), 'help lists all 3 commands');

const verRes = runCli(['--version']);
assert.strictEqual(verRes.status, 0, '--version exits 0');
assert.strictEqual(verRes.stdout.trim(), '2.1.0', 'version is 2.1.0');

// 2. doctor --json
const docRes = runCli(['doctor', '--json']);
assert.strictEqual(docRes.status, 0, 'doctor --json exits 0');
const doc = JSON.parse(docRes.stdout);
assert.strictEqual(doc.healthy, true, 'doctor reports healthy');
assert.strictEqual(doc.checks.referencesPresent, 9, '9 core references verified');

// 3. lint --json on craft vs slop
const craftRes = runCli(['lint', craftFixture, '--json']);
assert.strictEqual(craftRes.status, 0, 'craft-editorial.html passes lint');
const craftReport = JSON.parse(craftRes.stdout);
assert.strictEqual(craftReport.passed, true);
assert.strictEqual(craftReport.slopSummary.count, 0);

const slopRes = runCli(['lint', slopFixture, '--json']);
assert.strictEqual(slopRes.status, 1, 'ai-slop-saas.html fails lint');
const slopReport = JSON.parse(slopRes.stdout);
assert.strictEqual(slopReport.passed, false);
assert(slopReport.slopSummary.count >= 6, 'slopSummary catches >= 6 slop patterns');
assert(slopReport.qScore < 75, 'slopPenalty pushes qScore below 75');

// 4. audit --help containment check
const auditHelp = runCli(['audit', '--help']);
assert.strictEqual(auditHelp.status, 0, 'audit --help exits 0');

// 5. Unknown command returns exit 2
const unknownRes = runCli(['nonexistent-cmd']);
assert.strictEqual(unknownRes.status, 2, 'unknown command exits 2');

console.log('PASS v2 CLI regression suite (help, version, doctor, lint, audit, exit codes)');
