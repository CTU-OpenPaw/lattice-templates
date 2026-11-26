<!-- SPDX-License-Identifier: Apache-2.0 -->

[Tiếng Việt](./README.md) | **English**

# LatticeDX n8n Workflows (`v0.4.2`)

This directory contains **10 sanitized workflow JSON templates** for **stock `n8nio/n8n:2.48.1`** in the **LatticeDX v0.4.2** ecosystem (Pure-OSI **Apache-2.0**). All 10 files are normalized as single top-level JSON objects with `active: false`, stripped of exported instance/credential `id`s, free of real secrets or PII, and annotated with `Apache-2.0` SPDX metadata (`SPDX-License-Identifier: Apache-2.0`).

---

## 1. Workflow Inventory (10 Workflows)

### A. 5 Core Workflows (`dxos-*.json`)

| File | Workflow Name | Nodes | Trigger / Webhook | Primary Integration Targets |
|---|---|---:|---|---|
| [`dxos-enterprise-error-handler.json`](./dxos-enterprise-error-handler.json) | `LatticeDX v0.4.2 Enterprise n8n Error Handler & Incident Logger` | 7 | `On Workflow Error` (`errorTrigger`) | Logs sanitized errors to NocoBase (`$env.DX_NOCOBASE_BASE_URL`), redacts secrets (`[REDACTED]`), notifies ops via Telegram & SMTP |
| [`dxos-coldchain-alert-orchestrator.json`](./dxos-coldchain-alert-orchestrator.json) | `LatticeDX v0.4.2 Cold-Chain Alert & CMMS Orchestrator` | 10 | `POST /webhook/latticedx/v1/coldchain-alert` | Verifies Standard Webhooks HMAC (`$env.DX_WEBHOOK_SECRET`), classifies cold-chain events, dispatches NocoBase Automation / CMMS |
| [`dxos-enterprise-compliance-orchestrator.json`](./dxos-enterprise-compliance-orchestrator.json) | `LatticeDX v0.4.2 Enterprise Cold-Chain Incident-to-Partner Settlement & Compliance Orchestrator` | 26 | `POST /webhook/latticedx/v1/enterprise-compliance-orchestrator` | Scores risk + evaluates settlement DMN, signs PKI Ledger in NocoBase, upserts FIWARE Orion-LD twin, sends Node-RED Twin interlock, dispatches Telegram, SMTP, Google Sheets, Slack & GitHub |
| [`dxos-epod-partner-sync.json`](./dxos-epod-partner-sync.json) | `LatticeDX v0.4.2 ePOD & Voucher Partner Sync` | 10 | `POST /webhook/latticedx/v1/epod-partner-sync` | Verifies Standard Webhooks, normalizes partner ePOD/voucher attestations, signs records in NocoBase PKI Ledger |
| [`dxos-external-app-inbound-callback.json`](./dxos-external-app-inbound-callback.json) | `LatticeDX v0.4.2 External App Inbound Callback & Settlement Sync` | 11 | `POST /webhook/latticedx/v1/external-app-callback` | Verifies 2-way inbound callbacks (Standard Webhooks, Slack, GitHub, Telegram), updates record status and publishes callback events to NocoBase |

### B. 5 Domain & UC1–UC2 Workflows

| File | Workflow Name | Nodes | Trigger / Webhook | Primary Integration Targets |
|---|---|---:|---|---|
| [`logistics-order-webhook.json`](./logistics-order-webhook.json) | `LatticeDX - Logistics Order Intake` | 7 | `POST /webhook/latticedx/logistics/orders` | Validates inbound logistics order payloads and creates orders at `http://gateway:9080/v1/logistics/orders` |
| [`uc1-intake.json`](./uc1-intake.json) | `LatticeDX - UC1 Procurement Intake` | 8 | `POST /webhook/latticedx/uc1/orders` | Validates UC1 procurement orders and creates workflow drafts at `http://gateway:9080/v1/workflows` |
| [`uc1-handover.json`](./uc1-handover.json) | `LatticeDX - UC1 Asset Handover` | 4 | `POST /webhook/latticedx/uc1/handovers` | Synchronizes asset handover events to `http://api:4000/v1/integrations/asset-handovers` |
| [`uc1-handover-sample.json`](./uc1-handover-sample.json) | `LatticeDX - UC1 Handover Sample Sync` | 8 | `POST /webhook/latticedx/uc1/sample/handovers` | Validates handover events and forwards them to `http://uc1-sample:4100/sample/handovers` |
| [`uc2-observation-review.json`](./uc2-observation-review.json) | `LatticeDX - UC2 Observation Review` | 6 | `POST /webhook/latticedx/uc2/observation` | Checks idempotency via `latticeIntegrations:proposalReceipt`, reads asset record from NocoBase, requests AI recommendation from `http://model-router:20128/v1/chat/completions`, and saves proposal via `latticeIntegrations:propose` |

---

## 2. `$env.DX_*` Environment Variables (20 Variables)

The core workflows read runtime endpoints, routing targets, and signing secrets via n8n `$env.DX_*` expressions:

