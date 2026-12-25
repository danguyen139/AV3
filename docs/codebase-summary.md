# Tóm tắt mã nguồn (Codebase Summary)

Ứng dụng **AV3** là static site zero-build chạy trực tiếp trên trình duyệt bằng HTML5, Modern CSS và Vanilla ES Modules, host qua GitHub Pages tại subpath `/AV3/`.

## Bản đồ tệp tin

| Đường dẫn | Vai trò |
|---|---|
| `index.html` | Điểm vào duy nhất; khai báo landmark ngữ nghĩa, CSP, viewport iOS, `<dialog>` đặt lại phiên |
| `.nojekyll` | Tắt xử lý Jekyll mặc định của GitHub Pages |
| `assets/icons/favicon.svg` | Biểu tượng ứng dụng SVG tối giản thích ứng Light/Dark mode |
| `css/tokens.css` | Khai báo thứ tự `@layer`, biến màu Light/Dark với fallback `@media (prefers-color-scheme: dark)` + `light-dark()` |
| `css/base.css` | Reset phần tử chọn lọc (`@layer reset`), quy chuẩn `:focus-visible`, `forced-colors`, `.visually-hidden` |
| `css/components.css` | Layout cột đơn mobile-first (`40rem`), thẻ câu hỏi, nút phương án `≥48px`, thanh hành động sticky đáy |
| `js/question-bank.js` | Tải song song 3 file JSON bằng `./data/...` và kiểm tra schema từng câu hỏi |
| `js/quiz-engine.js` | Bộ chọn ngẫu nhiên 2 tầng `90% / 10%`, xáo trộn Fisher-Yates tôn trọng `preserveOptionOrder`, chấm điểm không lộ đáp án |
| `js/session-stats.js` | Lưu trữ, kiểm tra hợp lệ và cập nhật thống kê phiên (`av3_session_v1`) trong `localStorage` |
| `js/quiz-view.js` | Kết xuất DOM an toàn (`textContent`/`createElementNS`), quản lý phản hồi Đúng/Sai, `aria-live` và khung **"Xem đáp án"** |
| `js/theme-init.js` | Script đồng bộ ngăn chớp theme (FOUC) trước khi vẽ giao diện từ `av3_theme_v1` |
| `js/theme-controller.js` | Điều khiển đổi theme (`Auto`/`Light`/`Dark`), nút chuyển nhanh và đồng bộ tab |
| `js/main.js` | State machine điều phối luồng làm bài, popover menu góc, phím tắt và `<dialog>` đặt lại phiên |
| `data/questions-part2.json` | Ngân hàng 172 câu Phần 2 (60 câu `[RA THI]` trọng số 5; 112 câu khác trọng số 3) |
| `data/questions-unit5-6-focus.json` | Ngân hàng 96 câu trọng tâm Bài 5–6 từ slide Zoom (`examFocus: true`, trọng số 3 trong nhóm 90%) |
| `data/questions-part1-generated.json` | Ngân hàng 176 câu biến thể Phần 1 (trọng số 1) |
| `data/source/` | Bản lưu trữ Markdown độc lập (`an3-part1-lessons.md`, `an3-part2-exam-bank.md`, `an3-unit5-6-slides.md`) và bảng giải thích tiếng Việt Phần 2 (`an3-part2-explanations-vi.json`) |
| `scripts/build-part2-json.py` | Chuyển `an3-part2-exam-bank.md` thành `data/questions-part2.json` |
| `scripts/validate-question-bank.py` | Kiểm tra cấu trúc, phát hiện lộ đáp án và tính tỷ lệ xác suất 2 tầng |
| `scripts/test-quiz-engine.mjs` | Kiểm thử đơn vị và mô phỏng Monte Carlo 10.000 lượt cho engine & thống kê phiên |
| `scripts/check-relative-paths.py` | Kiểm tra mọi tham chiếu tài nguyên dùng đường dẫn tương đối hợp lệ cho `/AV3/` |
