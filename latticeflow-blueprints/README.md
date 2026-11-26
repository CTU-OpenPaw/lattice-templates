**Tiếng Việt** | [English](./README.en.md)

# LatticeFlow v2 DAG Blueprints (`v0.4.2`)

Bộ **8 blueprint DAG LatticeFlow v2** chuẩn hóa, sẵn sàng nhập (import) trực tiếp vào **DX-OS Flow Studio** hoặc qua REST API của **LatticeDX `v0.4.2`** (`Apache-2.0`, 100% Pure-OSI).

- **7 blueprint lõi** được trích xuất nguyên bản từ `plugins/nocobase/plugin-dxos-studio/src/server/flow/blueprints/*.json`.
- **1 blueprint đối soát đối tác (`coldchain-partner-settlement.json`)** được xuất trực tiếp từ `buildPartnerSettlementGraphV2()` trong `plugins/nocobase/plugin-dxos-studio/src/server/domain-packs.js` kèm `sampleEvent` sạch theo chuẩn RFC 2606 (`.example.com`).

---

## 1. Danh mục 8 Blueprint LatticeFlow v2

| Tệp JSON | `ruleKey` / `blueprintKey` | Danh mục | Sự kiện kích hoạt (`triggerEventType`) | Bảng DMN (`dmnTableKey`) | Nút / Nhánh | Điều kiện tiên quyết (Pack / Connector) |
|---|---|---|---|---|---:|---|
| [`coldchain-emergency.json`](./coldchain-emergency.json) | `auto_cmms_on_coldchain_fault` | `cold-chain` | `alarm.triggered,device.offline` | `cmms_priority_routing_v1` | 9 / 8 | Business Pack `cmms-maintenance` (`latticeCustomWorkOrders`) + connector `n8n-coldchain-orchestrator` |
| [`coldchain-partner-settlement.json`](./coldchain-partner-settlement.json) | `auto_coldchain_partner_settlement` | `cold-chain` | `coldchain.settlement_requested,lot.held_mkt` | `coldchain_settlement_policy_v1` | 8 / 7 | Business Pack `coldchain-partner-settlement` (`latticeCustomPartnerClaims`) + connector `n8n-enterprise-orchestrator` |
| [`mkt-quarantine.json`](./mkt-quarantine.json) | `auto_mkt_quarantine_response` | `wms` | `lot.held_mkt` | `cold_chain_approval_v1` | 8 / 7 | Bảng lõi `latticeIncidentCases` + DMN `cold_chain_approval_v1` + connector `n8n-coldchain-orchestrator` |
| [`sla-escalation.json`](./sla-escalation.json) | `auto_sla_breach_escalation` | `sla` | `sla.warning,sla.breached` | `null` | 5 / 4 | Bảng lõi `latticeServiceTickets` |
| [`procurement-hitl-approval.json`](./procurement-hitl-approval.json) | `auto_procurement_hitl_approval` | `erp-procurement` | `record.latticeRequests.create` | `null` | 7 / 6 | Bảng lõi `latticeRequests` + hàng đợi phê duyệt HITL (`control.approval`) |
| [`scheduled-ai-digest.json`](./scheduled-ai-digest.json) | `auto_scheduled_ai_digest` | `ai-ops` | `schedule.cron` (`0 8 * * 1-5`, `Asia/Ho_Chi_Minh`) | `null` | 5 / 4 | Bảng lõi `latticeIncidentCases` + cấu hình LLM (`ai.llm`) |
| [`partner-webhook-sync.json`](./partner-webhook-sync.json) | `auto_partner_webhook_sync` | `b2b-integration` | `webhook.inbound` (`partner-sync`, HMAC `X-Lattice-Signature-256`) | `null` | 6 / 5 | Connector `erp-webhook-sync` + khóa HMAC inbound |
| [`enterprise-n8n-compliance.json`](./enterprise-n8n-compliance.json) | `auto_enterprise_n8n_compliance` | `n8n-orchestration` | `record.latticeRequests.create` | `coldchain_settlement_policy_v1` | 7 / 6 | Bảng lõi `latticeRequests` + connector `n8n-enterprise-orchestrator` (`/webhook/latticedx/v1/enterprise-compliance-orchestrator`) |

---

## 2. Kiến trúc Chuỗi sự kiện & Phân nhánh điển hình

Ví dụ luồng `auto_coldchain_partner_settlement` kết hợp Event Trigger, DMN, Conditional Branch, Transform, ORM Create, Stock n8n 26 nút và Role Notification:

