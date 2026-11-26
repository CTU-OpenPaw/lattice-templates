<!--
SPDX-License-Identifier: Apache-2.0
Copyright (C) 2026 CTU-OpenPaw
-->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/banner-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/banner-light.svg" />
    <img src="./assets/banner-light.svg" alt="CTU-OpenPaw / lattice-templates (v0.4.2)" width="100%" />
  </picture>
</p>

<p align="center">
  <a href="./README.md">Tiếng Việt</a> | <strong>English</strong>
</p>

<p align="center">
  <a href="https://github.com/CTU-OpenPaw/lattice-templates/actions/workflows/validate.yml"><img src="https://github.com/CTU-OpenPaw/lattice-templates/actions/workflows/validate.yml/badge.svg" alt="Validate Templates" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-44403C.svg?style=flat-square" alt="License: Apache-2.0" /></a>
  <a href="https://github.com/CTU-OpenPaw/lattice-dx"><img src="https://img.shields.io/badge/LatticeDX-0.4.2-D94E1F.svg?style=flat-square" alt="LatticeDX: 0.4.2" /></a>
</p>

<p align="center">
  <a href="https://github.com/CTU-OpenPaw/lattice-dx">Core Platform</a> ·
  <a href="https://ctu-openpaw.github.io/lattice-docs/en/">Documentation</a> ·
  <a href="#template-catalog">Catalog</a> ·
  <a href="#validation-and-studio-import">Validation CLI</a> ·
  <a href="./CONTRIBUTING.md">Contributing</a>
</p>

---

**`CTU-OpenPaw/lattice-templates`** is the official `Apache-2.0` template catalog for **LatticeDX `0.4.2`**, shipping `43` validated JSON artifacts across six categories from LatticeFlow v2 DAG blueprints to `latticedx.solution-bundle/v3` GitOps packages. Every artifact adheres to Pure-OSI licensing, contains zero real secrets or PII (using synthetic identifiers and RFC 2606 domains `.example.com` and `.example.org` only), and locks pre-major platform metadata at `0.4.2`.

## Solution Bundle v3 GitOps Lifecycle

Templates pass the zero-dependency static validator (`scripts/validate-templates.mjs`) before entering **LatticeDX Control Studio** through dry-run diff previews, `latticeUiSnapshots` checkpoints, and optional synchronization to an external `n8n` runtime.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/solution-bundle-gitops-dark.webp" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/solution-bundle-gitops-light.webp" />
    <img src="./assets/solution-bundle-gitops-light.webp" alt="Solution Bundle v3 GitOps Lifecycle from lattice-templates into LatticeDX Control Studio" width="100%" />
  </picture>
</p>

