# Security Policy / Chính sách Bảo mật

## 1. Supported Versions / Phiên bản được hỗ trợ

| Version / Branch | Support Status |
| --- | --- |
| `0.4.x` (`main` on `CTU-OpenPaw/lattice-templates`) | Active security fixes & template validation updates |

## 2. Template Sanitization & Zero-Secret Policy

All templates published in `CTU-OpenPaw/lattice-templates` are public community artifacts and **must** adhere to strict sanitization rules enforced by `scripts/validate-templates.mjs`:

- **Zero real credentials or exported IDs:** Never commit real passwords, API keys, `ldx_pat_*` tokens, `whsec_*` secrets, private keys, or exported n8n `credentials.<type>.id` identifiers.
- **Zero real PII:** Use synthetic identifiers (`ORD-CC-001`, `CLM-CC-001`, `org-example`) and RFC 2606 reserved domains (`.example.com`, `.example.org`) in sample payloads.
- **Zero unsafe scripts or XSS:** Templates and `latticedx.solution-bundle/v3` payloads must not embed inline script keys (`jsCode`, `customScript`, `evalCode`, `innerHTML`) or `javascript:` URIs.
- **Least-privilege RBAC & public forms:** Solution bundles must only declare scoped `ldx_*` roles (`allowAll: false`, `allowConfigure: false`), and public form templates must stay within allowlisted collections with honeypot and rate-limit protections.

## 3. Reporting a Vulnerability / Quy trình báo cáo lỗ hổng

- **Do not** open public GitHub Issues or Pull Requests for security vulnerabilities, exposed secrets, or unsafe template payloads.
- Please report security issues privately via **GitHub Security Advisories**:
  - Repository advisories: **https://github.com/CTU-OpenPaw/lattice-templates/security/advisories/new**
  - Core platform advisories: **https://github.com/CTU-OpenPaw/lattice-dx/security/advisories/new**
- Include the affected template path, minimal reproduction steps, and potential security impact so maintainers can triage and ship a fix promptly.
