# AGENTS.md — Quy tắc dự án AV3

Tệp này chứa các quy tắc bắt buộc cho mọi tác nhân (agent) khi làm việc trong repository `AV3`.

## Bất biến sản phẩm (Product Invariants)

- Hình thức duy nhất: **trắc nghiệm 4 lựa chọn (MCQ)**.
- Chọn câu hỏi theo **xác suất 2 tầng (Two-Stage Weighted Random)** để giữ tỷ lệ cố định **80% Nhóm trọng tâm thi / 20% Phần 1 biến thể**:
  - **Tầng 1 (chọn nguồn):** **80%** rút từ Nhóm trọng tâm thi (`data/questions-part2.json` + `data/questions-unit5-6-focus.json`), **20%** rút từ biến thể Phần 1 (`data/questions-part1-generated.json`).
  - **Tầng 2 (trọng số nội bộ trong Nhóm 80%):** ưu tiên cao câu `[RA THI]` Phần 2 (`examFocus: true`, `weight: 5`), tiếp theo là câu trọng tâm Bài 5–6 slide Zoom (`examFocus: true`, `weight: 3`) và phần còn lại của Phần 2 (`examFocus: false`, `weight: 3`); trong Phần 1 biến thể giữ đều (`weight: 1`).
- Khi xáo trộn phương án trả lời trên UI, **cấm xáo trộn** các câu có `preserveOptionOrder: true` (ví dụ phương án tham chiếu chữ cái như `"B & C are correct"`).
- Sau khi người dùng trả lời, báo ngay trạng thái **Đúng** hoặc **Sai**.
- **TUYỆT ĐỐI KHÔNG tự động hiển thị đáp án đúng khi người dùng trả lời sai.** Giữ kín đáp án để người dùng tự suy nghĩ và chỉ hiển thị khi người dùng chủ động nhấn nút **"Xem đáp án"**.
- Luôn hiển thị thống kê phiên làm hiện tại: số câu đã làm, số câu đúng, số câu sai và tỷ lệ đúng (%).
- Ưu tiên trải nghiệm mobile sạch sẽ, gọn gàng cho **iPhone 15 Plus (`430×932` CSS px, Safari iOS)**.
- Tài liệu gốc đã được trích xuất thành Markdown lưu trữ tại `data/source/an3-part1-lessons.md`, `data/source/an3-part2-exam-bank.md` và `data/source/an3-unit5-6-slides.md`; không commit file `.pdf` hoặc ảnh `.jpg` gốc vào repo.
- Bắt buộc chạy `python scripts/validate-question-bank.py` sau mọi chỉnh sửa dữ liệu trong `data/`.

## Kiến trúc & Ràng buộc GitHub Pages

- Static site zero-build (HTML5, Modern CSS, Vanilla JS thuần — không bundler, không framework).
- Phục vụ qua GitHub Pages tại subpath `/AV3/`. **Bắt buộc dùng đường dẫn tương đối** (`./css/...`, `./js/...`, `./data/...`); cấm dùng đường dẫn gốc `/...` để tránh lỗi 404.
- Dùng native ES Modules (`<script type="module">`) để tránh ô nhiễm global scope và phụ thuộc thứ tự thẻ `<script>`.
- Chạy preview local qua HTTP server (`python -m http.server 8000`); không mở trực tiếp bằng giao thức `file://`.
- Giữ mỗi file `.js` dưới ~200 dòng; đặt tên file theo `kebab-case` tự mô tả.

## Quy tắc UI/UX & Modern Web Guidance

- **Chính sách trình duyệt:** Baseline Widely Available + Safari iOS 17.5+ (iPhone 15 Plus). Các tính năng Newly Available hoặc Limited (như `<meta name="text-scale">`, scroll-state) phải degrade nhẹ nhàng, không thêm polyfill ngoài.
- **Iconography:** Cấm dùng emoji làm icon giao diện; chỉ dùng inline SVG có `aria-hidden="true"` (nếu đi kèm chữ) hoặc accessible name rõ ràng.
- **Màu sắc & Trạng thái:** Cấm biểu đạt Đúng/Sai chỉ bằng màu sắc — luôn kết hợp màu + icon SVG + nhãn văn bản. Độ tương phản tối thiểu `4.5:1` cho chữ và `3:1` cho viền/component.
- **Touch & Viewport:** Touch target tối thiểu `44×44px` (khuyến nghị `≥48px` cho phương án trả lời và CTA chính), khoảng cách giữa các nút `≥8px`. Dùng `min-block-size: 100dvh` (cấm `100vh`) và đệm `env(safe-area-inset-*)`.
- **Typography:** Cỡ chữ body tối thiểu `1rem` (16px) để tránh iOS Safari tự zoom. Bật `<meta name="text-scale" content="scale">` và **cấm ghi đè `font-size` trên `html` hoặc `:root`**.
- **CSS & HTML hiện đại:** Dùng `@layer` trong CSS, semantic tokens hỗ trợ `color-scheme: light dark`, tôn trọng `prefers-reduced-motion`. Dùng semantic HTML (`<button>`, `<fieldset>`, `<details>`, `<dialog>`); cấm inline `onclick` và inline static style.

## Git, Bảo mật & Nghiệm thu (Definition of Done)

- Dùng Conventional Commits (`feat`, `fix`, `docs`, `style`, `refactor`, `chore`); không ghi tham chiếu AI trong commit message.
- Cấm commit secrets, `.env*`, dữ liệu cá nhân, hoặc file PDF gốc từ máy local nếu chưa được xác nhận.
- Trước khi báo hoàn thành thay đổi UI: kiểm tra trên viewport `430×932` (Light & Dark mode), kiểm tra reflow ở `320px` không scroll ngang, kiểm tra điều hướng bàn phím/focus và đảm bảo console trình duyệt không có lỗi.

## Điều hướng tài liệu

- [docs/project-overview-pdr.md](./docs/project-overview-pdr.md) — mục tiêu sản phẩm, luật quiz, phạm vi tài liệu AN3 và non-goals.
- [docs/design-guidelines.md](./docs/design-guidelines.md) — hệ thống thiết kế mobile-first (iPhone 15 Plus), tokens và chuẩn Modern Web Guidance.
- [docs/code-standards.md](./docs/code-standards.md) — cấu trúc thư mục, chuẩn modular JS/CSS, naming và quy trình kiểm thử.
- [docs/deployment-guide.md](./docs/deployment-guide.md) — cấu hình và lưu ý deploy GitHub Pages (`/AV3/`).
- [.agent/workflows/deploy.md](./.agent/workflows/deploy.md) — quy trình đẩy code lên nhánh `main`.