See the full schema specification and rollback contract in the [Solution Bundles v3 documentation](https://ctu-openpaw.github.io/lattice-docs/en/studio/solution-bundles).

## Template Catalog

| Category | Count | LatticeDX `0.4.2` Integration Contract | Documentation |
| :--- | :---: | :--- | :--- |
| [`latticeflow-blueprints/`](./latticeflow-blueprints/) | `8` | DAG JSON v2 (`schemaVersion: 2`) targeting the 24 native LatticeFlow node types (`saveDraft` / `publishRule`) | [Tiếng Việt](./latticeflow-blueprints/README.md) · [English](./latticeflow-blueprints/README.en.md) |
| [`n8n-workflows/`](./n8n-workflows/) | `10` | `5` `dxos-*.json` orchestrators and `5` domain flows for stock `n8nio/n8n:2.48.1` (`active: false`, zero credential IDs) | [Tiếng Việt](./n8n-workflows/README.md) · [English](./n8n-workflows/README.en.md) |
| [`dmn-tables/`](./dmn-tables/) | `3` + `1` suite | FEEL decision tables (`FIRST` hit policy) for cold-chain approval, CMMS routing, and settlement + `12` test cases | [Tiếng Việt](./dmn-tables/README.md) · [English](./dmn-tables/README.en.md) |
| [`business-packs/`](./business-packs/) | `16` | Business packs, manifests, workflow templates, App Builder suites, and domain solutions | [Tiếng Việt](./business-packs/README.md) · [English](./business-packs/README.en.md) |
| [`public-forms/`](./public-forms/) | `4` | Zero-PII `/v/form/:slug` intake definitions with `_hp_website` honeypot and per-minute rate limits | [Tiếng Việt](./public-forms/README.md) · [English](./public-forms/README.en.md) |
| [`solution-bundles/`](./solution-bundles/) | `1` | GitOps `latticedx.solution-bundle/v3` starter package with deterministic `metadata.contentSha256` | [Tiếng Việt](./solution-bundles/README.md) · [English](./solution-bundles/README.en.md) |

### File Index by Category

| Category | Included JSON Artifacts |
| :--- | :--- |
| `latticeflow-blueprints/` (`8`) | `coldchain-emergency.json`, `coldchain-partner-settlement.json`, `enterprise-n8n-compliance.json`, `mkt-quarantine.json`, `partner-webhook-sync.json`, `procurement-hitl-approval.json`, `scheduled-ai-digest.json`, `sla-escalation.json` |
| `n8n-workflows/` (`10`) | `dxos-coldchain-alert-orchestrator.json`, `dxos-enterprise-compliance-orchestrator.json`, `dxos-enterprise-error-handler.json`, `dxos-epod-partner-sync.json`, `dxos-external-app-inbound-callback.json`, `logistics-order-webhook.json`, `uc1-handover-sample.json`, `uc1-handover.json`, `uc1-intake.json`, `uc2-observation-review.json` |
| `dmn-tables/` (`4`) | `cold_chain_approval_v1.json`, `cmms_priority_routing_v1.json`, `coldchain_settlement_policy_v1.json`, `sample-evaluations.json` (`12` evaluation cases) |
| `business-packs/` (`16`) | `packs/` (`cmms-maintenance.json`, `coldchain-partner-settlement.json`); `manifests/` (`logistics.json`, `incident.json`, `purchasing.json`, `work.json`, `workflow-bundle.json`); `workflow-templates/` (`procurement.json`, `logistics-5step.json`, `incident-uc2.json`, `internal-service.json`); `app-builder-suites/` (`clinic-suite.json`, `b2b-crm-suite.json`, `internal-itsm-suite.json`); `solutions/` (`incident-module.json`, `asset-review.json`) |
| `public-forms/` (`4`) | `partner-intake.json`, `coldchain-incident-report.json`, `customer-service-ticket.json`, `order-inquiry.json` |
| `solution-bundles/` (`1`) | [`coldchain-starter-bundle.v3.json`](./solution-bundles/coldchain-starter-bundle.v3.json) — Defines `ldx_operator` and `ldx_manager` roles, two portals (`/p/incidents`, `/p/logistics`), `latticeCustomColdLotLogs` custom collection, DMN/SLA policies, and canonical `metadata.contentSha256` |

## Validation and Studio Import

### Zero-Dependency CLI Validation

[`scripts/validate-templates.mjs`](./scripts/validate-templates.mjs) runs on **Node.js 24** (`>=24 <25`) using the standard library alone:

```sh
git clone https://github.com/CTU-OpenPaw/lattice-templates.git
cd lattice-templates
node --check scripts/validate-templates.mjs
npm run validate
```

The validator checks four invariants across every commit:
1. Presence and validity of all nine OSS governance files (`LICENSE`, `NOTICE`, `COPYRIGHT.txt`, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `SECURITY.md`, `README.md`, `README.en.md`, `.gitignore`) and `package.json` (`0.4.2`, `Apache-2.0`, zero external dependencies).
2. `CTU-OpenPaw` and `SPDX-License-Identifier: Apache-2.0` headers on all `.mjs`, `.yml`, and `.yaml` files.
3. JSON syntax and category schemas (LatticeFlow v2 DAG nodes and edges, single-object n8n workflows with `active: false` and no exported `credentials.*.id`, DMN hit policies and FEEL operators, Public Form allowlists and honeypots, and Solution Bundle v3 `contentSha256` plus full-tree XSS and custom-code scanning).
4. Repository-wide scans blocking secrets, non-example email addresses, pre-major `< 1.x` version violations, and non-OSI references.

### Importing Solution Bundle v3 via Control Studio API

`dxosStudio` exposes four GitOps lifecycle endpoints: `dxosStudio:solutionBundleExport`, `dxosStudio:solutionBundleDiff`, `dxosStudio:solutionBundleImport` (defaulting to `dryRun: true`), and `dxosStudio:solutionBundleRollback` (restoring from `latticeUiSnapshots` under `portalSlug: '__gitops_bundle__'`).

```sh
# 1. Preview structural diff without writing database state
curl -X POST https://dx.example.com/api/dxosStudio:solutionBundleDiff \
  -H "Authorization: Bearer <DXOS_API_TOKEN>" \
  -H "Content-Type: application/json" \
  -d "{\"bundle\": $(cat solution-bundles/coldchain-starter-bundle.v3.json)}"

# 2. Apply the verified bundle after reviewing the diff
curl -X POST https://dx.example.com/api/dxosStudio:solutionBundleImport \
  -H "Authorization: Bearer <DXOS_API_TOKEN>" \
  -H "Content-Type: application/json" \
  -d "{\"dryRun\": false, \"bundle\": $(cat solution-bundles/coldchain-starter-bundle.v3.json)}"
```

`metadata.contentSha256` is computed as the SHA-256 hex digest of `JSON.stringify` over the eight top-level payload keys in exact order: `roles`, `portals`, `workflows`, `aiProfiles`, `customCollections`, `connectors`, `routesAndBlocks`, and `governance`.

## CTU-OpenPaw Ecosystem

| Repository | Role | Link |
| :--- | :--- | :--- |
| **Core Platform** | LatticeDX `0.4.2` monorepo (7 Apache-2.0 NocoBase plugins, API, Workers, Compose) | [CTU-OpenPaw/lattice-dx](https://github.com/CTU-OpenPaw/lattice-dx) |
| **Documentation** | Bilingual VitePress technical documentation portal | [ctu-openpaw.github.io/lattice-docs](https://ctu-openpaw.github.io/lattice-docs/en/) |
| **Templates** | Blueprints, n8n workflows, DMN tables, business packs, public forms, and Solution Bundle v3 | [CTU-OpenPaw/lattice-templates](https://github.com/CTU-OpenPaw/lattice-templates) |
| **Organization** | CTU-OpenPaw organization profile and community governance | [CTU-OpenPaw/.github](https://github.com/CTU-OpenPaw/.github) |

## License and Attribution Boundary

- All templates, scripts, and documentation in `CTU-OpenPaw/lattice-templates` are licensed under **[Apache-2.0](./LICENSE)** (`Copyright (C) 2026 CTU-OpenPaw`).
- When imported into LatticeDX, the external `nocobase/nocobase:2.2.50` host container remains outside this repository and preserves NocoBase Clause 5.2 UI attribution (*Powered by NocoBase*, `v2.2.50`, `https://www.nocobase.com`, *License settings*). See [`NOTICE`](./NOTICE) and [`COPYRIGHT.txt`](./COPYRIGHT.txt) for details.
