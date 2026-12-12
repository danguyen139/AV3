---
title: "AV3 Mobile Quiz Web App (GitHub Pages)"
description: "Xây dựng và triển khai web ôn thi Tiếng Anh 3 (AN3) chuẩn mobile-first cho iPhone 15 Plus trên GitHub Pages (/AV3/)."
status: in-progress
priority: P1
effort: 8h
branch: main
tags: [frontend, mobile, github-pages, quiz]
blockedBy: []
blocks: []
created: 2026-12-12
---

# AV3 Mobile Quiz Web App (GitHub Pages)

## Overview

Xây dựng ứng dụng web tĩnh zero-build (HTML5, Modern CSS, Vanilla ES Modules) giúp sinh viên đại học ôn thi môn Tiếng Anh 3 (AN3) trên điện thoại (**iPhone 15 Plus `430×932`**, Safari iOS), phục vụ qua GitHub Pages tại subpath `/AV3/` theo [docs/deployment-guide.md](../../docs/deployment-guide.md) và [docs/design-guidelines.md](../../docs/design-guidelines.md).

## Goals & Product Invariants

| # | Goal / Invariant | Authority |
|---|---|---|
| 1 | Trắc nghiệm 4 lựa chọn (MCQ) theo xác suất 2 tầng: **80%** Phần 2 (`[RA THI]` `weight: 5`, khác `weight: 3`) / **20%** biến thể Phần 1 (`weight: 1`) | [AGENTS.md](../../AGENTS.md), [project-overview-pdr.md](../../docs/project-overview-pdr.md) |
| 2 | Cấm xáo trộn phương án cho câu có `preserveOptionOrder: true` (`p2-s3-26`, `p2-s3-27`, `p2-s3-28`) | [AGENTS.md](../../AGENTS.md), `data/questions-part2.json` |
| 3 | Báo ngay Đúng/Sai; **tuyệt đối không tự động lộ đáp án khi trả lời sai**, chỉ mở khi người dùng chủ động nhấn **"Xem đáp án"** | [AGENTS.md](../../AGENTS.md) |
| 4 | Thống kê phiên hiện tại (đã làm, đúng, sai, tỷ lệ `%`) với số liệu không nhảy khung (`tabular-nums`) | [design-guidelines.md](../../docs/design-guidelines.md) |
| 5 | Đường dẫn tương đối `./...` 100%, triển khai nhánh `main` `/` lên `https://danguyen139.github.io/AV3/` | [deployment-guide.md](../../docs/deployment-guide.md) |

## Architecture & Module Map

- **Entry & Hosting:** `index.html`, `.nojekyll`, `assets/icons/favicon.svg`
- **Styles (`@layer` cascade):** `css/tokens.css`, `css/base.css`, `css/components.css`
- **ES Modules (`<200` dòng/file, `kebab-case`):** `js/question-bank.js`, `js/quiz-engine.js`, `js/session-stats.js`, `js/quiz-view.js`, `js/main.js`
- **Data:** `data/questions-part2.json` (172 câu; Phase 2 Step 0 làm sạch `p2-s3-07` lộ đáp án và 4 câu có chữ cái `C`/`D` trong `explanation`), `data/questions-part1-generated.json` (80 câu)
- **Verification Scripts:** `scripts/validate-question-bank.py` (cập nhật kiểm tra `explanation` & `Cô nhấn mạnh`), `scripts/test-quiz-engine.mjs`, `scripts/check-relative-paths.py`

## AgentKit Skill Execution Matrix (`/ak-find-skills`)

| Phase | Tên Phase | Skill chính thực hiện | Skill / Công cụ kiểm chứng |
|---|---|---|---|
| 1 | [HTML Shell & Mobile-First CSS Design System](./phase-01-start.md) | `modern-web-guidance`, `/ak-ui-ux-pro-max`, `/ak-frontend-design`, `/ak-cook` | HTTP local `python -m http.server 8000` |
| 2 | [Core Quiz Engine and Session Stats](./phase-02-core-quiz-engine-and-session-stats.md) | `/ak-cook`, `/ak-scenario` | `/ak-test`, `node scripts/test-quiz-engine.mjs`, `python scripts/validate-question-bank.py` |
| 3 | [Interactive Quiz UI and Accessibility](./phase-03-interactive-quiz-ui-and-accessibility.md) | `modern-web-guidance`, `/ak-ui-ux-pro-max`, `/ak-frontend-design`, `/ak-cook` | Kiểm tra thủ công & bàn phím qua HTTP server |
| 4 | [Testing Code Review and Docs Update](./phase-04-testing-code-review-and-docs-update.md) | `/ak-web-testing`, `/ak-agent-browser`, `/ak-test`, `/ak-code-review`, `/ak-docs` (`update`) | `/ak-ui-ux-pro-max` (pre-delivery audit), `scripts/check-relative-paths.py` |
| 5 | [GitHub Pages Deployment and Live Verification](./phase-05-github-pages-deployment-and-live-verification.md) | `/ak-deploy`, `/ak-github`, `/ak-git` (`cp`) | `/ak-agent-browser` / `/ak-web-testing` (kiểm tra live trên `https://danguyen139.github.io/AV3/`) |

