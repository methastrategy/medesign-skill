# ME-DESIGN CLI & Linter Architecture Specification (ADR-001)

สถาปัตยกรรมเครื่องมือ Static Analysis + Browser Verification สำหรับ `medesign-cli` เพื่อการพัฒนาและเผยแพร่เป็น Open-Source บน GitHub และ npm

---

> The architecture below includes historical proposals. The current result floor preserves command names and existing output consumers. Static lint uses pattern and heuristic findings. Exec failures, incomplete evidence and verified failures are reported separately. Q is diagnostic, and an exit status does not establish release or browser readiness.

## Current result compatibility

| Observed consumer | Contract |
| --- | --- |
| CLI lint, melint and direct linter | Text is for humans. JSON and SARIF contain one machine-readable report. Nonzero covers both findings and incomplete evidence; read the verdict and execution state to distinguish them. |
| Static test runner | Preserves completed JSON results, named hard checks, hard failures and the legacy threshold. A missing or contradictory child report is incomplete. |
| SARIF checker and CI | The linter emits a single SARIF 2.1.0 run. The local checker covers selected fields and recorded outcomes. The CI upload and external schema consumers are separate evidence. |
| Legacy Q | qScore and legacyQThreshold remain available for static compatibility. Q is not release or rendered readiness evidence. |
| Local configuration and browser consumers | Explicit config remains unsupported. Browser delegates remain unavailable until verified readiness. |

Later migration should identify and test affected clients, publish a versioned transition, and retain truthful legacy projections during that transition. D3 approval is required before changing the public schema, exit taxonomy, config trust or Q policy.

## 1. Dual-Tier Verification Pipeline

การตรวจคุณภาพ UI/UX ระดับวิศวกรรมต้องแยกชั้นการวิเคราะห์อย่างชัดเจน เพื่อป้องกัน False Positives จากการเดาสไตล์ที่ยังไม่ได้เรนเดอร์:

```mermaid
flowchart TD
    Source["Source Code<br/>(JSX / TSX / CSS / HTML)"] --> Static["Tier 1: Static Analysis Engine<br/>• Babel Parser (@babel/parser)<br/>• PostCSS AST (@postcss)<br/>• Tailwind Utility Extractor"]
    Static --> IR["Unified Design IR<br/>(Intermediate Representation)"]
    IR --> Rules["Rule Engine & Diagnostics<br/>• Semantic State Contract<br/>• Color Dependency Graph<br/>• Grid Order & Anti-AI Tells"]
    
    Rules --> Gate{"Mode Selection"}
    Gate -- "Static Only (--no-browser)" --> Scorer["Q-Score & Governance Engine"]
    Gate -- "Full Audit (Playwright)" --> Browser["Tier 2: Browser Runtime Verification<br/>• Computed Styles & Real Contrast (axe-core)<br/>• Keyboard Focus Ring Visibility<br/>• Layout Bounds & CLS Measurement"]
    Browser --> Scorer

    Scorer --> HardGate{"Hard Invariants Pass?"}
    HardGate -- "No" --> Exit1["Exit Code 1<br/>Hard Failure / Remediation Report"]
    HardGate -- "Yes" --> CheckQ{"Q-Score >= 75?"}
    CheckQ -- "No" --> Exit1
    CheckQ -- "Yes" --> Exit0["Exit Code 0<br/>Proposed static check passed"]
```

---

## 2. Unified Design IR (Intermediate Representation)

ข้อมูลทุกชนิดจาก AST ต่างๆ จะถูก Normalization เข้าสู่โมเดลกลางเดียวกัน:

```typescript
export interface DesignElement {
  id: string;
  source: {
    file: string;
    line?: number;
    column?: number;
  };
  semanticRole?: string;
  tag: string;
  classNames: string[];
  inlineStyles?: Record<string, string>;
  expectedStates?: ('default' | 'hover' | 'pressed' | 'focus-visible' | 'disabled' | 'loading')[];
  rendered?: {
    bounds?: { x: number; y: number; width: number; height: number };
    computedStyles?: Record<string, string>;
    contrastRatio?: number;
    focusVisible?: boolean;
  };
}

export interface Diagnostic {
  ruleId: string;
  category: 'H' | 'I' | 'G' | 'R' | 'V';
  severity: 'error' | 'warning' | 'info';
  confidence: 'high' | 'medium' | 'low';
  hardInvariant: boolean;
  message: string;
  file: string;
  line?: number;
  column?: number;
  remediation?: string;
}
```

