---
date: 2026-12-12
type: planning
plan: plans/261212-1001-av3-mobile-quiz-web-app/plan.md
---

# Journal: Lập kế hoạch triển khai AV3 Mobile Quiz Web App (`--hard`)

## Bối cảnh
- Đã hoàn tất tài liệu nền, rules (`AGENTS.md`, `docs/*.md`), bản lưu trữ Markdown từ PDF (`data/source/*.md`) và ngân hàng 252 câu hỏi (`data/questions-part2.json`, `data/questions-part1-generated.json`).
- Kiểm tra `gh api repos/danguyen139/AV3/pages` cho thấy GitHub Pages hiện đang tắt (`404 Not Found`), cần kích hoạt ở Phase 5 (`main` / `/`).

## Quyết định kiến trúc & Skill Routing (`/ak-find-skills`)
- Phân tách thành 5 phase tuần tự: (1) HTML5 + CSS `@layer` tokens/mobile-first, (2) Pure ES Modules engine 2 tầng 80/20 + stats, (3) Quiz UI + cơ chế ẩn đáp án khi sai, (4) Kiểm thử mobile/a11y + code review + cập nhật docs codebase, (5) Deploy & kích hoạt GitHub Pages `/AV3/`.
- Ánh xạ rõ các skill đã cài (`modern-web-guidance`, `/ak-ui-ux-pro-max`, `/ak-frontend-design`, `/ak-cook`, `/ak-scenario`, `/ak-test`, `/ak-web-testing`, `/ak-agent-browser`, `/ak-code-review`, `/ak-docs`, `/ak-deploy`, `/ak-github`, `/ak-git`).

## Phát hiện quan trọng từ Red-Team (`--hard`)
- 3 reviewer (`Security Adversary`, `Assumption Destroyer`, `Failure Mode Analyst`) phát hiện 1 lỗi Critical về dữ liệu: `p2-s3-07` còn sót ghi chú lộ đáp án trong `prompt`, và 4 câu `[RA THI]` (`p2-s1-20`, `p2-s2-25`, `p2-s2-27`, `p2-s3-03`) có chữ cái `C`/`D` trong `explanation` dù xáo trộn phương án. Đã thêm Phase 2 Step 0 để làm sạch dữ liệu & gia cố `validate-question-bank.py` trước khi viết JS engine.
- Đã bổ sung `@layer` đầy đủ, fallback `light-dark()` qua `@supports`, CSP header, kiểm tra schema `localStorage`, nút sticky thumb-zone, và bỏ `init-playwright.js` để giữ nguyên nguyên tắc zero-`package.json`.

## Bước tiếp theo
- Trình bày kế hoạch & 3 câu hỏi xác nhận UX/lưu trữ cho người dùng; chờ xác nhận trước khi chạy `/ak-cook`.
