# AV3 — Ôn thi Tiếng Anh 3

Ứng dụng web tĩnh (zero-build) giúp sinh viên đại học ôn thi môn **Tiếng Anh 3 (AN3)** trên điện thoại (tối ưu cho **iPhone 15 Plus**), phát hành qua **GitHub Pages**.

- **URL phát hành (dự kiến):** https://danguyen139.github.io/AV3/
- **Repository:** https://github.com/danguyen139/AV3

## Chạy thử cục bộ (Local Preview)

Vì ứng dụng dùng native ES Modules, hãy mở qua HTTP server cục bộ thay vì `file://`:

```powershell
python -m http.server 8000
```

Sau đó truy cập `http://localhost:8000`.

## Dữ liệu & Kiểm tra ngân hàng câu hỏi

- Tài liệu Markdown lưu trữ độc lập với PDF/ảnh gốc: [data/source/an3-part1-lessons.md](./data/source/an3-part1-lessons.md), [data/source/an3-part2-exam-bank.md](./data/source/an3-part2-exam-bank.md) và [data/source/an3-unit5-6-slides.md](./data/source/an3-unit5-6-slides.md).
- Ngân hàng câu hỏi JSON: [data/questions-part2.json](./data/questions-part2.json), [data/questions-unit5-6-focus.json](./data/questions-unit5-6-focus.json) và [data/questions-part1-generated.json](./data/questions-part1-generated.json).
- Kiểm tra toàn vẹn ngân hàng câu hỏi:

```powershell
python scripts/validate-question-bank.py
```

## Điều hướng tài liệu

| Tài liệu | Mục đích |
|---|---|
| [AGENTS.md](./AGENTS.md) | Quy tắc bắt buộc cho agent (bất biến sản phẩm, kiến trúc, UI/UX, DoD) |
| [docs/project-overview-pdr.md](./docs/project-overview-pdr.md) | Mục tiêu sản phẩm, luật quiz (ẩn đáp án khi sai), nguồn tài liệu AN3 và non-goals |
| [docs/design-guidelines.md](./docs/design-guidelines.md) | Hệ thống thiết kế mobile-first (iPhone 15 Plus), màu Light/Dark, typography & accessibility |
| [docs/code-standards.md](./docs/code-standards.md) | Tổ chức thư mục, quy chuẩn modular JS/CSS, naming và kiểm thử |
| [docs/deployment-guide.md](./docs/deployment-guide.md) | Lưu ý deploy GitHub Pages dưới subpath `/AV3/` |
| [docs/codebase-summary.md](./docs/codebase-summary.md) | Bản đồ tệp tin và vai trò từng module |
| [docs/system-architecture.md](./docs/system-architecture.md) | Luồng dữ liệu, thuật toán 90/10, state machine và lưu trữ phiên |
| [.agent/workflows/deploy.md](./.agent/workflows/deploy.md) | Quy trình đẩy code lên nhánh `main` |
