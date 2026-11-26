<!-- SPDX-License-Identifier: Apache-2.0 -->

**Tiếng Việt** | [English](./README.en.md)

# Quy trình n8n cho LatticeDX (`v0.4.2`)

Thư mục này chứa **10 tệp workflow JSON chuẩn hóa** dành cho **stock `n8nio/n8n:2.48.1`** trong hệ sinh thái **LatticeDX v0.4.2** (thuần mã nguồn mở **Apache-2.0**). Toàn bộ 10 tệp đã được làm sạch hoàn toàn: dạng JSON object đơn ở cấp gốc (`active: false`), không chứa `id` phiên bản/credential xuất ra từ instance, không chứa bí mật hay PII thật, và gắn siêu dữ liệu giấy phép `Apache-2.0` (`SPDX-License-Identifier: Apache-2.0`).

---

## 1. Danh mục 10 Workflow

### A. 5 Workflow Flagship (`dxos-*.json`)

| Tệp | Tên workflow | Số node | Trigger / Webhook | Đích tích hợp chính |
|---|---|---:|---|---|
| [`dxos-enterprise-error-handler.json`](./dxos-enterprise-error-handler.json) | `LatticeDX v0.4.2 Enterprise n8n Error Handler & Incident Logger` | 7 | `On Workflow Error` (`errorTrigger`) | Ghi nhận lỗi vào NocoBase (`$env.DX_NOCOBASE_BASE_URL`), che bí mật (`[REDACTED]`), gửi cảnh báo Telegram & SMTP |
| [`dxos-coldchain-alert-orchestrator.json`](./dxos-coldchain-alert-orchestrator.json) | `LatticeDX v0.4.2 Cold-Chain Alert & CMMS Orchestrator` | 10 | `POST /webhook/latticedx/v1/coldchain-alert` | Xác thực Standard Webhooks HMAC (`$env.DX_WEBHOOK_SECRET`), phân loại cảnh báo chuỗi lạnh, gọi NocoBase Automation / CMMS |
| [`dxos-enterprise-compliance-orchestrator.json`](./dxos-enterprise-compliance-orchestrator.json) | `LatticeDX v0.4.2 Enterprise Cold-Chain Incident-to-Partner Settlement & Compliance Orchestrator` | 26 | `POST /webhook/latticedx/v1/enterprise-compliance-orchestrator` | Chấm điểm rủi ro + gọi DMN đối soát, ký PKI Ledger NocoBase, đồng bộ FIWARE Orion-LD, gửi lệnh Node-RED Twin, thông báo đa kênh (Telegram, SMTP, Google Sheets, Slack, GitHub) |
| [`dxos-epod-partner-sync.json`](./dxos-epod-partner-sync.json) | `LatticeDX v0.4.2 ePOD & Voucher Partner Sync` | 10 | `POST /webhook/latticedx/v1/epod-partner-sync` | Xác thực Standard Webhooks, chuẩn hóa dữ liệu chứng từ ePOD/Voucher đối tác, ký xác nhận vào NocoBase PKI Ledger |
| [`dxos-external-app-inbound-callback.json`](./dxos-external-app-inbound-callback.json) | `LatticeDX v0.4.2 External App Inbound Callback & Settlement Sync` | 11 | `POST /webhook/latticedx/v1/external-app-callback` | Xác thực callback 2 chiều (Standard Webhooks, Slack, GitHub, Telegram), cập nhật trạng thái và phát sự kiện về NocoBase |

### B. 5 Workflow Miền Nghiệp vụ & UC1–UC2

