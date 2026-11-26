**Tiếng Việt** | [English](./README.en.md)

# Bảng Quyết định DMN (`dmn-tables/`)

Thư mục này cung cấp **3 bảng quyết định DMN (Decision Model and Notation)** đang vận hành thực tế trên nền tảng **LatticeDX `0.4.2`** (`@latticedx/plugin-dxos-studio`), cùng bộ **12 kịch bản kiểm thử tất định (`sample-evaluations.json`)** bao phủ toàn bộ 12 luật quyết định.

Tất cả tệp được phát hành theo giấy phép mã nguồn mở thuần OSI **Apache-2.0**, không chứa dữ liệu cá nhân (Zero-PII), không chứa bí mật/token và tương thích trực tiếp với action `dxosDmn:saveTable`, trình soạn thảo trực quan DMN trong **DX-OS Control Studio** và nút `logic.dmn` trong **LatticeFlow v2**.

---

## 1. Danh mục Bảng Quyết định

| `tableKey` | Tệp JSON | Hit Policy | Đầu vào (`inputsJson`) | Đầu ra (`outputsJson`) | Số luật | Kịch bản áp dụng |
|---|---|---|---|---|---:|---|
| `cold_chain_approval_v1` | [`cold_chain_approval_v1.json`](./cold_chain_approval_v1.json) | `FIRST` | `totalAmountM`, `maxTempC` | `approvalTier`, `slaMinutes` | 3 | Phê duyệt đơn hàng chuỗi lạnh & kiểm soát ngưỡng nhiệt MKT |
| `cmms_priority_routing_v1` | [`cmms_priority_routing_v1.json`](./cmms_priority_routing_v1.json) | `FIRST` | `severity`, `eventType` | `workOrderPriority`, `assignedRole`, `slaHours` | 4 | Phân luồng mức độ ưu tiên & vai trò xử lý lệnh bảo trì CMMS |
| `coldchain_settlement_policy_v1` | [`coldchain_settlement_policy_v1.json`](./coldchain_settlement_policy_v1.json) | `FIRST` | `severity`, `riskScore`, `temperatureC`, `amount`, `slaOverdueMinutes` | `settlementTier`, `settlementRatePct`, `approveClaim`, `assignedRole` | 5 | Chính sách đối soát & tỷ lệ bồi thường sự cố chuỗi lạnh |

---

## 2. Hợp đồng Lược đồ `dxosDmn:saveTable`

Mỗi tệp JSON tuân thủ đúng cấu trúc payload của `dxosDmn:saveTable` (collection `latticeDecisionTables`) và trình chỉnh sửa trực quan `dmn-visual-editor.js`:

- `tableKey` *(string)*: Định danh duy nhất trong phạm vi tổ chức (`^[a-zA-Z0-9_-]{2,80}$`).
- `name` *(string)*: Tên hiển thị của bảng quyết định (tối đa 160 ký tự).
- `description` *(string)*: Mô tả nghiệp vụ của bảng (tối đa 500 ký tự).
- `hitPolicy` *(string)*: Chính sách khớp luật — engine hỗ trợ `FIRST`, `UNIQUE`, `COLLECT`, `PRIORITY`.
- `inputsJson` *(array)*: Danh sách 1–50 cột đầu vào (`{ name, type }`).
- `outputsJson` *(array)*: Danh sách 1–50 cột đầu ra (`{ name, type }`).
- `rulesJson` *(array)*: Danh sách tối đa 500 luật `{ when, then }` (có thể kèm `id`, `priority`, `description`).
- `version` *(integer)*: Phiên bản bảng khởi tạo (`1`; `dxosDmn:saveTable` tự tăng khi ghi đè).
- `platformVersion` *(string)*: Phiên bản nền tảng mục tiêu (`"0.4.2"`).

### Toán tử FEEL được `dmn-engine.js` hỗ trợ

- So sánh bằng / khác: `eq` (`==`, `===`), `neq` (`!=`, `!==`)
- So sánh số học: `gt` (`>`), `gte` (`>=`), `lt` (`<`), `lte` (`<=`), `between` (`[min, max]`)
- Tập hợp & chuỗi: `in`, `not_in`, `contains` (không phân biệt hoa thường)
- Ký tự đại diện (wildcard): `any`, `*`, `-` hoặc object rỗng `{}`

