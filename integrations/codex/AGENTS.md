# medesign-skill for Codex

Use the installed `medesign-skill` `SKILL.md` as the canonical workflow:
- Infer route automatically (`Direction-First A/B` for new UI/redesign, direct execution for edits/polish/de-slop, read-only for audit).
- Load `references/anti-slop.md` and the relevant core references (`references/*.md`).
- Reuse the project's own `DESIGN.md`, tokens, and component APIs.
- Verify modified HTML/CSS/JSX with `node <skill-root>/bin/medesign-skill.js lint <file> --format json` (`lint`, `audit`, `doctor`).