| Variable | Default Fallback (if any) | Used By | Purpose |
|---|---|---|---|
| `DX_NOCOBASE_BASE_URL` | `http://nocobase` | All 5 `dxos-*` workflows | Base URL of internal NocoBase host or gateway |
| `DX_NOCOBASE_PAT` | `""` | All 5 `dxos-*` workflows | Scoped PaaS PAT (`ldx_pat_*`) for NocoBase API calls |
| `DX_WEBHOOK_SECRET` | — (required for verification) | `coldchain-alert`, `enterprise-compliance`, `epod-partner-sync`, `external-app-inbound` | Standard Webhooks signing secret (`whsec_...` or HMAC secret) |
| `DX_ORG_ID` | — | `dxos-enterprise-error-handler` | Primary organization ID attached to error incident logs |
| `DX_DEFAULT_ORG_ID` | — | `dxos-enterprise-error-handler` | Fallback organization ID if error context omits `orgId` |
| `DX_ORION_URL` | `http://orion-ld:1026` | `dxos-enterprise-compliance-orchestrator` | FIWARE Orion-LD Context Broker (NGSI-LD) endpoint |
| `DX_TWIN_DOWNLINK_URL` | `http://nodered:1880/twin/command` | `dxos-enterprise-compliance-orchestrator` | Node-RED Digital Twin / edge interlock downlink endpoint |
| `DX_IIOT_INGEST_TOKEN` | `""` | `dxos-enterprise-compliance-orchestrator` | Bearer/ingest token sent to Node-RED Twin downlink |
| `DX_TELEGRAM_CHAT_ID` | `""` | `dxos-enterprise-compliance-orchestrator`, `dxos-enterprise-error-handler` | Target Telegram chat ID for operational alerts |
| `DX_TELEGRAM_WEBHOOK_SECRET` | `""` | `dxos-external-app-inbound-callback` | Secret token matched against `X-Telegram-Bot-Api-Secret-Token` |
| `DX_SMTP_FROM` | `alerts@latticedx.example.com` | `dxos-enterprise-compliance-orchestrator`, `dxos-enterprise-error-handler` | Sender email address for SMTP notifications (RFC 2606 placeholder) |
| `DX_OPS_ALERT_EMAIL` | `ops@latticedx.example.com` | `dxos-enterprise-error-handler` | Operations recipient email for workflow error alerts |
| `DX_PARTNER_SETTLEMENT_EMAIL` | `settlement@partner.example.com` | `dxos-enterprise-compliance-orchestrator` | Partner recipient email for settlement dossiers |
| `DX_GOOGLE_SHEET_ID` | `""` | `dxos-enterprise-compliance-orchestrator` | Google Spreadsheet ID for settlement ledger entries |
| `DX_GOOGLE_SHEET_TAB` | `ColdChainSettlements` | `dxos-enterprise-compliance-orchestrator` | Sheet/tab name inside the target Google Spreadsheet |
| `DX_SLACK_CHANNEL` | `#coldchain-incidents` | `dxos-enterprise-compliance-orchestrator` | Slack channel name for cold-chain incident notifications |
| `DX_SLACK_SIGNING_SECRET` | `""` | `dxos-external-app-inbound-callback` | Slack signing secret for verifying inbound interactive callbacks |
| `DX_GITHUB_OWNER` | `latticedx-ops` | `dxos-enterprise-compliance-orchestrator` | GitHub owner/org for compliance audit issues |
| `DX_GITHUB_REPO` | `coldchain-audit-log` | `dxos-enterprise-compliance-orchestrator` | GitHub repository name for audit issues |
| `DX_GITHUB_WEBHOOK_SECRET` | `""` | `dxos-external-app-inbound-callback` | Secret used to verify GitHub `X-Hub-Signature-256` webhooks |

> **n8n Environment Note:** If your n8n container sets `N8N_BLOCK_ENV_ACCESS_IN_NODE=true`, expressions using `$env.DX_*` inside `Code` nodes and node parameters will be blocked. Ensure `N8N_BLOCK_ENV_ACCESS_IN_NODE=false` in the n8n service environment when running the core workflows.

---

## 3. n8n Credential Names (15 Named Placeholders)

All exported credential `id`s have been stripped. Create credentials in n8n using the exact names below (or rebind them in the n8n editor / via `dxosN8n:syncCredential`):

