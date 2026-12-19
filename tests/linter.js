#!/usr/bin/env node

/**
 * medesign-skill vNext — Verification Engine & Linter
 * Static pattern-based rule verification for HTML / CSS / JSX
 * Usage: node tests/linter.js <filepath> [--preset <name>] [--format text|json|sarif] [--config <path>]
 */

const fs = require('fs');
const path = require('path');
const pkg = require('../package.json');

const args = process.argv.slice(2);

if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
  console.log(`
\x1b[1mME-DESIGN Linter (v${pkg.version})\x1b[0m
\x1b[90mStatic pattern and heuristic auditing for HTML/CSS/JSX\x1b[0m

\x1b[1mUsage:\x1b[0m
  medesign-skill lint <file> [options]
  melint <file> [options]

\x1b[1mOptions:\x1b[0m
  --format <text|json|sarif>   Output format (default: text)
  --preset <apple|tesla|metha> Target design preset
  --config <path>              Unsupported in trust-floor mode

Advisory MD201 supports standalone HTML comments outside raw elements, or CSS
comments within one style block or a CSS file. Use medesign-skill-disable-next-line,
or paired medesign-skill-disable / medesign-skill-enable comments in the same context.
Literal/raw elements and uncertain foreign markup cannot authorize directives.
Suppression never changes the raw findings or verdict.
`);
  process.exit(0);
}
let targetFile = null;
let presetName = 'default';
let format = 'text';
const explicitConfigRequested = args.includes('--config');
let usageError = null;

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '--json' || arg === '--sarif') {
    format = arg.slice(2);
  } else if (['--format', '--preset', '--config'].includes(arg)) {
    const value = args[i + 1];
    if (!value?.trim() || value.startsWith('-')) {
      usageError ??= 'Missing value for ' + arg + '.';
      continue;
    }
    i++;
    if (arg === '--format') {
      const requested = value.toLowerCase();
      if (['text', 'json', 'sarif'].includes(requested)) format = requested;
      else usageError ??= 'Unknown output format.';
    } else if (arg === '--preset') {
      presetName = value;
    }
  } else if (!arg.startsWith('-') && arg.trim() && targetFile === null) {
    targetFile = arg;
  } else {
    usageError ??= 'Unknown option or unexpected positional argument.';
  }
}

targetFile = targetFile || path.join(__dirname, 'visual-testbed.html');

function incomplete(reason) {
  const report = {
    file: targetFile, preset: presetName, analysisType: 'static-pattern-heuristic',
    scoreType: 'static-heuristic', qScore: null, passed: false, scores: null,
    hardFailures: [], diagnostics: [], executionStatus: 'ERROR', verdict: 'INCOMPLETE', reason
  };
  if (format === 'json') {
    console.log(JSON.stringify(report, null, 2));
  } else if (format === 'sarif') {
    emitSarif(report);
  }
  console.error('Lint INCOMPLETE: ' + reason);
  process.exit(2);
}

if (explicitConfigRequested) incomplete('Explicit config is unsupported in trust-floor mode.');
if (usageError) incomplete(usageError);

let content;
try {
  content = fs.readFileSync(targetFile, 'utf8');
} catch (error) {
  incomplete('Unable to read the target (' + (error.code || 'read error') + ').');
}
const config = {
  weights: { H: 0.30, I: 0.25, G: 0.20, R: 0.15, V: 0.10 },
  minQScore: 75.0,
  rules: {}
};

// Hard invariants are policy gates: user config and inline suppression cannot disable them.
// Static rule identities and severity remain part of the result-floor contract.
// See references/quality-gate.md for rendered applicability and evidence.
const HARD_INVARIANT_RULES = new Set(['MD001', 'MD002', 'MD003', 'MD004', 'MD005', 'MD312']);
const SUPPRESSIBLE_RULES = new Set([
  'MD201', 'MD301', 'MD302', 'MD303', 'MD304', 'MD305',
  'MD306', 'MD307', 'MD308', 'MD309', 'MD310', 'MD311', 'MD313'
]);

// Mask lexical comments for detectors without deleting any source positions.
function spaces(text) {
  return text.replace(/[^\r\n]/g, ' ');
}

const lineStarts = [0];
for (const match of content.matchAll(/\r\n|[\r\n]/g)) lineStarts.push(match.index + match[0].length);

function lineAt(offset) {
  let low = 0;
  let high = lineStarts.length;
  while (low + 1 < high) {
    const middle = Math.floor((low + high) / 2);
    if (lineStarts[middle] <= offset) low = middle;
    else high = middle;
  }
  return low;
}

function positionAt(offset) {
  if (offset < 0) return { line: null, column: null };
  const line = lineAt(offset);
  return { line: line + 1, column: offset - lineStarts[line] + 1 };
}

const comments = [];
const markup = /\.(?:html?|xhtml)$/i.test(targetFile);
const css = /\.css$/i.test(targetFile);
const commentOrLiteral = /"([^"\\\r\n]|\\[\s\S])*"|'([^'\\\r\n]|\\[\s\S])*'|\x60([^\x60\\]|\\[\s\S])*\x60|<\/?[A-Za-z][\w:-]*(?:"[^"]*"|'[^']*'|[^'">])*>|<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g;
const structure = content.replace(commentOrLiteral, (token, _a, _b, _c, offset) => {
  const html = token.startsWith('<!--');
  if (!html && !token.startsWith('/*')) return token;
  comments.push({ token, offset, html });
  return spaces(token);
});
// Pair only well-nested foreign markup. Ambiguous constructs stay opaque.
function selfClosingForeignTag(tag) {
  return /(?:^<[\w:-]+|[\s'"])\/>$/.test(tag);
}

function foreignClose(source, opening, start) {
  if (selfClosingForeignTag(opening[0])) return { index: start, 0: '' };
  const stack = [opening[1].toLowerCase()];
  const tags = /<!\[CDATA\[[\s\S]*?\]\]>|<(\/?)([A-Za-z][\w:-]*)(?=[\t\r\n\f />])(?:"[^"]*"|'[^']*'|[^'"<>])*>|</g;
  tags.lastIndex = start;
  for (let tag; (tag = tags.exec(source));) {
    if (tag[0].startsWith('<![CDATA[')) continue;
    if (!tag[2]) return null;
    const name = tag[2].toLowerCase();
    if (['foreignobject', 'annotation-xml', 'script', 'style'].includes(name)) return null;
    if (!tag[1] && ['title', 'desc'].includes(name) && !selfClosingForeignTag(tag[0])) {
      const plainTextEnd = new RegExp('[^<]*</' + name + '\\s*>', 'iy');
      plainTextEnd.lastIndex = tags.lastIndex;
      if (!plainTextEnd.test(source)) return null;
      tags.lastIndex = plainTextEnd.lastIndex;
    } else if (tag[1]) {
      if (!/^<\/[\w:-]+\s*>$/.test(tag[0]) || stack.pop() !== name) return null;
      if (!stack.length) return tag;
    } else if (!selfClosingForeignTag(tag[0])) {
      stack.push(name);
    }
  }
  return null;
}

