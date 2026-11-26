**Tiếng Việt** | [English](./README.en.md)

<div align="center">

# LatticeDX Community Templates & Blueprints (`v0.4.2`)

**Kho mẫu giải pháp chính thức (Pure-OSI `Apache-2.0`) cho hệ điều hành doanh nghiệp mở LatticeDX**

[![Validate Templates](https://github.com/CTU-OpenPaw/lattice-templates/actions/workflows/validate.yml/badge.svg)](https://github.com/CTU-OpenPaw/lattice-templates/actions/workflows/validate.yml)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](./LICENSE)
[![Platform: LatticeDX v0.4.2](https://img.shields.io/badge/LatticeDX-v0.4.2-orange.svg)](https://github.com/CTU-OpenPaw/lattice-dx)
[![Pure-OSI: Verified](https://img.shields.io/badge/Pure--OSI-Zero%20Secrets%20%7C%20Zero%20PII-success.svg)](./SECURITY.md)
[![Node.js: 24](https://img.shields.io/badge/Node.js-%3E%3D24%20%3C25-339933.svg)](./package.json)

[Kho mã lõi (`lattice-dx`)](https://github.com/CTU-OpenPaw/lattice-dx) · [Cổng tài liệu (`lattice-docs`)](https://ctu-openpaw.github.io/lattice-docs/) · [Hồ sơ tổ chức (`CTU-OpenPaw`)](https://github.com/CTU-OpenPaw) · [Hướng dẫn đóng góp](./CONTRIBUTING.md)

</div>

---

## 1. Tổng quan

**`CTU-OpenPaw/lattice-templates`** cung cấp tập hợp các bản thiết kế luồng tự động hóa, bảng quyết định DMN, gói nghiệp vụ chuyên ngành, biểu mẫu công khai và gói giải pháp GitOps sẵn sàng nhập vào **LatticeDX `v0.4.2`**.

Mọi tệp trong kho đều được làm sạch tuyệt đối trước khi phát hành:
- **100% Pure-OSI `Apache-2.0`**: Không chứa thành phần giấy phép phi-OSI, không chứa `upstream/nocobase` hay `.gitmodules`, và không phụ thuộc npm bên ngoài trong bộ kiểm tra.
- **Zero Secrets & Zero PII**: Không chứa mật khẩu thật, API key, token, private key, hay `credentials.<type>.id` xuất từ hệ thống thực; chỉ sử dụng định danh tổng hợp và domain RFC 2606 (`.example.com`, `.example.org`).
- **Khóa phiên bản tiền-major `0.4.2`**: Toàn bộ manifest, package và metadata tuân thủ chuẩn `0.4.x` (`< 1.x`).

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

## 2. Danh mục 6 nhóm Template (`43` tệp JSON chuẩn hóa)

| Danh mục | Số lượng | Mục đích & Tích hợp LatticeDX `v0.4.2` | Tài liệu chi tiết |
| --- | --- | --- | --- |
| [`latticeflow-blueprints/`](./latticeflow-blueprints/) | **8** blueprints | DAG JSON v2 (`schemaVersion: 2`) tương thích 24 node gốc của LatticeFlow v2 (`saveDraft` / `publishRule`) | [Tiếng Việt](./latticeflow-blueprints/README.md) · [English](./latticeflow-blueprints/README.en.md) |
| [`n8n-workflows/`](./n8n-workflows/) | **10** workflows | `5` luồng chủ lực `dxos-*.json` + `5` luồng nghiệp vụ cho `n8nio/n8n:2.48.1` (`active: false`, sạch credential ID) | [Tiếng Việt](./n8n-workflows/README.md) · [English](./n8n-workflows/README.en.md) |
| [`dmn-tables/`](./dmn-tables/) | **3** bảng DMN + **1** bộ kiểm thử | Bảng quyết định (`FIRST` hit policy) cho phê duyệt chuỗi lạnh, điều phối CMMS & đối soát + 12 ca kiểm thử | [Tiếng Việt](./dmn-tables/README.md) · [English](./dmn-tables/README.en.md) |
| [`business-packs/`](./business-packs/) | **16** tệp JSON | Business Packs (`cmms-maintenance`, `coldchain-partner-settlement`), manifests, workflow templates, App Builder suites & solutions | [Tiếng Việt](./business-packs/README.md) · [English](./business-packs/README.en.md) |
| [`public-forms/`](./public-forms/) | **4** biểu mẫu | Biểu mẫu tiếp nhận công khai (`/v/form/:slug`) không PII, có honeypot `_hp_website` và giới hạn tần suất | [Tiếng Việt](./public-forms/README.md) · [English](./public-forms/README.en.md) |
| [`solution-bundles/`](./solution-bundles/) | **1** gói v3 | Gói giải pháp GitOps `latticedx.solution-bundle/v3` kèm chữ ký toàn vẹn `metadata.contentSha256` | [Tiếng Việt](./solution-bundles/README.md) · [English](./solution-bundles/README.en.md) |

### Chi tiết nhanh từng danh mục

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
- [`coldchain-starter-bundle.v3.json`](./solution-bundles/coldchain-starter-bundle.v3.json) — Gói giải pháp khởi đầu chuỗi lạnh chuẩn `latticedx.solution-bundle/v3` (`platformVersion: "0.4.2"`), gồm 2 vai trò tối thiểu (`ldx_manager`, `ldx_operator`), 2 portal (`/p/incidents`, `/p/logistics`), bảng tùy chỉnh `latticeCustomColdExcursions`, bảng DMN, SLA, quy tắc sự cố và chữ ký `metadata.contentSha256` hợp lệ.

---

## 3. Kiểm tra tự động & CI (`validate-templates.mjs`)

Kho lưu trữ đi kèm công cụ kiểm định độc lập không dùng dependency ngoài ([`scripts/validate-templates.mjs`](./scripts/validate-templates.mjs)) chạy trên **Node.js 24**:

```sh
git clone https://github.com/CTU-OpenPaw/lattice-templates.git
cd lattice-templates
node --check scripts/validate-templates.mjs
npm run validate
```

Bộ kiểm tra tự động xác minh:
1. Đầy đủ 9 tệp quản trị nguồn mở (`LICENSE`, `NOTICE`, `COPYRIGHT.txt`, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `SECURITY.md`, `README.md`, `README.en.md`, `.gitignore`) và `package.json` (`0.4.2`, `Apache-2.0`, 0 dependency ngoài).
2. Toàn bộ tệp `.mjs`, `.yml`, `.yaml` mang header `CTU-OpenPaw` + `SPDX-License-Identifier: Apache-2.0`.
3. Toàn bộ tệp JSON hợp lệ về cú pháp và khớp schema từng danh mục (DAG LatticeFlow v2, n8n không bọc array & không chứa `credentials.*.id`, DMN hitPolicy/operator, Public Form allowlist/honeypot, Solution Bundle v3 `contentSha256` + RBAC + quét XSS/custom code trên toàn bộ đối tượng bundle).
4. Quét bảo mật toàn repo: không chứa bí mật, không chứa email thật ngoài `.example*`/`.local`, không vi phạm khóa phiên bản `< 1.x` và không chứa tham chiếu phi-OSI.

---

## 4. Hệ sinh thái CTU-OpenPaw

| Kho mã nguồn | Vai trò | Liên kết |
| --- | --- | --- |
| **Core Platform** | Mã nguồn lõi LatticeDX `v0.4.2` (7 plugin NocoBase Apache-2.0, API, Workers, Compose) | [CTU-OpenPaw/lattice-dx](https://github.com/CTU-OpenPaw/lattice-dx) |
| **Documentation** | Cổng tài liệu song ngữ VitePress chính thức | [ctu-openpaw.github.io/lattice-docs](https://ctu-openpaw.github.io/lattice-docs/) |
| **Templates** | Kho Blueprint, n8n Workflow, DMN, Business Pack, Public Form & Solution Bundle v3 | [CTU-OpenPaw/lattice-templates](https://github.com/CTU-OpenPaw/lattice-templates) |
| **Organization** | Hồ sơ tổ chức & chính sách cộng đồng CTU-OpenPaw | [CTU-OpenPaw/.github](https://github.com/CTU-OpenPaw/.github) |

---

## 5. Ranh giới giấy phép & Thuộc tính nguồn mở

- Toàn bộ template, script và tài liệu trong `CTU-OpenPaw/lattice-templates` được phát hành theo giấy phép **[Apache-2.0](./LICENSE)** (`Copyright (C) 2026 CTU-OpenPaw`).
- Khi vận hành cùng hệ thống LatticeDX, container máy chủ `nocobase/nocobase:2.2.50` chạy tách biệt ngoài kho mã nguồn và giữ nguyên thuộc tính UI theo Khoản 5.2 (*Powered by NocoBase*, `v2.2.50`, `https://www.nocobase.com`, *License settings*). Xem chi tiết tại [`NOTICE`](./NOTICE) và [`COPYRIGHT.txt`](./COPYRIGHT.txt).
