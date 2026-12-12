# Tiêu chuẩn mã nguồn (Code Standards)

## Kiến trúc tĩnh Zero-Build

- Thuần HTML5, Modern CSS và Vanilla JavaScript chạy trực tiếp trên trình duyệt — không `package.json`, không bundler, không transpiler cho runtime web.
- Dùng native ES Modules (`<script type="module" src="./js/main.js"></script>`) để tách module sạch sẽ và tránh phụ thuộc thứ tự thẻ `<script>` toàn cục.
- Chạy local qua HTTP server (vì trình duyệt chặn ES Modules qua `file://`):

```powershell
python -m http.server 8000
```

## Tổ chức thư mục

| Đường dẫn | Vai trò |
|---|---|
| `index.html` | Điểm vào duy nhất của ứng dụng web |
| `css/` | Stylesheet chia theo `@layer` / tokens / components |
| `js/` | Mã nguồn ứng dụng ES Modules (engine, stats, UI) |
| `data/source/` | Bản trích xuất Markdown độc lập từ PDF nguồn (`an3-part1-lessons.md`, `an3-part2-exam-bank.md`) |
| `data/*.json` | Ngân hàng câu hỏi chuẩn hóa (`questions-part2.json`, `questions-part1-generated.json`) |
| `scripts/` | Script Python offline: trích xuất PDF (`extract-pdf-to-markdown.py`), build JSON Phần 2 (`build-part2-json.py`), kiểm tra dữ liệu (`validate-question-bank.py`) |
| `assets/icons/` | SVG icon và favicon (nếu tách file) |
| `docs/` | Tài liệu dự án (PDR, design, standards, deployment) |
| `plans/reports/`, `plans/journals/` | Báo cáo kiểm thử, nhật ký kỹ thuật |
| `.agent/workflows/` | Quy trình vận hành (như `deploy.md`) |

## Quy tắc Modular & Đặt tên

- **Giới hạn kích thước:** Giữ mỗi file `.js` dưới ~200 dòng. Tách theo ranh giới chức năng rõ ràng:
  - Dữ liệu câu hỏi (`data/`)
  - Logic thuần (chọn câu hỏi ngẫu nhiên, trộn đáp án, kiểm tra kết quả — không chạm DOM)
  - Trạng thái & thống kê phiên (`session-stats.js`)
  - Render DOM & gắn sự kiện (`main.js` / `quiz-view.js`)
- **Đặt tên file:** Dùng `kebab-case` tự mô tả (ví dụ: `quiz-engine.js`, `session-stats.js`, `question-bank.js`), tránh tên chung chung như `utils.js` hay `data2.js`.

## Quy tắc đường dẫn cho GitHub Pages

- Vì GitHub Pages phục vụ project site dưới subpath `/AV3/`, mọi `href`, `src`, `import` và `fetch` **bắt buộc dùng đường dẫn tương đối** (`./css/...`, `./js/...`, `./data/...`). Cấm dùng đường dẫn bắt đầu bằng `/`.

## Kiểm tra & Chất lượng

- **Contract dữ liệu câu hỏi (`data/*.json`):** Mỗi mục câu hỏi dùng các trường bắt buộc `id`, `source` (`"part2"` | `"part1_generated"`), `examFocus`, `priority` (`"exam-focus"` | `"high"` | `"practice"`), `weight` (`5` | `3` | `1`), `set`, `topic`, `prompt`, `options` (đúng 4 chuỗi sạch không chứa nhãn `A.`–`D.`), `answerIndex` (`0..3`), `preserveOptionOrder`, `explanation`.
- **Kiểm tra dữ liệu:** Chạy bộ kiểm tra tự động sau mọi thay đổi dữ liệu hoặc script trích xuất:

```powershell
python scripts/validate-question-bank.py
```

- **Kiểm tra giao diện & tương tác:** Mở qua HTTP local server trên viewport iPhone 15 Plus (`430×932`) và `320px`, kiểm tra cả Light/Dark mode, bàn phím/focus và console trình duyệt (0 lỗi).

## Quy ước Git

- Dùng Conventional Commits (`feat(quiz): ...`, `fix(ui): ...`, `docs: ...`, `chore: ...`), không ghi tham chiếu AI trong commit message.
- Không commit secrets, `.env*`, dữ liệu cá nhân hay file PDF gốc từ máy local.
