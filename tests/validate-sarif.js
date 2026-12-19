#!/usr/bin/env node

/**
 * medesign-skill SARIF v2.1.0 Compatibility Checks
 * Checks the fields and verdicts that medesign-skill emits for its current single-run SARIF contract.
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ANSI_RESET = '\x1b[0m';
const ANSI_BOLD = '\x1b[1m';
const ANSI_GREEN = '\x1b[32m';
const ANSI_RED = '\x1b[31m';
const ANSI_CYAN = '\x1b[36m';
const ANSI_GRAY = '\x1b[90m';

const candidateSchema = path.join(__dirname, 'schemas', 'sarif-2.1.0.schema.json');
const fallbackSchema = path.join(__dirname, 'sarif-2.1.0.schema.json');
const schemaPath = fs.existsSync(candidateSchema) ? candidateSchema : fallbackSchema;
const linterPath = path.join(__dirname, 'linter.js');

if (!fs.existsSync(schemaPath)) {
  console.error('Error: Vendored OASIS SARIF 2.1.0 schema not found at:', schemaPath);
  process.exit(1);
}

const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));

// Test fixtures to validate
const fixtures = [
  { file: path.join(__dirname, 'fixtures', 'valid', 'apple-hardware-showcase.html'), verdict: 'PASS' },
  { file: path.join(__dirname, 'fixtures', 'valid', 'craft-editorial.html'), verdict: 'PASS' },
  { file: path.join(__dirname, 'fixtures', 'invalid', 'accessibility-contrast-fail.html'), verdict: 'FAIL' },
  { file: path.join(__dirname, 'fixtures', 'invalid', 'ai-slop-saas.html'), verdict: 'FAIL' },
  { file: path.join(__dirname, 'fixtures', 'invalid', 'md005-box-shadow-focus-fail.html'), verdict: 'FAIL' }
];

console.log(`\n${ANSI_BOLD}medesign-skill SARIF v2.1.0 Compatibility Checks${ANSI_RESET}`);
console.log(`${ANSI_GRAY}Checking selected SARIF 2.1.0 structure and outcomes (${schema.title})...${ANSI_RESET}\n`);

let allPassed = true;

fixtures.forEach(({ file: fixture, verdict }) => {
  const res = spawnSync(process.execPath, [linterPath, fixture, '--format', 'sarif'], {
    encoding: 'utf8',
    timeout: 15000,
    maxBuffer: 10 * 1024 * 1024,
    windowsHide: true
  });
  if (res.error || res.signal || res.status !== (verdict === 'PASS' ? 0 : 1)) {
    console.error('INCOMPLETE: ' + path.basename(fixture) + ' did not produce the expected linter exit status.');
    allPassed = false;
    return;
  }
  const stdout = res.stdout || '';

  let sarif = null;
  try {
    sarif = JSON.parse(stdout);
    if (!sarif || typeof sarif !== 'object' || Array.isArray(sarif)) throw new Error('Missing SARIF object');
  } catch (e) {
    console.error(`  ${ANSI_RED}FAIL${ANSI_RESET} ${path.basename(fixture)}: Invalid JSON output`);
    allPassed = false;
    return;
  }

  const errors = [];

  // 1. Schema & Version Verification
  if (sarif.version !== '2.1.0') {
    errors.push('Version mismatch: expected SARIF 2.1.0.');
  }
  if (typeof sarif.$schema !== 'string' || !sarif.$schema.includes('sarif')) {
    errors.push('Missing or invalid SARIF schema URI.');
  }

  // 2. Runs Array Verification
  if (!Array.isArray(sarif.runs) || sarif.runs.length !== 1) {
    errors.push('Expected exactly one medesign-skill SARIF run.');
  } else {
    const run = sarif.runs[0];
    if (!Array.isArray(run?.invocations) || !run.invocations.length || run.invocations.some(invocation => invocation?.executionSuccessful !== true) ||
        run.properties?.verdict !== verdict) {
      errors.push('Missing completed invocation or unexpected static verdict.');
    }
    if (!run?.tool?.driver) {
      errors.push('run.tool.driver is required');
    } else {
      const driver = run.tool.driver;
      if (!driver.name || typeof driver.name !== 'string') errors.push('tool.driver.name must be a string');
      if (!driver.version || typeof driver.version !== 'string') errors.push('tool.driver.version must be a string');
      if (!driver.informationUri || typeof driver.informationUri !== 'string') errors.push('tool.driver.informationUri must be a string');

      // Rules metadata verification
      if (!Array.isArray(driver.rules)) {
        errors.push('tool.driver.rules must be an array');
      } else {
        const declaredRuleIds = new Set();
        driver.rules.forEach(r => {
          if (typeof r?.id !== 'string' || !r.id.trim() || declaredRuleIds.has(r.id)) {
            errors.push(`Rule missing, invalid or duplicate id: ${JSON.stringify(r?.id)}`);
            return;
          }
          if (!r?.shortDescription?.text) errors.push(`Rule ${r.id} missing shortDescription.text`);
          if (!r?.defaultConfiguration?.level) errors.push(`Rule ${r.id} missing defaultConfiguration.level`);
          if (r?.id) declaredRuleIds.add(r.id);
        });

        // Results array verification
        if (!Array.isArray(run.results)) {
          errors.push('run.results must be an array');
        } else {
          if (verdict === 'FAIL' && run.results.length === 0) errors.push('Expected findings for the failing fixture.');
          if (verdict === 'PASS' && run.results.some(result =>
            result?.level === 'error' && typeof result.ruleId === 'string' && /^MD00[1-5]$/.test(result.ruleId))) {
            errors.push('A required finding contradicts the passing static verdict.');
          }
          run.results.forEach((res, idx) => {
            if (!res?.ruleId || !declaredRuleIds.has(res.ruleId)) {
              errors.push(`Result [${idx}] has a missing, invalid or undeclared ruleId`);
            }
            if (!['error', 'warning', 'note', 'none'].includes(res?.level)) {
              errors.push(`Result [${idx}] has invalid level`);
            }
            if (!res?.message || typeof res.message.text !== 'string' || res.message.text.length === 0) {
              errors.push(`Result [${idx}] has invalid message.text`);
            }
            if (res?.suppressions !== undefined && (res.ruleId !== 'MD201' || res.level !== 'note' ||
                !Array.isArray(res.suppressions) || !res.suppressions.length || res.suppressions.some(item =>
                  item?.kind !== 'inSource' || item.status !== 'accepted' || typeof item.justification !== 'string'))) {
              errors.push('Suppression does not match the scoped MD201 advisory contract.');
            }
            if (res?.locations !== undefined) {
              if (!Array.isArray(res.locations) || res.locations.length === 0) {
                errors.push(`Result [${idx}] invalid locations array`);
              } else {
                for (const loc of res.locations) {
                  const physical = loc?.physicalLocation;
                  const uri = physical?.artifactLocation?.uri;
                  if (typeof uri !== 'string' || !uri || path.posix.isAbsolute(uri) || path.win32.isAbsolute(uri) || uri.includes('\\')) {
                    errors.push(`Result [${idx}] invalid relative URI`);
                  }
                  if (!Number.isInteger(physical?.region?.startLine) || physical.region.startLine < 1 ||
                      !Number.isInteger(physical?.region?.startColumn) || physical.region.startColumn < 1) {
                    errors.push(`Result [${idx}] invalid source region`);
                  }
                }
              }
            }
          });
        }
      }
    }
  }

  if (errors.length === 0) {
    console.log(`  ${ANSI_GREEN}PASS${ANSI_RESET} ${path.basename(fixture).padEnd(35)} | SARIF structure and outcome checked (${sarif.runs[0].results.length} findings, ${sarif.runs[0].tool.driver.rules.length} rules registered)`);
  } else {
    console.error(`  ${ANSI_RED}FAIL${ANSI_RESET} ${path.basename(fixture).padEnd(35)}:`);
    errors.forEach(e => console.error(`       - ${e}`));
    allPassed = false;
  }
});

console.log(`\n${ANSI_GRAY}────────────────────────────────────────${ANSI_RESET}`);
if (allPassed) {
  console.log(`${ANSI_GREEN}${ANSI_BOLD}ALL SARIF FIXTURES PASSED SELECTED CHECKS (Exit Code: 0)${ANSI_RESET}\n`);
  process.exit(0);
} else {
  console.error(`${ANSI_RED}${ANSI_BOLD}SARIF VALIDATION FAILED (Exit Code: 1)${ANSI_RESET}\n`);
  process.exit(1);
}