| Tệp | Tên workflow | Số node | Trigger / Webhook | Đích tích hợp chính |
|---|---|---:|---|---|
| [`logistics-order-webhook.json`](./logistics-order-webhook.json) | `LatticeDX - Logistics Order Intake` | 7 | `POST /webhook/latticedx/logistics/orders` | Kiểm tra hợp lệ đơn vận chuyển và chuyển tiếp tới `http://gateway:9080/v1/logistics/orders` |
| [`uc1-intake.json`](./uc1-intake.json) | `LatticeDX - UC1 Procurement Intake` | 8 | `POST /webhook/latticedx/uc1/orders` | Kiểm tra hợp lệ yêu cầu mua sắm UC1 và tạo draft qua `http://gateway:9080/v1/workflows` |
| [`uc1-handover.json`](./uc1-handover.json) | `LatticeDX - UC1 Asset Handover` | 4 | `POST /webhook/latticedx/uc1/handovers` | Đồng bộ bàn giao tài sản sang `http://api:4000/v1/integrations/asset-handovers` |
| [`uc1-handover-sample.json`](./uc1-handover-sample.json) | `LatticeDX - UC1 Handover Sample Sync` | 8 | `POST /webhook/latticedx/uc1/sample/handovers` | Kiểm tra sự kiện bàn giao mẫu và đồng bộ với `http://uc1-sample:4100/sample/handovers` |
| [`uc2-observation-review.json`](./uc2-observation-review.json) | `LatticeDX - UC2 Observation Review` | 6 | `POST /webhook/latticedx/uc2/observation` | Kiểm tra chống trùng lặp qua `latticeIntegrations:proposalReceipt`, đọc tài sản từ NocoBase, gọi LLM tại `http://model-router:20128/v1/chat/completions` và lưu đề xuất qua `latticeIntegrations:propose` |

---

## 2. Biến môi trường `$env.DX_*` (20 biến)

Các workflow flagship sử dụng biểu thức `$env.DX_*` của n8n để tách biệt hoàn toàn cấu hình khỏi mã nguồn JSON:

| Biến môi trường | Giá trị mặc định (nếu có) | Workflow sử dụng | Mục đích |
|---|---|---|---|
| `DX_NOCOBASE_BASE_URL` | `http://nocobase` | Cả 5 workflow `dxos-*` | URL gốc của dịch vụ NocoBase nội bộ hoặc gateway |
| `DX_NOCOBASE_PAT` | `""` | Cả 5 workflow `dxos-*` | Scoped PaaS PAT (`ldx_pat_*`) dùng gọi REST API NocoBase |
| `DX_WEBHOOK_SECRET` | — (bắt buộc khi xác thực) | `coldchain-alert`, `enterprise-compliance`, `epod-partner-sync`, `external-app-inbound` | Khóa bí mật Standard Webhooks (`whsec_...` hoặc chuỗi HMAC) |
| `DX_ORG_ID` | — | `dxos-enterprise-error-handler` | Mã định danh tổ chức ưu tiên khi ghi log lỗi |
| `DX_DEFAULT_ORG_ID` | — | `dxos-enterprise-error-handler` | Mã tổ chức dự phòng khi sự kiện lỗi không kèm `orgId` |
| `DX_ORION_URL` | `http://orion-ld:1026` | `dxos-enterprise-compliance-orchestrator` | Endpoint FIWARE Orion-LD Context Broker (NGSI-LD) |
| `DX_TWIN_DOWNLINK_URL` | `http://nodered:1880/twin/command` | `dxos-enterprise-compliance-orchestrator` | Endpoint lệnh điều khiển Edge Interlock / Digital Twin qua Node-RED |
| `DX_IIOT_INGEST_TOKEN` | `""` | `dxos-enterprise-compliance-orchestrator` | Token xác thực khi đẩy lệnh downlink tới Node-RED |
| `DX_TELEGRAM_CHAT_ID` | `""` | `dxos-enterprise-compliance-orchestrator`, `dxos-enterprise-error-handler` | Chat ID kênh Telegram nhận cảnh báo vận hành |
| `DX_TELEGRAM_WEBHOOK_SECRET` | `""` | `dxos-external-app-inbound-callback` | Secret token header `X-Telegram-Bot-Api-Secret-Token` |
| `DX_SMTP_FROM` | `alerts@latticedx.example.com` | `dxos-enterprise-compliance-orchestrator`, `dxos-enterprise-error-handler` | Địa chỉ email gửi cảnh báo SMTP (giá trị mẫu RFC 2606) |
| `DX_OPS_ALERT_EMAIL` | `ops@latticedx.example.com` | `dxos-enterprise-error-handler` | Email đội vận hành nhận thông báo lỗi workflow |
| `DX_PARTNER_SETTLEMENT_EMAIL` | `settlement@partner.example.com` | `dxos-enterprise-compliance-orchestrator` | Email đối tác nhận hồ sơ đối soát bồi thường |
| `DX_GOOGLE_SHEET_ID` | `""` | `dxos-enterprise-compliance-orchestrator` | ID bảng tính Google Sheets ghi sổ cái đối soát |
| `DX_GOOGLE_SHEET_TAB` | `ColdChainSettlements` | `dxos-enterprise-compliance-orchestrator` | Tên sheet/tab trong Google Sheets |
| `DX_SLACK_CHANNEL` | `#coldchain-incidents` | `dxos-enterprise-compliance-orchestrator` | Kênh Slack nhận cảnh báo sự cố chuỗi lạnh |
| `DX_SLACK_SIGNING_SECRET` | `""` | `dxos-external-app-inbound-callback` | Signing secret xác thực webhook/interactivity từ Slack |
| `DX_GITHUB_OWNER` | `latticedx-ops` | `dxos-enterprise-compliance-orchestrator` | Tổ chức/tài khoản GitHub tạo issue audit |
| `DX_GITHUB_REPO` | `coldchain-audit-log` | `dxos-enterprise-compliance-orchestrator` | Kho lưu trữ GitHub ghi nhận audit issue |
| `DX_GITHUB_WEBHOOK_SECRET` | `""` | `dxos-external-app-inbound-callback` | Webhook secret xác thực chữ ký `X-Hub-Signature-256` từ GitHub |