function opaqueMarkupRanges(source) {
  const ranges = [];
  const openers = /<(script|style|textarea|title|xmp|iframe|noembed|noframes|noscript|plaintext|svg|math)(?=[\t\r\n\f />])(?:"[^"]*"|'[^']*'|[^'">])*>|<!\[CDATA\[/gi;
  for (let open; (open = openers.exec(source));) {
    const kind = open[1]?.toLowerCase() ?? 'cdata';
    const foreign = kind === 'svg' || kind === 'math';
    let close = null;
    if (foreign) {
      close = foreignClose(source, open, openers.lastIndex);
    } else if (kind !== 'plaintext' && kind !== 'cdata') {
      const closer = new RegExp('</' + kind + '\\s*>', 'gi');
      closer.lastIndex = openers.lastIndex;
      close = closer.exec(source);
      // HTML script escape states can make an apparent closing tag ambiguous.
      if (kind === 'script' && close && /<!--|<script\b/i.test(content.slice(openers.lastIndex, close.index))) close = null;
    }
    const end = close ? close.index + close[0].length : source.length;
    ranges.push({ index: open.index, end, kind, closeStart: close?.index ?? null });
    openers.lastIndex = end;
  }
  return ranges;
}

const rawElements = markup ? opaqueMarkupRanges(structure) : [];
const foreignBoundary = rawElements.find(element => ['svg', 'math'].includes(element.kind))?.index ?? Infinity;
let elementIndex = 0;
let cursor = 0;
const parts = [];
for (const comment of comments) {
  const { token, offset, html } = comment;
  while (rawElements[elementIndex] && rawElements[elementIndex].end <= offset) elementIndex++;
  const element = rawElements[elementIndex];
  const inside = element?.index < offset;
  const style = inside && element.kind === 'style';
  const script = inside && element.kind === 'script';
  let lexicalComment;
  if (markup) {
    lexicalComment = html ? !inside : (style || script);
    // Detector masking and authority to suppress findings are separate.
    if (html && !inside && offset < foreignBoundary) {
      comment.context = 'markup';
      comment.scopeEnd = content.length;
    } else if (!html && style && offset < foreignBoundary && element.closeStart !== null) {
      comment.context = element;
      comment.scopeEnd = element.closeStart;
    }
  } else {
    lexicalComment = !html;
    if (css && !html) {
      comment.context = 'css';
      comment.scopeEnd = content.length;
    }
  }
  parts.push(content.slice(cursor, offset), lexicalComment ? spaces(token) : token);
  cursor = offset + token.length;
}
parts.push(content.slice(cursor));
const cleanCode = parts.join('');

if (!cleanCode.trim()) incomplete('The target has no static evidence.');

function findLocation(source, pattern) {
  return positionAt(pattern instanceof RegExp ? (pattern.exec(source)?.index ?? -1) : source.indexOf(pattern));
}

function collectSuppressionRanges() {
  const directives = [];
  const ranges = [];
  const pending = [];
  const uncertain = [];
  const reject = (entry, reason) => Object.assign(entry, { status: 'REJECTED', reason });

  for (const { token, offset, html, context, scopeEnd } of comments) {
    const body = token.slice(html ? 4 : 2, html ? -3 : -2).trim();
    if (!/^medesign(?:-skill)?-/i.test(body)) continue;
    const pos = positionAt(offset);
    const marker = /^medesign(?:-skill)?-(disable-next-line|disable|enable)[ \t]+(MD[0-9]+)(?:[ \t]+--[ \t]+.+)?$/i.exec(body);
    const entry = { ...pos, ruleId: marker?.[2].toUpperCase() ?? null, action: marker?.[1].toLowerCase() ?? null };
    directives.push(entry);
    const lineStart = lineStarts[pos.line - 1];
    const afterLine = lineStarts[pos.line] ?? content.length;
    const standalone = !/[\r\n]/.test(token) && !content.slice(lineStart, offset).trim() &&
      !content.slice(offset + token.length, afterLine).trim();
    if (!context) {
      reject(entry, 'Delimiter is not an authorized comment in this source context.');
    } else if (!marker || !standalone) {
      uncertain.push({ start: offset, end: offset + token.length });
      reject(entry, 'Malformed directive or comment is not on its own line.');
    } else if (!SUPPRESSIBLE_RULES.has(entry.ruleId)) {
      reject(entry, HARD_INVARIANT_RULES.has(entry.ruleId) ?
        'Required checks cannot be suppressed.' : 'Rule is outside the advisory suppression allowlist.');
    } else if (entry.action === 'disable-next-line') {
      const end = lineStarts[pos.line + 1] ?? content.length;
      if (end > scopeEnd) reject(entry, 'Next-line scope crosses a source-context boundary.');
      else ranges.push({ start: afterLine, end, entries: [entry] });
    } else if (entry.action === 'disable') {
      pending.push({ afterLine, context, scopeEnd, entry });
    } else {
      const open = pending.pop();
      if (!open || open.context !== context) {
        if (open) reject(open.entry, 'Closing delimiter does not match.');
        reject(entry, 'Closing directive has no matching opening.');
      } else {
        ranges.push({ start: open.afterLine, end: lineStart, entries: [open.entry, entry] });
      }
    }
  }
  for (const { entry, afterLine, scopeEnd } of pending) {
    reject(entry, 'Unclosed suppression block.');
    uncertain.push({ start: afterLine, end: scopeEnd });
  }

  ranges.sort((a, b) => a.start - b.start);
  let leader = null;
  for (const range of ranges) {
    if (range.start >= range.end) {
      range.invalid = true;
      for (const entry of range.entries) reject(entry, 'Suppression range is empty.');
      continue;
    }
    if (leader && range.start < leader.end) {
      range.overlap = leader.overlap = true;
      if (range.end > leader.end) leader = range;
    } else {
      leader = range;
    }
  }
  for (const range of ranges.filter(item => item.overlap)) {
    for (const entry of range.entries) reject(entry, 'Suppression ranges overlap.');
  }
  const usable = ranges.filter(range => {
    if (range.invalid || range.overlap) return false;
    if (uncertain.some(item => item.start < range.end && item.end > range.start)) {
      for (const entry of range.entries) reject(entry, 'Scope intersects a malformed or unclosed directive.');
      return false;
    }
    return true;
  });
  for (const range of usable) {
    for (const entry of range.entries) {
      entry.status = 'NO_MATCH';
      entry.reason = 'No advisory finding matched this exact range.';
      entry.range = { start: positionAt(range.start), endExclusive: positionAt(range.end) };
    }
  }
  return { directives, ranges: usable };
}

const suppression = collectSuppressionRanges();


const diagnostics = [];

// 1. RULE MD001: Focus Visibility (:focus-visible) - Hard Invariant
const hasFocusVisible = /:focus-visible/i.test(cleanCode) || /focus:outline/i.test(cleanCode) || /focus-visible:/i.test(cleanCode) || /outline:\s*2px/i.test(cleanCode);
if (!hasFocusVisible) {
  const loc = findLocation(cleanCode, /:focus\b|<button\b/i);
  diagnostics.push({
    ruleId: 'MD001',
    ruleName: 'FocusVisibility',
    ruleClass: 'hard-invariant',
    category: 'I',
    severity: HARD_INVARIANT_RULES.has('MD001') ? 'error' : (config.rules.MD001 || 'error'),
    hardInvariant: true,
    confidence: 'high',
    line: loc.line,
    column: loc.column,
    message: 'Missing visible focus indicator (:focus-visible) for interactive controls.',
    explanation: 'Interactive controls without visible focus trap keyboard navigation users (WCAG 2.4.7).',
    suggestedFix: 'Define :focus-visible { outline: 2px solid var(--border-focus); outline-offset: 2px; }',
    remediation: 'Define :focus-visible { outline: 2px solid var(--border-focus); outline-offset: 2px; }'
  });
}

// 2. RULE MD002: Reduced Motion Compliance - Hard Invariant
const hasAnimations = /animation:|transition:/i.test(cleanCode) && !/transition:\s*none/i.test(cleanCode);
const hasReducedMotion = /prefers-reduced-motion/i.test(cleanCode);
if (hasAnimations && !hasReducedMotion) {
  const loc = findLocation(cleanCode, /animation:|transition:/i);
  diagnostics.push({
    ruleId: 'MD002',
    ruleName: 'ReducedMotionCompliance',
    ruleClass: 'hard-invariant',
    category: 'R',
    severity: HARD_INVARIANT_RULES.has('MD002') ? 'error' : (config.rules.MD002 || 'error'),
    hardInvariant: true,
    confidence: 'high',
    line: loc.line,
    column: loc.column,
    message: 'Animations/transitions detected without @media (prefers-reduced-motion) compliance gate.',
    explanation: 'Animations and transitions without reduced-motion queries can trigger vestibular disorientation (WCAG 2.3.3).',
    suggestedFix: 'Add @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }',
    remediation: 'Add @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }'
  });
}

// 3. RULE MD003: Uncontrolled Button Scale / Hit Target Crush - Hard Invariant
const hasUncontrolledScale = /active:scale-9[0-5]/i.test(cleanCode) || /:active\s*\{\s*transform:\s*scale\(0\.9[0-5]\)/i.test(cleanCode);
if (hasUncontrolledScale) {
  const loc = findLocation(cleanCode, /active:scale-9[0-5]|transform:\s*scale\(0\.9[0-5]\)/i);
  diagnostics.push({
    ruleId: 'MD003',
    ruleName: 'IsolatedHitTarget',
    ruleClass: 'hard-invariant',
    category: 'G',
    severity: HARD_INVARIANT_RULES.has('MD003') ? 'error' : (config.rules.MD003 || 'error'),
    hardInvariant: true,
    confidence: 'high',
    line: loc.line,
    column: loc.column,
    message: 'Detected raw scale(0.90-0.95) directly on interactive button container, collapsing touch hit-target.',
    explanation: 'Direct container scaling collapses the outer interactive touch area below 44px (WCAG 2.5.5 / 2.5.8).',
    suggestedFix: 'Isolate outer 44px hit-target container and scale only the inner .visual-surface using clamp(0.96, 1 - 2.5/max(W,H), 0.995).',
    remediation: 'Isolate outer 44px hit-target container and scale only the inner .visual-surface using clamp(0.96, 1 - 2.5/max(W,H), 0.995).'
  });
}

// 4. RULE MD004: Broken State Contract (Dead Buttons) - Hard Invariant
const hasButtons = /<button/i.test(cleanCode) || /class="[^"]*btn[^"]*"/i.test(cleanCode);
const hasInteractiveStates = /:hover/i.test(cleanCode) || /:active/i.test(cleanCode);
if (hasButtons && !hasInteractiveStates) {
  const loc = findLocation(cleanCode, /<button|class="[^"]*btn[^"]*"/i);
  diagnostics.push({
    ruleId: 'MD004',
    ruleName: 'InteractiveStateContract',
    ruleClass: 'hard-invariant',
    category: 'I',
    severity: HARD_INVARIANT_RULES.has('MD004') ? 'error' : (config.rules.MD004 || 'error'),
    hardInvariant: true,
    confidence: 'high',
    line: loc.line,
    column: loc.column,
    message: 'Buttons declared without defined interactive states (:hover / :active).',
    explanation: 'Interactive controls without hover or pressed state feedback appear non-functional (WCAG 4.1.2).',
    suggestedFix: 'Provide meaningful visual feedback for hover and active/pressed states.',
    remediation: 'Provide meaningful visual feedback for hover and active/pressed states.'
  });
}

// 5. RULE MD005: High Contrast Focus Ring Visibility (forced-colors: active) - Hard Invariant
// In Windows High Contrast Mode, box-shadow is completely stripped by the browser. Focus MUST use physical outline.
const focusBlocks = cleanCode.match(/(?:button|a|\.[\w-]+)?:focus(?:-visible)?\s*\{[^}]+\}/gi) || [];
let hasBoxShadowOnlyFocus = false;
let offendingFocusBlock = null;
for (const block of focusBlocks) {
  const hasOutline = /outline\s*:\s*(?!none|0px?)([^;}]+)/i.test(block);
  const hasBoxShadow = /box-shadow\s*:/i.test(block);
  const stripsOutline = /outline\s*:\s*(?:none|0px?)\s*(?:;|\})/i.test(block);
  if (stripsOutline || (hasBoxShadow && !hasOutline)) {
    hasBoxShadowOnlyFocus = true;
    offendingFocusBlock = block;
    break;
  }
}
if (hasBoxShadowOnlyFocus) {
  const loc = findLocation(cleanCode, offendingFocusBlock || /:focus/i);
  diagnostics.push({
    ruleId: 'MD005',
    ruleName: 'HighContrastFocusRing',
    ruleClass: 'hard-invariant',
    category: 'I',
    severity: HARD_INVARIANT_RULES.has('MD005') ? 'error' : (config.rules.MD005 || 'error'),
    hardInvariant: true,
    confidence: 'high',
    line: loc.line,
    column: loc.column,
    message: 'Focus indicator relies on box-shadow or suppresses outline without replacement. In Windows High Contrast (forced-colors: active), box-shadow is stripped, causing total focus ring loss.',
    explanation: 'Windows High Contrast Mode strips CSS box-shadow, resulting in invisible focus rings if outline is disabled.',
    suggestedFix: 'Always specify a physical outline in focus styles: :focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }',
    remediation: 'Always specify a physical outline in focus styles: :focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }'
  });
}