## Phases

| # | Phase | Status |
|---|---|---|
| 1 | [HTML Shell & Mobile-First CSS Design System](./phase-01-start.md) | Completed |
| 2 | [Core Quiz Engine and Session Stats](./phase-02-core-quiz-engine-and-session-stats.md) | Completed |
| 3 | [Interactive Quiz UI and Accessibility](./phase-03-interactive-quiz-ui-and-accessibility.md) | Completed |
| 4 | [Testing Code Review and Docs Update](./phase-04-testing-code-review-and-docs-update.md) | Completed |
| 5 | [GitHub Pages Deployment and Live Verification](./phase-05-github-pages-deployment-and-live-verification.md) | In Progress |

## Deployment Contract & Live Environment Notes

- Kiểm tra thực tế bằng `gh api repos/danguyen139/AV3/pages` ngày `2026-12-12`: **HTTP 404 Not Found** — GitHub Pages chưa được bật trên repo. Phase 5 bắt buộc bật Pages (`source[branch]=main`, `source[path]=/`) và kiểm tra live tại `https://danguyen139.github.io/AV3/`.
- Tất cả tài nguyên nội bộ bắt buộc dùng đường dẫn tương đối `./...` theo [docs/deployment-guide.md](../../docs/deployment-guide.md) (ngoại lệ duy nhất đã khóa trong CSP `index.html` là Google Fonts `Be Vietnam Pro` với fallback `system-ui`).

## Red Team Review

### Session — 2026-12-12
**Reviewers:** 3 parallel `code-reviewer` agents (Security Adversary / Fact Checker, Assumption Destroyer / Scope Auditor, Failure Mode Analyst / Flow Tracer)
**Findings (deduplicated):** 9 distinct issues (1 Critical, 6 High, 2 Medium) — 8 Accepted & applied inline, 1 Rejected (keeping simple `main` `/` GitHub Pages deploy per `docs/deployment-guide.md` over GitHub Actions CI complexity).

| # | Finding | Severity | Disposition | Applied To |
|---|---|---|---|---|
| 1 | `p2-s3-07` lộ đáp án trong `prompt` & 4 câu `[RA THI]` (`p2-s1-20`, `p2-s2-25`, `p2-s2-27`, `p2-s3-03`) có chữ cái `C`/`D` trong `explanation` khi xáo trộn | Critical | Accept | Phase 2 (Step 0), Phase 3, `plan.md` |
| 2 | Thiếu `@layer` ở `base.css`/`components.css`, lỗi IACVT `light-dark()` trên Safari `<17.5`, thiếu `<h1>`, bỏ `<script>` Phase 1 tránh 404 sớm | High | Accept | Phase 1 |
| 3 | Phím tắt `1`–`4`/`Enter` xung đột `<dialog>` & nút đang focus; double-tap `"Câu tiếp theo"` & thời điểm ghi `recentIds` | High | Accept | Phase 2, Phase 3 |
| 4 | Bắt buộc DOM an toàn (`textContent`/`createElement`) từ Phase 3, kiểm tra schema từng câu khi `fetch`, dọn sạch DOM khi chuyển câu | High | Accept | Phase 2, Phase 3, Phase 4 |
| 5 | Kiểm tra schema `localStorage` (`danguyen139.github.io` dùng chung origin với `Toan`), thêm CSP + `referrerpolicy`, chốt scope thống kê với user | High | Accept | Phase 1, Phase 2 |
| 6 | Playwright chưa cài cục bộ & cấm `package.json` trong repo — dùng `/ak-agent-browser` hoặc runner ngoài repo | High | Accept | Phase 4, Phase 5, `plan.md` |
| 7 | Thanh hành động đáy `position: sticky` giữ `"Xem đáp án"` + `"Câu tiếp theo"` trong thumb zone ở `320×568` & `200%` text scale | Medium | Accept | Phase 1, Phase 4 |
| 8 | Allowlist Google Fonts + kiểm tra `//...` & `css/` trong `check-relative-paths.py`; tách `recentIds = []` trong Monte Carlo; PowerShell quoting & `builds/latest` retry | Medium | Accept | Phase 2, Phase 4, Phase 5 |
| 9 | Đổi sang GitHub Actions deploy để ẩn `data/source/*.md` khỏi HTTP `/` | Medium | Reject | Giữ deploy đơn giản theo `docs/deployment-guide.md` (repo công khai không chứa secret) |

