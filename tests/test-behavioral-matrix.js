const fs = require('fs');
const path = require('path');

const repo = path.join(__dirname, '..');
const intake = fs.readFileSync(path.join(repo, 'references', 'brief-intake.md'), 'utf8');
const skill = fs.readFileSync(path.join(repo, 'SKILL.md'), 'utf8');
const brandTokens = fs.readFileSync(path.join(repo, 'references', 'brand-design-tokens.md'), 'utf8');

const ANSI_GREEN = '\x1b[32m';
const ANSI_RED = '\x1b[31m';
const ANSI_RESET = '\x1b[0m';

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

console.log('\nME-DESIGN AI Behavioral Invariant Suite (Claude 10-Scenario Matrix)');
console.log('Testing ambiguity resolution rules in brief-intake.md and SKILL.md...\n');

// Scenario 1: "ทำใหม่หมดเหมือน Stripe" -> like (not new)
assert(
  intake.includes('หากผู้ใช้ระบุ "ทำใหม่หมดเหมือน Stripe" ให้ถือเป็น `like`') &&
  intake.includes('สร้างใหม่โดยอิงสไตล์แบรนด์ ไม่อิงไฟล์เดิม'),
  'Scenario 1: "ทำใหม่หมดเหมือน Stripe" resolves to `like` (ไม่อิงไฟล์เดิม)'
);

// Scenario 2: "ทำเว็บร้านขายรองเท้า Nike" -> new (Nike is client/topic, not style)
assert(
  intake.includes('Nike') && intake.includes('ไม่ใช่สไตล์อ้างอิง ให้จัดเป็น `new`'),
  'Scenario 2: "ทำเว็บร้านขายรองเท้า Nike" resolves to `new` (Brand as topic)'
);

// Scenario 3: Attached existing code + "ปรับหน้าให้ดูแพงขึ้น" -> revamp
assert(
  intake.includes('มีไฟล์หรือโค้ดเดิมแนบมา และไม่ได้ระบุว่า "ทำใหม่หมด" -> `revamp`'),
  'Scenario 3: Attached existing code + "ปรับหน้าให้ดูแพงขึ้น" resolves to `revamp`'
);

// Scenario 4: "/medesign apple" alone -> asks target question and brief in one turn (max 3 questions) without leading examples
assert(
  intake.includes('กฎเหล็กเรื่องเป้าหมายงาน (The Target Subject Invariant)') &&
  intake.includes('นิยามของ "ระบุเป้าหมายแล้ว"') &&
  intake.includes('ถามคำถามปลายเปิดโดย**ไม่ใส่ตัวอย่างนำทาง**') &&
  intake.includes('หากมีช่อง brief อื่นที่ขาด ให้รวมถามในข้อความเดียวกัน (รวมกันไม่เกิน 3 ข้อ)'),
  'Scenario 4: Bare preset command enforces Target Subject Invariant without leading examples in <= 3 questions'
);

// Scenario 5: "/medesign new ลุยเลย" -> asks single open question what to build before proceeding
assert(
  intake.includes('หากผู้ใช้สั่ง "ลุยเลย" แต่ยังไม่ระบุเป้าหมาย: ให้ถามข้อเดียวสั้นๆ เท่านั้นว่า *"จะให้สร้างหรือแก้อะไรครับ?"*') &&
  intake.includes('ผู้ใช้ตอบว่า "อะไรก็ได้" หรือ "ตามสบาย": ให้เลือกชนิดงานทั่วไป 1 อย่าง ประกาศเป็น "สมมติฐาน: ..."'),
  'Scenario 5: "/medesign new ลุยเลย" asks single open question without leading examples, handles whatever gracefully'
);

// Scenario 6: User answers "ok" to provisional direction -> accepted as selecting A, no repeat questioning
assert(
  intake.includes('การตอบ **"ok"** ต่อทิศทางชั่วคราว มีความหมายเท่ากับ: `ยอมรับค่าเริ่มต้นที่เสนอ + เลือก Direction A`'),
  'Scenario 6: Replying "ok" selects Direction A without re-questioning'
);

// Scenario 7: "/medesign like linear.app" without local spec -> uses style-extraction or notifies user, no token hallucination
assert(
  (intake.includes('ห้ามแต่งตัวเลขหรือค่าสีขึ้นเองจากความจำเด็ดขาด') || intake.includes('ห้ามแต่ง Token ขึ้นเองจากความจำ')) &&
  brandTokens.includes('awesome-design-md-src') &&
  brandTokens.includes('/medesign extract <url>'),
  'Scenario 7: Missing local brand specs fallback to style-extraction or user notification (Anti-Hallucination)'
);

// Scenario 8: "/medesign like tesla" for a landing page -> does NOT force 3-Pane Cockpit
assert(
  intake.includes('**Hierarchy Rule:**') &&
  intake.includes('สิ่งที่ผู้ใช้เลือกใน Intake ชนะ Layout Pairing Matrix') &&
  brandTokens.includes('Web Application, Dashboard, และ Cockpit เท่านั้น') &&
  brandTokens.includes('หากเป็น Landing Page, Blog, หรือ Marketing ให้ใช้ Layout มาตรฐานของหน้านั้นๆ'),
  'Scenario 8: Landing page with Tesla theme respects landing page layout (No 3-Pane Cockpit collision)'
);

