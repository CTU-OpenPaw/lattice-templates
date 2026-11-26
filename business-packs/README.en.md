[Tiếng Việt](./README.md) | **English**

# Business Packs, Manifests & App Builder Suites (`business-packs/`)

This directory contains **1-Click Installable Business Packs**, **Core Domain Manifests**, **Poka-yoke Workflow Templates**, **App Builder 2.0 Quick-Start Suites**, and **Reference Enterprise Modules** extracted directly from the open-source **LatticeDX `v0.4.2`** platform (`Apache-2.0`).

All artifacts are sanitized (Zero PII, RFC 2606 `.example.com` sample emails, neutral sample IDs `WO-CC-001`, `CLM-CC-001`, `LOT-MKT-001`), strictly version-locked to **`0.4.2`**, and 100% Pure-OSI `Apache-2.0` compliant.

---

## Directory Layout (16 JSON Artifacts + Bilingual Documentation)

| Subfolder | Count | Description | Source in `lattice-dx` (`v0.4.2`) |
|---|---:|---|---|
| [`packs/`](#1-installable-business-packs-packs) | 2 | Full-stack business packs (Collection + Portal + DMN + LatticeFlow v2) | `plugin-dxos-studio/src/server/domain-packs.js` |
| [`manifests/`](#2-module-manifests-manifests) | 5 | Core domain UI manifests and workflow bundle specs | `plugin-lattice-foundation/src/shared/manifests/` & `packages/uc1-procurement/` |
| [`workflow-templates/`](#3-poka-yoke-workflow-templates-workflow-templates) | 4 | Role-separated (Poka-yoke) NocoBase workflow templates | `plugin-dxos-studio/src/server/workflow-templates.js` |
| [`app-builder-suites/`](#4-app-builder-20-suites-app-builder-suites) | 3 | Multi-table natural-language App Builder 2.0 quick-start specs | `plugin-dxos-ai/src/server/app-builder-planner.js` |
| [`solutions/`](#5-enterprise-module-solutions-solutions) | 2 | Reference enterprise modules (schemas + state machine + bindings) | `solutions/workflows/` & `solutions/integration/` |

---

## 1. Installable Business Packs (`packs/`)

Full-stack business packs installed via **`POST /api/dxosBuilder:installBusinessPack`** (requires organization admin permissions and `write` scope):

| File | `packKey` | Collection (`latticeCustom*`) | DMN Table | Automation Rule | Portal Route |
|---|---|---|---|---|---|
| [`packs/cmms-maintenance.json`](./packs/cmms-maintenance.json) | `cmms-maintenance` | `latticeCustomWorkOrders` (9 fields) | `cmms_priority_routing_v1` | `auto_cmms_on_coldchain_fault` (refs `../../latticeflow-blueprints/coldchain-emergency.json`) | `/p/cmms` (`Bảo trì CMMS`) |
| [`packs/coldchain-partner-settlement.json`](./packs/coldchain-partner-settlement.json) | `coldchain-partner-settlement` | `latticeCustomPartnerClaims` (22 fields) | `coldchain_settlement_policy_v1` | `auto_coldchain_partner_settlement` (Graph v2, 8 nodes / 7 edges, 2-way n8n callback) | `/p/partner-claims` (`Đối soát Đối tác`) |

### Example: Install a Business Pack

```bash
curl -X POST "http://localhost:13000/api/dxosBuilder:installBusinessPack" \
  -H "Authorization: Bearer $DXOS_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "packKey": "coldchain-partner-settlement",
    "organizationId": "org-example",
    "seedSamples": true
  }'
```

> **Sample records (`sampleRecords`) note:**
> - `cmms-maintenance.json`: `WO-CC-001`, `WO-CC-002` targeting synthetic devices `cold-chamber-hn-01` and `cold-truck-ct-02`.
> - `coldchain-partner-settlement.json`: `CLM-CC-001` (`LOT-MKT-001`, `claims@vnpost-cold.example.com`) and `CLM-CC-002` (`LOT-BIO-002`, `ops@ghn-cold.example.com`).

---

## 2. Module Manifests (`manifests/`)

UI block, permission, form, and action-binding manifests for core operational domains (`schemaVersion: 1` / `latticedx.workflow-bundle`):

| File | ID / Format | Domain / Title | Route / Scope |
|---|---|---|---|
| [`manifests/logistics.json`](./manifests/logistics.json) | `logistics` | Logistics (Orders & Warehouse Tasks) | `/lattice/apps/logistics` |
| [`manifests/incident.json`](./manifests/incident.json) | `incident` | IIoT Incident & AI Evidence Workspace | `/lattice/apps/incident` |
| [`manifests/purchasing.json`](./manifests/purchasing.json) | `purchasing` | Internal Purchasing | `/lattice/apps/purchasing` |
| [`manifests/work.json`](./manifests/work.json) | `work` | My Work (Unified Task Inbox & Approvals) | `/lattice/apps/work` |
| [`manifests/workflow-bundle.json`](./manifests/workflow-bundle.json) | `procurement-bundle-v1` | Procurement & Asset Handover Workflow (UC1) | `latticedx.workflow-bundle` (`formatVersion: 1`) |

---

## 3. Poka-yoke Workflow Templates (`workflow-templates/`)

NocoBase Workflow templates enforcing **Poka-yoke separation of duties** (`assertDistinctIds` — requester, reviewer, and assignee must be distinct active employees), installed via **`POST /api/dxosStudio:installWorkflow`**:

| File | `key` | Collection | Required Employee Bindings (`requiredBindings`) | Nodes |
|---|---|---|---|---:|
| [`workflow-templates/procurement.json`](./workflow-templates/procurement.json) | `procurement` | `latticeRequests` | `reviewerEmployeeId`, `assigneeEmployeeId` | 14 |
| [`workflow-templates/logistics-5step.json`](./workflow-templates/logistics-5step.json) | `logistics-5step` | `latticeOrders` | `managerEmployeeId`, `warehouseEmployeeId`, `dispatcherEmployeeId`, `driverEmployeeId` | 22 |
| [`workflow-templates/incident-uc2.json`](./workflow-templates/incident-uc2.json) | `incident-uc2` | `latticeIncidentCases` | `reviewerEmployeeId`, `assigneeEmployeeId` | 20 |
| [`workflow-templates/internal-service.json`](./workflow-templates/internal-service.json) | `internal-service` | `latticeServiceTickets` | `reviewerEmployeeId`, `assigneeEmployeeId` | 14 |

### Example: Install a Workflow Template

```bash
curl -X POST "http://localhost:13000/api/dxosStudio:installWorkflow" \
  -H "Authorization: Bearer $DXOS_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "templateKey": "logistics-5step",
    "organizationId": "org-example",
    "managerEmployeeId": "101",
    "warehouseEmployeeId": "102",
    "dispatcherEmployeeId": "103",
    "driverEmployeeId": "104"
  }'
```

> Replace `"org-example"` and placeholder employee IDs (`"101"`–`"104"`) with active employee IDs from your target organization before deploying.

---

## 4. App Builder 2.0 Suites (`app-builder-suites/`)

Three multi-table application specs (relational `belongsTo` schemas, `formula` fields, RLS-scoped `ldx_*` roles, and Native v2 `Dxos*BlockModel` portals) ready to preview via **`POST /api/dxosAi:planBuiltApp`** and build via **`POST /api/dxosAi:buildBuiltApp`**:

| File | `appKey` | App Name | `creativeTheme` | Collections | Role & Portal Route |
|---|---|---|---|---|---|
| [`app-builder-suites/clinic-suite.json`](./app-builder-suites/clinic-suite.json) | `clinic-suite` | Multi-Specialty Clinic Management | `clean-light` | `latticeCustomClinicPatients`, `latticeCustomClinicVisits`, `latticeCustomClinicPrescriptions` | `ldx_clinic_staff` → `/p/clinic-ops` |
| [`app-builder-suites/b2b-crm-suite.json`](./app-builder-suites/b2b-crm-suite.json) | `b2b-crm-suite` | B2B Sales CRM | `royal-indigo` | `latticeCustomCrmAccounts`, `latticeCustomCrmDeals` | `ldx_crm_sales` → `/p/b2b-crm` |
| [`app-builder-suites/internal-itsm-suite.json`](./app-builder-suites/internal-itsm-suite.json) | `internal-itsm-suite` | Internal ITSM Service Desk | `industrial-cockpit` | `latticeCustomItAssets`, `latticeCustomItTickets` | `ldx_itsm_agent` → `/p/itsm-desk` |

### Example: Build a Suite with App Builder 2.0

```bash
curl -X POST "http://localhost:13000/api/dxosAi:buildBuiltApp" \
  -H "Authorization: Bearer $DXOS_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "organizationId": "org-example",
    "prompt": "Quản lý Phòng khám Đa khoa"
  }'
```

---

## 5. Enterprise Module Solutions (`solutions/`)

Reference enterprise module specs in `latticedx.enterprise-module` format (`formatVersion: 1`, version sanitized to `"0.4.2"`):

| File | `id` | Version | Contents |
|---|---|---|---|
| [`solutions/incident-module.json`](./solutions/incident-module.json) | `incident` | `0.4.2` | `incident-asset` & `incident-rule` schemas plus 10-transition `incident-response` AI-connector workflow |
| [`solutions/asset-review.json`](./solutions/asset-review.json) | `team-asset` | `0.4.2` | `team-asset-data` schema, `team-asset-review` (`approve` / `reopen`) workflow, and `asset-review` binding |

---

## Validation & License

| Aspect | Details |
| --- | --- |
| License | Apache-2.0 (`CTU-OpenPaw`). |
| `v0.4.2` Hygiene | Strictly version-locked to `0.4.2` (`< 1.0`), zero legacy version strings, zero hardcoded secrets, zero real PII, and zero non-OSI dependencies. |

Quick JSON syntax verification via Node.js:

```bash
node -e "const fs=require('fs'),p=require('path');const w=(d)=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?w(p.join(d,e.name)):[p.join(d,e.name)]);for(const f of w('.')){if(f.endsWith('.json'))JSON.parse(fs.readFileSync(f,'utf8'));}console.log('OK');"
```
