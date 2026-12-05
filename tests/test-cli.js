#!/usr/bin/env node

/**
 * ME-DESIGN CLI Test Suite (v1.4.0)
 * Validates search discovery engine, repair containment (polish/bolder/quiet),
 * presets, and doctor commands.
 */

const fs = require('fs');
const path = require('path');
const pkg = require('../package.json');
const { spawnSync } = require('child_process');

const ANSI_RESET = '\x1b[0m';
const ANSI_BOLD = '\x1b[1m';
const ANSI_GREEN = '\x1b[32m';
const ANSI_RED = '\x1b[31m';
const ANSI_GRAY = '\x1b[90m';

const cliPath = path.join(__dirname, '..', 'bin', 'medesign.js');
function runRepairContainment(assertCase, emitEvidence = false) {
  const os = require('os');
  const { createHash } = require('crypto');
  const digest = bytes => createHash('sha256').update(bytes).digest('hex');
  const started = Date.now();
  const tempRoot = fs.realpathSync(os.tmpdir());
  const root = fs.mkdtempSync(path.join(tempRoot, 'medesign-repair-'));
  const sourceRoot = path.dirname(path.dirname(cliPath));
  const files = [
    'package.json', 'bin/medesign.js', 'bin/mepolish.js', 'bin/mebolder.js', 'bin/mequiet.js'
  ];
  const fixtures = {
    'target.html': '\uFEFF<style>button { outline: none; min-height: 100vh; }</style>\r\n<button class="font-normal border-white/10">เปิด &mdash; Open</button>\r\n',
    'target.css': '.card { height: 100vh; font-weight: 700; color: oklch(.75 .12 180); }\n',
    'target.tsx': 'const labels = { "menu—open": "เปิด — Open" };\nexport const View = () => <button className="active:scale-90">{labels["menu—open"]}</button>;\n',
    'target.jsx': 'export const Copy = () => <div className="font-bold bg-blue-600">ข้อความ — user string</div>;\r\n',
    'sibling.txt': 'preserve sibling bytes\r\n',
    'medesign.config.js': 'require("fs").writeFileSync("config-ran.sentinel", "executed"); throw new Error("unexpected config execution");\n',
    'tests/linter.js': 'require("fs").writeFileSync("validator-ran.sentinel", "executed"); process.exit(47);\n'
  };
  const applyDisabled = 'Automatic apply is disabled. Repair is diagnostic-only.';
  const previewUnavailable = 'Preview is unavailable. No repair candidate or diff was generated.';
  const invalid = 'Invalid repair arguments. Run with --help for usage.';
  const cases = [];
  const register = (name, argv, status, message, phase = 'trap-present') =>
    cases.push({ name, argv, status, message, phase });

  register('master help', ['bin/medesign.js', 'help'], 0,
    'Repair commands and aliases are diagnostic-only.');

  for (const [command, target] of [
    ['polish', 'target.html'], ['bolder', 'target.css'], ['quiet', 'target.tsx']
  ]) {
    for (const route of [['bin/medesign.js', command], ['bin/me' + command + '.js']]) {
      const prefix = route.length === 2 ? command : 'me' + command;
      const usage = 'Usage: medesign ' + command + ' <file> [--diff] [--dry-run]';
      register(prefix + ' help', [...route, '--help'], 0, usage);
      register(prefix + ' short help', [...route, '-h'], 0, usage);
      register(prefix + ' plain apply', [...route, target], 1, applyDisabled);
      register(prefix + ' diff-only', [...route, target, '--diff'], 1, previewUnavailable);
      register(prefix + ' dry-run', [...route, target, '--dry-run'], 1, previewUnavailable);
      register(prefix + ' combined preview', [...route, '--dry-run', 'target.jsx', '--diff'], 1, previewUnavailable);
      register(prefix + ' explicit apply', [...route, target, '--apply'], 1, applyDisabled);
      register(prefix + ' conflicting flags', [...route, target, '--apply', '--diff'], 1, invalid);
      register(prefix + ' unknown flag', [...route, target, '--config'], 1, invalid);
      register(prefix + ' missing argument', [...route, '--diff'], 1, invalid);
      register(prefix + ' nonexistent target', [...route, 'missing.html', '--diff'], 1, previewUnavailable);
    }
  }
  register('extra target', ['bin/medesign.js', 'polish', 'target.html', 'target.css'], 1, invalid);
  register('empty target', ['bin/mepolish.js', '', '--dry-run'], 1, invalid);
  register('repeated flag', ['bin/mebolder.js', 'target.css', '--diff', '--diff'], 1, invalid);
  register('help mixed with apply', ['bin/mequiet.js', 'target.tsx', '--help', '--apply'], 1, invalid);
  register('directory input', ['bin/medesign.js', 'polish', 'tests', '--dry-run'], 1, previewUnavailable);
  register('no validator', ['bin/medesign.js', 'polish', 'target.html', '--diff'], 1,
    previewUnavailable, 'validator-absent');
  register('alias with no validator', ['bin/mepolish.js', 'target.css'], 1,
    applyDisabled, 'validator-absent');

  function snapshot(dir, prefix = '') {
    const entries = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const relative = prefix + entry.name;
      const absolute = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        entries.push([relative + '/'], ...snapshot(absolute, relative + '/'));
      } else {
        if (!entry.isFile()) throw new Error('Unexpected non-regular fixture entry: ' + relative);
        entries.push([relative, digest(fs.readFileSync(absolute))]);
      }
    }
    return entries;
  }

  try {
    fs.mkdirSync(path.join(root, 'bin'));
    fs.mkdirSync(path.join(root, 'tests'));
    for (const file of files) fs.copyFileSync(path.join(sourceRoot, file), path.join(root, file));
    const innerHashes = files.map(file => [file, digest(fs.readFileSync(path.join(root, file)))]);
    for (const file of files) {
      if (digest(fs.readFileSync(path.join(sourceRoot, file))) !== innerHashes.find(entry => entry[0] === file)[1]) {
        throw new Error('Candidate copy hash mismatch: ' + file);
      }
    }
    for (const [file, content] of Object.entries(fixtures)) {
      fs.writeFileSync(path.join(root, file), content, { flag: 'wx' });
    }
    if (cases.length > 80) throw new Error('Repair case limit exceeded');
    const emit = (kind, value) => {
      if (emitEvidence) console.log('WP01 ' + kind + ' ' + JSON.stringify(value));
    };
    emit('oracle', {
      caseCount: cases.length,
      oracleSHA256: digest(JSON.stringify(cases)),
      fixtureHashes: Object.keys(fixtures).map(file => [file, digest(fs.readFileSync(path.join(root, file)))]),
      candidateHashes: innerHashes
    });

    const env = { TEMP: root, TMP: root, TMPDIR: root };
    if (process.platform === 'win32' && process.env.SystemRoot) env.SystemRoot = process.env.SystemRoot;
    let phase = 'trap-present';
    for (const test of cases) {
      if (test.phase !== phase) {
        fs.unlinkSync(path.join(root, 'tests', 'linter.js'));
        phase = test.phase;
      }
      const baseline = JSON.stringify(snapshot(root));
      const remaining = 240000 - (Date.now() - started);
      if (remaining <= 0) throw new Error('Repair containment deadline exceeded');
      const result = spawnSync(process.execPath, test.argv, {
        cwd: root, env, encoding: 'utf8', timeout: Math.min(10000, remaining), maxBuffer: 32768
      });
      const preserved = JSON.stringify(snapshot(root)) === baseline;
      const observed = result.status === 0 ? result.stdout : result.stderr;
      const ok = !result.error && !result.signal && result.status === test.status && preserved &&
        observed.includes(test.message) && (test.status === 0 || result.stdout === '') &&
        !/\[POLISH COMPLETED\]|verified repair|\[PASS\]/i.test(observed);
      emit('case', {
        ...test, observedStatus: result.status, stdout: result.stdout, stderr: result.stderr,
        signal: result.signal, error: result.error?.code || null,
        inventoryBeforeSHA256: digest(baseline), preserved, outcome: ok ? 'PASS' : 'FAIL'
      });
      assertCase(ok, test.name);
    }
  } finally {
    const current = fs.realpathSync(root);
    if (path.dirname(current) !== tempRoot || !path.basename(current).startsWith('medesign-repair-')) {
      throw new Error('Unexpected containment fixture directory identity');
    }
    fs.rmSync(current, { recursive: true });
  }
}

