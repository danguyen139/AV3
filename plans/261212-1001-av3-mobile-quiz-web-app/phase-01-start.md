---
phase: 1
title: "HTML Shell & Mobile-First CSS Design System"
status: completed
priority: P1
effort: "1.5h"
dependencies: []
---

# Phase 1: HTML Shell & Mobile-First CSS Design System

## Goal

Xây dựng khung HTML5 ngữ nghĩa, hệ thống token màu Light/Dark và bộ stylesheet mobile-first tối ưu cho iPhone 15 Plus (`430×932`, Safari iOS) tuân thủ tuyệt đối đường dẫn tương đối cho GitHub Pages `/AV3/`.

## Skills to Execute (`/ak-find-skills`)

- **`modern-web-guidance`** (`modern-web-guidance-plugin`): truy xuất và đối chiếu chuẩn `html`, `css`, `dark-mode`, `respect-os-text-scale`, `responsive-design`, `content-first-noise-reduction`.
- **`/ak-ui-ux-pro-max`**: kiểm tra tương phản WCAG AA, kích thước touch target (`≥48px`), safe-area iOS, font `Be Vietnam Pro`.
- **`/ak-frontend-design`**: hoàn thiện tỷ lệ bố cục Minimal Single Column + Flat Touch-First.
- **`/ak-cook`**: điều phối triển khai Phase 1 và nghiệm thu cục bộ.

## Context & Constraints

- Tham khảo bắt buộc: [docs/design-guidelines.md](../../docs/design-guidelines.md), [docs/deployment-guide.md](../../docs/deployment-guide.md), [AGENTS.md](../../AGENTS.md).
- Mọi đường dẫn trong `index.html` phải dùng `./css/...`, `./js/...`, `./assets/...` (cấm `/...`).

## Files to Create

- Create: `index.html`
- Create: `.nojekyll`
- Create: `assets/icons/favicon.svg`
- Create: `css/tokens.css`
- Create: `css/base.css`
- Create: `css/components.css`

## Tasks & Steps

1. **Tạo `index.html` ngữ nghĩa (`<html lang="vi">`):**
   - Khai báo `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">`, `<meta name="color-scheme" content="light dark">`, `<meta name="text-scale" content="scale">`, và `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self';">` <!-- Red Team: CSP bảo vệ GitHub Pages origin -->.
   - Nạp Google Fonts `Be Vietnam Pro` (`preconnect` + `display=swap` kèm `referrerpolicy="no-referrer"`), `./assets/icons/favicon.svg`, `./css/tokens.css`, `./css/base.css`, `./css/components.css`. <!-- Red Team: chỉ gắn thẻ <script type="module" src="./js/main.js"> ở Phase 3 để Phase 1 kiểm tra 0 lỗi 404 sạch sẽ -->.
   - Cấu trúc landmark:
     - `<header>`: thanh thống kê phiên 1 hàng gọn (`<12%` chiều cao viewport) gồm `Đã làm`, `Đúng`, `Sai`, `Tỷ lệ` (`tabular-nums`) + nút phụ `"Làm mới"`.
     - `<main>`: đặt 1 thẻ `<h1 class="visually-hidden">Ôn thi Tiếng Anh 3 (AN3)</h1>` (giữ đúng chuẩn 1 `<h1>` duy nhất mà không làm phình `<header>` ở `320px`/`200%` text scale) <!-- Red Team: sửa lỗi thiếu h1 -->; thẻ câu hỏi (chỉ hiển thị 1 inline SVG icon nổi bật kèm nhãn ẩn screen-reader `'Trọng tâm ra thi'` cho câu `examFocus: true`, ẩn hoàn toàn với các câu khác để tránh rối mắt <!-- Updated: Validation Session 1 - examFocus icon only -->, đề bài `lang="en"`), `<fieldset>`/`<legend>` chứa 4 nút phương án A–D, vùng thông báo trạng thái `aria-live="polite"`, khung đáp án `#answer-reveal-panel` mặc định `hidden`, và thanh hành động sticky ở đáy (`position: sticky; inset-block-end: 0`) chứa nút phụ `"Xem đáp án"` (`aria-expanded="false"`, `aria-controls="answer-reveal-panel"`) + CTA chính `"Câu tiếp theo"` trong vùng ngón cái <!-- Red Team: giữ CTA trong thumb zone ở 320x568 & 200% zoom -->.
     - `<dialog id="reset-dialog">` với `<form method="dialog">` để xác nhận đặt lại phiên làm bài.
   - Không dùng `onclick` inline hay `style="..."` tĩnh.
