# medesign-skill for Windsurf

Follow the canonical `SKILL.md` and `references/anti-slop.md`:
- Auto-detect intent (`Direction-First A/B` for new pages/redesigns; direct execution for targeted edits, `de-slop`, `polish`, `typeset`, `motion`, `harden`; read-only for audits).
- Reuse project `DESIGN.md`, tokens, and installed component libraries.
- Verify UI changes with `node <skill-root>/bin/medesign-skill.js lint <file> --format json` (`lint`, `audit`, `doctor`).
