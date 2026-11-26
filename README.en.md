[Tiếng Việt](./README.md) | **English**

<div align="center">

# LatticeDX Community Templates & Blueprints (`v0.4.2`)

**Official Pure-OSI `Apache-2.0` template catalog for the LatticeDX Open Digital Enterprise Platform**

[![Validate Templates](https://github.com/CTU-OpenPaw/lattice-templates/actions/workflows/validate.yml/badge.svg)](https://github.com/CTU-OpenPaw/lattice-templates/actions/workflows/validate.yml)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](./LICENSE)
[![Platform: LatticeDX v0.4.2](https://img.shields.io/badge/LatticeDX-v0.4.2-orange.svg)](https://github.com/CTU-OpenPaw/lattice-dx)
[![Pure-OSI: Verified](https://img.shields.io/badge/Pure--OSI-Zero%20Secrets%20%7C%20Zero%20PII-success.svg)](./SECURITY.md)
[![Node.js: 24](https://img.shields.io/badge/Node.js-%3E%3D24%20%3C25-339933.svg)](./package.json)

[Core Platform (`lattice-dx`)](https://github.com/CTU-OpenPaw/lattice-dx) · [Docs Portal (`lattice-docs`)](https://ctu-openpaw.github.io/lattice-docs/en/) · [Organization (`CTU-OpenPaw`)](https://github.com/CTU-OpenPaw) · [Contributing](./CONTRIBUTING.md)

</div>

---

## 1. Overview

**`CTU-OpenPaw/lattice-templates`** provides production-aligned automation blueprints, DMN decision tables, domain business packs, public intake forms, and GitOps Solution Bundles ready to import into **LatticeDX `v0.4.2`**.

Every artifact in this repository is strictly verified and sanitized:
- **100% Pure-OSI `Apache-2.0`**: Zero non-OSI / Business Source dependencies, zero `upstream/nocobase` or `.gitmodules`, and zero external npm dependencies in the validator.
- **Zero Secrets & Zero Real PII**: No real passwords, API keys, tokens, private keys, or exported n8n `credentials.<type>.id` values; sample payloads use synthetic identifiers and RFC 2606 domains (`.example.com`, `.example.org`).
- **Pre-Major `0.4.2` Version Lock**: All manifests, package metadata, and bundle descriptors are locked at `0.4.2` (`< 1.x`).

```mermaid
flowchart LR
    Repo["CTU-OpenPaw/lattice-templates<br/>(Apache-2.0, v0.4.2)"] --> CI["GitHub Actions CI<br/>validate-templates.mjs"]
    Repo --> LF["latticeflow-blueprints/<br/>(8 DAG v2 Blueprints)"]
    Repo --> N8N["n8n-workflows/<br/>(10 Workflows, active: false)"]
    Repo --> DMN["dmn-tables/<br/>(3 DMN Tables + 12 Cases)"]
    Repo --> BP["business-packs/<br/>(16 Packs, Manifests & Suites)"]
    Repo --> PF["public-forms/<br/>(4 Zero-PII Forms)"]
    Repo --> SB["solution-bundles/<br/>(1 Bundle v3 + SHA-256)"]

    LF -->|dxosAutomations:saveDraft/publishRule| Studio["LatticeDX Control Studio<br/>& LatticeFlow v2"]
    DMN -->|dxosDmn:saveTable| Studio
    BP -->|dxosBuilder:installBusinessPack| Studio
    PF -->|dxosForms:save| Studio
    SB -->|dxosStudio:importSolutionBundle| Studio
    N8N -->|dxosN8n:createWorkflow| ExtN8N["External n8n 2.48.1<br/>(Optional Integration)"]
```

---

## 2. Template Catalog (`43` Curated JSON Artifacts Across 6 Categories)

| Category | Count | Purpose & LatticeDX `v0.4.2` Integration | Documentation |
| --- | --- | --- | --- |
| [`latticeflow-blueprints/`](./latticeflow-blueprints/) | **8** blueprints | LatticeFlow v2 DAG JSON (`schemaVersion: 2`) compatible with the 24 native v2 node types (`saveDraft` / `publishRule`) | [Tiếng Việt](./latticeflow-blueprints/README.md) · [English](./latticeflow-blueprints/README.en.md) |
| [`n8n-workflows/`](./n8n-workflows/) | **10** workflows | `5` flagship `dxos-*.json` + `5` domain flows for stock `n8nio/n8n:2.48.1` (`active: false`, zero credential IDs) | [Tiếng Việt](./n8n-workflows/README.md) · [English](./n8n-workflows/README.en.md) |
| [`dmn-tables/`](./dmn-tables/) | **3** DMN tables + **1** test suite | `FIRST`-policy DMN tables for cold-chain approval, CMMS priority routing, and partner settlement + 12 evaluation cases | [Tiếng Việt](./dmn-tables/README.md) · [English](./dmn-tables/README.en.md) |
| [`business-packs/`](./business-packs/) | **16** JSON files | Business Packs (`cmms-maintenance`, `coldchain-partner-settlement`), manifests, workflow templates, App Builder suites & solutions | [Tiếng Việt](./business-packs/README.md) · [English](./business-packs/README.en.md) |
| [`public-forms/`](./public-forms/) | **4** forms | Zero-PII `/v/form/:slug` intake templates with `_hp_website` honeypot and per-minute rate limits | [Tiếng Việt](./public-forms/README.md) · [English](./public-forms/README.en.md) |
| [`solution-bundles/`](./solution-bundles/) | **1** v3 bundle | GitOps `latticedx.solution-bundle/v3` starter package with deterministic `metadata.contentSha256` | [Tiếng Việt](./solution-bundles/README.md) · [English](./solution-bundles/README.en.md) |

### Quick Index by Category

#### `latticeflow-blueprints/` (`8` DAG v2 Blueprints)
- `coldchain-emergency.json` · `coldchain-partner-settlement.json` · `enterprise-n8n-compliance.json` · `mkt-quarantine.json` · `partner-webhook-sync.json` · `procurement-hitl-approval.json` · `scheduled-ai-digest.json` · `sla-escalation.json`

#### `n8n-workflows/` (`10` Sanitized Workflows)
- **Flagship `dxos-*`:** `dxos-coldchain-alert-orchestrator.json`, `dxos-enterprise-compliance-orchestrator.json`, `dxos-enterprise-error-handler.json`, `dxos-epod-partner-sync.json`, `dxos-external-app-inbound-callback.json`
- **Domain:** `logistics-order-webhook.json`, `uc1-handover-sample.json`, `uc1-handover.json`, `uc1-intake.json`, `uc2-observation-review.json`

#### `dmn-tables/` (`3` DMN Tables + `sample-evaluations.json`)
- `cold_chain_approval_v1.json` · `cmms_priority_routing_v1.json` · `coldchain_settlement_policy_v1.json` · `sample-evaluations.json` (`12` test cases)

#### `business-packs/` (`16` JSON across 5 sub-areas)
- **Packs (`2`):** `packs/cmms-maintenance.json`, `packs/coldchain-partner-settlement.json`
- **Manifests (`5`):** `manifests/logistics.json`, `manifests/incident.json`, `manifests/purchasing.json`, `manifests/work.json`, `manifests/workflow-bundle.json`
- **Workflow Templates (`4`):** `workflow-templates/procurement.json`, `workflow-templates/logistics-5step.json`, `workflow-templates/incident-uc2.json`, `workflow-templates/internal-service.json`
- **App Builder Suites (`3`):** `app-builder-suites/clinic-suite.json`, `app-builder-suites/b2b-crm-suite.json`, `app-builder-suites/internal-itsm-suite.json`
- **Solutions (`2`):** `solutions/incident-module.json`, `solutions/asset-review.json`

#### `public-forms/` (`4` Zero-PII Public Forms)
- `partner-intake.json` · `coldchain-incident-report.json` · `customer-service-ticket.json` · `order-inquiry.json`

#### `solution-bundles/` (`1` Solution Bundle v3 Starter)
- [`coldchain-starter-bundle.v3.json`](./solution-bundles/coldchain-starter-bundle.v3.json) — Starter bundle conforming to `latticedx.solution-bundle/v3` (`platformVersion: "0.4.2"`), defining least-privilege `ldx_manager` & `ldx_operator` roles, 2 portals (`/p/incidents`, `/p/logistics`), `latticeCustomColdExcursions` collection, DMN/SLA/incident governance rules, and verified canonical `metadata.contentSha256`.

---

## 3. Automated Validation & CI (`validate-templates.mjs`)

This repository ships with a zero-dependency validator ([`scripts/validate-templates.mjs`](./scripts/validate-templates.mjs)) targeting **Node.js 24**:

```sh
git clone https://github.com/CTU-OpenPaw/lattice-templates.git
cd lattice-templates
node --check scripts/validate-templates.mjs
npm run validate
```

The validator enforces:
1. Presence and validity of all 9 OSS governance files (`LICENSE`, `NOTICE`, `COPYRIGHT.txt`, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `SECURITY.md`, `README.md`, `README.en.md`, `.gitignore`) and `package.json` (`0.4.2`, `Apache-2.0`, zero external dependencies).
2. `CTU-OpenPaw` + `SPDX-License-Identifier: Apache-2.0` headers across all `.mjs`, `.yml`, and `.yaml` files.
3. Strict JSON syntax and category-specific schemas (LatticeFlow v2 DAG nodes/edges, top-level n8n workflow objects with `active: false` and zero exported `credentials.*.id`, DMN hit policies/operators, Public Form allowlists/honeypots, and Solution Bundle v3 `contentSha256` + RBAC + full-object XSS/custom-code scanning).
4. Repository-wide scanning for secrets, non-example PII emails, pre-major `< 1.x` version locks, and non-OSI references.

---

## 4. CTU-OpenPaw Ecosystem

| Repository | Role | Link |
| --- | --- | --- |
| **Core Platform** | LatticeDX `v0.4.2` monorepo (7 Apache-2.0 NocoBase plugins, API, Workers, Compose) | [CTU-OpenPaw/lattice-dx](https://github.com/CTU-OpenPaw/lattice-dx) |
| **Documentation** | Official bilingual VitePress documentation portal | [ctu-openpaw.github.io/lattice-docs](https://ctu-openpaw.github.io/lattice-docs/en/) |
| **Templates** | Blueprints, n8n workflows, DMN tables, business packs, public forms & Solution Bundle v3 | [CTU-OpenPaw/lattice-templates](https://github.com/CTU-OpenPaw/lattice-templates) |
| **Organization** | CTU-OpenPaw organization profile & community guidelines | [CTU-OpenPaw/.github](https://github.com/CTU-OpenPaw/.github) |

---

## 5. License & Attribution Boundary

- All templates, scripts, and documentation in `CTU-OpenPaw/lattice-templates` are licensed under **[Apache-2.0](./LICENSE)** (`Copyright (C) 2026 CTU-OpenPaw`).
- When imported into LatticeDX, the external `nocobase/nocobase:2.2.50` host container remains outside this repository and preserves NocoBase Clause 5.2 UI attribution (*Powered by NocoBase*, `v2.2.50`, `https://www.nocobase.com`, *License settings*). See [`NOTICE`](./NOTICE) and [`COPYRIGHT.txt`](./COPYRIGHT.txt) for full details.