const selector = '--repair-containment-only';
if (process.argv.includes(selector, 2)) {
  if (process.argv.length !== 3) {
    console.error('Use --repair-containment-only without additional arguments.');
    process.exit(1);
  }
  let passed = 0;
  let failed = 0;
  runRepairContainment(ok => {
    if (ok) passed++;
    else failed++;
  }, true);
  console.log(`Repair containment: ${passed} passed, ${failed} failed.`);
  process.exitCode = failed ? 1 : 0;
  return;
}

function runResultFloor() {
  const os = require('os');
  const { createHash } = require('crypto');
  const digest = bytes => createHash('sha256').update(bytes).digest('hex');
  const tempRoot = fs.realpathSync(os.tmpdir());
  const root = fs.mkdtempSync(path.join(tempRoot, 'medesign-result-floor-'));
  const source = path.resolve(__dirname, '..');
  const started = Date.now();
  const copied = ['package.json', 'bin/medesign.js', 'bin/melint.js', 'bin/mesnapshot.js',
    'bin/mesearch.js', 'tests/linter.js', 'tests/runner.js', 'tests/validate-sarif.js',
    'tests/browser-audit.js', 'tests/snapshot.js', 'tests/visual-testbed.html',
    'tests/schemas/sarif-2.1.0.schema.json'];
  const good = '<main tabindex="0">Static evidence</main><style>main:focus-visible { outline: 2px solid Highlight; }</style>';
  const bad = '<main>Static evidence with no focus style</main>';
  const located = '<button>Needs interaction styles</button>';
  const fixtureFiles = {
    'good.html': good, 'bad.html': bad, 'located.html': located, 'empty.html': '<!-- no static evidence -->',
    'f080.html': "<!doctype html>\r\n<!-- medesign-disable MD201 -->\r\n<main>ข้อความ — อยู่ในช่วงที่กำหนด</main>\r\n<style>\r\nbutton:focus-visible { outline: none; box-shadow: 0 0 2px orange; }\r\n</style>\r\n<!-- medesign-enable MD201 -->\r\n<p>Keep – outside the range</p>\r\n",
    'f080-control.html': "<!doctype html>\r\n<!-- neutral control marker -->\r\n<main>ข้อความ — อยู่ในช่วงที่กำหนด</main>\r\n<style>\r\nbutton:focus-visible { outline: none; box-shadow: 0 0 2px orange; }\r\n</style>\r\n<!-- neutral control marker -->\r\n<p>Keep – outside the range</p>\r\n",
    'next-line.html': '<!-- medesign-disable-next-line MD201 -->\n<p>One — inside</p>\n<p>Two — outside</p>\n<style>p:focus-visible { outline: 2px solid Highlight; }</style>',
    'overlap.html': '<!-- medesign-disable MD201 -->\n<!-- medesign-disable-next-line MD201 -->\n<p>Keep — overlapping scope</p>\n<!-- medesign-enable MD201 -->\n<style>p:focus-visible { outline: none; box-shadow: 0 0 2px orange; }</style>',
    'partial-range.html': '<!-- medesign-disable MD201 -->\n<!-- medesign-disable-next-line MD201 -->\n<p>Keep — unclosed scope</p>\n<style>p:focus-visible { outline: none; box-shadow: 0 0 2px orange; }</style>',
    'malformed.html': '<!-- medesign-disable-next-line MD201 expired -->\n<p>Keep — malformed scope</p>\n<style>p:focus-visible { outline: none; box-shadow: 0 0 2px orange; }</style>',
    'unsupported.html': '<!-- medesign-disable-next-line MD005 -->\n<style>p:focus-visible { outline: none; box-shadow: 0 0 2px orange; }</style>\n<!-- medesign-disable-next-line MD999 -->\n<p>Keep — unknown rule</p>',
    'literal.html': '<div title="line one\n<!-- medesign-disable-next-line MD201 -->\nlast">Keep — quoted marker</div><style>div:focus-visible { outline: 2px solid Highlight; }</style>',
    'raw-element.html': '<textarea>\n<!-- medesign-disable-next-line MD201 -->\n</textarea><p>Keep — raw marker</p><style>p:focus-visible { outline: 2px solid Highlight; }</style>',
    'visible-marker.html': '<main>\n/* medesign-disable-next-line MD201 */\n<p>Keep — visible marker</p>\n</main>\n<style>p:focus-visible { outline: 2px solid Highlight; }</style>',
    'cross-style.html': '<style>p:focus-visible { outline: 2px solid Highlight; }\n/* medesign-disable-next-line MD201 */\n</style><p>Keep — outside style</p>',
    'xmp-marker.html': '<xmp>\n<!-- medesign-disable-next-line MD201 -->\nKeep — raw text\n</xmp>\n<style>p:focus-visible { outline: 2px solid Highlight; }</style>',
    'plaintext-marker.html': '<style>p:focus-visible { outline: 2px solid Highlight; }</style>\n<plaintext>\n</plaintext>\n<!-- medesign-disable-next-line MD201 -->\nKeep — raw text',
    'svg-comment-hover.html': '<svg><title>Icon</title><desc>Save icon</desc><svg><path/></svg></svg>\n<button>Save</button><!-- :hover -->',
    'svg-comment-button.html': '<style>p:focus-visible { outline: 2px solid Highlight; }</style><svg/>\n<!-- <button>Hidden</button> -->\n<p>Visible</p>',
    'foreign-marker.html': '<style>p:focus-visible { outline: 2px solid Highlight; }</style>\n<svg><![CDATA[\n<!-- medesign-disable-next-line MD201 -->\nKeep — literal text\n]]></svg>',
    'legacy-css.html': '<style>\n/* medesign-disable-next-line MD201 */\nbutton:focus-visible { outline: none; box-shadow: 0 0 2px orange; }\n</style><p>Keep — no scoped editorial match</p>',
    'medesign.config.js': 'Synthetic invalid config sentinel: must not be read or loaded.',
    'cwd-sentinel/medesign.config.js': 'Synthetic invalid CWD config sentinel: must not be read or loaded.',
    'presets/disposable/preset.json': '{}',
    'deny-config.cjs': [
      "const fs = require('fs'); const Module = require('module');",
      "const deny = file => { if (typeof file === 'string' && /medesign[.]config[.]js$/i.test(file)) { process.stderr.write('Unexpected config access'); process.exit(88); } };",
      "for (const method of ['existsSync', 'readFileSync']) { const original = fs[method]; fs[method] = function(file, ...args) { deny(file); return original.call(this, file, ...args); }; }",
      "const load = Module._load; Module._load = function(file, ...args) { deny(file); return load.call(this, file, ...args); };"
    ].join('\n'),
    'references/catalog.json': JSON.stringify({ archetypes: [{ id: 'test', name: 'Example' }], brands: [], references: [] }),
    'tests/fixtures/valid/apple-hardware-showcase.html': good,
    'tests/fixtures/valid/metha-cadastre-dashboard.html': good,
    'tests/fixtures/valid/tesla-telemetry-panel.html': good,
    'tests/fixtures/valid/tailwind-ring-transparent-outline.html': good,
    'tests/fixtures/invalid/accessibility-contrast-fail.html': bad,
    'tests/fixtures/invalid/dense-bento-ordering-fail.html': bad,
    'tests/fixtures/invalid/md005-box-shadow-focus-fail.html': located,
    'tests/fixtures/invalid/md104-raw-100vh-fail.html': good,
    'tests/fixtures/invalid/md105-order-reverse-fail.html': good,
  };

  const faults = {
    null: { status: null },
    signal: { status: null, signal: 'SIGTERM' },
    timeout: { status: null, error: { code: 'ETIMEDOUT' } },
    buffer: { status: null, error: { code: 'ENOBUFS' } },
    spawn: { status: null, error: { code: 'ENOENT' } },
    malformed: { status: 1, stdout: '{' },
    empty: { status: 1, stdout: '' },
    lie: { status: 1, stdout: '{"passed":false,"diagnostics":[],"qScore":0}' },
    missingRequired: { status: 0, stdout: JSON.stringify({
      passed: true, executionStatus: 'COMPLETED', verdict: 'PASS', qScore: 95, legacyQThreshold: 75,
      hardFailures: [], diagnostics: [], hardChecks: [{ ruleId: 'MD001', applicability: 'APPLICABLE', status: 'PASS' }]
    }) },
    contradicted: { status: 0, stdout: JSON.stringify({
      passed: true, executionStatus: 'COMPLETED', verdict: 'PASS', qScore: 95, legacyQThreshold: 75,
      hardFailures: [{ ruleId: 'MD001' }],
      diagnostics: [{ ruleId: 'MD001', hardInvariant: true, severity: 'error' }],
      hardChecks: ['MD001', 'MD002', 'MD003', 'MD004', 'MD005'].map(ruleId => ({
        ruleId, applicability: 'APPLICABLE', status: ruleId === 'MD001' ? 'FAIL' : 'PASS'
      }))
    }) },
    fakeFail: { status: 1, stdout: JSON.stringify({
      passed: false, executionStatus: 'COMPLETED', verdict: 'FAIL', qScore: 95, legacyQThreshold: 75,
      hardFailures: [], diagnostics: [],
      hardChecks: ['MD001', 'MD002', 'MD003', 'MD004', 'MD005'].map(ruleId => ({
        ruleId, applicability: 'APPLICABLE', status: 'PASS'
      }))
    }) },
    sarif: { status: 0, stdout: '{"version":"2.1.0","$schema":"sarif","runs":[{"invocations":{"length":1}}]}' }
  };
  for (const [name, result] of Object.entries(faults)) {
    fixtureFiles['fault-' + name + '.cjs'] =
      "require('child_process').spawnSync = () => " + JSON.stringify(result).replace(/^([\s\S]*)$/, '($1)') + ';';
  }
  // Child success is exercised by real linter invocations. This fixture only tests a normal nonzero transport status.
  fixtureFiles['transport-exit.cjs'] = "const cp = require('child_process'); const spawn = cp.spawnSync; " +
    "cp.spawnSync = (exe, argv, options) => argv[0].endsWith('runner.js') ? spawn(exe, ['-e', 'process.exitCode = 7'], options) : spawn(exe, argv, options);";
  fixtureFiles['deny-browser.cjs'] = [
    "const deny = () => { process.stderr.write('Unexpected browser-side operation'); process.exit(89); };",
    "const cp = require('child_process'); for (const name of ['spawn','spawnSync','exec','execSync','execFile','execFileSync','fork']) cp[name] = deny;",
    "globalThis.fetch = deny; globalThis.WebSocket = deny;",
    "for (const mod of ['http','https','net','tls']) { const m = require(mod); for (const name of ['get','request','connect','createConnection']) if (m[name]) m[name] = deny; }",
    "const fs = require('fs'); for (const name of ['mkdirSync','mkdtempSync','writeFileSync','createWriteStream']) fs[name] = deny;",
    "for (const name of ['existsSync','openSync','readFileSync']) { const original = fs[name]; fs[name] = function(file, ...args) { if (typeof file === 'string' && /good[.]html$/i.test(file)) deny(); return original.call(this, file, ...args); }; }"
  ].join('\n');

  const cases = [];
  const verify = (id, argv, status, expected, predicate, cwd = '.') => cases.push({ id, argv, status, expected, predicate, cwd });
  const cli = ['bin/medesign.js'];
  const direct = ['tests/linter.js'];
  const json = result => JSON.parse(result.stdout);
  const includes = (channel, text) => result => result[channel].includes(text);

  verify('explicit help', [...cli, '--help'], 0, 'usage on stdout', includes('stdout', 'USAGE:'));
  verify('unknown command', [...cli, 'unknown-command'], 1, 'error on stderr', includes('stderr', 'Unknown command'));
  for (const [route, args] of [
    [[...cli, 'lint'], ['--json', '--preset']],
    [['bin/melint.js'], ['--json', '--unknown']]
  ]) {
    verify('lint CLI argument error in JSON', [...route, ...args], 2, 'machine-readable incomplete', result => {
      const report = json(result);
      return report.executionStatus === 'ERROR' && report.verdict === 'INCOMPLETE' &&
        report.qScore === null && report.diagnostics.length === 0;
    });
  }
  verify('lint CLI argument error in SARIF', [...cli, 'lint', '--sarif', '--preset'], 2,
    'failed invocation', result => {
      const run = json(result).runs[0];
      return run.properties.verdict === 'INCOMPLETE' && !run.invocations[0].executionSuccessful;
    });
  verify('missing audit flag value or invalid flag', [...cli, 'audit', 'good.html', '--out'], 1, 'unknown option', includes('stderr', 'Unknown option'));
  verify('missing tokens value', [...cli, 'tokens', 'export', '--out'], 1, 'missing value before exporter', includes('stderr', 'Missing value'));
  verify('missing snapshot target', ['bin/mesnapshot.js', '--og'], 1, 'target required before child', includes('stderr', 'target file is required'));
  verify('snapshot alias help', ['bin/mesnapshot.js', '--help'], 0, 'read-only help', includes('stdout', 'Snapshot Engine'));
  verify('runner option rejected', [...cli, 'test', '--unknown'], 1, 'unknown option before child', includes('stderr', 'Unknown option'));
  verify('doctor option rejected', [...cli, 'doctor', '--unknown'], 1, 'unexpected arguments', includes('stderr', 'Unexpected arguments'));
  verify('static test transport exit preserved', ['--require', './transport-exit.cjs', ...cli, 'test'], 7,
    'child exit 7 through the same dispatcher', result => result.stderr === '');

  for (const [fault, operation, args, detail] of [
    ['null', 'lint', ['good.html'], 'no exit status'],
    ['signal', 'lint', ['good.html'], 'SIGTERM'],
    ['timeout', 'test', [], 'ETIMEDOUT'],
    ['buffer', 'lint', ['good.html'], 'ENOBUFS'],
    ['spawn', 'test', [], 'ENOENT']
  ]) {
    verify('child ' + fault, ['--require', './fault-' + fault + '.cjs', ...cli, operation, ...args],
      1, 'incomplete with ' + detail, result => !result.stdout && result.stderr.includes(detail));
  }

  verify('real lint alias PASS and justified N/A', ['bin/melint.js', 'good.html', '--json'], 0,
    'completed PASS; MD002 and MD004 not applicable', result => {
      const report = json(result);
      return !result.stderr && report.executionStatus === 'COMPLETED' && report.verdict === 'PASS' &&
        report.passed === true && Number.isFinite(report.qScore) &&
        ['MD002', 'MD004'].every(ruleId => report.hardChecks.some(check =>
          check.ruleId === ruleId && check.status === 'NOT_APPLICABLE'));
    });
  verify('real lint verified FAIL', [...cli, 'lint', 'bad.html', '--json'], 1, 'completed FAIL with MD001', result => {
    const report = json(result);
    return report.executionStatus === 'COMPLETED' && report.verdict === 'FAIL' &&
      report.passed === false && report.hardFailures.some(finding => finding.ruleId === 'MD001' && finding.line === null);
  });
  verify('comment hover after nested SVG cannot satisfy MD004', [...cli, 'lint', 'svg-comment-hover.html', '--json'], 1,
    'real button still fails', result => json(result).hardFailures.some(item => item.ruleId === 'MD004' && item.line === 2));
  verify('comment button after self-closing SVG cannot trigger MD004', [...cli, 'lint', 'svg-comment-button.html', '--json'], 0,
    'comment is ignored', result => json(result).hardChecks.some(item =>
      item.ruleId === 'MD004' && item.status === 'NOT_APPLICABLE'));
  verify('real empty lint incomplete', [...direct, 'empty.html', '--json'], 2, 'no evidence, no synthetic score', result => {
    const report = json(result);
    return report.verdict === 'INCOMPLETE' && report.qScore === null && report.passed === false && report.diagnostics.length === 0;
  });
  verify('real missing target incomplete SARIF', [...direct, 'absent.html', '--sarif'], 2, 'failed invocation, no findings', result => {
    const run = json(result).runs[0];
    return run.properties.verdict === 'INCOMPLETE' && !run.invocations[0].executionSuccessful &&
      run.invocations[0].toolExecutionNotifications.length === 1 && run.results.length === 0;
  });
  verify('real missing format value', [...direct, 'good.html', '--json', '--format'], 2,
    'invalid arguments are incomplete', result => json(result).verdict === 'INCOMPLETE' && result.stderr.includes('Missing value'));
  verify('real lint text FAIL', [...direct, 'bad.html'], 1, 'MD001 found and static FAIL', result =>
    result.stdout.includes('MD001') && result.stdout.includes('RESULT: FAIL'));
  verify('real SARIF omits unknown location', [...direct, 'bad.html', '--sarif'], 1, 'MD001 has no fabricated line', result => {
    const run = json(result).runs[0];
    const finding = run.results.find(item => item.ruleId === 'MD001');
    return run.invocations[0].executionSuccessful && run.properties.verdict === 'FAIL' && finding && !finding.locations;
  });
  verify('real SARIF known location', [...direct, 'located.html', '--sarif'], 1, 'relative source URI and observed position', result =>
    json(result).runs[0].results.some(item => item.locations?.some(location =>
      location.physicalLocation.artifactLocation.uri === 'located.html' && location.physicalLocation.region.startLine === 1)));
  verify('real SARIF checker', ['tests/validate-sarif.js'], 0, 'selected structure and outcome checks', includes('stdout', 'ALL SARIF FIXTURES'));
  verify('SARIF checker rejects malformed structure', ['--require', './fault-sarif.cjs', 'tests/validate-sarif.js'], 1,
    'explicit validation failure', includes('stderr', 'SARIF VALIDATION FAILED'));

  for (const fault of ['malformed', 'empty', 'lie', 'missingRequired', 'contradicted', 'fakeFail']) {
    verify('runner rejects ' + fault, ['--require', './fault-' + fault + '.cjs', 'tests/runner.js'], 1,
      'known invalid fixture did not verify', result => result.stderr.includes('INCOMPLETE: apple-hardware-showcase.html') &&
        result.stderr.includes('INCOMPLETE: accessibility-contrast-fail.html') &&
        !result.stdout.split('\n').some(line => line.includes('PASS') && line.includes('accessibility-contrast-fail.html')));
  }
  verify('zero-score Search preserves transport success', ['bin/mesearch.js', 'no relevance', '--json'], 0,
    'legacy fallback score 0 with no gate claim', result => {
      const report = json(result);
      return report.bestMatch.score === 0 && !report.verdict && !report.passed;
    });

  for (const [label, entry, format] of [
    ['CLI JSON', [...cli, 'lint'], '--json'],
    ['alias SARIF', ['bin/melint.js'], '--sarif'],
    ['direct text', direct, '--format']
  ]) {
    const options = format === '--format' ? ['--format', 'text'] : [format];
    verify('config rejected by ' + label, [...entry, 'absent-target.html', '--config', 'medesign.config.js', ...options], 2,
      'config denied before target read; no fallback', result => {
        if (!result.stderr.includes('config is unsupported') || result.stderr.includes('Unable to read the target')) return false;
        if (format === '--json') {
          const report = json(result);
          return report.verdict === 'INCOMPLETE' && !report.passed && report.qScore === null;
        }
        if (format === '--sarif') {
          const run = json(result).runs[0];
          return run.properties.verdict === 'INCOMPLETE' && !run.invocations[0].executionSuccessful;
        }
        return result.stderr.includes('INCOMPLETE');
      });
  }
  verify('config denied when path is missing', [...cli, 'lint', '--config', '--json'], 2,
    'machine report remains valid without a config operand', result => json(result).verdict === 'INCOMPLETE');
  verify('root and CWD config never consulted', ['--require', '../deny-config.cjs', '../tests/linter.js', '../good.html', '--json'], 0,
    'both implicit config files ignored; static defaults preserved', result =>
      result.stderr === '' && json(result).verdict === 'PASS' && json(result).legacyQThreshold === 75, 'cwd-sentinel');
  const denyBrowser = ['--require', './deny-browser.cjs'];
  fixtureFiles['browser-prereqs.cjs'] = "const fs = require('fs'); const exists = fs.existsSync; " +
    "fs.existsSync = file => typeof file === 'string' && /(?:chrome|msedge|chromium)(?:-browser)?(?:[.]exe)?$/i.test(file) ? false : exists(file);";
  verify('doctor reports prerequisite without browser readiness', [...denyBrowser, '--require', './browser-prereqs.cjs', ...cli, 'doctor'], 0,
    'native WebSocket and browser verification are distinct', result => result.stdout.includes('Native WebSocket:') &&
      result.stdout.includes('Browser readiness: UNVERIFIED') && !result.stdout.includes('Browser Audits Supported'));
  for (const args of [['--help','--browser'], ['--browser','-h']]) {
    verify('test rejects mixed help and browser: ' + args.join(' '), [...denyBrowser, ...cli, 'test', ...args], 1,
      'mixed options nonzero without launch', result => result.stderr.includes('Unknown option') && !result.stdout);
  }
  for (const [id, argv] of [
    ['audit CLI', [...cli, 'audit', 'good.html', '--json']],
    ['snapshot CLI', [...cli, 'snapshot', 'good.html', '--out', 'browser-output']],
    ['snapshot alias', ['bin/mesnapshot.js', 'good.html', '--out', 'browser-output']],
    ['audit direct', ['tests/browser-audit.js', 'good.html', '--json']],
    ['snapshot direct', ['tests/snapshot.js', 'good.html', '--out', 'browser-output']],
    ['browser runner CLI', [...cli, 'test', '--browser']],
    ['browser runner direct', ['tests/runner.js', '--browser']]
  ]) {
    verify(id + ' rejects before launch', [...denyBrowser, ...argv], 2,
      'unsupported without child, network, target access or output', result => {
        if (!result.stderr.includes('UNSUPPORTED:') || fs.existsSync(path.join(root, 'browser-output'))) return false;
        if (!argv.includes('--json')) return result.stdout === '';
        const report = json(result);
        return report.executionStatus === 'UNSUPPORTED' && report.verdict === 'INCOMPLETE' && !report.passed;
      });
  }
  for (const [label, argv] of [
    ['audit CLI', [...cli, 'audit']], ['audit direct', ['tests/browser-audit.js']],
    ['snapshot direct', ['tests/snapshot.js']], ['snapshot alias', ['bin/mesnapshot.js']]
  ]) {
    verify(label + ' help stays read-only', [...denyBrowser, ...argv, '--help'], 0,
      'usage and capability boundary', result => result.stdout.includes('Usage:') && result.stdout.includes('unavailable') && !result.stderr);
  }
  let f080Control;
  const md005 = list => list.find(item => item.ruleId === 'MD005');
  const md201 = list => list.filter(item => item.ruleId === 'MD201');
  const original = name => fs.readFileSync(path.join(root, name)).equals(Buffer.from(fixtureFiles[name]));
  verify('F080 without suppression', [...direct, 'f080-control.html', '--json'], 1,
    'MD005 at line 5 column 1 and two editorial findings', result => {
      f080Control = json(result);
      const finding = md005(f080Control.rawDiagnostics);
      return f080Control.verdict === 'FAIL' && finding?.line === 5 && finding.column === 1 &&
        md201(f080Control.diagnostics).length === 2 && original('f080-control.html');
    });
  verify('F080 with MD201 suppression', [...direct, 'f080.html', '--json'], 1,
    'same hard finding and verdict; only scoped advisory hidden, raw evidence and bytes preserved', result => {
      const report = json(result);
      const raw = md201(report.rawDiagnostics);
      const active = md201(report.diagnostics);
      return report.verdict === f080Control.verdict && report.qScore === f080Control.qScore &&
        JSON.stringify(report.hardFailures) === JSON.stringify(f080Control.hardFailures) &&
        JSON.stringify(md005(report.diagnostics)) === JSON.stringify(md005(f080Control.diagnostics)) &&
        raw.length === 2 && raw[0].line === 3 && raw[0].suppressedBy?.line === 2 &&
        active.length === 1 && active[0].line === 8 && report.suppressions.every(item => item.status === 'APPLIED') &&
        original('f080.html');
    });
  verify('F080 SARIF retains raw evidence', [...direct, 'f080.html', '--sarif'], 1,
    'normal MD005 location and scoped MD201 marked as inSource', result => {
      const run = json(result).runs[0];
      const hard = md005(run.results);
      const raw = md201(run.results);
      return run.properties.verdict === 'FAIL' && hard.locations[0].physicalLocation.region.startLine === 5 &&
        hard.locations[0].physicalLocation.region.startColumn === 1 && !hard.suppressions &&
        raw.length === 2 && raw[0].suppressions?.[0].kind === 'inSource' &&
        raw[0].suppressions[0].status === 'accepted' && !raw[1].suppressions && original('f080.html');
    });
  verify('F080 text still surfaces required failure', [...direct, 'f080.html'], 1,
    'inline suppression receipt and visible MD005 position', result => result.stdout.includes('MD201 APPLIED') &&
      result.stdout.includes('[5:1] MD005') && result.stdout.includes('RESULT: FAIL'));
  verify('MD201 next-line exact scope', [...direct, 'next-line.html', '--json'], 0,
    'line 2 filtered, line 3 remains, source unchanged', result => {
      const report = json(result);
      return md201(report.rawDiagnostics).length === 2 && md201(report.rawDiagnostics)[0].line === 2 &&
        md201(report.rawDiagnostics)[0].suppressedBy?.line === 1 &&
        md201(report.diagnostics).length === 1 && md201(report.diagnostics)[0].line === 3 && original('next-line.html');
    });
  for (const [name, pattern] of [['overlap.html', /overlap/i], ['partial-range.html', /unclosed/i],
    ['malformed.html', /malformed/i], ['unsupported.html', /cannot be suppressed/i]]) {
    verify('MD201 cannot hide findings: ' + name, [...direct, name, '--json'], 1,
      'required and advisory findings intact, rejection explained', result => {
        const report = json(result);
        return !!md005(report.diagnostics) && md201(report.diagnostics).length === 1 &&
          report.suppressions.length > 0 && report.suppressions.every(item => item.status === 'REJECTED') &&
          report.suppressions.some(item => pattern.test(item.reason)) && original(name);
      });
  }
  for (const name of ['literal.html', 'raw-element.html', 'visible-marker.html', 'cross-style.html',
    'xmp-marker.html', 'plaintext-marker.html', 'foreign-marker.html']) {
    verify('quoted/raw markers cannot hide copy: ' + name, [...direct, name, '--json'], 0,
      'real editorial finding remains visible', result => {
        const report = json(result);
        return md201(report.diagnostics).length === 1 && report.suppressions.every(item => item.status !== 'APPLIED');
      });
  }
  verify('legacy CSS directive does not hide MD005', [...direct, 'legacy-css.html', '--json'], 1,
    'CSS has no matching advisory in scoped line, but required finding still located on line 3', result => {
      const report = json(result);
      return md005(report.diagnostics)?.line === 3 && md201(report.diagnostics).length === 1 &&
        report.suppressions[0]?.status === 'NO_MATCH' && original('legacy-css.html');
    });
  const sarifRun = rules => ({
    tool: { driver: { name: 'medesign', version: '1', informationUri: 'https://example.invalid', rules } },
    invocations: [{ executionSuccessful: true }], properties: { verdict: 'PASS' }, results: []
  });
  for (const [id, runs, reason] of [
    ['null SARIF rule', [sarifRun([null])], 'Rule missing, invalid or duplicate id'],
    ['unexpected second SARIF run', [sarifRun([]), null], 'Expected exactly one meDesign SARIF run'],
    ['non-string SARIF result fields', [{ ...sarifRun([]), results: [{ ruleId: { toString: null }, level: { toString: null }, message: { text: 'Test' } }] }], 'missing, invalid or undeclared ruleId']
  ]) {
    const script = id.startsWith('null') ? 'contract-null-rule.cjs' : id.startsWith('unexpected') ? 'contract-multi-run.cjs' : 'contract-result-fields.cjs';
    const fake = { status: 0, stdout: JSON.stringify({ version: '2.1.0', $schema: 'sarif', runs }) };
    fixtureFiles[script] = "require('child_process').spawnSync = () => (" + JSON.stringify(fake) + ');';
    verify(id, ['--require', './' + script, 'tests/validate-sarif.js'], 1,
      'controlled validation failure without stack trace', result => result.stderr.includes(reason) &&
        result.stderr.includes('SARIF VALIDATION FAILED') && !result.stderr.includes('TypeError'));
  }
  verify('CI SARIF command shape on tracked fixture', [...cli, 'lint', 'tests/visual-testbed.html', '--format', 'sarif'], 0,
    'existing CI command produces a complete SARIF 2.1.0 run', result => {
      const report = json(result);
      return report.version === '2.1.0' && report.runs.length === 1 &&
        report.runs[0].invocations[0].executionSuccessful === true &&
        report.runs[0].properties.verdict === 'PASS' && Array.isArray(report.runs[0].results) && result.stderr === '';
    });
  const oracle = cases.map(({ id, argv, status, expected, cwd }) => ({ id, argv, status, expected, cwd }));
  let failed = 0;
  try {
    for (const file of copied) {
      const dest = path.join(root, file);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      const bytes = fs.readFileSync(path.join(source, file));
      fs.writeFileSync(dest, bytes, { flag: 'wx' });
      if (!bytes.equals(fs.readFileSync(dest))) throw new Error('Copy mismatch: ' + file);
    }
    for (const [file, text] of Object.entries(fixtureFiles)) {
      const dest = path.join(root, file);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, text, { flag: 'wx' });
    }

    const emit = (key, value) => console.log('WP02 ' + key + ' ' + JSON.stringify(value));
    emit('oracle', {
      sha256: digest(JSON.stringify(oracle)), caseCount: cases.length,
      inputs: [...copied, ...Object.keys(fixtureFiles)].map(file => [file, digest(fs.readFileSync(path.join(root, file)))])
    });
    const env = { TEMP: root, TMP: root, TMPDIR: root };
    if (process.platform === 'win32' && process.env.SystemRoot) env.SystemRoot = process.env.SystemRoot;
    for (const test of cases) {
      const remaining = 240000 - (Date.now() - started);
      if (remaining <= 0) throw new Error('Result-floor deadline exceeded');
      const result = spawnSync(process.execPath, test.argv, {
        cwd: path.join(root, test.cwd), env, encoding: 'utf8', timeout: Math.min(10000, remaining), maxBuffer: 1024 * 1024
      });
      let passed = false;
      try {
        passed = !result.error && !result.signal && result.status === test.status && test.predicate(result);
      } catch {
        // A malformed candidate result is a failed expectation. Preserve its raw output in evidence.
      }
      emit('case', {
        id: test.id, argv: test.argv, expectedStatus: test.status, expected: test.expected,
        status: result.status, stdout: result.stdout, stderr: result.stderr, signal: result.signal,
        error: result.error?.code || null, outcome: passed ? 'PASS' : 'FAIL'
      });
      if (!passed) failed++;
    }
  } finally {
    const current = fs.realpathSync(root);
    if (path.dirname(current) !== tempRoot || !path.basename(current).startsWith('medesign-result-floor-')) {
      throw new Error('Unexpected result-floor fixture directory identity');
    }
    fs.rmSync(current, { recursive: true });
  }
  console.log(`Result floor: ${cases.length - failed} passed, ${failed} failed.`);
  return failed ? 1 : 0;
}

