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
  <strong>Tiếng Việt</strong> | <a href="./README.en.md">English</a>
</p>

<p align="center">
  <a href="https://github.com/CTU-OpenPaw/lattice-templates/actions/workflows/validate.yml"><img src="https://github.com/CTU-OpenPaw/lattice-templates/actions/workflows/validate.yml/badge.svg" alt="Validate Templates" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-44403C.svg?style=flat-square" alt="License: Apache-2.0" /></a>
  <a href="https://github.com/CTU-OpenPaw/lattice-dx"><img src="https://img.shields.io/badge/LatticeDX-0.4.2-D94E1F.svg?style=flat-square" alt="LatticeDX: 0.4.2" /></a>
</p>

<p align="center">
  <a href="https://github.com/CTU-OpenPaw/lattice-dx">Nền tảng lõi</a> ·
  <a href="https://ctu-openpaw.github.io/lattice-docs/">Tài liệu</a> ·
  <a href="#danh-mục-6-nhóm-template">Danh mục</a> ·
  <a href="#kiểm-định-cli-và-nhập-vào-studio">Kiểm định CLI</a> ·
  <a href="./CONTRIBUTING.md">Đóng góp</a>
</p>

---

**`CTU-OpenPaw/lattice-templates`** là kho mẫu cấu hình chính thức theo giấy phép `Apache-2.0` dành cho hệ điều hành doanh nghiệp **LatticeDX `0.4.2`**, cung cấp `43` tệp JSON chuẩn hóa qua 6 danh mục từ luồng DAG LatticeFlow v2 đến gói GitOps `latticedx.solution-bundle/v3`. Mọi thành phần đều tuân thủ chuẩn Pure-OSI, loại bỏ hoàn toàn bí mật xác thực và PII thực (chỉ dùng định danh tổng hợp cùng tên miền RFC 2606 `.example.com`, `.example.org`), đồng thời khóa phiên bản tiền-major ở `0.4.2`.

## Kiến trúc GitOps Solution Bundle v3

Các mẫu trong kho đi qua bước kiểm tra tĩnh không phụ thuộc ngoài (`scripts/validate-templates.mjs`) trước khi nạp vào **LatticeDX Control Studio** qua cơ chế xem trước diff, chụp snapshot `latticeUiSnapshots` và đồng bộ tùy chọn sang runtime `n8n` bên ngoài.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/solution-bundle-gitops-dark.webp" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/solution-bundle-gitops-light.webp" />
    <img src="./assets/solution-bundle-gitops-light.webp" alt="Vòng đời GitOps của Solution Bundle v3 từ lattice-templates vào LatticeDX Control Studio" width="100%" />
  </picture>
</p>

