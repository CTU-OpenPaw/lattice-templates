<!--
SPDX-License-Identifier: Apache-2.0
Copyright (C) 2026 CTU-OpenPaw
-->

# Zero-PII Public Form Templates (`v0.4.2`)

[Tiếng Việt](./README.md) | [English](./README.en.md)

This directory provides **4 Zero-PII Public Form definitions** ready to import into **DX-OS Control Studio → Tab 10 (Public Forms Builder)** or via `/api/dxosForms:save` in LatticeDX `0.4.2`. Each template strictly adheres to the **Field Allowlist** contract enforced by `@latticedx/plugin-lattice-foundation`, preventing exposure of internal system columns or sensitive PII while issuing anonymous tracking receipts at `/v/form/:slug`.

## Available Templates

| JSON File | Slug (`/v/form/:slug`) | Target Collection | Allowed Fields (`allowedFieldsJson`) | Linked Workflow Rule |
|---|---|---|---|---|
| [`partner-intake.json`](./partner-intake.json) | `partner-intake` | `latticeRequests` | `subject`, `description`, `requesterEmail`, `priority` | `auto_procurement_hitl_approval` |
| [`coldchain-incident-report.json`](./coldchain-incident-report.json) | `coldchain-incident-report` | `latticeIncidentCases` | `title`, `summary`, `severity` | `auto_cmms_on_coldchain_fault` |
| [`customer-service-ticket.json`](./customer-service-ticket.json) | `customer-service-ticket` | `latticeServiceTickets` | `title`, `description`, `contactEmail`, `severity` | `auto_sla_breach_escalation` |
| [`order-inquiry.json`](./order-inquiry.json) | `order-inquiry` | `latticeOrders` | `customerName`, `customerEmail`, `note` | `null` (manual triage) |

## Security & Zero-PII Guarantees

Every template validates cleanly against `validatePublicFormDefinition()` in `plugins/nocobase/plugin-lattice-foundation/src/server/public-forms.js`:

| Guardrail | Enforcement Rule |
| --- | --- |
| Strict Collection Allowlist (`PUBLIC_FORM_ALLOWLIST_COLLECTIONS`) | Submissions may only target the 8 allowlisted business collections (`latticeRequests`, `latticeOrders`, `latticeServiceTickets`, `latticeParaDocuments`, `latticeIncidentCases`, `latticeLocations`, `latticeAssets`, `latticeAgentProposals`) or `latticeCustom*` collections. |
| Blocked System & Sensitive Fields (`BLOCKED_TARGET_FIELDS`) | Rejects `id`, `organizationId`, `status`, `version`, `userId`, `identitySubject`, `__proto__`, `constructor`, `prototype`, and any credential/internal metadata keys. |
| Abuse & Bot Protection | Configured with a hidden honeypot (`honeypotField: "_hp_website"`) and per-endpoint throttling (`rateLimitPerMinute: 20`, bounded `1..300`). |
| Anonymous Receipt Isolation | Submitting via `POST /api/public/forms/:slug/submit` returns a public receipt code (`LDX-FRM-*`) and status lookup handle without exposing tenant records, enforced at the database layer via PostgreSQL `FORCE RLS`. |

## How to Import into LatticeDX `0.4.2`

1. Navigate to **DX-OS Control Studio → Public Forms (`/v/form/:slug`)** and choose **Create / Import JSON**.
2. Paste the contents of any template file (for example `partner-intake.json`), confirm the tenant `organizationId`, and save.
3. Publish the public URL `/v/form/<slug>` to external partners or customers.

> **License**: Apache-2.0 — Part of [CTU-OpenPaw/lattice-templates](https://github.com/CTU-OpenPaw/lattice-templates).