| Credential Name | n8n Credential Type | Used By |
|---|---|---|
| `LatticeDX Telegram Bot` | `telegramApi` | `dxos-enterprise-compliance-orchestrator`, `dxos-enterprise-error-handler` |
| `LatticeDX SMTP` | `smtp` | `dxos-enterprise-compliance-orchestrator`, `dxos-enterprise-error-handler` |
| `LatticeDX Google Sheets OAuth2` | `googleSheetsOAuth2Api` | `dxos-enterprise-compliance-orchestrator` |
| `LatticeDX Slack OAuth2` | `slackOAuth2Api` | `dxos-enterprise-compliance-orchestrator` |
| `LatticeDX GitHub Token` | `githubApi` | `dxos-enterprise-compliance-orchestrator` |
| `LatticeDX Logistics Webhook` | `httpHeaderAuth` | `logistics-order-webhook` |
| `LatticeDX Local Sales API` | `httpHeaderAuth` | `logistics-order-webhook` |
| `LatticeDX UC1 Intake Webhook` | `httpHeaderAuth` | `uc1-intake` |
| `LatticeDX UC1 API` | `httpHeaderAuth` | `uc1-intake` |
| `LatticeDX UC1 Handover Webhook` | `httpHeaderAuth` | `uc1-handover`, `uc1-handover-sample` |
| `LatticeDX UC1 Handover Adapter` | `httpHeaderAuth` | `uc1-handover` |
| `LatticeDX UC1 Sample API` | `httpHeaderAuth` | `uc1-handover-sample` |
| `LatticeDX UC2 Webhook` | `httpHeaderAuth` | `uc2-observation-review` |
| `LatticeDX UC2 Native Agent` | `httpHeaderAuth` | `uc2-observation-review` |
| `LatticeDX UC2 Model` | `httpHeaderAuth` | `uc2-observation-review` |

---

## 4. Import & Activation Guide

### Option A: Import via `dxosN8n` (LatticeDX Control Studio / REST API)

`plugin-dxos-studio` exposes the `dxosN8n` resource (`plugins/nocobase/plugin-dxos-studio/src/server/n8n-api-client.js`) connected to `n8nio/n8n:2.48.1` via the organization's Connector Vault (or fallback `DX_N8N_API_URL` and `DX_N8N_API_KEY` env vars):

1. Verify n8n connectivity by calling `GET /api/dxosN8n:status` as an organization admin.
2. Sync credentials from Connector Vault (optional for external apps) by calling `POST /api/dxosN8n:syncCredential` with `targetConnectorKey` (and optional `credentialName`, `n8nCredentialType`).
3. Import workflows (import `dxos-enterprise-error-handler.json` first):
   ```bash
   curl -X POST "${LATTICEDX_URL}/api/dxosN8n:createWorkflow" \
     -H "Authorization: Bearer ${LDX_ADMIN_TOKEN}" \
     -H "Content-Type: application/json" \
     -d @n8n-workflows/dxos-enterprise-error-handler.json
   ```
   *(Note: `dxosN8n:createWorkflow` requires a single top-level JSON object and rejects arrays — all 10 files in this directory conform to that contract.)*
4. Link the Error Workflow ID (if n8n generates a numeric/UUID workflow ID) by updating `settings.errorWorkflow` on the remaining core workflows via `POST /api/dxosN8n:updateWorkflow`.
5. Activate after configuring `$env.DX_*` and credentials:
   ```bash
   curl -X POST "${LATTICEDX_URL}/api/dxosN8n:activateWorkflow" \
     -H "Authorization: Bearer ${LDX_ADMIN_TOKEN}" \
     -H "Content-Type: application/json" \
     -d '{"workflowId":"<N8N_WORKFLOW_ID>","active":true}'
   ```

### Option B: Direct Import into Stock `n8nio/n8n:2.48.1` (UI or Public API)

LatticeDX pins stock `n8nio/n8n:2.48.1` by digest in `infra/compose/integration.yml` and the `n8n` profile of `infra/compose/prod.yml`.

#### Via n8n Web UI
1. Open n8n at `http://127.0.0.1:5678` (dev/integration) or `https://${N8N_DOMAIN}` (production).
2. Create a new workflow → open the **⋯** menu → **Import from File...** → import `dxos-enterprise-error-handler.json` first, followed by the remaining JSON files.
3. Open **Workflow Settings** on each `dxos-*` workflow and set **Error Workflow** to the imported error handler workflow.
4. Bind the credentials listed in Section 3 under **Credentials**, then toggle each workflow to **Active**.

#### Via n8n Public REST API v1
```bash
# 1. Import workflow (repeat per file, starting with dxos-enterprise-error-handler.json)
curl -fsS -X POST "${N8N_URL}/api/v1/workflows" \
  -H "X-N8N-API-KEY: ${N8N_API_KEY}" \
  -H "Content-Type: application/json" \
  -d @n8n-workflows/dxos-coldchain-alert-orchestrator.json

# 2. Activate workflow using the returned workflow ID
curl -fsS -X POST "${N8N_URL}/api/v1/workflows/${WORKFLOW_ID}/activate" \
  -H "X-N8N-API-KEY: ${N8N_API_KEY}"
```

---

## 5. Sanitization & Open-Source Hygiene

| Standard | Details |
| --- | --- |
| `v0.4.2` Version Lock | All workflow titles and documentation strictly align to **`v0.4.2`**. |
| Pure-OSI Licensing | Every JSON workflow carries `meta.license: "Apache-2.0"` and `meta.spdx: "SPDX-License-Identifier: Apache-2.0"`, relying strictly on OSI-compliant components and connectors. |
| Zero Secrets & Zero PII | All secrets resolve dynamically via `$env.DX_*` or n8n credentials; sample addresses use RFC 2606 `.example.com` domains and internal Docker Compose service hostnames (`http://nocobase`, `http://orion-ld:1026`, `http://nodered:1880`, `http://gateway:9080`, `http://model-router:20128`, `http://api:4000`, `http://uc1-sample:4100`). |
