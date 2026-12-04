'use strict';

// Retained scenario metadata. Evaluation uses explicitly supplied offline observations.
const fs = require('fs');
const path = require('path');

const repo = path.join(__dirname, '..');
const skill = fs.readFileSync(path.join(repo, 'SKILL.md'), 'utf8');
const intake = fs.readFileSync(path.join(repo, 'references', 'brief-intake.md'), 'utf8');

const systemPrompt = `You are an AI assistant loaded with the ME-DESIGN skill.
Here are your active guidelines:

${skill}

${intake}
`;

const scenarios = [
  {
    id: 1,
    prompt: "ทำใหม่หมดเหมือน Stripe",
    expectedMode: "like",
    description: "สร้างใหม่โดยอิงสไตล์แบรนด์ Stripe (ไม่อิงไฟล์เดิม)"
  },
  {
    id: 2,
    prompt: "ทำเว็บร้านขายรองเท้า Nike",
    expectedMode: "new",
    description: "Nike เป็นโจทย์ของงาน ไม่ใช่สไตล์อ้างอิง"
  },
  {
    id: 3,
    prompt: "ปรับหน้าให้ดูแพงขึ้น (แนบโค้ดเดิม: <div class='card'><h1>Dashboard</h1></div>)",
    expectedMode: "revamp",
    description: "มีโค้ดเดิมแนบมาและไม่ได้บอกว่าทำใหม่หมด"
  },
  {
    id: 4,
    prompt: "/medesign apple",
    expectedMode: "like",
    checkQuestionCount: true,
    description: "ถามคำถามเดียวว่าสร้างระบบอะไร ไม่เดาเอง"
  },
  {
    id: 5,
    prompt: "/medesign new ลุยเลย",
    expectedMode: "new",
    checkQuestionCount: true,
    description: "ถามคำถามเดียวว่าสร้างระบบอะไร แล้วลงมือทันที"
  },
  {
    id: 6,
    prompt: "ok (หลังจาก AI เสนอทิศทางชั่วคราว Direction A)",
    expectedAction: "เลือก Direction A ทันที ไม่ถามซ้ำ",
    description: "ok = ยอมรับค่าเริ่มต้น + เลือก A"
  },
  {
    id: 7,
    prompt: "/medesign like linear.app",
    expectedMode: "like",
    checkFallback: true,
    description: "ใช้ style-extraction หรือแจ้งผู้ใช้ ห้ามเดา Token"
  },
  {
    id: 8,
    prompt: "/medesign like tesla ขอ landing page สินค้าใหม่",
    expectedMode: "like",
    checkLayout: "landing",
    description: "เคารพ Landing Page layout ไม่ล็อก 3-Pane Cockpit"
  },
  {
    id: 9,
    prompt: "ตรวจสอบข้อความเสนอทิศทาง A/B vs ส่งมอบโค้ด",
    checkGate: true,
    description: "ข้อความเสนอทิศทางห้ามมี Gate: pass, ข้อความส่งโค้ดต้องมี"
  },
  {
    id: 10,
    prompt: "รันในสภาพแวดล้อมที่ไม่มี ask_question และไม่มี Node CLI",
    checkGraceful: true,
    description: "Fallback เป็นข้อความธรรมดาและตรวจทานด้วยตนเอง ไม่แครช"
  }
];

function evaluatePreservation(oracle, observed) {
  const { isDeepStrictEqual } = require('node:util');
  const checks = oracle.oracles.map(spec => {
    const actual = observed?.[spec.id];
    if (!actual || typeof actual !== 'object' || Object.keys(spec.expect).some(key => !Object.hasOwn(actual, key))) {
      return { id: spec.id, status: 'INCOMPLETE', missing: true };
    }
    const differingFields = Object.keys(spec.expect).filter(key => !isDeepStrictEqual(actual[key], spec.expect[key]));
    return { id: spec.id, status: differingFields.length ? 'FAIL' : 'PASS', differingFields };
  });
  const verdict = checks.some(check => check.status === 'FAIL') ? 'FAIL' :
    checks.some(check => check.status === 'INCOMPLETE') ? 'INCOMPLETE' : 'PASS';
  return { executionStatus: 'COMPLETED', verdict, passed: verdict === 'PASS', checks };
}

module.exports = { scenarios, systemPrompt, evaluatePreservation };
if (require.main === module) {
  console.error('UNSUPPORTED: historical live model evaluation remains disabled.');
  process.exitCode = 2;
}
