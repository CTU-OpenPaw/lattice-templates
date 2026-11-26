**Tiếng Việt** | [English](./README.en.md)

# Gói Nghiệp vụ, Manifest & App Builder Suites (`business-packs/`)

Thư mục này tổng hợp các **Gói Nghiệp vụ Cài đặt 1-Click (Installable Business Packs)**, **Manifest Miền Cốt lõi**, **Mẫu Quy trình Poka-yoke**, **Bộ Ứng dụng Khởi tạo nhanh App Builder 2.0** và **Module Giải pháp Tham chiếu** được trích xuất trực tiếp từ nền tảng mã nguồn mở **LatticeDX `v0.4.2`** (`Apache-2.0`).

Tất cả mẫu đều đã được chuẩn hóa dữ liệu sạch (Zero PII, sử dụng tên miền mẫu RFC 2606 `.example.com`, mã mẫu trung tính `WO-CC-001`, `CLM-CC-001`, `LOT-MKT-001`), khóa phiên bản **`0.4.2`** và tuân thủ 100% giấy phép Pure-OSI `Apache-2.0`.

---

## Cấu trúc Thư mục (16 Tệp JSON + Tài liệu Song ngữ)

| Thư mục / Tệp | Số lượng | Mô tả | Nguồn gốc trong `lattice-dx` (`v0.4.2`) |
|---|---:|---|---|
| [`packs/`](#1-installable-business-packs-packs) | 2 | Gói nghiệp vụ đầy đủ gồm Collection + Portal + DMN + LatticeFlow v2 | `plugin-dxos-studio/src/server/domain-packs.js` |
| [`manifests/`](#2-module-manifests-manifests) | 5 | Manifest giao diện & workflow bundle miền cốt lõi | `plugin-lattice-foundation/src/shared/manifests/` & `packages/uc1-procurement/` |
| [`workflow-templates/`](#3-poka-yoke-workflow-templates-workflow-templates) | 4 | Mẫu quy trình tách vai trò (Poka-yoke) cài qua API | `plugin-dxos-studio/src/server/workflow-templates.js` |
| [`app-builder-suites/`](#4-app-builder-20-suites-app-builder-suites) | 3 | Đặc tả ứng dụng đa bảng khởi tạo từ ngôn ngữ tự nhiên | `plugin-dxos-ai/src/server/app-builder-planner.js` |
| [`solutions/`](#5-enterprise-module-solutions-solutions) | 2 | Module nghiệp vụ tham chiếu (schema + state machine + bindings) | `solutions/workflows/` & `solutions/integration/` |

---

## 1. Installable Business Packs (`packs/`)

Các gói nghiệp vụ trọn bộ cài đặt qua endpoint **`POST /api/dxosBuilder:installBusinessPack`** (yêu cầu quyền quản trị tổ chức và scope `write`):

| Tệp | `packKey` | Collection (`latticeCustom*`) | Bảng DMN | Quy tắc Tự động hóa | Cổng Portal |
|---|---|---|---|---|---|
| [`packs/cmms-maintenance.json`](./packs/cmms-maintenance.json) | `cmms-maintenance` | `latticeCustomWorkOrders` (9 trường) | `cmms_priority_routing_v1` | `auto_cmms_on_coldchain_fault` (tham chiếu `../../latticeflow-blueprints/coldchain-emergency.json`) | `/p/cmms` (`Bảo trì CMMS`) |
| [`packs/coldchain-partner-settlement.json`](./packs/coldchain-partner-settlement.json) | `coldchain-partner-settlement` | `latticeCustomPartnerClaims` (22 trường) | `coldchain_settlement_policy_v1` | `auto_coldchain_partner_settlement` (Graph v2, 8 nút / 7 cạnh, callback n8n 2 chiều) | `/p/partner-claims` (`Đối soát Đối tác`) |

### Ví dụ Cài đặt Business Pack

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

> **Lưu ý dữ liệu mẫu (`sampleRecords`):**
> - `cmms-maintenance.json`: `WO-CC-001`, `WO-CC-002` trên thiết bị mẫu `cold-chamber-hn-01`, `cold-truck-ct-02`.
> - `coldchain-partner-settlement.json`: `CLM-CC-001` (`LOT-MKT-001`, `claims@vnpost-cold.example.com`) và `CLM-CC-002` (`LOT-BIO-002`, `ops@ghn-cold.example.com`).

---

## 2. Module Manifests (`manifests/`)

Các tệp manifest định nghĩa cấu trúc block, quyền truy cập, biểu mẫu và liên kết hành động cho các miền vận hành chuẩn (`schemaVersion: 1` / `latticedx.workflow-bundle`):

| Tệp | ID / Định dạng | Tên miền / Tiêu đề | Route / Phạm vi |
|---|---|---|---|
| [`manifests/logistics.json`](./manifests/logistics.json) | `logistics` | Logistics (Đơn hàng & Tác vụ Kho) | `/lattice/apps/logistics` |
| [`manifests/incident.json`](./manifests/incident.json) | `incident` | Vận hành & Xử lý sự cố (IIoT + Bằng chứng AI) | `/lattice/apps/incident` |
| [`manifests/purchasing.json`](./manifests/purchasing.json) | `purchasing` | Mua sắm nội bộ | `/lattice/apps/purchasing` |
| [`manifests/work.json`](./manifests/work.json) | `work` | Công việc của tôi (Hộp việc & Phê duyệt hợp nhất) | `/lattice/apps/work` |
| [`manifests/workflow-bundle.json`](./manifests/workflow-bundle.json) | `procurement-bundle-v1` | Quy trình mua sắm và bàn giao tài sản (UC1) | `latticedx.workflow-bundle` (`formatVersion: 1`) |

---

## 3. Poka-yoke Workflow Templates (`workflow-templates/`)

Các mẫu quy trình NocoBase Workflow kèm cơ chế **Poka-yoke chống tự duyệt** (`assertDistinctIds` — bắt buộc tách biệt người gửi, người duyệt và người thực hiện) được cài đặt qua **`POST /api/dxosStudio:installWorkflow`**:

| Tệp | `key` | Collection | Tham số Nhân sự Bắt buộc (`requiredBindings`) | Số Nút |
|---|---|---|---|---:|
| [`workflow-templates/procurement.json`](./workflow-templates/procurement.json) | `procurement` | `latticeRequests` | `reviewerEmployeeId`, `assigneeEmployeeId` | 14 |
| [`workflow-templates/logistics-5step.json`](./workflow-templates/logistics-5step.json) | `logistics-5step` | `latticeOrders` | `managerEmployeeId`, `warehouseEmployeeId`, `dispatcherEmployeeId`, `driverEmployeeId` | 22 |
| [`workflow-templates/incident-uc2.json`](./workflow-templates/incident-uc2.json) | `incident-uc2` | `latticeIncidentCases` | `reviewerEmployeeId`, `assigneeEmployeeId` | 20 |
| [`workflow-templates/internal-service.json`](./workflow-templates/internal-service.json) | `internal-service` | `latticeServiceTickets` | `reviewerEmployeeId`, `assigneeEmployeeId` | 14 |

### Ví dụ Cài đặt Mẫu Quy trình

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

> Thay thế `"org-example"` và các ID nhân sự mẫu (`"101"`–`"104"`) bằng ID nhân sự đang hoạt động trong tổ chức mục tiêu trước khi triển khai thực tế.

---

## 4. App Builder 2.0 Suites (`app-builder-suites/`)

Ba bộ đặc tả ứng dụng đa bảng (ER nhiều bảng, trường công thức `formula`, vai trò `ldx_*` RLS, cổng Portal & block Native v2 `Dxos*BlockModel`) sẵn sàng xem trước qua **`POST /api/dxosAi:planBuiltApp`** và dựng trực tiếp qua **`POST /api/dxosAi:buildBuiltApp`**:

| Tệp | `appKey` | Tên Ứng dụng | Chủ đề (`creativeTheme`) | Bảng Dữ liệu (`collections`) | Vai trò & Cổng Portal |
|---|---|---|---|---|---|
| [`app-builder-suites/clinic-suite.json`](./app-builder-suites/clinic-suite.json) | `clinic-suite` | Quản lý Phòng khám Đa khoa | `clean-light` | `latticeCustomClinicPatients`, `latticeCustomClinicVisits`, `latticeCustomClinicPrescriptions` | `ldx_clinic_staff` → `/p/clinic-ops` |
| [`app-builder-suites/b2b-crm-suite.json`](./app-builder-suites/b2b-crm-suite.json) | `b2b-crm-suite` | CRM Bán hàng B2B | `royal-indigo` | `latticeCustomCrmAccounts`, `latticeCustomCrmDeals` | `ldx_crm_sales` → `/p/b2b-crm` |
| [`app-builder-suites/internal-itsm-suite.json`](./app-builder-suites/internal-itsm-suite.json) | `internal-itsm-suite` | ITSM Hỗ trợ Nội bộ | `industrial-cockpit` | `latticeCustomItAssets`, `latticeCustomItTickets` | `ldx_itsm_agent` → `/p/itsm-desk` |

### Ví dụ Plan-Diff & Build bằng App Builder 2.0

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

Các đặc tả module tham chiếu định dạng `latticedx.enterprise-module` (`formatVersion: 1`, phiên bản đã chuẩn hóa `"0.4.2"`):

| Tệp | `id` | Phiên bản | Nội dung |
|---|---|---|---|
| [`solutions/incident-module.json`](./solutions/incident-module.json) | `incident` | `0.4.2` | Schema `incident-asset`, `incident-rule` và luồng chuyển trạng thái `incident-response` (10 bước tích hợp connector AI) |
| [`solutions/asset-review.json`](./solutions/asset-review.json) | `team-asset` | `0.4.2` | Schema `team-asset-data`, luồng `team-asset-review` (`approve` / `reopen`) và binding `asset-review` |

---

## Kiểm tra Hợp lệ & Giấy phép

| Hạng mục | Chi tiết |
| --- | --- |
| Giấy phép | Apache-2.0 (`CTU-OpenPaw`). |
| Chuẩn hóa `v0.4.2` | Tuân thủ khóa phiên bản `0.4.2` (`< 1.0`), không chứa mã định danh phiên bản cũ, không chứa khóa bí mật, không chứa PII thật, không chứa thành phần ngoài chuẩn Pure-OSI. |

Kiểm tra nhanh cú pháp JSON bằng Node.js:

```bash
node -e "const fs=require('fs'),p=require('path');const w=(d)=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?w(p.join(d,e.name)):[p.join(d,e.name)]);for(const f of w('.')){if(f.endsWith('.json'))JSON.parse(fs.readFileSync(f,'utf8'));}console.log('OK');"
```
