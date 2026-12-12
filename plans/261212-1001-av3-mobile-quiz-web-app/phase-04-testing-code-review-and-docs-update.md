---
phase: 4
title: "Testing Code Review and Docs Update"
status: completed
priority: P1
effort: "1.5h"
dependencies: [2, 3]
---

# Phase 4: Testing, Code Review & Docs Update

## Goal

Kiểm thử tự động toàn diện trên giả lập iPhone 15 Plus (`430×932` Light/Dark) và reflow `320px`, rà soát bảo mật/chất lượng code và đồng bộ tài liệu kiến trúc trước khi deploy lên GitHub Pages.

## Skills to Execute (`/ak-find-skills`)

- **`/ak-web-testing`**: chạy kiểm thử E2E & visual/a11y tự động (Playwright/headless browser) qua `http://localhost:8000`.
- **`/ak-test`**: tổng hợp và chạy lại toàn bộ script kiểm tra dữ liệu, logic và đường dẫn.
- **`/ak-ui-ux-pro-max`**: đối chiếu trọn bộ Pre-Delivery Checklist trong [docs/design-guidelines.md](../../docs/design-guidelines.md).
- **`/ak-code-review`**: rà soát toàn bộ HTML/CSS/JS tìm lỗi logic, XSS (`innerHTML` với dữ liệu không escape), CLS, rò rỉ đáp án khi sai, hoặc vi phạm giới hạn 200 dòng.
- **`/ak-docs` (`update`)**: tạo `docs/codebase-summary.md`, `docs/system-architecture.md` và cập nhật [README.md](../../README.md).

## Context & Constraints

- Tuân thủ mục Kiểm tra trước khi deploy trong [docs/deployment-guide.md](../../docs/deployment-guide.md).
- Tất cả đường dẫn tài nguyên bắt buộc tương đối (`./...`) cho subpath `/AV3/`.

## Files to Create / Modify

- Create: `scripts/check-relative-paths.py`
- Create: `docs/codebase-summary.md`
- Create: `docs/system-architecture.md`
- Modify: `README.md` (cập nhật bảng điều hướng tài liệu sau khi có codebase docs)

## Tasks & Steps

1. **Viết `scripts/check-relative-paths.py`:**
   - Quét `index.html`, `css/*.css`, `js/*.js` với allowlist rõ ràng cho Google Fonts (`https://fonts.googleapis.com`, `https://fonts.gstatic.com`) <!-- Red Team: tránh false-positive với Google Fonts -->.
   - Cấm đường dẫn bắt đầu bằng `/`, URL giao thức tương đối `//...`, `http://localhost`, `127.0.0.1`, `file://`, và kiểm tra mọi đường dẫn tương đối (`./...`, `../...`) giải phân giải đúng từ thư mục của chính file nguồn tới tệp có thật trên đĩa <!-- Red Team: bắt lỗi ./assets/... trong css/*.css -->.
2. **Chạy toàn bộ kiểm thử tự động & kiểm tra kích thước module:**
   - `python scripts/validate-question-bank.py`
   - `node scripts/test-quiz-engine.mjs`
   - `python scripts/check-relative-paths.py`
   - Kiểm tra số dòng mọi file `js/*.js` (`<= 200` dòng).
3. **Kiểm thử trình duyệt mobile (`http://localhost:8000`) với `/ak-web-testing` hoặc `/ak-agent-browser` (tuyệt đối KHÔNG chạy `init-playwright.js` hay tạo `package.json`/`node_modules/`/`playwright-report/` trong repo `AV3` <!-- Red Team: giữ nguyên ràng buộc zero-package.json -->):**
   - Viewport `430×932` (iPhone 15 Plus) ở cả **Light Mode** và **Dark Mode** (`colorScheme: 'dark'`).
   - Viewport `320×568`: xác nhận `scrollWidth <= innerWidth` (0 cuộn ngang) và thanh CTA sticky luôn nằm gọn trong vùng nhìn thấy.
   - Kiểm tra phóng chữ `200%` không cắt chữ trên nút/thẻ.
   - E2E khẳng định: trả lời sai → `#answer-reveal-panel` đang `hidden` & rỗng và các nút đáp án không chứa `data-correct`/class/label đáp án đúng → bấm `"Xem đáp án"` → đáp án đúng mới xuất hiện; bấm `"Câu tiếp theo"` thì `#answer-reveal-panel` bị xóa rỗng & ẩn lại <!-- Red Team: sửa assertion kiểm tra spoiler DOM -->; `0` lỗi console và `0` request 404.
   - Kiểm tra điều hướng bàn phím thuần (`Tab`, `Enter`, `Space`, `Esc` đóng `<dialog>`, `1`–`4` bị chặn khi `<dialog>` đang mở).
4. **Rà soát code bằng `/ak-code-review`:** xử lý triệt để mọi phát hiện Critical/High (bảo đảm toàn bộ dữ liệu JSON render qua `textContent`, không dùng `innerHTML`, không `package.json`).
5. **Cập nhật tài liệu bằng `/ak-docs update`:**
   - Viết gọn `docs/codebase-summary.md` (bảng đường dẫn & vai trò, không kể lể hàm).
   - Viết gọn `docs/system-architecture.md` (luồng dữ liệu, state machine, cơ chế 80/20, `localStorage`).
   - Bỏ dòng ghi chú "chưa tạo codebase docs" trong [README.md](../../README.md) và thêm link đến 2 file mới.

## Todo

- [x] Tạo `scripts/check-relative-paths.py` và chạy bộ kiểm tra CLI
- [x] Chạy kiểm thử trình duyệt mobile (`430×932` Light/Dark, `320px`, keyboard, console)
- [x] Thực hiện `/ak-code-review` và sửa lỗi nếu có
- [x] Chạy `/ak-docs update` tạo `codebase-summary.md`, `system-architecture.md` và cập nhật `README.md`

## Verification

- Mọi script kiểm tra thoát mã `0`.
- Kiểm thử E2E xác nhận 0 lỗi console, 0 404, 0 lỗi cuộn ngang, đạt chuẩn Pre-Delivery Checklist.
- Liên kết nội bộ trong toàn bộ `docs/*.md`, `AGENTS.md`, `README.md` hợp lệ 100%.
