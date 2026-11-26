[Tiếng Việt](./README.md) | **English**

# LatticeFlow v2 DAG Blueprints (`v0.4.2`)

A curated collection of **8 production-ready LatticeFlow v2 DAG blueprints** for direct import into **DX-OS Flow Studio** or via the **LatticeDX `v0.4.2`** REST API (`Apache-2.0`, 100% Pure-OSI).

- **7 core blueprints** sourced directly from `plugins/nocobase/plugin-dxos-studio/src/server/flow/blueprints/*.json`.
- **1 partner settlement blueprint (`coldchain-partner-settlement.json`)** exported directly from `buildPartnerSettlementGraphV2()` in `plugins/nocobase/plugin-dxos-studio/src/server/domain-packs.js` with an RFC 2606-compliant (`.example.com`) `sampleEvent`.

---

## 1. Catalog of 8 LatticeFlow v2 Blueprints

| JSON File | `ruleKey` / `blueprintKey` | Category | Trigger (`triggerEventType`) | DMN Table (`dmnTableKey`) | Nodes / Edges | Prerequisites (Pack / Connector) |
|---|---|---|---|---|---:|---|
| [`coldchain-emergency.json`](./coldchain-emergency.json) | `auto_cmms_on_coldchain_fault` | `cold-chain` | `alarm.triggered,device.offline` | `cmms_priority_routing_v1` | 9 / 8 | `cmms-maintenance` Business Pack (`latticeCustomWorkOrders`) + `n8n-coldchain-orchestrator` connector |
| [`coldchain-partner-settlement.json`](./coldchain-partner-settlement.json) | `auto_coldchain_partner_settlement` | `cold-chain` | `coldchain.settlement_requested,lot.held_mkt` | `coldchain_settlement_policy_v1` | 8 / 7 | `coldchain-partner-settlement` Business Pack (`latticeCustomPartnerClaims`) + `n8n-enterprise-orchestrator` connector |
| [`mkt-quarantine.json`](./mkt-quarantine.json) | `auto_mkt_quarantine_response` | `wms` | `lot.held_mkt` | `cold_chain_approval_v1` | 8 / 7 | Core `latticeIncidentCases` collection + `cold_chain_approval_v1` DMN + `n8n-coldchain-orchestrator` connector |
| [`sla-escalation.json`](./sla-escalation.json) | `auto_sla_breach_escalation` | `sla` | `sla.warning,sla.breached` | `null` | 5 / 4 | Core `latticeServiceTickets` collection |
| [`procurement-hitl-approval.json`](./procurement-hitl-approval.json) | `auto_procurement_hitl_approval` | `erp-procurement` | `record.latticeRequests.create` | `null` | 7 / 6 | Core `latticeRequests` collection + HITL approval queue (`control.approval`) |
| [`scheduled-ai-digest.json`](./scheduled-ai-digest.json) | `auto_scheduled_ai_digest` | `ai-ops` | `schedule.cron` (`0 8 * * 1-5`, `Asia/Ho_Chi_Minh`) | `null` | 5 / 4 | Core `latticeIncidentCases` collection + LLM provider config (`ai.llm`) |
| [`partner-webhook-sync.json`](./partner-webhook-sync.json) | `auto_partner_webhook_sync` | `b2b-integration` | `webhook.inbound` (`partner-sync`, HMAC `X-Lattice-Signature-256`) | `null` | 6 / 5 | `erp-webhook-sync` connector + inbound HMAC secret |
| [`enterprise-n8n-compliance.json`](./enterprise-n8n-compliance.json) | `auto_enterprise_n8n_compliance` | `n8n-orchestration` | `record.latticeRequests.create` | `coldchain_settlement_policy_v1` | 7 / 6 | Core `latticeRequests` collection + `n8n-enterprise-orchestrator` connector (`/webhook/latticedx/v1/enterprise-compliance-orchestrator`) |

---

## 2. Representative Event & Branching Architecture

For example, `auto_coldchain_partner_settlement` combines Event Trigger, DMN, Conditional Branch, Transform, ORM Create, Stock n8n 26-Node Orchestrator, and Role Notification:

```text
[trigger.event: coldchain.settlement_requested / lot.held_mkt]
  └─> [logic.dmn: coldchain_settlement_policy_v1]
        └─> [control.if: dmn.approveClaim == true]
              └─(true)─> [logic.transform: Compute settlementAmountVnd]
                            └─> [data.create: latticeCustomPartnerClaims]
                                  └─> [integration.http: n8n-enterprise-orchestrator (26 nodes)]
                                        ├──(main)──> [notify.send: dmn.assignedRole]
                                        └──(error)─> [notify.send: ldx_operator]
```