> **Lưu ý cấu hình n8n:** Nếu n8n chạy với `N8N_BLOCK_ENV_ACCESS_IN_NODE=true`, các biểu thức `$env.DX_*` trong node `Code` hoặc tham số node sẽ bị chặn. Hãy đặt `N8N_BLOCK_ENV_ACCESS_IN_NODE=false` trong biến môi trường container n8n khi chạy các workflow flagship này.

---

## 3. Danh mục Credential trong n8n (15 credential tham chiếu theo tên)

Tất cả credential `id` xuất từ môi trường phát triển đã bị gỡ bỏ. Khi import vào n8n, hãy tạo credential với **đúng tên** bên dưới (hoặc ánh xạ lại trong UI / dùng `dxosN8n:syncCredential`):

| Tên Credential | Loại n8n (`type`) | Workflow sử dụng |
|---|---|---|
| `LatticeDX Telegram Bot` | `telegramApi` | `dxos-enterprise-compliance-orchestrator`, `dxos-enterprise-error-handler` |
| `LatticeDX SMTP` | `smtp` | `dxos-enterprise-compliance-orchestrator`, `dxos-enterprise-error-handler` |
| `LatticeDX Google Sheets OAuth2` | `googleSheetsOAuth2Api` | `dxos-enterprise-compliance-orchestrator` |
| `LatticeDX Slack OAuth2` | `slackOAuth2Api` | `dxos-enterprise-compliance-orchestrator` |
| `LatticeDX GitHub Token` | `githubApi` | `dxos-enterprise-compliance-orchestrator` |
| `LatticeDX Logistics Webhook` | `httpHeaderAuth` | `logistics-order-webhook` |
| `LatticeDX Local Sales API` | `httpHeaderAuth` | `logistics-order-webhook` |
| `LatticeDX UC1 Intake Webhook` | `httpHeaderAuth` | `uc1-intake` |
| `LatticeDX UC1 API` | `httpHeaderAuth` | `uc1-intake` |
| `LatticeDX UC1 Handover Webhook` | `httpHeaderAuth` | `uc1-handover`, `uc1-handover-sample` |
| `LatticeDX UC1 Handover Adapter` | `httpHeaderAuth` | `uc1-handover` |
| `LatticeDX UC1 Sample API` | `httpHeaderAuth` | `uc1-handover-sample` |
| `LatticeDX UC2 Webhook` | `httpHeaderAuth` | `uc2-observation-review` |
| `LatticeDX UC2 Native Agent` | `httpHeaderAuth` | `uc2-observation-review` |
| `LatticeDX UC2 Model` | `httpHeaderAuth` | `uc2-observation-review` |

---

## 4. Hướng dẫn Import & Kích hoạt

### Cách 1: Import qua `dxosN8n` (Control Studio / REST API của LatticeDX)

`plugin-dxos-studio` cung cấp tài nguyên `dxosN8n` (`plugins/nocobase/plugin-dxos-studio/src/server/n8n-api-client.js`) kết nối tới `n8nio/n8n:2.48.1` thông qua Connector Vault theo từng tổ chức (hoặc biến môi trường `DX_N8N_API_URL` và `DX_N8N_API_KEY`):