---

## 3. Chi tiết Luật Quyết định

### 3.1 `cold_chain_approval_v1` (`FIRST`)

| # | `maxTempC` | `totalAmountM` | `approvalTier` | `slaMinutes` | Mã test mẫu |
|---:|---|---|---|---:|---|
| 0 | `> 8` | `*` | `quality_hold_director` | `15` | `ORD-CC-001` |
| 1 | `*` | `> 500` | `director_approval` | `45` | `ORD-CC-002` |
| 2 | `*` | `*` | `manager_approval` | `120` | `ORD-CC-003` |

### 3.2 `cmms_priority_routing_v1` (`FIRST`)

| # | `severity` | `eventType` | `workOrderPriority` | `assignedRole` | `slaHours` | Mã test mẫu |
|---:|---|---|---|---|---:|---|
| 0 | `critical` | `alarm.triggered` | `critical` | `ldx_manager` | `2` | `WO-CC-001` |
| 1 | `high` | `alarm.triggered` | `high` | `ldx_operator` | `4` | `WO-CC-002` |
| 2 | `*` | `lot.held_mkt` | `critical` | `ldx_manager` | `1` | `LOT-MKT-001` |
| 3 | `{}` | `{}` | `medium` | `ldx_operator` | `24` | `WO-CC-003` |

### 3.3 `coldchain_settlement_policy_v1` (`FIRST`)

| # | `severity` | `riskScore` | `temperatureC` | `amount` | `settlementTier` | `settlementRatePct` | `approveClaim` | `assignedRole` | Mã test mẫu |
|---:|---|---|---|---|---|---:|---|---|---|
| 0 | `critical` | `*` | `> -12` | `*` | `critical` | `85` | `true` | `ldx_manager` | `CLM-CC-001` |
| 1 | `*` | `>= 75` | `*` | `*` | `critical` | `85` | `true` | `ldx_manager` | `CLM-CC-002` |
| 2 | `*` | `*` | `> -12` | `>= 15000000` | `escalated` | `40` | `true` | `ldx_manager` | `CLM-CC-003` |
| 3 | `*` | `>= 40` | `*` | `*` | `escalated` | `40` | `false` | `ldx_operator` | `CLM-CC-004` |
| 4 | `{}` | `{}` | `{}` | `{}` | `standard` | `0` | `false` | `ldx_operator` | `CLM-CC-005` |

---

## 4. Cách Nhập vào LatticeDX & Kiểm thử Cục bộ

### 4.1 Nhập qua API `dxosDmn:saveTable` hoặc Control Studio

1. Mở **DX-OS Control Studio → Bảng Quyết định DMN** hoặc gửi `POST /api/dxosDmn:saveTable` kèm token quản trị (`ldx_pat_*` có scope `dmn` / `write` hoặc phiên đăng nhập tổ chức).
2. Truyền toàn bộ nội dung tệp JSON (`cold_chain_approval_v1.json`, `cmms_priority_routing_v1.json`, hoặc `coldchain_settlement_policy_v1.json`) làm payload.
3. Thử nghiệm trực tiếp bằng tính năng mô phỏng (`dxosDmn:evaluate`) hoặc liên kết `tableKey` vào nút **`logic.dmn`** trong **LatticeFlow v2**.

### 4.2 Kiểm thử 12/12 ca với `dmn-engine.js`

Tệp [`sample-evaluations.json`](./sample-evaluations.json) chứa đầy đủ 12 ca kiểm thử (`ORD-CC-001..003`, `WO-CC-001..003`, `LOT-MKT-001`, `CLM-CC-001..005`). Khi chạy trực tiếp với `evaluateDecisionTable(table, tc.context)` trong `plugins/nocobase/plugin-dxos-studio/src/server/dmn-engine.js` (Node `v24.x`), toàn bộ 12/12 ca cho kết quả khớp chính xác về `hitPolicy`, `matched`, `matchedRuleIndex` và `result`.

---

## 5. Giấy phép

Phát hành theo giấy phép **Apache-2.0** (`CTU-OpenPaw`). Toàn bộ mẫu dữ liệu đều sử dụng mã trung lập, không chứa thông tin định danh cá nhân (PII), bí mật hệ thống hay thành phần không thuộc chuẩn Pure-OSI.