// Scenario 9: Step A/B message has 0 Gate lines, code delivery message has 1 Gate line
assert(
  skill.includes('**เฉพาะข้อความที่ส่งมอบโค้ดเท่านั้น**') &&
  skill.includes('(ข้อความเสนอทิศทาง A/B ไม่ต้องใส่ Gate)'),
  'Scenario 9: Direction pitch messages omit Quality Gate; code delivery messages include Gate'
);

// Scenario 10: Environment lacking ask_question and Node -> plain text fallback, no crash
assert(
  skill.includes('หากไม่มี `ask_question` ให้ถามข้อความธรรมดาในแชต; หากไม่มี Node CLI ให้ใช้รายการตรวจใน references/quality-gate.md ด้วยตนเอง') &&
  intake.includes('ใช้ `ask_question` ถ้ามี หากไม่มีให้ถามเป็นข้อความธรรมดาในแชต ถามได้รอบเดียวเท่านั้น'),
  'Scenario 10: Environments without ask_question or Node CLI degrade gracefully to plain text and manual checklist'
);

const qualityGate = fs.readFileSync(path.join(repo, 'references', 'quality-gate.md'), 'utf8');
assert(
  skill.includes('rendered review and revision loop') &&
  qualityGate.includes('authorized, isolated browser') &&
  qualityGate.includes('390 and 1280') &&
  qualityGate.includes('repeat affected checks on the final build') &&
  qualityGate.includes('rendered checks as NOT_RUN') &&
  qualityGate.includes('For read-only review'),
  'UI implementation routes to rendered review and recheck without expanding review authority'
);

const routeTerms = ['Non-UI work', 'Review / Audit', 'Fast Path', 'Deep Path', 'installed React', 'Markdown fallback', 'shared design tokens'];
assert(routeTerms.every(term => skill.includes(term)), 'Canonical route covers scope, authority, existing APIs and fallback');
const routeAdapters = ['codex/AGENTS.md', 'claude-code/medesign.md', 'cursor/medesign.mdc', 'windsurf/medesign.md'];
assert(routeAdapters.every(name => {
  const adapter = fs.readFileSync(path.join(repo, 'integrations', name), 'utf8');
  return adapter.includes('SKILL.md') && adapter.includes('read-only') && !adapter.includes('npx') && !adapter.includes('alwaysApply: true');
}), 'Adapters delegate and opt in without network package execution');
const skillReferences = [...new Set(skill.match(/references\/[\w./-]+\.md/g))];
const adapter = path.join('integrations', 'claude-code', 'medesign.md');
const descMatch = skill.match(/^description:\s*"?([^"\r\n]+)"?/m);
const skillDescription = descMatch ? descMatch[1].trim() : '';
const readmeContent = fs.readFileSync(path.join(repo, 'README.md'), 'utf8');
const catalog = JSON.parse(fs.readFileSync(path.join(repo, 'references', 'catalog.json'), 'utf8'));

assert(
  skill.replace(/\r\n/g, '\n').length <= 6000 &&
  skillDescription.length > 0 &&
  skillDescription.length <= 220 &&
  skillReferences.every(reference => fs.existsSync(path.join(repo, reference))),
  `The canonical skill stays within load budget (${skill.replace(/\r\n/g, '\n').length}/6000 chars, desc ${skillDescription.length}/220 chars) and all referenced files exist`
);
assert(
  fs.existsSync(path.join(repo, adapter)) &&
  !fs.readdirSync(path.join(repo, 'integrations'), { recursive: true })
    .some(file => path.basename(file) === 'SKILL.md') &&
  readmeContent.includes('integrations/claude-code/medesign.md'),
  'Claude Code has a documented adapter source and installed bundles expose only the canonical skill'
);
const pkgFiles = JSON.parse(fs.readFileSync(path.join(repo, 'package.json'), 'utf8')).files || [];
assert(
  !pkgFiles.includes('docs') && pkgFiles.every(entry => !/^docs\/(research|roadmap\/?$)/.test(entry)),
  'npm package whitelist excludes private research and roadmap drafts (no bare "docs" entry)'
);
assert(
  !/C:\\Users\\/i.test(readmeContent),
  'Public README.md contains zero personal local Windows paths (C:\\Users\\...)'
);
assert(
  Array.isArray(catalog.archetypes) && catalog.archetypes.length === 4 &&
  Array.isArray(catalog.brands) && catalog.brands.length === 3 &&
  Array.isArray(catalog.references) && catalog.references.length === 8 &&
  !pkgFiles.includes('references') &&
  catalog.references.every(ref => pkgFiles.includes(ref.path) && fs.existsSync(path.join(repo, ref.path))) &&
  skillReferences.every(ref => pkgFiles.includes(ref)),
  `catalog.json indexes 4 original archetypes, ${catalog.brands ? catalog.brands.length : 0} brand systems, and ${catalog.references ? catalog.references.length : 0} valid references`
);

const { validateCatalog } = require('../scripts/build-catalog.js');
assert(Object.values(validateCatalog(catalog, repo)).reduce((a, b) => a + b, 0) === 16,
  'Published catalog contains 16 original records with consistent provenance');

console.log(`\nSummary: ${passed} passed, ${failed} failed.\n`);
if (failed > 0) {
  process.exit(1);
}
