<!--
SPDX-License-Identifier: Apache-2.0
Copyright (C) 2026 CTU-OpenPaw
-->

# Gói Giải pháp Chuỗi lạnh (Solution Bundle v3 — `v0.4.2`)

[Tiếng Việt](./README.md) | [English](./README.en.md)

Thư mục này cung cấp gói giải pháp khởi đầu **`coldchain-starter-bundle.v3.json`** theo chuẩn **`latticedx.solution-bundle/v3`** dành cho LatticeDX `0.4.2`. Gói giải pháp đóng gói đầy đủ vai trò `ldx_*`, 2 portal `/p/incidents` và `/p/logistics`, DAG workflow, hồ sơ AI `dxos-coldchain-ops`, bảng tùy biến `latticeCustomColdLotLogs`, cấu trúc `routesAndBlocks` với các BlockModel gốc, cùng chính sách quản trị DMN/SLA/Incident/Webhook — hoàn toàn **không chứa khóa bí mật hay mã JS thực thi**.

## Thành phần trong `coldchain-starter-bundle.v3.json`

| Phần (`section`) | Nội dung mẫu | Ràng buộc an toàn (`validateSolutionBundle`) |
|---|---|---|
| `metadata` | `schemaVersion: "latticedx.solution-bundle/v3"`, `platformVersion: "0.4.2"`, `organizationId: "org-coldchain-starter"` | `contentSha256` khớp chuẩn SHA-256 trên payload 8 khóa |
| `roles` | `ldx_operator`, `ldx_manager` | Chỉ dùng tiền tố `ldx_*`, `allowAll: false`, `allowConfigure: false`, phân quyền tài nguyên tường minh |
| `portals` | `ldx-portal-incidents` (`/p/incidents`), `ldx-portal-logistics` (`/p/logistics`) | UID khớp `^ldx-portal-[a-z0-9-]+$`, bắt buộc `authCheck: true` |
| `workflows` | `wf_coldchain_alert_triage` (3 node DAG: trigger → DMN → notify) | Đồ thị DAG không chu trình (`validateWorkflowNodesDag`) |
| `aiProfiles` | `dxos-coldchain-ops` (`isAdminBuilder: false`) | Chế độ công cụ `ALLOW` / `ASK` tường minh, không có quyền admin builder |
| `customCollections` | `latticeCustomColdLotLogs` (kèm quan hệ `belongsTo` tới `latticeOrders`) | Tên bảng bắt đầu bằng `latticeCustom*`, trường hợp lệ |
| `connectors` | `coldchain_orion_ld_broker` (`requiresSecretConfig: true`, `enabled: false`) | Đã khử hoàn toàn thông tin xác thực nhạy cảm trước khi xuất gói |
| `routesAndBlocks` | 4 route cây menu + 6 `flowModels` (`GridModel`, `DxosWebGisBlockModel`, `DxosKpiMetricBlockModel`, `DxosKanbanScheduleBlockModel`, `DxosWmsOpsBlockModel`) | Chỉ dùng BlockModel trong allowlist `ALLOWED_FLOW_MODEL_USES`, không chứa `jsCode` hay XSS |
| `governance` | Bảng DMN `cold_chain_approval_v1`, 2 chính sách SLA, quy tắc sự cố `RULE-COLDCHAIN-MKT-HI`, 1 webhook HTTPS mẫu (`active: false`) | URL webhook tuân thủ chống SSRF (bắt buộc HTTPS trong môi trường production) |

## Xác minh Toàn vẹn `metadata.contentSha256`

Hàm `exportSolutionBundle()` trong `plugins/nocobase/plugin-dxos-studio/src/server/solution-bundle.js` tính `contentSha256` bằng SHA-256 trên chuỗi JSON của đúng 8 khóa theo thứ tự:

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

## Hướng dẫn Nhập gói (Dry-Run & Apply)

1. Mở **DX-OS Control Studio → GitOps / Solution Bundle v3** (hoặc gọi API quản trị `dxosBundle:previewImport`).
2. Tải lên tệp [`coldchain-starter-bundle.v3.json`](./coldchain-starter-bundle.v3.json) để xem bảng so sánh diff trước khi áp dụng.
3. Sau khi nhập, cấu hình thông tin xác thực cho connector `coldchain_orion_ld_broker` và kích hoạt webhook nếu cần dùng môi trường thực tế.

> **Giấy phép**: Apache-2.0 — Thuộc hệ sinh thái nguồn mở [CTU-OpenPaw/lattice-templates](https://github.com/CTU-OpenPaw/lattice-templates).