| Step | Node Type | Target / Condition | Output Branch |
| --- | --- | --- | --- |
| 1 | `trigger.event` | `coldchain.settlement_requested` or `lot.held_mkt` | `main` -> Step 2 |
| 2 | `logic.dmn` | Evaluate `coldchain_settlement_policy_v1` | `main` -> Step 3 |
| 3 | `control.if` | Evaluate `dmn.approveClaim == true` | `true` -> Step 4 |
| 4 | `logic.transform` | Compute `settlementAmountVnd` from event context | `main` -> Step 5 |
| 5 | `data.create` | Insert record into `latticeCustomPartnerClaims` | `main` -> Step 6 |
| 6 | `integration.http` | Invoke `n8n-enterprise-orchestrator` (26 nodes) | `main` / `error` -> Step 7 |
| 7 | `notify.send` | Notify `dmn.assignedRole` (`main`) or `ldx_operator` (`error`) | End |

---

## 3. Blueprint JSON Envelope (`schemaVersion: 2`)

Every `*.json` file in this directory conforms to `flow/blueprints/*.json` and `flow/schema.js`:

```json
{
  "blueprintKey": "auto_...",
  "ruleKey": "auto_...",
  "name": "Human-readable automation title",
  "description": "End-to-end summary of triggers, DMN rules, actions, and roles",
  "category": "cold-chain | wms | sla | erp-procurement | ai-ops | b2b-integration | n8n-orchestration",
  "triggerEventType": "alarm.triggered,device.offline",
  "dmnTableKey": "cmms_priority_routing_v1",
  "cooldownSec": 60,
  "maxDepth": 8,
  "active": true,
  "sampleEvent": {
    "type": "alarm.triggered",
    "source": "/dxos/alarm-engine",
    "subject": "...",
    "data": {}
  },
  "graphJson": {
    "version": 2,
    "nodes": [],
    "edges": [],
    "viewport": { "x": 0, "y": 0, "zoom": 1 },
    "settings": {
      "errorPolicy": "stop",
      "cooldownSec": 60,
      "maxDepth": 8,
      "timeoutMs": 30000
    }
  }
}
```

> **About `graphJson`**: The `graphJson` object is the normalized v2 DAG verified directly by `validateFlowGraph()`. Top-level metadata fields (`blueprintKey`, `ruleKey`, `name`, `description`, `triggerEventType`, `dmnTableKey`, `cooldownSec`, `maxDepth`, `active`) populate the `latticeAutomationRules` record, while `sampleEvent` provides a clean payload for canvas Dry-Run / Replay testing.

---

## 4. Importing & Publishing in LatticeDX `v0.4.2`

### Option 1: Import via DX-OS Flow Studio UI

1. Open **DX-OS Control Studio** → **Automation (LatticeFlow v2)** or navigate to `/admin/settings/workflow/automation`.
2. For CMMS or Partner Settlement blueprints, install the corresponding Business Pack first (`cmms-maintenance` or `coldchain-partner-settlement`) so the `latticeCustom*` collection and DMN table exist.
3. Create or open a rule, then click **`{} DSL`** in the Flow Studio toolbar.
4. Paste `graphJson` (JSON or YAML DSL supported), set `ruleKey`, `name`, and `triggerEventType`.
5. Click **Validate**, run a **Dry-Run** using `sampleEvent`, then click **Save Draft (`saveDraft`)** or **Publish v2 (`publishRule`)**.

### Option 2: Import via REST API (`saveDraft` & `publishRule`)

All blueprints can be imported programmatically using the official endpoints in `automation-engine.js` (requires admin session or a Scoped PaaS API Key `ldx_pat_*` with `write` scope):

#### Step A (optional): Install Business Pack for custom collections & DMN

```bash
curl -X POST "https://localhost/api/dxosStudio:installBusinessPack" \
  -H "Authorization: Bearer ${LDX_PAT_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "organizationId": 1,
    "packKey": "coldchain-partner-settlement"
  }'
```

#### Step B: Save as Draft (`POST /api/dxosAutomations:saveDraft`)

Submit `blueprint.graphJson` as `draftGraphJson`:

```bash
node -e '
const fs = require("fs");
const bp = JSON.parse(fs.readFileSync("./mkt-quarantine.json", "utf8"));
const payload = {
  organizationId: 1,
  ruleKey: bp.ruleKey,
  name: bp.name,
  description: bp.description,
  triggerEventType: bp.triggerEventType,
  dmnTableKey: bp.dmnTableKey,
  cooldownSec: bp.cooldownSec,
  maxDepth: bp.maxDepth,
  schemaVersion: 2,
  draftGraphJson: bp.graphJson
};
process.stdout.write(JSON.stringify(payload));
' | curl -X POST "https://localhost/api/dxosAutomations:saveDraft" \
  -H "Authorization: Bearer ${LDX_PAT_TOKEN}" \
  -H "Content-Type: application/json" \
  --data-binary @-
```

