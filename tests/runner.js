#!/usr/bin/env node

/**
 * medesign-skill Test Suite Runner
 * Runs the deterministic static linter across all valid and invalid fixtures,
 * asserting that valid fixtures pass and invalid fixtures report expected rule IDs.
 */

if (process.argv.slice(2).includes('--browser')) {
  const { runBrowserContainment } = require('./browser-audit.js');
  process.exitCode = runBrowserContainment('test', process.argv.slice(2));
  return;
}

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ANSI_RESET = '\x1b[0m';
const ANSI_BOLD = '\x1b[1m';
const ANSI_GREEN = '\x1b[32m';
const ANSI_RED = '\x1b[31m';
const ANSI_CYAN = '\x1b[36m';
const ANSI_YELLOW = '\x1b[33m';
const ANSI_GRAY = '\x1b[90m';

const linterPath = path.join(__dirname, 'linter.js');
const validDir = path.join(__dirname, 'fixtures', 'valid');
const invalidDir = path.join(__dirname, 'fixtures', 'invalid');

// Explicit Fixture Assertions & Expected Rule IDs
const fixtureExpectations = {
  // Valid Fixtures (Static: PASS, Browser: PASS)
  'apple-hardware-showcase.html': { staticPass: true },
  'craft-editorial.html': { staticPass: true },
  'metha-cadastre-dashboard.html': { staticPass: true },
  'tesla-telemetry-panel.html': { staticPass: true },
  'tailwind-ring-transparent-outline.html': { staticPass: true },
  'visual-testbed.html': { staticPass: true },

  // Hard Invariant & Anti-Slop Failures (Static: FAIL with Rule IDs)
  'accessibility-contrast-fail.html': { staticPass: false, expectedRules: ['MD001', 'MD002', 'MD003', 'MD005'] },
  'ai-slop-saas.html': { staticPass: false, expectedRules: ['MD301', 'MD302', 'MD303', 'MD304', 'MD305', 'MD306', 'MD307', 'MD308', 'MD309', 'MD310', 'MD311', 'MD312', 'MD313'] },
  'dense-bento-ordering-fail.html': { staticPass: false, expectedRules: ['MD004', 'MD101', 'MD102'] },
  'md005-box-shadow-focus-fail.html': { staticPass: false, expectedRules: ['MD005'] },

  // Soft Heuristic Warning Fixtures (Static: Reports Warning Rule ID)
  'md104-raw-100vh-fail.html': { staticPass: true, expectedRules: ['MD104'] },
  'md105-order-reverse-fail.html': { staticPass: true, expectedRules: ['MD105'] }
};

const testCases = [];

if (fs.existsSync(validDir)) {
  fs.readdirSync(validDir).filter(f => f.endsWith('.html')).forEach(file => {
    testCases.push({
      name: file,
      path: path.join(validDir, file),
      exp: fixtureExpectations[file] || { staticPass: true }
    });
  });
}

if (fs.existsSync(invalidDir)) {
  fs.readdirSync(invalidDir).filter(f => f.endsWith('.html')).forEach(file => {
    testCases.push({
      name: file,
      path: path.join(invalidDir, file),
      exp: fixtureExpectations[file] || { staticPass: false }
    });
  });
}

const visualTestbed = path.join(__dirname, 'visual-testbed.html');
if (fs.existsSync(visualTestbed)) {
  testCases.push({
    name: 'visual-testbed.html',
    path: visualTestbed,
    exp: fixtureExpectations['visual-testbed.html'] || { staticPass: true }
  });
}

console.log(`\n${ANSI_BOLD}medesign-skill Deterministic Test Suite Runner${ANSI_RESET}`);
console.log(`${ANSI_GRAY}Running ${testCases.length} fixtures across static pattern rules & rule assertions...${ANSI_RESET}\n`);

const requiredStaticRules = ['MD001', 'MD002', 'MD003', 'MD004', 'MD005', 'MD312'];

