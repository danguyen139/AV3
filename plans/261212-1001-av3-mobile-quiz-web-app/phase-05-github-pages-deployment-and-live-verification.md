---
phase: 5
title: "GitHub Pages Deployment and Live Verification"
status: completed
priority: P1
effort: "1h"
dependencies: [4]
---

# Phase 5: GitHub Pages Deployment & Live Verification

## Goal

Đẩy toàn bộ mã nguồn hoàn chỉnh lên nhánh `main`, kích hoạt GitHub Pages cho repository `danguyen139/AV3` (hiện đang tắt — HTTP 404), và kiểm chứng ứng dụng chạy thực tế dưới subpath `/AV3/` tại `https://danguyen139.github.io/AV3/`.

## Skills to Execute (`/ak-find-skills`)

- **`/ak-git` (`cp`)**: quét bí mật, tách commit theo Conventional Commits (`feat`, `style`, `test`, `docs`) và push lên `origin/main` (không ghi tham chiếu AI).
- **`/ak-github`**: bật GitHub Pages qua `gh api` (nguồn `main`, thư mục gốc `/`) và theo dõi tiến trình build đến trạng thái `built`.
- **`/ak-deploy`**: đối chiếu quy trình phát hành trong [docs/deployment-guide.md](../../docs/deployment-guide.md) và [.agent/workflows/deploy.md](../../.agent/workflows/deploy.md).
- **`/ak-web-testing`**: smoke test trực tiếp trên URL live `https://danguyen139.github.io/AV3/` ở viewport `430×932`.

## Context & Constraints

- Áp dụng trực tiếp [docs/deployment-guide.md](../../docs/deployment-guide.md) và [.agent/workflows/deploy.md](../../.agent/workflows/deploy.md).
- Đã xác nhận `gh api repos/danguyen139/AV3/pages` trước khi deploy trả `404 Not Found`; cần chủ động bật Pages ở bước 3.

## Files to Create / Modify

- Không thêm code tính năng; chỉ cập nhật trạng thái/báo cáo nghiệm thu vào `plans/reports/` nếu cần.

## Tasks & Steps

1. **Cổng kiểm tra trước khi deploy (theo [docs/deployment-guide.md](../../docs/deployment-guide.md)):**
   - Chạy lại `python scripts/validate-question-bank.py`, `node scripts/test-quiz-engine.mjs`, `python scripts/check-relative-paths.py`.
   - Kiểm tra `git status` bảo đảm không sót `.env*`, file tạm hoặc `.pdf` gốc.
2. **Commit & Push bằng `/ak-git cp`:**
   - Tách commit sạch theo phạm vi (CSS/HTML shell, JS quiz engine & view, test scripts & docs) đúng Conventional Commits, không tham chiếu AI.
   - `git push origin main`.
3. **Kích hoạt & theo dõi GitHub Pages bằng `/ak-github`:**
   - Kiểm tra `gh api repos/danguyen139/AV3/pages`; nếu 404 thì kích hoạt (đặt nháy đơn tránh PowerShell tách ngoặc vuông <!-- Red Team: PowerShell quoting -->):
     `gh api -X POST repos/danguyen139/AV3/pages -f 'source[branch]=main' -f 'source[path]=/'`
   - Chờ vòng lặp polling (tối đa ~90s, bỏ qua `404` tạm thời trong vài giây đầu khi build đang khởi tạo) kiểm tra `gh api repos/danguyen139/AV3/pages/builds/latest` đến khi `status == "built"` <!-- Red Team: xử lý 404 tạm thời của builds/latest -->.
4. **Kiểm chứng thực tế trên `/AV3/` (`https://danguyen139.github.io/AV3/`):**
   - Kiểm tra HTTP 200 cho trang gốc và các asset con (`/AV3/css/tokens.css`, `/AV3/js/main.js`, `/AV3/data/questions-part2.json`, `/AV3/data/questions-part1-generated.json`).
   - Mở trang live ở viewport `430×932` bằng trình duyệt ngoài repo (`/ak-agent-browser` hoặc browser subagent — không tạo `package.json` trong repo): tải được câu hỏi ngẫu nhiên, trả lời sai không tự lộ đáp án, bấm `"Xem đáp án"` hiện đáp án đúng, chuyển câu tiếp theo, kiểm tra 0 lỗi console và 0 lỗi 404.

## Todo

- [x] Vượt qua cổng kiểm tra trước deploy
- [x] Commit & push lên `origin/main` qua `/ak-git cp`
- [x] Kích hoạt GitHub Pages và chờ trạng thái `built`
- [x] Kiểm tra thực tế tại `https://danguyen139.github.io/AV3/`

## Verification

- `https://danguyen139.github.io/AV3/` hoạt động ổn định trên mobile viewport `430×932`, 0 lỗi 404 trên subpath `/AV3/`, 0 lỗi console.