```text
[trigger.event: coldchain.settlement_requested / lot.held_mkt]
  └─> [logic.dmn: coldchain_settlement_policy_v1]
        └─> [control.if: dmn.approveClaim == true]
              └─(true)─> [logic.transform: Tính settlementAmountVnd]
                            └─> [data.create: latticeCustomPartnerClaims]
                                  └─> [integration.http: n8n-enterprise-orchestrator (26 nút)]
                                        ├──(main)──> [notify.send: dmn.assignedRole]
                                        └──(error)─> [notify.send: ldx_operator]
```

| Bước | Loại nút | Mục tiêu / Điều kiện | Nhánh đầu ra |
| --- | --- | --- | --- |
| 1 | `trigger.event` | `coldchain.settlement_requested` hoặc `lot.held_mkt` | `main` -> Bước 2 |
| 2 | `logic.dmn` | Đánh giá bảng `coldchain_settlement_policy_v1` | `main` -> Bước 3 |
| 3 | `control.if` | Kiểm tra `dmn.approveClaim == true` | `true` -> Bước 4 |
| 4 | `logic.transform` | Tính toán `settlementAmountVnd` từ ngữ cảnh sự kiện | `main` -> Bước 5 |
| 5 | `data.create` | Tạo bản ghi trong `latticeCustomPartnerClaims` | `main` -> Bước 6 |
| 6 | `integration.http` | Gọi `n8n-enterprise-orchestrator` (26 nút) | `main` / `error` -> Bước 7 |
| 7 | `notify.send` | Gửi thông báo tới `dmn.assignedRole` (`main`) hoặc `ldx_operator` (`error`) | Kết thúc |

---

## 3. Cấu trúc tệp Blueprint JSON (`schemaVersion: 2`)

Mỗi tệp `*.json` trong thư mục này tuân thủ đúng cấu trúc `flow/blueprints/*.json` và `flow/schema.js`:

```json
{
  "blueprintKey": "auto_...",
  "ruleKey": "auto_...",
  "name": "Tên hiển thị quy trình",
  "description": "Mô tả chi tiết luồng xử lý và vai trò",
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

> **Lưu ý về `graphJson`**: Phần tử `graphJson` là đối tượng đồ thị v2 chuẩn hóa được `validateFlowGraph()` kiểm tra trực tiếp. Các trường ngoài (`blueprintKey`, `ruleKey`, `name`, `description`, `triggerEventType`, `dmnTableKey`, `cooldownSec`, `maxDepth`, `active`) là siêu dữ liệu (metadata) để tạo/cập nhật bản ghi trong `latticeAutomationRules`, còn `sampleEvent` dùng để chạy thử (Dry-Run / Replay) ngay trên canvas.

---

## 4. Hướng dẫn Nhập & Triển khai trên LatticeDX `v0.4.2`

### Cách 1: Nhập qua giao diện DX-OS Flow Studio

1. Mở **DX-OS Control Studio** → tab **Tự động hóa (LatticeFlow v2)** hoặc đường dẫn `/admin/settings/workflow/automation`.
2. Nếu dùng blueprint CMMS hoặc Đối soát Đối tác, hãy cài đặt trước Business Pack tương ứng (`cmms-maintenance` hoặc `coldchain-partner-settlement`) để hệ thống tạo sẵn collection `latticeCustom*` và bảng DMN.
3. Chọn **Tạo quy trình mới** hoặc mở quy trình cần chỉnh sửa, nhấn nút **`{} DSL`** trên thanh công cụ Flow Studio.
4. Dán phần `graphJson` (hoặc toàn bộ cấu trúc quy trình hỗ trợ DSL JSON/YAML), điền `ruleKey` / `name` / `triggerEventType`.
5. Nhấn **Hợp lệ** để kiểm tra đồ thị DAG, nhấn **Thử (Dry-Run)** với `sampleEvent` đi kèm, sau đó chọn **Lưu nháp (`saveDraft`)** hoặc **Publish v2 (`publishRule`)**.

### Cách 2: Nhập bằng REST API (`saveDraft` & `publishRule`)

Tất cả blueprint đều nhập trực tiếp được qua 2 endpoint chính thức trong `automation-engine.js` (yêu cầu session quản trị hoặc Scoped PaaS API Key `ldx_pat_*` có scope `write`):

#### Bước A (tùy chọn): Cài đặt Business Pack cho collection tùy chỉnh & DMN

```bash
curl -X POST "https://localhost/api/dxosStudio:installBusinessPack" \
  -H "Authorization: Bearer ${LDX_PAT_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "organizationId": 1,
    "packKey": "coldchain-partner-settlement"
  }'