// 6. RULE MD101: Dense Grid on Data Dashboards - Soft Heuristic (Warning)
const hasDenseGrid = /grid-auto-flow:\s*dense/i.test(cleanCode);
if (hasDenseGrid) {
  const loc = findLocation(cleanCode, /grid-auto-flow:\s*dense/i);
  diagnostics.push({
    ruleId: 'MD101',
    ruleName: 'DenseGridTabSequence',
    ruleClass: 'accessibility-requirement',
    category: 'G',
    severity: config.rules.MD101 || 'warning',
    hardInvariant: false,
    confidence: 'medium',
    line: loc.line,
    column: loc.column,
    message: 'grid-auto-flow: dense may scramble DOM order away from keyboard tab order.',
    explanation: 'Dense auto-flow packs elements into visual holes out of DOM sequence, violating logical reading order (WCAG 1.3.2 / 2.4.3).',
    suggestedFix: 'Use grid-auto-flow: row with Named Grid Areas (grid-template-areas) for predictable data layouts.',
    remediation: 'Use grid-auto-flow: row with Named Grid Areas (grid-template-areas) for predictable data layouts.'
  });
}

// 7. RULE MD102: Color Gamut Interpolation Space - Soft Heuristic (Warning)
const hasGradient = /linear-gradient\(/i.test(cleanCode);
const hasOklchOklab = /linear-gradient\([^)]*\bin\s+(oklch|oklab)/i.test(cleanCode);
if (hasGradient && !hasOklchOklab) {
  const loc = findLocation(cleanCode, /linear-gradient\(/i);
  diagnostics.push({
    ruleId: 'MD102',
    ruleName: 'PerceptualColorInterpolation',
    ruleClass: 'visual-quality-heuristic',
    category: 'V',
    severity: config.rules.MD102 || 'warning',
    hardInvariant: false,
    confidence: 'medium',
    line: loc.line,
    column: loc.column,
    message: 'Gradients detected without modern perceptual interpolation space (in oklch / in oklab).',
    explanation: 'Standard sRGB gradients pass through desaturated muddy gray intermediate hues due to non-uniform lightness.',
    suggestedFix: 'Use linear-gradient(in oklch shorter hue ...) or linear-gradient(in oklab ...) to prevent middle-gray mud.',
    remediation: 'Use linear-gradient(in oklch shorter hue ...) or linear-gradient(in oklab ...) to prevent middle-gray mud.'
  });
}

// 8. RULE MD103: Concentric Radius Math - Soft Heuristic (Info)
const hasOuterRadius = /border-radius:\s*\d+px/i.test(cleanCode);
const hasInnerConcentric = /max\(\s*0px/i.test(cleanCode) || /calc\(infinity/i.test(cleanCode) || /--corner-r/i.test(cleanCode);
if (hasOuterRadius && !hasInnerConcentric) {
  const loc = findLocation(cleanCode, /border-radius:\s*\d+px/i);
  diagnostics.push({
    ruleId: 'MD103',
    ruleName: 'ConcentricRadiusMath',
    ruleClass: 'visual-quality-heuristic',
    category: 'G',
    severity: config.rules.MD103 || 'info',
    hardInvariant: false,
    confidence: 'medium',
    line: loc.line,
    column: loc.column,
    message: 'Consider applying Safe Concentric Radius formula max(0px, r_outer - border_w - pad) for nested cards.',
    explanation: 'Nested containers with equal border-radius suffer corner optical collision and clipped corners.',
    suggestedFix: 'Ensure inner containers compute radius proportionally to avoid clipped corners.',
    remediation: 'Ensure inner containers compute radius proportionally to avoid clipped corners.'
  });
}

// 9. RULE MD104: Mobile Viewport Dynamic Units - Soft Heuristic (Warning)
const hasRaw100vh = /(?:height|min-height|max-height)\s*:\s*100vh/i.test(cleanCode);
const hasDvhSvh = /100[ds]vh/i.test(cleanCode);
if (hasRaw100vh && !hasDvhSvh) {
  const loc = findLocation(cleanCode, /(?:height|min-height|max-height)\s*:\s*100vh/i);
  diagnostics.push({
    ruleId: 'MD104',
    ruleName: 'MobileViewportStability',
    ruleClass: 'accessibility-requirement',
    category: 'R',
    severity: config.rules.MD104 || 'warning',
    hardInvariant: false,
    confidence: 'high',
    line: loc.line,
    column: loc.column,
    message: '100vh viewport unit used without dynamic viewport fallback (100dvh/100svh). On mobile browsers, toolbar expansion causes vertical jumping.',
    explanation: '100vh does not account for dynamic mobile browser chrome (address bar expansion), causing vertical scroll jumps.',
    suggestedFix: 'Provide dynamic viewport unit: min-height: 100vh; min-height: 100dvh;',
    remediation: 'Provide dynamic viewport unit: min-height: 100vh; min-height: 100dvh;'
  });
}

// 10. RULE MD105: Visual/DOM Order Scrambling - Soft Heuristic (Warning)
const hasOrderReverse = /flex-direction\s*:\s*(row|column)-reverse/i.test(cleanCode) || /\border\s*:\s*(-?[1-9]\d*)/i.test(cleanCode);
if (hasOrderReverse) {
  const loc = findLocation(cleanCode, /flex-direction\s*:\s*(row|column)-reverse|\border\s*:\s*(-?[1-9]\d*)/i);
  diagnostics.push({
    ruleId: 'MD105',
    ruleName: 'VisualDomSequenceScramble',
    ruleClass: 'accessibility-requirement',
    category: 'G',
    severity: config.rules.MD105 || 'warning',
    hardInvariant: false,
    confidence: 'high',
    line: loc.line,
    column: loc.column,
    message: 'Reverse flex-direction or CSS order detected. Reordering visual sequence without updating DOM order violates WCAG 1.3.2 and disorients keyboard users.',
    explanation: 'CSS reverse layout or order creates a mismatch between reading/focus sequence and visual order (WCAG 1.3.2).',
    suggestedFix: 'Reorder elements in HTML/DOM source directly rather than relying on reverse layout or CSS order.',
    remediation: 'Reorder elements in HTML/DOM source directly rather than relying on reverse layout or CSS order.'
  });
}

// 11. RULE MD106: Container Optical Padding & Slider Boundary Clearance - Soft Heuristic (Warning)
// When an interactive slider or pill container has a rounded background, inner tracks must maintain >= 8px optical clearance.
const sliderPillBlocks = cleanCode.match(/(?:[a-zA-Z0-9_\-\.\#\:\*\,\[\]\="'>\s]+)?(?:slider|progress|scrubber|pill-track)\s*\{[^}]+\}/gi) || [];
let hasBoundaryCollision = false;
let offendingSliderBlock = null;
for (const block of sliderPillBlocks) {
  const hasPillRadius = /border-radius\s*:\s*(?:var\(--radius-full\)|9999px|50%|[1-9]\d{1,}px)/i.test(block);
  const hasVisibleBg = /background(?:-color)?\s*:\s*(?!none|transparent\b|rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\))/i.test(block);
  const hasMinHeightTarget = /(?:min-)?height\s*:\s*(?:[3-9]\dpx|44px)/i.test(block);
  const hasOpticalPadding = /padding(?:-inline|-left|-right)?\s*:\s*(?:[^;}]*?(?:[8-9]px|[1-9]\d+px|var\(--padding))/i.test(block);
  if (hasPillRadius && hasVisibleBg && hasMinHeightTarget && !hasOpticalPadding) {
    hasBoundaryCollision = true;
    offendingSliderBlock = block;
    break;
  }
}
if (hasBoundaryCollision) {
  const loc = findLocation(cleanCode, offendingSliderBlock || /(?:slider|progress|scrubber|pill-track)\s*\{/i);
  diagnostics.push({
    ruleId: 'MD106',
    ruleName: 'ContainerBoundaryClearance',
    ruleClass: 'ux-heuristic',
    category: 'G',
    severity: config.rules.MD106 || 'warning',
    hardInvariant: false,
    confidence: 'medium',
    line: loc.line,
    column: loc.column,
    message: 'Detected full-width slider/progress track inside a rounded container with background but zero optical padding, causing visual boundary collision.',
    explanation: 'Track elements colliding with pill border radius create optical tension and imprecise drag handles.',
    suggestedFix: 'Isolate outer 44px hit-target with transparent background, or provide horizontal optical padding (padding: 0 12px) to prevent the track from slamming into the curved border.',
    remediation: 'Isolate outer 44px hit-target with transparent background, or provide horizontal optical padding (padding: 0 12px) to prevent the track from slamming into the curved border.'
  });
}

// 12. RULE MD201: Editorial Style: Em-Dash Punctuation - Soft Heuristic (Info)
// Locate each editorial advisory independently on an offset-preserving view.
const editorialCode = cleanCode
  .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, spaces)
  .replace(/<\/?[a-z][\w:-]*(?:"[^"]*"|'[^']*'|[^'">])*>/gi, spaces);
let rangeIndex = 0;
for (const { index: offset } of editorialCode.matchAll(/[—–]/g)) {
  while (suppression.ranges[rangeIndex]?.end <= offset) rangeIndex++;
  const range = suppression.ranges[rangeIndex];
  let suppressedBy;
  if (range && range.start <= offset && offset < range.end) {
    for (const entry of range.entries) {
      entry.status = 'APPLIED';
      entry.reason = 'Only MD201 findings inside this range were filtered.';
    }
    const opening = range.entries[0];
    suppressedBy = { line: opening.line, column: opening.column, action: opening.action, range: opening.range };
  }
  const loc = positionAt(offset);
  diagnostics.push({
    ruleId: 'MD201',
    ruleName: 'EditorialPunctuationHyphen',
    ruleClass: 'optional-recommendation',
    category: 'V',
    severity: config.rules.MD201 || 'info',
    hardInvariant: false,
    confidence: 'high',
    line: loc.line,
    column: loc.column,
    ...(suppressedBy ? { suppressedBy } : {}),
    message: 'Detected em-dash (—) or en-dash (–) in static copy.',
    explanation: 'Em-dash punctuation is an editorial tell from LLM prose generators; clean UI copy prefers hyphens or colons.',
    suggestedFix: 'Consider replacing with hyphen (-) or colon for concise UI copywriting.',
    remediation: 'Consider replacing with hyphen (-) or colon for concise UI copywriting.'
  });
}

// Helper for Anti-Slop rules (MD301-MD312)
function findSuppressionAt(ruleId, offset) {
  if (HARD_INVARIANT_RULES.has(ruleId) || offset < 0) return null;
  const range = suppression.ranges.find(item =>
    offset >= item.start && offset < item.end &&
    item.entries.some(e => e.ruleId === ruleId)
  );
  if (!range) return null;
  for (const entry of range.entries) {
    if (entry.ruleId === ruleId) {
      entry.status = 'APPLIED';
      entry.reason = `Suppressed ${ruleId} finding inside scoped directive.`;
    }
  }
  const applied = range.entries.find(e => e.ruleId === ruleId) || range.entries[0];
  return { line: applied.line, column: applied.column, action: applied.action };
}

function addSlopFinding({ ruleId, ruleName, severity = 'warning', qPenalty = 8, offset = -1, message, remediation }) {
  const isHard = HARD_INVARIANT_RULES.has(ruleId);
  const loc = positionAt(offset);
  const suppressedBy = findSuppressionAt(ruleId, offset);
  diagnostics.push({
    ruleId,
    ruleName,
    ruleClass: isHard ? 'hard-invariant' : 'anti-slop',
    severity: isHard ? 'error' : severity,
    category: 'V',
    hardInvariant: isHard,
    qPenalty,
    line: loc.line,
    column: loc.column,
    ...(suppressedBy ? { suppressedBy } : {}),
    message,
    remediation
  });
}

// MD301: Purple / Indigo / Violet Default Gradient Slop
const purpleGradMatch = /(?:linear|radial)-gradient\([^;{}]*(?:purple|indigo|violet|fuchsia|#(?:6366f1|7c3aed|8b5cf6|9333ea|a855f7|c084fc|4f46e5)|rgb\(\s*(?:99,\s*102,\s*241|124,\s*58,\s*237|168,\s*85,\s*247))/i.exec(cleanCode) ||
  /\b(?:from|via|to)-(?:purple|indigo|violet|fuchsia)-[3-7]00\b/i.exec(cleanCode);
if (purpleGradMatch) {
  addSlopFinding({
    ruleId: 'MD301',
    ruleName: 'SlopPurpleGradient',
    qPenalty: 10,
    offset: purpleGradMatch.index,
    message: 'Detected default AI purple/indigo/violet gradient.',
    remediation: 'Replace generic purple/indigo gradients with calibrated solid surfaces or domain-authentic accents.'
  });
}

// MD302: Dark-Mode Neon Glow Halo / Orb Slop
const neonGlowMatch = /box-shadow\s*:[^;{}]*(?:[2-9]\d|\d{3,})px[^;{}]*(?:rgba?\(\s*(?:139,\s*92,\s*246|168,\s*85,\s*247|99,\s*102,\s*241|6,\s*182,\s*212|34,\s*211,\s*238|236,\s*72,\s*153)|#(?:8b5cf6|a855f7|6366f1|06b6d4|22d3ee|ec4899))/i.exec(cleanCode) ||
  /\bshadow-(?:purple|indigo|cyan|fuchsia|pink)-[4-6]00(?:\/\d+)?\b/i.exec(cleanCode);
if (neonGlowMatch) {
  addSlopFinding({
    ruleId: 'MD302',
    ruleName: 'SlopDarkNeonGlow',
    qPenalty: 10,
    offset: neonGlowMatch.index,
    message: 'Detected decorative neon glow halo on dark/card surface.',
    remediation: 'Use crisp 1px hairline borders and stepped surface luminance instead of colored neon glow halos.'
  });
}

// MD303: Gradient Text Cliché
const gradTextMatch = /(?:-webkit-)?background-clip\s*:\s*text\b/i.exec(cleanCode) ||
  /\bbg-clip-text\b[^"'>]*\btext-transparent\b|\btext-transparent\b[^"'>]*\bbg-clip-text\b/i.exec(cleanCode);
if (gradTextMatch) {
  addSlopFinding({
    ruleId: 'MD303',
    ruleName: 'SlopGradientText',
    qPenalty: 8,
    offset: gradTextMatch.index,
    message: 'Detected gradient-clipped display text cliché.',
    remediation: 'Use high-contrast solid ink (>= 7:1) with strong weight/scale contrast instead of gradient-clipped text.'
  });
}

// MD304: Decorative Glassmorphism Abuse (>= 2 blur surfaces)
const blurMatches = [...cleanCode.matchAll(/(?:-webkit-)?backdrop-filter\s*:\s*blur\([^)]+\)|\bbackdrop-blur-(?:sm|md|lg|xl|2xl|3xl)\b/gi)];
if (blurMatches.length >= 2) {
  addSlopFinding({
    ruleId: 'MD304',
    ruleName: 'SlopGlassmorphismAbuse',
    qPenalty: 8,
    offset: blurMatches[1].index,
    message: `Detected ${blurMatches.length} decorative backdrop-blur glassmorphism surfaces.`,
    remediation: 'Reserve backdrop-filter strictly for true floating overlays (popovers/sticky bars) over high-contrast scrims.'
  });
}

// MD305: Side-Tab Accent Border Strip
const sideTabMatch = /border-(?:left|right)\s*:\s*(?:[3-9]|\d{2,})px\s+solid\b/i.exec(cleanCode) ||
  /\bborder-[lr]-[48]\b/i.exec(cleanCode);
if (sideTabMatch) {
  addSlopFinding({
    ruleId: 'MD305',
    ruleName: 'SlopSideTabAccent',
    qPenalty: 8,
    offset: sideTabMatch.index,
    message: 'Detected thick left/right side-tab accent border cliché.',
    remediation: 'Use a clean 1px full-perimeter border or subtle surface tint instead of thick side-tab strips.'
  });
}

// MD306: Overshoot Bounce Easing or transition: all
const bezierMatches = [...cleanCode.matchAll(/cubic-bezier\(\s*([-+]?\d*\.?\d+)\s*,\s*([-+]?\d*\.?\d+)\s*,\s*([-+]?\d*\.?\d+)\s*,\s*([-+]?\d*\.?\d+)\s*\)/gi)];
const bounceMatch = bezierMatches.find(m => parseFloat(m[2]) < 0 || parseFloat(m[4]) > 1.05);
const transAllMatch = /transition\s*:\s*all\b|\btransition-all\b/i.exec(cleanCode);
if (bounceMatch || transAllMatch) {
  const hit = bounceMatch || transAllMatch;
  addSlopFinding({
    ruleId: 'MD306',
    ruleName: 'SlopBounceOrTransitionAll',
    qPenalty: 8,
    offset: hit.index,
    message: bounceMatch ? 'Detected overshoot bounce cubic-bezier easing.' : 'Detected uncalibrated "transition: all".',
    remediation: 'Use physics-calibrated ease-out (cubic-bezier(0.22, 1, 0.36, 1)) and explicit GPU properties (transform, opacity).'
  });
}

// MD307: Generic Uncalibrated Default Font Stack
const genericFontMatch = /font-family\s*:\s*['"]?(?:Inter|Roboto|Arial)['"]?(?:\s*,\s*(?:sans-serif|system-ui))*\s*[;}]/i.exec(cleanCode);
if (genericFontMatch && !/var\(--font-/i.test(cleanCode)) {
  addSlopFinding({
    ruleId: 'MD307',
    ruleName: 'SlopGenericFontDefault',
    severity: 'info',
    qPenalty: 5,
    offset: genericFontMatch.index,
    message: 'Detected naked Inter/Roboto/Arial font stack without CSS typography tokens.',
    remediation: 'Define --font-display and --font-body tokens with intentional pairing and Thai-safe fallbacks.'
  });
}

// MD308: Repeated Icon-Tile-Stack Feature Grid (>= 3)
const iconTileMatches = [...cleanCode.matchAll(/<(?:div|span)[^>]*class="[^"]*(?:icon-box|icon-tile|rounded-(?:lg|xl|2xl)[^"]*w-(?:10|12|14)[^"]*h-(?:10|12|14))[^"]*"[^>]*>[\s\S]{0,220}?<h[34]\b/gi)];
if (iconTileMatches.length >= 3) {
  addSlopFinding({
    ruleId: 'MD308',
    ruleName: 'SlopIconTileStack',
    qPenalty: 8,
    offset: iconTileMatches[0].index,
    message: `Detected ${iconTileMatches.length} repeated icon-tile-above-heading feature cards.`,
    remediation: 'Replace cookie-cutter icon-tile grids with an editorial split, real product preview, or numbered spec table.'
  });
}

// MD309: Nested Cards-Inside-Cards
const nestedCardMatch = /<(?:div|article|section)[^>]*class="[^"]*(?:\bcard\b|\brounded-(?:xl|2xl)[^"]*\bborder\b)[^"]*"[^>]*>[\s\S]{0,600}?<(?:div|article)[^>]*class="[^"]*(?:\bcard\b|\brounded-(?:xl|2xl)[^"]*\bborder\b)/i.exec(cleanCode);
if (nestedCardMatch) {
  addSlopFinding({
    ruleId: 'MD309',
    ruleName: 'SlopNestedCards',
    qPenalty: 8,
    offset: nestedCardMatch.index,
    message: 'Detected card-inside-card nesting (box-soup clutter).',
    remediation: 'Flatten nested cards using spacing, hairline dividers, or subtle surface tint shifts.'
  });
}

// MD310: Dense AI Marketing Buzzword Copy (>= 3 hits)
if (markup) {
  const buzzMatches = [...cleanCode.matchAll(/\b(?:supercharge|elevate your|seamless(?:ly)?|unlock the power|next-gen|game-changing|revolutionize)\b|✨/gi)];
  if (buzzMatches.length >= 3) {
    addSlopFinding({
      ruleId: 'MD310',
      ruleName: 'SlopAiBuzzwordCopy',
      severity: 'info',
      qPenalty: 5,
      offset: buzzMatches[0].index,
      message: `Detected ${buzzMatches.length} AI marketing cliché phrases in UI copy.`,
      remediation: 'Replace filler hype ("Supercharge", "Seamless", "Elevate") with concrete product facts and clear actions.'
    });
  }
}

// MD311: Skipped Heading Hierarchy or Missing H1 on Full HTML Document
if (markup && /<(?:html|body)\b/i.test(cleanCode)) {
  const headingTags = [...cleanCode.matchAll(/<h([1-6])\b/gi)].map(m => ({ level: Number(m[1]), index: m.index }));
  if (headingTags.length > 0 && !headingTags.some(h => h.level === 1)) {
    addSlopFinding({
      ruleId: 'MD311',
      ruleName: 'SlopHeadingHierarchy',
      qPenalty: 10,
      offset: headingTags[0].index,
      message: 'Full HTML document contains headings without a primary <h1>.',
      remediation: 'Ensure one logical <h1> anchors the page before subordinate <h2>/<h3> sections.'
    });
  } else {
    for (let i = 1; i < headingTags.length; i++) {
      if (headingTags[i].level - headingTags[i - 1].level > 1) {
        addSlopFinding({
          ruleId: 'MD311',
          ruleName: 'SlopHeadingHierarchy',
          qPenalty: 10,
          offset: headingTags[i].index,
          message: `Skipped heading level (<h${headingTags[i - 1].level}> directly to <h${headingTags[i].level}>).`,
          remediation: 'Maintain sequential heading order (h1 -> h2 -> h3) without skipping levels.'
        });
        break;
      }
    }
  }
}

// MD312: Explicit Sub-Minimum Interactive Touch Target (< 36px static) - Hard Invariant
const tinyControlMatch = /<(?:button|a)\b[^>]*style="[^"]*(?:height|width)\s*:\s*(?:[12]?\d|3[0-5])px[^"]*"/i.exec(cleanCode) ||
  /<(?:button|a)\b[^>]*class="[^"]*\b(?:h-[1-8]|w-[1-8])\b[^"]*"/i.exec(cleanCode) ||
  /(?:button|\.btn)\s*\{[^}]*(?:height|min-height)\s*:\s*(?:[12]?\d|3[0-5])px/i.exec(cleanCode);
if (tinyControlMatch) {
  addSlopFinding({
    ruleId: 'MD312',
    ruleName: 'SlopSmallTouchTarget',
    severity: 'error',
    qPenalty: 20,
    offset: tinyControlMatch.index,
    message: 'Interactive control explicitly styled below 36px minimum hit-target floor (44x44px recommended).',
    remediation: 'Ensure interactive buttons and links maintain at least 44x44px hit-target area.'
  });
}

// MD313: Ubiquitous Scroll-Reveal Fade-In or Parallax Slop
const scrollRevealMatches = [...cleanCode.matchAll(/\b(?:data-aos|aos-init|scroll-reveal|fade-in-on-scroll|whileInView)\b/gi)];
const parallaxMatch = /\b(?:data-parallax|parallax-text)\b/i.exec(cleanCode);
if (scrollRevealMatches.length >= 3 || parallaxMatch) {
  const hit = parallaxMatch || scrollRevealMatches[0];
  addSlopFinding({
    ruleId: 'MD313',
    ruleName: 'SlopScrollFadeOrParallax',
    qPenalty: 8,
    offset: hit.index,
    message: parallaxMatch
      ? 'Detected text/section parallax slop pattern.'
      : `Detected ${scrollRevealMatches.length} repetitive scroll-reveal fade-in animations.`,
    remediation: 'Let the hero enter once on load; keep section cards stable on scroll without parallax text.'
  });
}

// Filter only suppressible visibility. Hard invariants cannot be suppressed.
const activeDiagnostics = diagnostics.filter(item => !item.suppressedBy);

// Calculate Scores
const hardFailures = diagnostics.filter(d => d.hardInvariant && d.severity === 'error');
const errors = diagnostics.filter(d => d.severity === 'error');
const warnings = diagnostics.filter(d => d.severity === 'warning');
const infos = diagnostics.filter(d => d.severity === 'info');

// Base 100 with category deductions
let H = 95.0;
let I = 95.0 - (diagnostics.filter(d => d.category === 'I').length * 15);
let G = 95.0 - (diagnostics.filter(d => d.category === 'G').length * 10);
let R = 95.0 - (diagnostics.filter(d => d.category === 'R').length * 15);
let V = 95.0 - (new Set(diagnostics.filter(d => d.category === 'V').map(d => d.ruleId)).size * 5);

H = Math.max(0, Math.min(100, H));
I = Math.max(0, Math.min(100, I));
G = Math.max(0, Math.min(100, G));
R = Math.max(0, Math.min(100, R));
V = Math.max(0, Math.min(100, V));

const w = config.weights;
if (![w.H, w.I, w.G, w.R, w.V, config.minQScore].every(Number.isFinite)) {
  incomplete('Invalid numeric linter configuration.');
}
const activeSlop = activeDiagnostics.filter(d => /^MD3\d\d$/.test(d.ruleId));
const slopPenalty = activeSlop.reduce((sum, d) => sum + (d.qPenalty || 0), 0);
const baseQScore = Math.round((w.H * H + w.I * I + w.G * G + w.R * R + w.V * V) * 10) / 10;
const qScore = Math.max(0, Math.round((baseQScore - slopPenalty) * 10) / 10);
if (!Number.isFinite(qScore)) incomplete('The static score is unavailable.');
const isPassed = hardFailures.length === 0 && qScore >= config.minQScore;
const slopSummary = {
  count: activeSlop.length,
  rulesTriggered: [...new Set(activeSlop.map(d => d.ruleId))],
  slopPenalty
};
const hardChecks = [
  ['MD001', 'Keyboard Focus Ring Visibility (:focus-visible)', true, hasFocusVisible],
  ['MD002', 'Reduced Motion Compliance', hasAnimations, hasReducedMotion],
  ['MD003', 'Isolated Hit-Target Area', true, !hasUncontrolledScale],
  ['MD004', 'Interactive State Contract', hasButtons, hasInteractiveStates],
  ['MD005', 'High Contrast Focus Visibility', focusBlocks.length > 0, !hasBoxShadowOnlyFocus],
  ['MD312', 'Interactive Touch Target Floor (>= 36px static)', true, !tinyControlMatch]
].map(([ruleId, label, applicable, passed]) => ({
  ruleId, label, applicability: applicable ? 'APPLICABLE' : 'NOT_APPLICABLE',
  status: !applicable ? 'NOT_APPLICABLE' : passed ? 'PASS' : 'FAIL'
}));
const report = {
  file: targetFile,
  preset: presetName,
  analysisType: 'static-pattern-heuristic',
  scoreType: 'static-heuristic',
  qScore,
  legacyQThreshold: config.minQScore,
  passed: isPassed,
  slopSummary,
  scores: { H, I, G, R, V },
  hardFailures,
  diagnostics: activeDiagnostics,
  rawDiagnostics: diagnostics,
  suppressions: suppression.directives,
  executionStatus: 'COMPLETED',
  verdict: isPassed ? 'PASS' : 'FAIL',
  hardChecks
};

// Helper: SARIF Level
function toSarifLevel(severity) {
  if (severity === 'error') return 'error';
  if (severity === 'warning') return 'warning';
  return 'note';
}

// 1. Output: SARIF v2.1.0
function emitSarif(report) {
  const allRules = [
    { id: 'MD001', name: 'FocusVisibility', desc: 'Keyboard focus ring visibility (:focus-visible)', level: 'error' },
    { id: 'MD002', name: 'ReducedMotionCompliance', desc: 'Reduced motion compliance (@media prefers-reduced-motion)', level: 'error' },
    { id: 'MD003', name: 'IsolatedHitTarget', desc: 'Isolated hit-target area (No raw scale-95 crushing)', level: 'error' },
    { id: 'MD004', name: 'InteractiveStateContract', desc: 'Interactive state contract (No dead buttons)', level: 'error' },
    { id: 'MD005', name: 'HighContrastFocusRing', desc: 'High contrast focus ring visibility (forced-colors: active)', level: 'error' },
    { id: 'MD101', name: 'DenseGridTabSequence', desc: 'Dense grid tab sequence consistency', level: 'warning' },
    { id: 'MD102', name: 'PerceptualColorInterpolation', desc: 'Perceptual color interpolation space (oklch/oklab)', level: 'warning' },
    { id: 'MD103', name: 'ConcentricRadiusMath', desc: 'Concentric radius geometry', level: 'note' },
    { id: 'MD104', name: 'MobileViewportStability', desc: 'Mobile viewport dynamic unit stability (100dvh)', level: 'warning' },
    { id: 'MD105', name: 'VisualDomSequenceScramble', desc: 'Visual/DOM sequence synchronization (order / flex reverse)', level: 'warning' },
    { id: 'MD106', name: 'ContainerBoundaryClearance', desc: 'Container boundary clearance and optical padding', level: 'warning' },
    { id: 'MD201', name: 'EditorialPunctuationHyphen', desc: 'Editorial style punctuation (hyphen vs em-dash)', level: 'note' },
    { id: 'MD301', name: 'SlopPurpleGradient', desc: 'Avoid default AI purple/indigo gradients', level: 'warning' },
    { id: 'MD302', name: 'SlopDarkNeonGlow', desc: 'Avoid decorative neon glow halos on dark surfaces', level: 'warning' },
    { id: 'MD303', name: 'SlopGradientText', desc: 'Avoid gradient-clipped display text', level: 'warning' },
    { id: 'MD304', name: 'SlopGlassmorphismAbuse', desc: 'Avoid repeated decorative backdrop-blur glassmorphism', level: 'warning' },
    { id: 'MD305', name: 'SlopSideTabAccent', desc: 'Avoid thick left/right side-tab border strips on cards', level: 'warning' },
    { id: 'MD306', name: 'SlopBounceOrTransitionAll', desc: 'Avoid overshoot bounce easing and transition: all', level: 'warning' },
    { id: 'MD307', name: 'SlopGenericFontDefault', desc: 'Avoid naked Inter/Roboto/Arial defaults without tokens', level: 'note' },
    { id: 'MD308', name: 'SlopIconTileStack', desc: 'Avoid repeated icon-tile-above-heading feature grids', level: 'warning' },
    { id: 'MD309', name: 'SlopNestedCards', desc: 'Avoid nested cards-inside-cards clutter', level: 'warning' },
    { id: 'MD310', name: 'SlopAiBuzzwordCopy', desc: 'Avoid dense AI marketing buzzword clichés', level: 'note' },
    { id: 'MD311', name: 'SlopHeadingHierarchy', desc: 'Avoid skipped heading levels or missing primary h1', level: 'warning' },
    { id: 'MD312', name: 'SlopSmallTouchTarget', desc: 'Interactive controls must meet minimum hit-target floor', level: 'error' },
    { id: 'MD313', name: 'SlopScrollFadeOrParallax', desc: 'Avoid ubiquitous scroll-reveal fade-ins and parallax text', level: 'warning' }
  ];

  const relative = path.relative(process.cwd(), path.resolve(report.file));
  const uri = path.isAbsolute(relative) ? null : relative.split(path.sep).map(encodeURIComponent).join('/');

  const sarifLog = {
    $schema: 'https://raw.githubusercontent.com/oasis-tcs/sarif-spec/master/Schemata/sarif-schema-2.1.0.json',
    version: '2.1.0',
    runs: [
      {
        tool: {
          driver: {
            name: 'medesign-skill',
            version: pkg.version,
            informationUri: 'https://github.com/methastrategy/medesign-skill',
            rules: allRules.map(r => ({
              id: r.id,
              name: r.name,
              shortDescription: { text: r.desc },
              defaultConfiguration: { level: r.level }
            }))
          }
        },
        invocations: [{
          executionSuccessful: report.executionStatus === 'COMPLETED',
          ...(report.reason ? { toolExecutionNotifications: [{ level: 'error', message: { text: report.reason } }] } : {})
        }],
        properties: { verdict: report.verdict, ...(report.suppressions?.length ? { directives: report.suppressions } : {}) },
        results: (report.rawDiagnostics || report.diagnostics).map(d => ({
          ruleId: d.ruleId,
          level: toSarifLevel(d.severity),
          message: { text: d.message },
          ...(d.suppressedBy ? { suppressions: [{ kind: 'inSource', status: 'accepted', justification: `Scoped ${d.ruleId} suppression directive at line ${d.suppressedBy.line}` }] } : {}),
          ...(uri && d.line && d.column ? {
            locations: [{
              physicalLocation: {
                artifactLocation: { uri, uriBaseId: '%SRCROOT%' },
                region: { startLine: d.line, startColumn: d.column }
              }
            }]
          } : {})
        }))
      }
    ]
  };

  console.log(JSON.stringify(sarifLog, null, 2));
}

if (format === 'sarif' || format === 'json') {
  if (format === 'sarif') emitSarif(report);
  else console.log(JSON.stringify(report, null, 2));
  process.exitCode = report.passed ? 0 : 1;
  return;
}

// 3. Output: Terminal Summary Card
const ANSI_RESET = '\x1b[0m';
const ANSI_BOLD = '\x1b[1m';
const ANSI_CYAN = '\x1b[36m';
const ANSI_GREEN = '\x1b[32m';
const ANSI_YELLOW = '\x1b[33m';
const ANSI_RED = '\x1b[31m';
const ANSI_GRAY = '\x1b[90m';

console.log(`\n${ANSI_BOLD}medesign-skill v${pkg.version}${ANSI_RESET}`);
console.log(`${ANSI_CYAN}Design Quality & Governance Audit${ANSI_RESET}`);
console.log(`${ANSI_GRAY}────────────────────────────────────────${ANSI_RESET}`);
console.log(`Target        ${path.basename(targetFile)}`);
console.log(`Preset        ${presetName.toUpperCase()}`);
console.log(`Analysis      Static Pattern & Heuristic Rules (Confidence Gated)`);
console.log(`Ruleset       medesign-skill-standard@${pkg.version}\n`);

console.log(`${ANSI_BOLD}QUALITY SCORE (Q = ${w.H}H + ${w.I}I + ${w.G}G + ${w.R}R + ${w.V}V)${ANSI_RESET}`);
console.log(`  Hierarchy (H)       ${H.toFixed(1)} / 100`);
console.log(`  Information (I)     ${I.toFixed(1)} / 100`);
console.log(`  Geometry (G)        ${G.toFixed(1)} / 100`);
console.log(`  Responsive (R)      ${R.toFixed(1)} / 100`);
console.log(`  Visual Craft (V)    ${V.toFixed(1)} / 100\n`);

console.log(`  Q-SCORE             ${report.qScore.toFixed(1)} / 100 (Slop Findings: ${report.slopSummary.count}, Penalty: -${report.slopSummary.slopPenalty})`);
console.log(`  ${ANSI_GRAY}Static heuristic score. Rendered quality and release readiness remain unverified.${ANSI_RESET}\n`);

console.log(`${ANSI_BOLD}HARD INVARIANTS CHECKLIST${ANSI_RESET}`);
for (const check of report.hardChecks) {
  console.log(`  ${check.status}  ${check.ruleId}: ${check.label}`);
}
console.log('');

for (const directive of report.suppressions) {
  console.log('Suppression [' + directive.line + ':' + directive.column + '] ' + (directive.ruleId || 'unknown rule') + ' ' + directive.status + ': ' + directive.reason);
}

if (report.diagnostics.length > 0) {
  console.log(`${ANSI_BOLD}FINDINGS (${report.diagnostics.length})${ANSI_RESET}`);
  report.diagnostics.forEach(d => {
    const sevColor = d.severity === 'error' ? ANSI_RED : (d.severity === 'warning' ? ANSI_YELLOW : ANSI_CYAN);
    const position = d.line && d.column ? `[${d.line}:${d.column}] ` : '';
    console.log(`  ${sevColor}${d.severity.padEnd(7)}${ANSI_RESET} ${position}${d.ruleId} (${d.ruleClass})  ${d.message}`);
    if (d.remediation) {
      console.log(`          ${ANSI_GRAY}-> Remediation: ${d.remediation}${ANSI_RESET}`);
    }
  });
  console.log('');
}

console.log(`${ANSI_GRAY}────────────────────────────────────────${ANSI_RESET}`);
if (report.passed) {
  console.log(`${ANSI_GREEN}${ANSI_BOLD}RESULT: PASS (static checks, Exit Code: 0)${ANSI_RESET}`);
  process.exit(0);
} else {
  console.log(`${ANSI_RED}${ANSI_BOLD}RESULT: FAIL (${hardFailures.length} hard invariant failures, Exit Code: 1)${ANSI_RESET}`);
  process.exitCode = 1;
}