#### Step C: Publish Live Rule (`POST /api/dxosAutomations:publishRule`)

This validates the DAG through `validateFlowGraph()`, appends an immutable snapshot to `latticeAutomationRuleVersions`, and sets `active: true`:

```bash
node -e '
const fs = require("fs");
const bp = JSON.parse(fs.readFileSync("./mkt-quarantine.json", "utf8"));
const payload = {
  organizationId: 1,
  ruleKey: bp.ruleKey,
  name: bp.name,
  description: bp.description,
  triggerEventType: bp.triggerEventType,
  dmnTableKey: bp.dmnTableKey,
  cooldownSec: bp.cooldownSec,
  maxDepth: bp.maxDepth,
  active: true,
  changeSummary: "Import blueprint v0.4.2",
  graphJson: bp.graphJson,
  draftGraphJson: bp.graphJson
};
process.stdout.write(JSON.stringify(payload));
' | curl -X POST "https://localhost/api/dxosAutomations:publishRule" \
  -H "Authorization: Bearer ${LDX_PAT_TOKEN}" \
  -H "Content-Type: application/json" \
  --data-binary @-
```

---

## 5. 24-Node Reference & Security Guardrails (`flow/registry.js` & `flow/validator.js`)

| Category | Count | Node Types (`type`) | Input Ports | Output Ports |
|---|---:|---|---|---|
| `trigger` | 5 | `trigger.event`, `trigger.record`, `trigger.schedule`, `trigger.webhook`, `trigger.manual` | *(none)* | `main` |
| `control` | 8 | `control.if`, `control.switch`, `control.parallel`, `control.merge`, `control.loop`, `control.delay`, `control.approval`, `control.subflow` | `in` | `control.if`: `true,false,error` · `control.switch`: `case_0,case_1,case_2,default,error` · `control.loop`: `item,done,error` · `control.approval`: `approved,rejected,error` · Others: `main,error` |
| `data` | 3 | `data.query`, `data.create`, `data.update` | `in` | `main,error` |
| `logic` | 2 | `logic.dmn`, `logic.transform` | `in` | `main,error` |
| `ai` | 2 | `ai.llm`, `ai.agent` | `in` | `main,error` |
| `integration` | 4 | `integration.http`, `iot.twin_command`, `notify.send`, `event.emit` | `in` | `main,error` |

### Static Validation Guardrails (`validateFlowGraph()`)

| Guardrail | Enforcement Rule |
| --- | --- |
| DAG Bounds | `version = 2`, maximum `50` nodes (`MAX_FLOW_NODES`), maximum subflow recursion depth `8` (`MAX_HARD_DEPTH`), maximum `control.loop` iterations `100` (`MAX_LOOP_ITERATIONS`), no self-loops or cycles (`FLOW_CYCLE_DETECTED`), and exactly `1` `trigger.*` node when `requireTrigger: true`. |
| Collection Allowlist | Only the 9 core business collections (`latticeRequests`, `latticeOrders`, `latticeOrderLines`, `latticeServiceTickets`, `latticeParaDocuments`, `latticeIncidentCases`, `latticeLocations`, `latticeAssets`, `latticeAgentProposals`) or custom collections matching `^latticeCustom[A-Z][A-Za-z0-9]{1,40}$` (such as `latticeCustomWorkOrders`, `latticeCustomPartnerClaims`) are permitted. Protected system collections (`latticeApiKeys`, `latticeConnectors`, `latticePkiKeys`, `latticeCryptoLedger`, `users`, `roles`, etc.) are rejected. |
| Template & SSRF Safety | Rejects `${...}` expressions, prototype-pollution keys (`__proto__`, `constructor`, `prototype`), and unsafe static/metadata URLs on `integration.http`, `ai.llm`, and `iot.twin_command`. |

---

## 6. Local Validation & Licensing

- To validate all 8 blueprints using the upstream `plugin-dxos-studio` validator, execute `validateFlowGraph(bp.graphJson, { nodeRegistry: registry, requireTrigger: true })` against `flow/registry.js`.
- All blueprints in this directory comply with **Pure-OSI `Apache-2.0`** and the **`0.4.2`** (`0.x` pre-GA) version policy — containing zero secrets, zero real PII (RFC 2606 `.example.com` placeholders only), and zero non-OSI dependencies.
