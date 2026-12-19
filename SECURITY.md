# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.7.x   | :white_check_mark: |
| 1.6.x   | :white_check_mark: |
| < 1.6.0 | :x:                |

## Local configuration boundary

Static lint uses built-in defaults. The CLI does not discover or execute medesign.config.js from a project or the installed package. Explicit --config requests fail before opening the config. The retained JavaScript file serves as a reference for a future data-only migration.

## Browser execution boundary

Ordinary audit and snapshot commands and browser-mode tests deny execution before target access, startup, output or CDP. An explicitly provisioned Linux readiness session accepts only the pinned fixture and Chromium binary, checks its isolation, verifies Chromium sandbox status before rendering, and controls the owned process over inherited pipes. The sandbox, deadlines and cleanup must succeed before observations or the snapshot are emitted.

## Optional provider and asset boundary

Live logo, icon and CIP provider generation returns UNSUPPORTED before credential, input or output access. Local discovery remains available. The offline fixture transport requires explicit approval and a fixed dummy credential, restricts origins and addresses, bounds redirects and response reads, and publishes inert SVG into an approved scratch directory. Local CIP rendering has bounded PNG inputs and exclusive output.

## Reporting a Vulnerability

We take the security of medesign-skill seriously. If you believe you have found a security vulnerability in medesign-skill, please report it responsibly.

### How to Report

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report security vulnerabilities via GitHub's Private Vulnerability Reporting:
1. Navigate to the [Security Advisories](https://github.com/methastrategy/medesign-skill/security/advisories) tab of this repository.
2. Click **Report a vulnerability**.
3. Fill in the details of the issue, including steps to reproduce, impact, and any potential remediation.

### Response Timeline

- **Initial Response:** Within 48 hours of receipt.
- **Triage & Assessment:** Within 7 business days.
- **Fix & Disclosure:** Coordinated release once a patch is tested and verified.

Thank you for helping keep medesign-skill and its community secure.
