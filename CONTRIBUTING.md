# Contributing to LatticeDX Templates (`CTU-OpenPaw/lattice-templates`)

Cảm ơn bạn đã đóng góp template cho hệ sinh thái **LatticeDX (`v0.4.2`)** theo giấy phép **Apache-2.0**.  
Thank you for contributing templates to the **LatticeDX (`v0.4.2`)** ecosystem under the **Apache-2.0** license.

---

## 1. Môi trường & Yêu cầu / Environment & Requirements

- **Node.js 24** (`>=24 <25`) và **Git**.
- Không cần cài đặt npm dependency ngoài (`scripts/validate-templates.mjs` chỉ dùng thư viện chuẩn Node.js 24).
- Zero external npm dependencies are required (`scripts/validate-templates.mjs` uses Node.js 24 standard library only).

```sh
git clone https://github.com/CTU-OpenPaw/lattice-templates.git
cd lattice-templates
npm run validate
```

---

## 2. Cấu trúc 6 danh mục / 6 Template Categories

| Thư mục / Directory | Nội dung / Contents | Quy chuẩn chính / Primary Contract |
| --- | --- | --- |
| `latticeflow-blueprints/` | DAG JSON v2 cho LatticeFlow (`schemaVersion: 2`) | `nodes[]`, `edges[]`, key duy nhất, không có chu trình không hợp lệ |
| `n8n-workflows/` | Workflow JSON cho `n8n` chuẩn (`active: false`) | Top-level object (không bọc array), `meta.license = "Apache-2.0"`, không chứa `credentials.*.id` |
| `dmn-tables/` | Bảng quyết định DMN (`FIRST`/`UNIQUE`/`COLLECT`/`PRIORITY`) | `tableKey`, `hitPolicy`, `inputsJson`, `outputsJson`, `rulesJson` |
| `business-packs/` | Business Packs, manifests, workflow templates, App Builder suites | JSON hợp lệ, `version: "0.4.2"` (nếu có), không chứa payload XSS |
| `public-forms/` | Biểu mẫu công khai không PII (`honeypotField`, rate limit `1..300`) | Collection nằm trong allowlist, không chứa trường nhạy cảm bị chặn |
| `solution-bundles/` | Gói giải pháp `latticedx.solution-bundle/v3` | `platformVersion: "0.4.2"`, chữ ký `metadata.contentSha256` chuẩn, RBAC `ldx_*` tối thiểu |

---

## 3. Quy tắc An toàn, Sanitization & Pure-OSI / Safety, Sanitization & Pure-OSI Rules

1. **Tuyệt đối không đưa bí mật hoặc PII thật / Zero Secrets & Real PII:**
   - Không commit API key, token, mật khẩu thật, khóa riêng tư, hoặc `credentials.<type>.id` xuất từ n8n instance thật.
   - Mọi địa chỉ email ví dụ trong JSON phải dùng domain RFC 2606 (`.example.com`, `.example.org`, `.example.net`, `.example`) hoặc `.local`.
   - Mọi URL tích hợp phải dùng host Compose nội bộ (như `http://nocobase`, `http://gateway:9080`) hoặc tên miền `.example`.
2. **Bảo mật mã thực thi & XSS / No Unsafe Custom Code or XSS:**
   - Không thêm các thuộc tính `jsCode`, `customScript`, `evalCode`, `dangerouslySetInnerHTML`, `innerHTML`, hoặc scheme `javascript:` vào JSON template hoặc Solution Bundle.
3. **Khóa phiên bản tiền-major `0.4.2` / Strict `< 1.x` Version Lock:**
   - Giữ `platformVersion` / `version` ở `0.4.2` (`< 1.x`). Không nâng phiên bản major khi chưa có phê duyệt từ maintainer.
4. **Tuân thủ Pure-OSI `Apache-2.0` & Header SPDX:**
   - Mọi tệp `.mjs`, `.yml`, `.yaml` mới hoặc chỉnh sửa phải có header `@copyright (C) 2026 CTU-OpenPaw` và `SPDX-License-Identifier: Apache-2.0`.
   - Mọi workflow `n8n-workflows/*.json` phải có `meta.license: "Apache-2.0"` và `meta.spdx: "SPDX-License-Identifier: Apache-2.0"`.
   - Không đưa mã nguồn hoặc cấu hình phụ thuộc giấy phép phi-OSI vào kho mã nguồn.
5. **Tài liệu song ngữ / Bilingual Docs:**
   - Khi thêm danh mục hoặc template lớn, cập nhật cả `README.md` (Tiếng Việt) và `README.en.md` (English).

---

## 4. Quy trình kiểm tra trước khi gửi PR / Pre-PR Checklist

```sh
node --check scripts/validate-templates.mjs
npm run validate
```

Đảm bảo kết quả trả về `"result": "PASS"` và `"errorCount": 0`, sau đó mở Pull Request vào nhánh `main` theo mẫu `.github/PULL_REQUEST_TEMPLATE.md`.
