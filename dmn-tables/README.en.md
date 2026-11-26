[Tiếng Việt](./README.md) | **English**

# DMN Decision Tables (`dmn-tables/`)

This directory provides **3 production Decision Model and Notation (DMN) tables** exported from **LatticeDX `0.4.2`** (`@latticedx/plugin-dxos-studio`), together with **12 deterministic evaluation test cases (`sample-evaluations.json`)** covering every rule across all three tables.

All artifacts are released under the Pure-OSI **Apache-2.0** license with zero PII, zero embedded secrets or tokens, and direct compatibility with the `dxosDmn:saveTable` API action, the **DX-OS Control Studio** visual DMN editor, and the **LatticeFlow v2** `logic.dmn` node.

---

## 1. Decision Table Catalog

| `tableKey` | JSON File | Hit Policy | Inputs (`inputsJson`) | Outputs (`outputsJson`) | Rules | Operational Use Case |
|---|---|---|---|---|---:|---|
| `cold_chain_approval_v1` | [`cold_chain_approval_v1.json`](./cold_chain_approval_v1.json) | `FIRST` | `totalAmountM`, `maxTempC` | `approvalTier`, `slaMinutes` | 3 | Cold-chain order approval & MKT excursion escalation |
| `cmms_priority_routing_v1` | [`cmms_priority_routing_v1.json`](./cmms_priority_routing_v1.json) | `FIRST` | `severity`, `eventType` | `workOrderPriority`, `assignedRole`, `slaHours` | 4 | CMMS maintenance work-order priority & role routing |
| `coldchain_settlement_policy_v1` | [`coldchain_settlement_policy_v1.json`](./coldchain_settlement_policy_v1.json) | `FIRST` | `severity`, `riskScore`, `temperatureC`, `amount`, `slaOverdueMinutes` | `settlementTier`, `settlementRatePct`, `approveClaim`, `assignedRole` | 5 | Cold-chain partner claim settlement & payout rate policy |

---

## 2. `dxosDmn:saveTable` Schema Contract

Each exported JSON matches the `dxosDmn:saveTable` (`latticeDecisionTables` collection) payload contract and the `dmn-visual-editor.js` schema:

- `tableKey` *(string)*: Tenant-unique table identifier (`^[a-zA-Z0-9_-]{2,80}$`).
- `name` *(string)*: Human-readable decision table title (up to 160 characters).
- `description` *(string)*: Business summary of the policy (up to 500 characters).
- `hitPolicy` *(string)*: Evaluation policy — engine supports `FIRST`, `UNIQUE`, `COLLECT`, and `PRIORITY`.
- `inputsJson` *(array)*: 1–50 input column definitions (`{ name, type }`).
- `outputsJson` *(array)*: 1–50 output column definitions (`{ name, type }`).
- `rulesJson` *(array)*: Up to 500 `{ when, then }` rules (with optional `id`, `priority`, `description`).
- `version` *(integer)*: Initial integer version (`1`; `dxosDmn:saveTable` auto-increments on update).
- `platformVersion` *(string)*: Target LatticeDX release (`"0.4.2"`).

### Supported FEEL Operators in `dmn-engine.js`

- Equality / inequality: `eq` (`==`, `===`), `neq` (`!=`, `!==`)
- Numeric comparisons: `gt` (`>`), `gte` (`>=`), `lt` (`<`), `lte` (`<=`), `between` (`[min, max]`)
- Set & string matching: `in`, `not_in`, `contains` (case-insensitive)
- Wildcards: `any`, `*`, `-`, or an empty condition object `{}`

---

## 3. Rule Matrices

### 3.1 `cold_chain_approval_v1` (`FIRST`)

| # | `maxTempC` | `totalAmountM` | `approvalTier` | `slaMinutes` | Sample Case ID |
|---:|---|---|---|---:|---|
| 0 | `> 8` | `*` | `quality_hold_director` | `15` | `ORD-CC-001` |
| 1 | `*` | `> 500` | `director_approval` | `45` | `ORD-CC-002` |
| 2 | `*` | `*` | `manager_approval` | `120` | `ORD-CC-003` |

### 3.2 `cmms_priority_routing_v1` (`FIRST`)

| # | `severity` | `eventType` | `workOrderPriority` | `assignedRole` | `slaHours` | Sample Case ID |
|---:|---|---|---|---|---:|---|
| 0 | `critical` | `alarm.triggered` | `critical` | `ldx_manager` | `2` | `WO-CC-001` |
| 1 | `high` | `alarm.triggered` | `high` | `ldx_operator` | `4` | `WO-CC-002` |
| 2 | `*` | `lot.held_mkt` | `critical` | `ldx_manager` | `1` | `LOT-MKT-001` |
| 3 | `{}` | `{}` | `medium` | `ldx_operator` | `24` | `WO-CC-003` |

### 3.3 `coldchain_settlement_policy_v1` (`FIRST`)

| # | `severity` | `riskScore` | `temperatureC` | `amount` | `settlementTier` | `settlementRatePct` | `approveClaim` | `assignedRole` | Sample Case ID |
|---:|---|---|---|---|---|---:|---|---|---|
| 0 | `critical` | `*` | `> -12` | `*` | `critical` | `85` | `true` | `ldx_manager` | `CLM-CC-001` |
| 1 | `*` | `>= 75` | `*` | `*` | `critical` | `85` | `true` | `ldx_manager` | `CLM-CC-002` |
| 2 | `*` | `*` | `> -12` | `>= 15000000` | `escalated` | `40` | `true` | `ldx_manager` | `CLM-CC-003` |
| 3 | `*` | `>= 40` | `*` | `*` | `escalated` | `40` | `false` | `ldx_operator` | `CLM-CC-004` |
| 4 | `{}` | `{}` | `{}` | `{}` | `standard` | `0` | `false` | `ldx_operator` | `CLM-CC-005` |

---

## 4. Importing into LatticeDX & Local Verification

### 4.1 Import via `dxosDmn:saveTable` or Control Studio

1. Open **DX-OS Control Studio → DMN Decision Tables** or send `POST /api/dxosDmn:saveTable` using an authenticated org session or scoped `ldx_pat_*` token (`dmn` / `write` scope).
2. Submit the contents of `cold_chain_approval_v1.json`, `cmms_priority_routing_v1.json`, or `coldchain_settlement_policy_v1.json` as the request payload.
3. Test drafts via `dxosDmn:evaluate` or reference the `tableKey` inside a **LatticeFlow v2** `logic.dmn` node.

### 4.2 Verifying 12/12 Cases with `dmn-engine.js`

[`sample-evaluations.json`](./sample-evaluations.json) contains 12 test cases (`ORD-CC-001..003`, `WO-CC-001..003`, `LOT-MKT-001`, `CLM-CC-001..005`). Running each case through `evaluateDecisionTable(table, tc.context)` in `plugins/nocobase/plugin-dxos-studio/src/server/dmn-engine.js` (Node `v24.x`) verifies 12/12 exact matches on `hitPolicy`, `matched`, `matchedRuleIndex`, and `result`.

---

## 5. License

Licensed under **Apache-2.0** (`CTU-OpenPaw`). All sample identifiers are neutral placeholders free of PII, credentials, or non-OSI dependencies.