### Whole-Plan Consistency Sweep
- Files reread: `plan.md`, `phase-01-start.md`, `phase-02-core-quiz-engine-and-session-stats.md`, `phase-03-interactive-quiz-ui-and-accessibility.md`, `phase-04-testing-code-review-and-docs-update.md`, `phase-05-github-pages-deployment-and-live-verification.md`
- Decision deltas checked: 8
- Reconciled stale references: 4 (`plan.md` data readiness claim, Phase 1 `<script>` 404, Phase 4 E2E DOM check & Playwright runner, Phase 5 browser verification)
- Unresolved contradictions: 0 (đã chốt toàn bộ ở Session 1 bên dưới)

## Validation Log

### Session 1 — 2026-12-12
**Decisions Confirmed:**
1. **Chấm điểm khi chọn lại sau khi sai:** Tính theo lần chọn đầu tiên của mỗi lượt hiển thị câu hỏi (khuyến nghị), thử lại không cộng trùng thống kê.
2. **Lưu thống kê phiên:** Lưu vào `localStorage` (`av3_session_v1`, có kiểm tra schema và nút `"Làm mới phiên"`).
3. **Đánh dấu câu trọng tâm (`examFocus: true`):** Chỉ dùng 1 inline SVG icon nổi bật (kèm nhãn ẩn screen-reader `'Trọng tâm ra thi'`), không gắn nhãn/text phân loại nguồn cho các câu còn lại để giao diện sạch sẽ, không rối mắt.

**Propagated To:**
- [phase-01-start.md](./phase-01-start.md) (inline SVG icon cho `examFocus: true`, bỏ nhãn nguồn chữ)
- [phase-02-core-quiz-engine-and-session-stats.md](./phase-02-core-quiz-engine-and-session-stats.md) (xác nhận first-attempt scoring & `localStorage`)
- [phase-03-interactive-quiz-ui-and-accessibility.md](./phase-03-interactive-quiz-ui-and-accessibility.md) (icon nổi bật cho `examFocus: true`, không badge phụ)

### Whole-Plan Consistency Sweep (Post-Validation)
- Files checked: `plan.md`, `phase-01-start.md`, `phase-02-core-quiz-engine-and-session-stats.md`, `phase-03-interactive-quiz-ui-and-accessibility.md`, `phase-04-testing-code-review-and-docs-update.md`, `phase-05-github-pages-deployment-and-live-verification.md`
- Stale badge references remaining: 0
- Unresolved contradictions: 0 — **Status: Ready to cook**

## Extension Trace

Nếu sau này mở rộng thêm bộ lọc theo bài (`Bài 1`–`Bài 4`) hoặc chế độ *"Ôn lại câu sai"*, ranh giới ổn định nằm ở hàm chọn câu trong `js/quiz-engine.js` (nhận `part2Pool`, `part1Pool`, `recentIds` là tham số thuần) và lược đồ `data/*.json` giữ nguyên; không tạo abstraction/registry dự phòng trước khi có yêu cầu thứ hai.

## Success Criteria

- [ ] Toàn bộ 5 phase hoàn thành và vượt qua `validate-question-bank.py`, `test-quiz-engine.mjs`, `check-relative-paths.py`.
- [ ] Kiểm thử trên viewport `430×932` (Light & Dark) và `320px`: không cuộn ngang, không lộ đáp án khi sai, 0 lỗi console.
- [ ] Trang live `https://danguyen139.github.io/AV3/` trả về HTTP 200 cho HTML, CSS, ES Modules và cả 2 file JSON.

<!-- slug: av3-mobile-quiz-web-app -->