2. **Tạo `css/tokens.css`:**
   - Khai báo đầu file: `@layer reset, tokens, base, layout, components, utilities;`.
   - Bọc toàn bộ token trong `@layer tokens { ... }`: khai báo token Light tĩnh làm nền + `@media (prefers-color-scheme: dark)` làm fallback chuẩn, sau đó mới bọc `light-dark()` trong `@supports (color: light-dark(white, black))` (tránh lỗi IACVT làm vỡ Light Mode trên Safari `< 17.5`) <!-- Red Team: sửa lỗi IACVT light-dark() -->, đặt `color-scheme: light dark;`. Khi pha sắc độ dùng `color-mix(in oklab, ...)` (cấm `in oklch` với màu trung tính).
3. **Tạo `css/base.css`:**
   - Bọc reset phần tử cụ thể trong `@layer reset { ... }` (cấm reset toàn cục `*`), và các rule cơ sở trong `@layer base { ... }` <!-- Red Team: bắt buộc bọc @layer để không đè cascade -->.
   - Tuyệt đối **không** đặt `font-size` trên `html` hoặc `:root`; dùng `rem`/`em`, `line-height: 1.5`, `min-block-size: 100dvh` (cấm `100vh`), đệm `env(safe-area-inset-top)` và `env(safe-area-inset-bottom)`.
   - Định nghĩa `:focus-visible` (`outline: 3px solid ...; outline-offset: 2px`), `.visually-hidden`, và `@media (forced-colors: active)` dùng viền thật.
4. **Tạo `css/components.css`:**
   - Bọc toàn bộ layout và component trong `@layer layout { ... }` / `@layer components { ... }` <!-- Red Team: bắt buộc bọc @layer -->.
   - Layout cột đơn mobile-first (`max-inline-size: 40rem` căn giữa trên desktop), thanh hành động đáy `position: sticky; inset-block-end: 0` đệm `env(safe-area-inset-bottom)`, đảm bảo 0 cuộn ngang ở `320px` và `430×932`.
   - Nút phương án và CTA chính có `min-block-size: 3rem` (`48px`), khoảng cách giữa các phương án `≥ 0.75rem` (`12px`), `touch-action: manipulation`, selector `:not(:disabled)`.
   - Thẻ trạng thái Đúng/Sai/Xem đáp án luôn kết hợp nền tint + viền + icon SVG + nhãn chữ (không dùng màu đơn lẻ).
   - Hiệu ứng nhấn `scale(0.98)` (150ms) chỉ kích hoạt trong `@media (prefers-reduced-motion: no-preference)`.
5. **Tạo `.nojekyll` và `assets/icons/favicon.svg`:** favicon SVG tối giản, tương thích Light/Dark.

## Todo

- [x] Viết `index.html`, `.nojekyll`, `assets/icons/favicon.svg`
- [x] Viết `css/tokens.css`, `css/base.css`, `css/components.css`
- [x] Kiểm tra hiển thị tĩnh qua `python -m http.server 8000` ở `430×932` (Light & Dark) và `320px`

## Verification

- Mở `http://localhost:8000` qua `python -m http.server 8000`: không 404 CSS/SVG, không cuộn ngang ở `320px` và `430×932`, font `Be Vietnam Pro` tải đúng, Light/Dark chuyển màu chính xác.
