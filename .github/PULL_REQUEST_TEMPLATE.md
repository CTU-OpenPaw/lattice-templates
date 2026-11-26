## Summary / Tóm tắt thay đổi

<!-- Describe the templates added or updated, target LatticeDX v0.4.2 module, and sanitization checks performed. -->

Related issue / Issue liên quan: Fixes # <!-- or Refs # -->

## Template Category / Danh mục Template

- [ ] `latticeflow-blueprints/` — LatticeFlow v2 DAG JSON blueprint
- [ ] `n8n-workflows/` — Sanitized stock `n8n` integration workflow (`active: false`)
- [ ] `dmn-tables/` — DMN decision table or `sample-evaluations.json` case
- [ ] `business-packs/` — Business Pack, manifest, workflow template, or App Builder suite
- [ ] `public-forms/` — Zero-PII public intake form template
- [ ] `solution-bundles/` — `latticedx.solution-bundle/v3` starter package
- [ ] `scripts/` / `.github/` / Docs — Validator, CI workflow, or bilingual documentation

## Pure-OSI Apache-2.0 & Security Checklist

- [ ] `node --check scripts/validate-templates.mjs` and `npm run validate` pass locally with `0` errors
- [ ] Zero secrets, API keys, tokens, `.env`, or exported n8n `credentials.<type>.id` fields
- [ ] Zero real PII (only synthetic IDs and `.example.com` / `.example.org` / `.local` domains)
- [ ] Zero unsafe custom code keys (`jsCode`, `customScript`, `innerHTML`, etc.) or XSS payloads
- [ ] Strict pre-major (`0.4.2`, `< 1.x`) version lock respected across manifests and bundle metadata
- [ ] Pure-OSI `Apache-2.0` compliance & 6-line CTU-OpenPaw SPDX headers on `.mjs` / `.yml` / `.yaml` files
- [ ] Canonical `metadata.contentSha256` updated if modifying a `solution-bundles/*.json` file
- [ ] Bilingual `README.md` (VI) & `README.en.md` (EN) updated if adding or renaming templates

## Verification / Kiểm chứng

<!-- Paste concise output of `npm run validate` below. -->

- [ ] `node --check scripts/validate-templates.mjs`
- [ ] `npm run validate`
