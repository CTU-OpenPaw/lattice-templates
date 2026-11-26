<!--
SPDX-License-Identifier: Apache-2.0
Copyright (C) 2026 CTU-OpenPaw
-->

# Biểu mẫu Công khai Zero-PII (Public Forms — `v0.4.2`)

[Tiếng Việt](./README.md) | [English](./README.en.md)

Thư mục này cung cấp **4 mẫu cấu hình Public Form Zero-PII** sẵn sàng nhập vào **DX-OS Control Studio → Tab 10 (Public Forms Builder)** hoặc qua API `/api/dxosForms:save` trên LatticeDX `0.4.2`. Toàn bộ biểu mẫu được thiết kế theo mô hình **Strict Field Allowlist** trong `@latticedx/plugin-lattice-foundation`, không thu thập dữ liệu nhạy cảm hay PII ngoài phạm vi cho phép và xuất biên lai ẩn danh (`/v/form/:slug`).

## Danh sách Mẫu Biểu mẫu

| Tệp JSON | Slug (`/v/form/:slug`) | Collection đích | Trường dữ liệu cho phép (`allowedFieldsJson`) | Tự động kích hoạt Workflow |
|---|---|---|---|---|
| [`partner-intake.json`](./partner-intake.json) | `partner-intake` | `latticeRequests` | `subject`, `description`, `requesterEmail`, `priority` | `auto_procurement_hitl_approval` |
| [`coldchain-incident-report.json`](./coldchain-incident-report.json) | `coldchain-incident-report` | `latticeIncidentCases` | `title`, `summary`, `severity` | `auto_cmms_on_coldchain_fault` |
| [`customer-service-ticket.json`](./customer-service-ticket.json) | `customer-service-ticket` | `latticeServiceTickets` | `title`, `description`, `contactEmail`, `severity` | `auto_sla_breach_escalation` |
| [`order-inquiry.json`](./order-inquiry.json) | `order-inquiry` | `latticeOrders` | `customerName`, `customerEmail`, `note` | `null` (khởi tạo thủ công) |

## Cơ chế Bảo mật & Zero-PII

Mọi định nghĩa đều tuân thủ `validatePublicFormDefinition()` trong `plugins/nocobase/plugin-lattice-foundation/src/server/public-forms.js`:

1. **Allowlist Collection nghiêm ngặt (`PUBLIC_FORM_ALLOWLIST_COLLECTIONS`)**: Chỉ cho phép ghi vào 8 collection nghiệp vụ lõi (`latticeRequests`, `latticeOrders`, `latticeServiceTickets`, `latticeParaDocuments`, `latticeIncidentCases`, `latticeLocations`, `latticeAssets`, `latticeAgentProposals`) hoặc bảng tùy biến `latticeCustom*`.
2. **Chặn trường hệ thống & trường nhạy cảm (`BLOCKED_TARGET_FIELDS`)**: Tự động từ chối `id`, `organizationId`, `status`, `version`, `userId`, `identitySubject`, `__proto__`, `constructor`, `prototype` và mọi trường xác thực nội bộ.
3. **Chống spam & DDoS nhẹ**: Tích hợp trường bẫy bot `honeypotField: "_hp_website"` và giới hạn tốc độ `rateLimitPerMinute: 20` (trong khoảng `1..300`).
4. **Kiểm tra chữ ký biên lai Zero-PII**: Khi gửi thành công tại `POST /api/public/forms/:slug/submit`, hệ thống trả về mã biên lai công khai (`LDX-FRM-*`) kèm mã tra cứu trạng thái ẩn danh, không rò rỉ dữ liệu khách hàng khác nhờ PostgreSQL `FORCE RLS`.

## Hướng dẫn Nạp vào LatticeDX `0.4.2`

1. Mở **DX-OS Control Studio → Biểu mẫu Công khai (`/v/form/:slug`)** và chọn **Tạo / Nhập JSON**.
2. Dán nội dung tệp `.json` tương ứng (ví dụ `partner-intake.json`), chọn tổ chức (`organizationId`) và nhấn **Lưu**.
3. Chia sẻ đường dẫn `/v/form/<slug>` cho đối tác hoặc khách hàng bên ngoài.

> **Giấy phép**: Apache-2.0 — Thuộc hệ sinh thái nguồn mở [CTU-OpenPaw/lattice-templates](https://github.com/CTU-OpenPaw/lattice-templates).
