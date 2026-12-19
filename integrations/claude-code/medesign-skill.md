---
name: medesign-skill
description: "Design, build, improve, or review frontend UI/UX with Anti-AI-Slop craft, Thai-Latin typography, responsive layout, and deterministic linting."
---

# medesign-skill for Claude Code

Resolve the installed `medesign-skill` skill root and read `SKILL.md` there. Auto-detect user intent:
- **New page / redesign:** Direction-First (A/B) unless the user asks to build immediately.
- **Edit / polish / de-slop / typeset / motion / harden:** Apply directly using the project's existing tokens and component APIs.
- **Review / audit:** Read-only P0–P3 findings.

Always consult `references/anti-slop.md` and run `node <skill-root>/bin/medesign-skill.js lint <file> --format json` when Node is available. Report any missing runtime checks honestly.