---

## 3. The 5-Category Q-Score Formulation

คำนวณคะแนนรวมคุณภาพผ่านสมการถ่วงน้ำหนัก:
$$Q = 0.30H + 0.25I + 0.20G + 0.15R + 0.10V$$

- **$H$ (Hierarchy & Task Saliency - 30%):** จุดโฟกัสสอดคล้องกับ Attention Model (Task-First, Spatial, Alert-First, Reading, F, Z)
- **$I$ (Information Architecture - 25%):** ความครบถ้วนของ State Handling (10-State Machine Matrix), แหล่งข้อมูล และการจัดกลุ่มข้อมูล
- **$G$ (Geometry & Coherence - 20%):** Concentric Border Radius, Hit Target $\ge 44\text{px}$, และ Aspect Ratio ของโมดูล
- **$R$ (Responsive Stability & CLS - 15%):** Reserved Geometry, Stable Data Regions, Breakpoint Flow (CLS $\approx 0$)
- **$V$ (Visual Craft & Anti-Slop - 10%):** การใช้ OKLCH/OKLab, Tinted Neutrals, Zero Em-Dash, Zero Decisionless Uniformity

### Zero-Compromise Gating Policy:
1. หากพบข้อผิดพลาดระดับ **Hard Invariant Failure** (แม้เพียงจุดเดียว) $\longrightarrow$ **Result: FAIL (Exit Code 1)** โดยไม่สนใจว่า $Q$-Score จะได้ 95+ หรือไม่
2. เกณฑ์คะแนน:
   - $90.0 - 100.0$: **PASS** (historical heuristic threshold)
   - $75.0 - 89.9$: **REVIEW REQUIRED** (Candidate ที่ต้องตรวจสอบคำเตือน)
   - $< 75.0$: **FAIL** (ปรับปรุงโครงสร้างก่อนส่งมอบ)

---

## 4. CLI Terminal Summary Card Specification

เมื่อรัน `npx medesign lint [path]` ระบบจะพิมพ์รายงานสรุปผลในรูปแบบ Compact Card:

```text
ME-DESIGN vNext
Design Quality Audit
────────────────────────────────────────

Project       src/
Archetype     Geospatial Situation Awareness (32)
Analysis      Static AST + PostCSS
Ruleset       medesign-standard@1.0.0

QUALITY SCORE
  Hierarchy (H)       94.0 / 100
  Information (I)     88.0 / 100
  Geometry (G)        92.0 / 100
  Responsive (R)      85.0 / 100
  Visual Craft (V)    90.0 / 100

  Q-SCORE             90.6 / 100  [PASS]

HARD INVARIANTS
  PASS  Dual-Theme Contrast (AAA/AA)
  PASS  Keyboard Focus Visibility (:focus-visible)
  PASS  Hit Target Isolation (>= 44px)
  PASS  Reduced Motion Compliance

FINDINGS
  0 hard invariant failures
  0 errors
  2 warnings

  warn   MD204  src/components/Table.tsx:42
         Consider using Named Grid Areas instead of implicit flow.

────────────────────────────────────────
RESULT: PASS (Exit Code: 0)
```

---

## 5. Monorepo & AI Agent Integration Blueprint

### โครงสร้างแพ็กเกจ (pnpm Monorepo):
- `packages/cli`: คำสั่ง CLI, Command Parser, Terminal Reporter (`dist/bin.js`)
- `packages/core`: Unified Design IR, Rule Contracts, Scoring Engine
- `packages/rules-standard`: กฎสากลสำหรับ Web App & Landing Page
- `packages/rules-engineering`: กฎสำหรับ GIS, CAD, Telemetry, HMI ISA-101

### Shared Rule Registry สำหรับ AI Coding Assistants:
- **Claude Code:** `.claude/skills/medesign-audit/SKILL.md`
- **Cursor:** `.cursor/rules/medesign.mdc`
- **Antigravity:** `.agents/skills/medesign/SKILL.md`

## Distribution boundary

The CLI distribution carries the seven executable aliases, catalog, presets, static lint and guarded browser adapters. The source fixture runner and historical comparative materials remain in the source repository. A missing runtime capability reports an explicit incomplete or unsupported state.

The token exporter reads the bundled JSON schema and presets. Existing browser readiness and repair boundaries remain in effect. Token documents in the legacy dtcg format retain their legacy value shapes. The explicit dtcg-2025.10 format writes a bounded typed subset, and every file export requires an output directory and refuses to overwrite.