const resultFloorSelector = '--result-floor-only';
if (process.argv.includes(resultFloorSelector, 2)) {
  if (process.argv.length !== 3) {
    console.error('Use --result-floor-only without additional arguments.');
    process.exitCode = 1;
  } else {
    process.exitCode = runResultFloor();
  }
  return;
}

const tmpDir = path.join(__dirname, 'tmp-test');

if (!fs.existsSync(tmpDir)) {
  fs.mkdirSync(tmpDir, { recursive: true });
}

console.log(`\n${ANSI_BOLD}ME-DESIGN CLI Test Suite (v${pkg.version})${ANSI_RESET}`);
console.log(`${ANSI_GRAY}Verifying search discovery, and repair containment...${ANSI_RESET}\n`);

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ${ANSI_GREEN}PASS${ANSI_RESET} ${message}`);
    passed++;
  } else {
    console.error(`  ${ANSI_RED}FAIL${ANSI_RESET} ${message}`);
    failed++;
  }
}

try {
  // 1. Test 'search' with query (ANSI Terminal Card)
  const searchOut = spawnSync(process.execPath, [cliPath, 'search', 'cadastre survey'], { encoding: 'utf8' }).stdout || '';
  assert(searchOut.includes('ME-DESIGN Discovery Engine'), 'Search displays Discovery Engine header');
  assert(searchOut.includes('Best Match'), 'Search displays Best Match');
  assert(searchOut.includes('Archetype 38'), 'Search matches Cadastral Survey Archetype 38');
  assert(searchOut.includes('Primary Color'), 'Search Terminal Card contains Primary Color');
  assert(searchOut.includes('Secondary Color'), 'Search Terminal Card contains Secondary Color');
  assert(searchOut.includes('Motion Profile'), 'Search Terminal Card contains Motion Profile');

  // 2. Test 'search' with --json flag
  const searchJsonOut = spawnSync(process.execPath, [cliPath, 'search', 'apple hardware', '--json'], { encoding: 'utf8' }).stdout || '';
  const searchJson = JSON.parse(searchJsonOut);
  assert(searchJson.query === 'apple hardware', 'Search JSON contains query');
  assert(searchJson.bestMatch && searchJson.bestMatch.number === 30, 'Search JSON matches Archetype 30 for Apple');
  assert(searchJson.bestMatch.primaryColor && searchJson.bestMatch.secondaryColor, 'Search JSON has primary and secondary colors');
  assert(Array.isArray(searchJson.topMatches) && searchJson.topMatches.length > 0, 'Search JSON returns topMatches array');
  assert(Array.isArray(searchJson.matchedBrands) && searchJson.matchedBrands.some(b => b.id === 'apple'), 'Search JSON matches Apple brand system');
  assert(Array.isArray(searchJson.recommendedReferences) && searchJson.recommendedReferences.length > 0, 'Search JSON returns recommendedReferences array');

  // 2b. Test 'search' brand + reference discovery
  const stripeJson = JSON.parse(spawnSync(process.execPath, [cliPath, 'search', 'stripe fintech', '--json'], { encoding: 'utf8' }).stdout || '{}');
  assert(Array.isArray(stripeJson.matchedBrands) && !stripeJson.matchedBrands.some(b => b.id === 'stripe'), 'Search omits historical external brand entries');
  assert(
    Array.isArray(stripeJson.recommendedReferences) &&
    stripeJson.recommendedReferences.length > 0 &&
    stripeJson.recommendedReferences.every(r => fs.existsSync(path.join(__dirname, '..', r.path))),
    'Search "stripe fintech" returns valid existing reference paths'
  );

  const thaiJson = JSON.parse(spawnSync(process.execPath, [cliPath, 'search', 'thai typography', '--json'], { encoding: 'utf8' }).stdout || '{}');
  assert(
    Array.isArray(thaiJson.recommendedReferences) &&
    thaiJson.recommendedReferences.some(r => r.path === 'references/typography-thai-latin.md'),
    'Search "thai typography" recommends references/typography-thai-latin.md'
  );

  // 2c. Test 'refs' discovery command
  const refsAllRes = spawnSync(process.execPath, [cliPath, 'refs', '--json'], { encoding: 'utf8' });
  assert(refsAllRes.status === 0, 'Refs --json exits with code 0');
  const refsAll = JSON.parse(refsAllRes.stdout || '{}');
  assert(
    Array.isArray(refsAll.references) &&
    refsAll.references.length === 8 &&
    refsAll.references.every(r => fs.existsSync(path.join(__dirname, '..', r.path))),
    'Refs --json lists active reference modules whose files exist on disk'
  );

  const refsMotionRes = spawnSync(process.execPath, [cliPath, 'refs', 'motion', '--json'], { encoding: 'utf8' });
  assert(refsMotionRes.status === 0, 'Refs "motion" --json exits with code 0');
  const refsMotion = JSON.parse(refsMotionRes.stdout || '{}');
  assert(
    Array.isArray(refsMotion.references) &&
    refsMotion.references.some(r => r.path === 'references/motion-tokens.md'),
    'Refs "motion" includes references/motion-tokens.md'
  );

  for (const [query, reference] of [
  [
    "ตรวจสอบจุดสำรวจ พิกัด",
    "references/quality-gate.md"
  ],
  [
    "ฟอนต์ภาษาไทย สระและวรรณยุกต์",
    "references/typography-thai-latin.md"
  ],
  [
    "booking form states cancellation and retry",
    "references/flow-and-state.md"
  ],
  [
    "shadcn components radix base ui",
    "references/component-adoption.md"
  ],
  [
    "references/motion-tokens.md",
    "references/motion-tokens.md"
  ]
]) {
    const response = spawnSync(process.execPath, [cliPath, 'refs', query, '--result-format', 'v2', '--json'], { encoding: 'utf8' });
    const payload = JSON.parse(response.stdout);
    assert(response.status === 0 && payload.references.slice(0, 3).some(item => item.path === reference),
      'v2 refs retrieves the intended guide for ' + query);
  }
  for (const query of ['Stripe', 'brand tokens', 'Stripe payment brand tokens']) {
    const response = spawnSync(process.execPath, [cliPath, 'refs', query, '--result-format', 'v2', '--json'], { encoding: 'utf8' });
    const payload = JSON.parse(response.stdout);
    assert(response.status === 0 && !payload.references.some(item => item.path === 'references/motion-tokens.md'),
      'v2 refs does not treat brand terms as motion guidance for ' + query);
  }

  for (const query of [
    'แดชบอร์ดเปรียบเทียบผลการทดสอบย้อนหลัง',
    'EA backtest dashboard',
    'MT5 strategy tester equity drawdown',
    'ช่วยสร้าง dashboard เกี่ยวกับข้อมูลผลการทดสอบ EA',
    'EA ผลทดสอบ'
  ]) {
    for (const operation of ['search', 'refs']) {
      const response = spawnSync(process.execPath, [cliPath, operation, query, '--result-format', 'v2', '--json'], { encoding: 'utf8' });
      const payload = JSON.parse(response.stdout);
      const guide = (payload.references || payload.recommendedReferences)?.[0]?.path;
      assert(response.status === 0 && payload.status === 'MATCH' &&
        guide === 'references/analytics-dashboard.md' &&
        (operation !== 'search' || payload.bestMatch?.id === '39'),
      operation + ' selects backtest guidance for ' + query);
    }
  }

  for (const query of ['without backtest, cadastre survey', 'earrings', 'test results', 'ผลการทดสอบซอฟต์แวร์']) {
    const response = spawnSync(process.execPath, [cliPath, 'search', query, '--result-format', 'v2', '--json'], { encoding: 'utf8' });
    const payload = JSON.parse(response.stdout);
    assert(response.status === 0 && payload.bestMatch?.id !== '39' &&
      !payload.recommendedReferences.some(item => item.path === 'references/analytics-dashboard.md'),
    'v2 search avoids backtest guidance for ' + query);
  }

  // 3. Test 'search' with missing query (exits with code 1)
  const missingSearchRes = spawnSync(process.execPath, [cliPath, 'search'], { encoding: 'utf8' });
  assert(missingSearchRes.status === 1, 'Search without query exits with code 1');

  runRepairContainment(assert);

  // 8. Test 'presets' command
  const presetsListOut = spawnSync(process.execPath, [cliPath, 'presets', 'list'], { encoding: 'utf8' }).stdout || '';
  assert(presetsListOut.includes('apple') && presetsListOut.includes('metha') && presetsListOut.includes('tesla'), 'Presets list outputs all 3 built-in presets');

  const presetAppleOut = spawnSync(process.execPath, [cliPath, 'presets', 'get', 'apple'], { encoding: 'utf8' }).stdout || '';
  const parsedApple = JSON.parse(presetAppleOut);
  assert(parsedApple.id === 'apple', 'Presets get apple outputs valid JSON');

  // 9. Test 'doctor' command
  const doctorOut = spawnSync(process.execPath, [cliPath, 'doctor'], { encoding: 'utf8' }).stdout || '';
  assert(doctorOut.includes('Node.js Runtime') && doctorOut.includes('Headless Browser'), 'Doctor command runs health checks');

  // 10. Browser containment from the ordinary CLI suite.
  const snapshotOutput = path.join(tmpDir, 'snap');
  const snapRes = spawnSync(process.execPath, [cliPath, 'snapshot', 'unread-target.html', '--out', snapshotOutput], { encoding: 'utf8', timeout: 10000 });
  assert(snapRes.status === 2 && snapRes.stderr.includes('UNSUPPORTED:'), 'Snapshot is unavailable before browser launch');
  assert(!fs.existsSync(snapshotOutput), 'Denied snapshot creates no output directory');

  // 11. Test dedicated executable launchers
  const melintOut = spawnSync(process.execPath, [path.join(__dirname, '..', 'bin', 'melint.js'), '--help'], { encoding: 'utf8' }).stdout || '';
  assert(melintOut.includes('ME-DESIGN Linter'), 'Dedicated melint launcher runs lint subcommand');

  const mesearchOut = spawnSync(process.execPath, [path.join(__dirname, '..', 'bin', 'mesearch.js'), '--help'], { encoding: 'utf8' });
  assert(mesearchOut.stdout.includes('medesign search') && mesearchOut.stdout.includes('cadastre survey'), 'Dedicated mesearch launcher displays search usage');

  const mesnapshotOut = spawnSync(process.execPath, [path.join(__dirname, '..', 'bin', 'mesnapshot.js'), '--help'], { encoding: 'utf8' });
  assert(mesnapshotOut.stdout.includes('ME-DESIGN Snapshot Engine'), 'Dedicated mesnapshot launcher displays snapshot usage');

  // 12. Test --help flags across commands
  const tokensHelp = spawnSync(process.execPath, [cliPath, 'tokens', '--help'], { encoding: 'utf8' }).stdout || '';
  assert(tokensHelp.includes('ME-DESIGN Token Exporter'), 'Tokens command displays usage on --help');

  const presetsHelp = spawnSync(process.execPath, [cliPath, 'presets', '--help'], { encoding: 'utf8' }).stdout || '';
  assert(presetsHelp.includes('ME-DESIGN Presets Inspector'), 'Presets command displays usage on --help');

  const masterHelp = spawnSync(process.execPath, [cliPath, 'help'], { encoding: 'utf8' }).stdout || '';
  assert(masterHelp.includes(`ME-DESIGN CLI v${pkg.version}`), `Master help displays dynamic version v${pkg.version}`);

} catch (err) {
  assert(false, `Unexpected error in test-cli: ${err.message}`);
} finally {
  // Cleanup tmpDir
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch (e) {}
}

console.log(`\n────────────────────────────────────────`);
console.log(`Summary: ${passed} passed, ${failed} failed.\n`);

if (failed > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