```

#### Bước B: Lưu bản nháp (`POST /api/dxosAutomations:saveDraft`)

Payload gửi `draftGraphJson` lấy từ `blueprint.graphJson`:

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

#### Bước C: Phát hành phiên bản chính thức (`POST /api/dxosAutomations:publishRule`)

Endpoint này xác thực toàn bộ đồ thị qua `validateFlowGraph()`, ghi nhận snapshot bất biến vào `latticeAutomationRuleVersions` và kích hoạt `active: true`:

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

## 5. Tham chiếu 24 Nút & Ràng buộc Bảo mật (`flow/registry.js` & `flow/validator.js`)

| Nhóm (`category`) | Số lượng | Các loại nút (`type`) | Cổng đầu vào (`inputs`) | Cổng đầu ra (`outputs`) |
|---|---:|---|---|---|
| `trigger` | 5 | `trigger.event`, `trigger.record`, `trigger.schedule`, `trigger.webhook`, `trigger.manual` | *(không có)* | `main` |
| `control` | 8 | `control.if`, `control.switch`, `control.parallel`, `control.merge`, `control.loop`, `control.delay`, `control.approval`, `control.subflow` | `in` | `control.if`: `true,false,error` · `control.switch`: `case_0,case_1,case_2,default,error` · `control.loop`: `item,done,error` · `control.approval`: `approved,rejected,error` · Còn lại: `main,error` |
| `data` | 3 | `data.query`, `data.create`, `data.update` | `in` | `main,error` |
| `logic` | 2 | `logic.dmn`, `logic.transform` | `in` | `main,error` |
| `ai` | 2 | `ai.llm`, `ai.agent` | `in` | `main,error` |
| `integration` | 4 | `integration.http`, `iot.twin_command`, `notify.send`, `event.emit` | `in` | `main,error` |

### Ràng buộc kiểm tra tĩnh của `validateFlowGraph()`

| Quy tắc kiểm tra | Ràng buộc thực thi |
| --- | --- |
| Giới hạn đồ thị DAG | `version = 2`, tối đa `50` nút (`MAX_FLOW_NODES`), độ sâu đệ quy subflow tối đa `8` (`MAX_HARD_DEPTH`), vòng lặp `control.loop` tối đa `100` lần (`MAX_LOOP_ITERATIONS`), không tự nối và không có chu trình (`FLOW_CYCLE_DETECTED`), và bắt buộc có đúng `1` nút `trigger.*` khi `requireTrigger: true`. |
| Allowlist bảng dữ liệu | Chỉ chấp nhận 9 collection nghiệp vụ lõi (`latticeRequests`, `latticeOrders`, `latticeOrderLines`, `latticeServiceTickets`, `latticeParaDocuments`, `latticeIncidentCases`, `latticeLocations`, `latticeAssets`, `latticeAgentProposals`) hoặc collection tùy chỉnh khớp mẫu `^latticeCustom[A-Z][A-Za-z0-9]{1,40}$` (ví dụ `latticeCustomWorkOrders`, `latticeCustomPartnerClaims`). Mọi bảng hệ thống/nhạy cảm (`latticeApiKeys`, `latticeConnectors`, `latticePkiKeys`, `latticeCryptoLedger`, `users`, `roles`, ...) đều bị chặn. |
| An toàn Template & Chống SSRF | Cấm `${...}`, khóa prototype (`__proto__`, `constructor`, `prototype`), và kiểm tra tĩnh URL trên `integration.http` / `ai.llm` / `iot.twin_command` để chặn truy cập metadata/SSRF nội bộ không hợp lệ. |

---

## 6. Kiểm tra hợp lệ cục bộ & Giấy phép

- Để xác thực toàn bộ 8 blueprint bằng trình kiểm tra gốc của `plugin-dxos-studio`, chạy `validateFlowGraph(bp.graphJson, { nodeRegistry: registry, requireTrigger: true })` đối chiếu trực tiếp với `flow/registry.js`.
- Tất cả blueprint trong thư mục này tuân thủ chính sách **Pure-OSI `Apache-2.0`** và khóa phiên bản phát hành hiện tại **`0.4.2`** (`0.x` pre-GA) — không chứa khóa bí mật, dữ liệu cá nhân thật (chỉ dùng tên miền giữ chỗ `.example.com` theo RFC 2606), hay thành phần không đạt chuẩn OSI.