1. **Kiểm tra kết nối n8n:** Gọi `GET /api/dxosN8n:status` (quyền admin tổ chức).
2. **Đồng bộ credential từ Connector Vault sang n8n (nếu dùng ứng dụng ngoài):** Gọi `POST /api/dxosN8n:syncCredential` với `targetConnectorKey` (và tùy chọn `credentialName`, `n8nCredentialType`).
3. **Import từng workflow JSON (nhập `dxos-enterprise-error-handler.json` trước):**
   ```bash
   curl -X POST "${LATTICEDX_URL}/api/dxosN8n:createWorkflow" \
     -H "Authorization: Bearer ${LDX_ADMIN_TOKEN}" \
     -H "Content-Type: application/json" \
     -d @n8n-workflows/dxos-enterprise-error-handler.json
   ```
   *(Lưu ý: `dxosN8n:createWorkflow` yêu cầu payload là một JSON object đơn — toàn bộ 10 tệp trong thư mục này đều đã được chuẩn hóa đúng định dạng đó.)*
4. **Cập nhật liên kết Error Workflow (tùy chọn):** Lấy `id` của `dxos-enterprise-error-handler` vừa tạo và gán vào `settings.errorWorkflow` của các workflow flagship còn lại qua `POST /api/dxosN8n:updateWorkflow` nếu n8n gán ID sinh ngẫu nhiên.
5. **Kích hoạt workflow khi đã điền đủ `$env.DX_*` và credential:**
   ```bash
   curl -X POST "${LATTICEDX_URL}/api/dxosN8n:activateWorkflow" \
     -H "Authorization: Bearer ${LDX_ADMIN_TOKEN}" \
     -H "Content-Type: application/json" \
     -d '{"workflowId":"<N8N_WORKFLOW_ID>","active":true}'
   ```

### Cách 2: Import trực tiếp vào Stock `n8nio/n8n:2.48.1` (UI hoặc Public API)

Trong LatticeDX, dịch vụ n8n chuẩn chạy từ image ghim digest `n8nio/n8n:2.48.1` (xem `infra/compose/integration.yml` và profile `n8n` trong `infra/compose/prod.yml`).

#### Qua giao diện Web UI n8n
1. Đăng nhập n8n tại `http://127.0.0.1:5678` (dev/integration) hoặc `https://${N8N_DOMAIN}` (production).
2. Tạo workflow mới → menu **⋯** → **Import from File...** → chọn lần lượt từng tệp `.json` (import `dxos-enterprise-error-handler.json` trước).
3. Vào **Workflow Settings** của các workflow `dxos-*` → chọn **Error Workflow** trỏ tới workflow error handler vừa import.
4. Gán các credential trong mục **Credentials** theo bảng ở Mục 3 và chuyển trạng thái sang **Active**.

#### Qua n8n Public REST API v1
```bash
# 1. Import workflow (lặp cho từng tệp, bắt đầu với dxos-enterprise-error-handler.json)
curl -fsS -X POST "${N8N_URL}/api/v1/workflows" \
  -H "X-N8N-API-KEY: ${N8N_API_KEY}" \
  -H "Content-Type: application/json" \
  -d @n8n-workflows/dxos-coldchain-alert-orchestrator.json

# 2. Kích hoạt workflow theo ID trả về
curl -fsS -X POST "${N8N_URL}/api/v1/workflows/${WORKFLOW_ID}/activate" \
  -H "X-N8N-API-KEY: ${N8N_API_KEY}"
```

---

## 5. Chuẩn hóa & Giấy phép Mã nguồn mở

- **Khóa phiên bản `v0.4.2`:** Toàn bộ tên workflow và tài liệu đều đồng bộ ở nhánh **`v0.4.2`** (chưa phát hành nhánh chính thức kế tiếp).
- **Giấy phép thuần OSI:** Mỗi tệp JSON gắn `meta.license: "Apache-2.0"` và `meta.spdx: "SPDX-License-Identifier: Apache-2.0"`, chỉ sử dụng các thành phần và kết nối tương thích giấy phép nguồn mở OSI.
- **Không lộ bí mật & PII:** Mọi token/secret đều đọc động qua `$env.DX_*` hoặc credential của n8n; địa chỉ email mẫu sử dụng tên miền RFC 2606 (`.example.com`) và endpoint sử dụng tên service Docker Compose nội bộ (`http://nocobase`, `http://orion-ld:1026`, `http://nodered:1880`, `http://gateway:9080`, `http://model-router:20128`, `http://api:4000`, `http://uc1-sample:4100`).
