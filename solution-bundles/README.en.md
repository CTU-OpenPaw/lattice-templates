<!--
SPDX-License-Identifier: Apache-2.0
Copyright (C) 2026 CTU-OpenPaw
-->

# Cold-Chain Solution Bundle v3 (`v0.4.2`)

[Tiếng Việt](./README.md) | [English](./README.en.md)

This directory provides **`coldchain-starter-bundle.v3.json`**, a sanitized starter package conforming to the **`latticedx.solution-bundle/v3`** schema for LatticeDX `0.4.2`. It bundles least-privilege `ldx_*` roles, two operational portals (`/p/incidents` and `/p/logistics`), a 3-node DAG workflow, the `dxos-coldchain-ops` AI profile, the `latticeCustomColdLotLogs` custom collection, `routesAndBlocks` using native BlockModels, and DMN/SLA/Incident/Webhook governance rules — with **zero embedded credentials and zero executable JS code**.

## Contents of `coldchain-starter-bundle.v3.json`

| Section | Included Artifacts | Guardrails (`validateSolutionBundle`) |
|---|---|---|
| `metadata` | `schemaVersion: "latticedx.solution-bundle/v3"`, `platformVersion: "0.4.2"`, `organizationId: "org-coldchain-starter"` | Canonical SHA-256 `contentSha256` over the 8-key payload |
| `roles` | `ldx_operator`, `ldx_manager` | Strictly `ldx_*` prefixed, `allowAll: false`, `allowConfigure: false`, explicit resource actions |
| `portals` | `ldx-portal-incidents` (`/p/incidents`), `ldx-portal-logistics` (`/p/logistics`) | UID matches `^ldx-portal-[a-z0-9-]+$`, `authCheck: true` enforced |
| `workflows` | `wf_coldchain_alert_triage` (3-node DAG: trigger → DMN → notify) | Acyclic DAG verified by `validateWorkflowNodesDag` |
| `aiProfiles` | `dxos-coldchain-ops` (`isAdminBuilder: false`) | Explicit `ALLOW` / `ASK` tool permissions, no admin-builder privileges |
| `customCollections` | `latticeCustomColdLotLogs` (with `belongsTo` relation to `latticeOrders`) | Collection name matches `latticeCustom*`, validated field types |
| `connectors` | `coldchain_orion_ld_broker` (`requiresSecretConfig: true`, `enabled: false`) | Zero encrypted connector credentials; sanitized for GitOps sharing |
| `routesAndBlocks` | 4 hierarchical routes + 6 `flowModels` (`GridModel`, `DxosWebGisBlockModel`, `DxosKpiMetricBlockModel`, `DxosKanbanScheduleBlockModel`, `DxosWmsOpsBlockModel`) | Allowlisted `ALLOWED_FLOW_MODEL_USES` only; zero `jsCode` or XSS payloads |
| `governance` | `cold_chain_approval_v1` DMN table, 2 SLA policies, `RULE-COLDCHAIN-MKT-HI` incident rule, 1 sample HTTPS webhook (`active: false`) | SSRF-compliant HTTPS webhook target URL (valid in both dev and production modes) |

## Canonical `metadata.contentSha256` Verification

`exportSolutionBundle()` in `plugins/nocobase/plugin-dxos-studio/src/server/solution-bundle.js` computes `contentSha256` as the SHA-256 digest of `JSON.stringify` over the 8 payload keys in exact order:

```js
const payload = {
  roles,
  portals,
  workflows,
  aiProfiles,
  customCollections,
  connectors,
  routesAndBlocks,
  governance,
};
const sha256 = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
```

## Import Workflow (Dry-Run & Apply)

1. Open **DX-OS Control Studio → GitOps / Solution Bundle v3** (or invoke `dxosBundle:previewImport`).
2. Upload [`coldchain-starter-bundle.v3.json`](./coldchain-starter-bundle.v3.json) to inspect the dry-run diff before committing changes.
3. After import, configure live connector credentials for `coldchain_orion_ld_broker` and enable the webhook subscription when ready.

> **License**: Apache-2.0 — Part of [CTU-OpenPaw/lattice-templates](https://github.com/CTU-OpenPaw/lattice-templates).