Xem đặc tả schema và cơ chế rollback chi tiết tại [tài liệu Solution Bundles v3](https://ctu-openpaw.github.io/lattice-docs/studio/solution-bundles).

## Danh mục 6 nhóm Template

| Danh mục | Số lượng | Chuẩn tích hợp LatticeDX `0.4.2` | Tài liệu chi tiết |
| :--- | :---: | :--- | :--- |
| [`latticeflow-blueprints/`](./latticeflow-blueprints/) | `8` | DAG JSON v2 (`schemaVersion: 2`) cho 24 loại node gốc của LatticeFlow (`saveDraft` / `publishRule`) | [Tiếng Việt](./latticeflow-blueprints/README.md) · [English](./latticeflow-blueprints/README.en.md) |
| [`n8n-workflows/`](./n8n-workflows/) | `10` | `5` luồng `dxos-*.json` và `5` luồng nghiệp vụ cho `n8nio/n8n:2.48.1` (`active: false`, sạch credential ID) | [Tiếng Việt](./n8n-workflows/README.md) · [English](./n8n-workflows/README.en.md) |
| [`dmn-tables/`](./dmn-tables/) | `3` + `1` bộ test | Bảng quyết định FEEL (`FIRST` hit policy) cho chuỗi lạnh, CMMS, đối soát và `12` ca đánh giá | [Tiếng Việt](./dmn-tables/README.md) · [English](./dmn-tables/README.en.md) |
| [`business-packs/`](./business-packs/) | `16` | Packs, manifests, workflow templates, App Builder suites và solutions | [Tiếng Việt](./business-packs/README.md) · [English](./business-packs/README.en.md) |
| [`public-forms/`](./public-forms/) | `4` | Biểu mẫu `/v/form/:slug` không PII, bảo vệ honeypot `_hp_website` và giới hạn tần suất | [Tiếng Việt](./public-forms/README.md) · [English](./public-forms/README.en.md) |
| [`solution-bundles/`](./solution-bundles/) | `1` | Gói GitOps `latticedx.solution-bundle/v3` kèm chữ ký toàn vẹn `metadata.contentSha256` | [Tiếng Việt](./solution-bundles/README.md) · [English](./solution-bundles/README.en.md) |

### Chỉ mục tệp theo danh mục

| Nhóm | Tệp mẫu trong kho |
| :--- | :--- |
| `latticeflow-blueprints/` (`8`) | `coldchain-emergency.json`, `coldchain-partner-settlement.json`, `enterprise-n8n-compliance.json`, `mkt-quarantine.json`, `partner-webhook-sync.json`, `procurement-hitl-approval.json`, `scheduled-ai-digest.json`, `sla-escalation.json` |
| `n8n-workflows/` (`10`) | `dxos-coldchain-alert-orchestrator.json`, `dxos-enterprise-compliance-orchestrator.json`, `dxos-enterprise-error-handler.json`, `dxos-epod-partner-sync.json`, `dxos-external-app-inbound-callback.json`, `logistics-order-webhook.json`, `uc1-handover-sample.json`, `uc1-handover.json`, `uc1-intake.json`, `uc2-observation-review.json` |
| `dmn-tables/` (`4`) | `cold_chain_approval_v1.json`, `cmms_priority_routing_v1.json`, `coldchain_settlement_policy_v1.json`, `sample-evaluations.json` (`12` ca kiểm thử) |
| `business-packs/` (`16`) | `packs/` (`cmms-maintenance.json`, `coldchain-partner-settlement.json`); `manifests/` (`logistics.json`, `incident.json`, `purchasing.json`, `work.json`, `workflow-bundle.json`); `workflow-templates/` (`procurement.json`, `logistics-5step.json`, `incident-uc2.json`, `internal-service.json`); `app-builder-suites/` (`clinic-suite.json`, `b2b-crm-suite.json`, `internal-itsm-suite.json`); `solutions/` (`incident-module.json`, `asset-review.json`) |
| `public-forms/` (`4`) | `partner-intake.json`, `coldchain-incident-report.json`, `customer-service-ticket.json`, `order-inquiry.json` |
| `solution-bundles/` (`1`) | [`coldchain-starter-bundle.v3.json`](./solution-bundles/coldchain-starter-bundle.v3.json) — Định nghĩa vai trò `ldx_operator` và `ldx_manager`, hai portal (`/p/incidents`, `/p/logistics`), collection `latticeCustomColdLotLogs`, DMN/SLA và chữ ký `metadata.contentSha256` |

## Kiểm định CLI và nhập vào Studio

### Chạy bộ kiểm tra không phụ thuộc ngoài

[`scripts/validate-templates.mjs`](./scripts/validate-templates.mjs) chỉ sử dụng thư viện chuẩn của **Node.js 24** (`>=24 <25`) và không cài thêm gói npm ngoài:

```sh
git clone https://github.com/CTU-OpenPaw/lattice-templates.git
cd lattice-templates
node --check scripts/validate-templates.mjs
npm run validate
```

Công cụ kiểm tra đồng thời 4 nhóm ràng buộc:
1. Tồn tại và tính hợp lệ của 9 tệp quản trị nguồn mở (`LICENSE`, `NOTICE`, `COPYRIGHT.txt`, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `SECURITY.md`, `README.md`, `README.en.md`, `.gitignore`) cùng `package.json` (`0.4.2`, `Apache-2.0`, `0` dependency).
2. Header `CTU-OpenPaw` và `SPDX-License-Identifier: Apache-2.0` trên toàn bộ tệp `.mjs`, `.yml`, `.yaml`.
3. Cú pháp JSON và schema riêng từng danh mục (DAG LatticeFlow v2, đối tượng đơn n8n với `active: false` và không có `credentials.*.id`, DMN hit policy/toán tử, allowlist/honeypot cho Public Form, và `contentSha256` cùng quét XSS/custom code cho Solution Bundle v3).
4. Quét toàn repo để chặn bí mật, email thật ngoài `.example*`/`.local`, phiên bản vượt khóa `< 1.x` và tham chiếu phi-OSI.

### Nhập Solution Bundle v3 qua API Control Studio

`dxosStudio` cung cấp 4 endpoint quản lý vòng đời GitOps: `dxosStudio:solutionBundleExport`, `dxosStudio:solutionBundleDiff`, `dxosStudio:solutionBundleImport` (mặc định `dryRun: true`) và `dxosStudio:solutionBundleRollback` (khôi phục từ snapshot `latticeUiSnapshots` tại `portalSlug: '__gitops_bundle__'`).

```sh
# 1. Xem trước diff (dry-run, chưa ghi vào cơ sở dữ liệu)
curl -X POST https://dx.example.com/api/dxosStudio:solutionBundleDiff \
  -H "Authorization: Bearer <DXOS_API_TOKEN>" \
  -H "Content-Type: application/json" \
  -d "{\"bundle\": $(cat solution-bundles/coldchain-starter-bundle.v3.json)}"

# 2. Nhập vào Control Studio với cờ dryRun: false sau khi duyệt diff
curl -X POST https://dx.example.com/api/dxosStudio:solutionBundleImport \
  -H "Authorization: Bearer <DXOS_API_TOKEN>" \
  -H "Content-Type: application/json" \
  -d "{\"dryRun\": false, \"bundle\": $(cat solution-bundles/coldchain-starter-bundle.v3.json)}"
```

Giá trị `metadata.contentSha256` được tính bằng SHA-256 hex trên `JSON.stringify` theo đúng thứ tự 8 khóa payload: `roles`, `portals`, `workflows`, `aiProfiles`, `customCollections`, `connectors`, `routesAndBlocks` và `governance`.

## Hệ sinh thái CTU-OpenPaw

| Kho mã nguồn | Vai trò | Liên kết |
| :--- | :--- | :--- |
| **Core Platform** | Mã nguồn lõi LatticeDX `0.4.2` (7 plugin Apache-2.0, API, Workers, Compose) | [CTU-OpenPaw/lattice-dx](https://github.com/CTU-OpenPaw/lattice-dx) |
| **Documentation** | Cổng tài liệu kỹ thuật song ngữ VitePress | [ctu-openpaw.github.io/lattice-docs](https://ctu-openpaw.github.io/lattice-docs/) |
| **Templates** | Kho Blueprint, n8n Workflow, DMN, Business Pack, Public Form và Solution Bundle v3 | [CTU-OpenPaw/lattice-templates](https://github.com/CTU-OpenPaw/lattice-templates) |
| **Organization** | Hồ sơ tổ chức và quy chuẩn cộng đồng CTU-OpenPaw | [CTU-OpenPaw/.github](https://github.com/CTU-OpenPaw/.github) |

## Giấy phép và thuộc tính nguồn mở

- Toàn bộ template, script và tài liệu trong `CTU-OpenPaw/lattice-templates` được phát hành theo giấy phép **[Apache-2.0](./LICENSE)** (`Copyright (C) 2026 CTU-OpenPaw`).
- Khi triển khai cùng hệ thống LatticeDX, container máy chủ `nocobase/nocobase:2.2.50` chạy tách biệt ngoài kho mã nguồn này và giữ nguyên thuộc tính giao diện theo Khoản 5.2 (*Powered by NocoBase*, `v2.2.50`, `https://www.nocobase.com`, *License settings*). Xem chi tiết tại [`NOTICE`](./NOTICE) và [`COPYRIGHT.txt`](./COPYRIGHT.txt).