function validStaticReport(report) {
  if (report.executionStatus !== 'COMPLETED' ||
      report.verdict !== (report.passed ? 'PASS' : 'FAIL') ||
      !Number.isFinite(report.qScore) || !Number.isFinite(report.legacyQThreshold) ||
      !Array.isArray(report.hardFailures) || !Array.isArray(report.diagnostics) ||
      !report.diagnostics.every(item => typeof item?.ruleId === 'string') ||
      !Array.isArray(report.hardChecks) || report.hardChecks.length !== requiredStaticRules.length) return false;

  const checks = new Map(report.hardChecks.map(check => [check?.ruleId, check]));
  const requiredFailures = new Set(report.hardFailures.map(finding => finding?.ruleId));
  if (requiredFailures.size !== report.hardFailures.length ||
      [...requiredFailures].some(ruleId => !requiredStaticRules.includes(ruleId))) return false;

  for (const ruleId of requiredStaticRules) {
    const check = checks.get(ruleId);
    if (!check) return false;
    const failed = check.status === 'FAIL';
    const applicable = check.applicability === 'APPLICABLE';
    const validStatus = applicable ? failed || check.status === 'PASS' :
      check.applicability === 'NOT_APPLICABLE' && check.status === 'NOT_APPLICABLE';
    const diagnostic = report.diagnostics.some(item =>
      item.ruleId === ruleId && item.hardInvariant === true && item.severity === 'error');
    if (!validStatus || failed !== requiredFailures.has(ruleId) || failed !== diagnostic) return false;
  }

  return report.passed === (requiredFailures.size === 0 && report.qScore >= report.legacyQThreshold);
}

function completedResult(child, validReport) {
  if (child.error || child.signal || ![0, 1].includes(child.status)) return null;
  try {
    const report = JSON.parse(child.stdout);
    return report && typeof report.passed === 'boolean' &&
      report.passed === (child.status === 0) && validReport(report) ? report : null;
  } catch {
    return null;
  }
}

let passedCount = 0;
let failedCount = 0;
const missingFixtures = Object.keys(fixtureExpectations)
  .filter(name => !testCases.some(testCase => testCase.name === name));
if (missingFixtures.length || !testCases.length) {
  console.error('INCOMPLETE: missing required fixtures: ' + (missingFixtures.join(', ') || 'no fixtures discovered'));
  process.exit(1);
}

testCases.forEach(tc => {
  const res = spawnSync(process.execPath, [linterPath, tc.path, '--json'], {
    encoding: 'utf8',
    timeout: 15000,
    maxBuffer: 10 * 1024 * 1024,
    windowsHide: true
  });

  const report = completedResult(res, validStaticReport);
  if (!report) {
    console.error('INCOMPLETE: ' + tc.name + ' has no usable static linter result.');
    failedCount++;
    return;
  }
  const actuallyPassed = report.passed;
  const isPassMatch = actuallyPassed === tc.exp.staticPass;

  const reportedRuleIds = report.diagnostics.map(d => d.ruleId);
  let rulesMatch = true;
  const missingRules = [];
  if (tc.exp.expectedRules) {
    for (const r of tc.exp.expectedRules) {
      if (!reportedRuleIds.includes(r)) {
        rulesMatch = false;
        missingRules.push(r);
      }
    }
  }

  const testPassed = isPassMatch && rulesMatch;
  const statusLabel = testPassed ? `${ANSI_GREEN}PASS${ANSI_RESET}` : `${ANSI_RED}FAIL${ANSI_RESET}`;
  const expectation = tc.exp.staticPass ? 'PASS' : 'FAIL';
  const actualStr = actuallyPassed ? 'PASS' : 'FAIL';
  const rulesSummary = tc.exp.expectedRules ? ` [Assert rules: ${tc.exp.expectedRules.join(', ')}]` : '';

  console.log(`  [${statusLabel}] ${tc.name.padEnd(38)} | Static: ${expectation} -> ${actualStr} (Q: ${report.qScore})${rulesSummary}`);

  if (testPassed) {
    passedCount++;
  } else {
    failedCount++;
    if (!isPassMatch) {
      console.error(`      ${ANSI_RED}Assertion Error:${ANSI_RESET} Expected staticPass=${tc.exp.staticPass}, got ${actuallyPassed}`);
    }
    if (!rulesMatch) {
      console.error(`      ${ANSI_RED}Rule Assertion Error:${ANSI_RESET} Expected rule(s) [${missingRules.join(', ')}] not found in diagnostics [${reportedRuleIds.join(', ')}]`);
    }
  }
});

console.log(`\n${ANSI_GRAY}────────────────────────────────────────${ANSI_RESET}`);
console.log(`Summary: ${ANSI_GREEN}${passedCount} passed${ANSI_RESET}, ${failedCount > 0 ? ANSI_RED : ANSI_GRAY}${failedCount} failed${ANSI_RESET}.\n`);

if (failedCount > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
