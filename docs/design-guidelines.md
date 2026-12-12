# Hướng dẫn thiết kế UI/UX (Design Guidelines)

Tài liệu thiết lập hệ thống thiết kế mobile-first cho **AV3**, tối ưu cho **iPhone 15 Plus (`430×932` CSS px, Safari iOS)**, tổng hợp từ **UI/UX Pro Max** và **Modern Web Guidance**.

## 1. Định hướng thẩm mỹ & Bố cục (Layout & Visual Direction)

- **Phong cách:** **Minimal Single Column** + **Flat Touch-First** + **Subtle Micro-interactions**. Ưu tiên khoảng trắng thoáng, phân cấp bằng kích thước chữ, đường viền tinh gọn và tương phản rõ ràng thay vì bóng đổ nặng hay trang trí thừa.
- **Giảm nhiễu tập trung nội dung (Content-First Noise Reduction):**
  - Không dùng popup, modal quảng bá hay màn hình chào chắn lối khi mở trang — vào thẳng giao diện làm bài.
  - Header gọn (`< 12%` chiều cao viewport): hàng trên gồm thương hiệu `AV3 — English 3`, nút chuyển nhanh Light/Dark + vạch ngăn `|` + nút menu góc mở popover (`Auto / Light / Dark` và `Reset session`); hàng dưới là **4 stat card bằng nhau** (`Done`, `Correct`, `Wrong`, `Accuracy`).
  - Mỗi thẻ câu hỏi hiển thị badge 3 tầng gọn ở góc trên để phân biệt rõ nguồn & mức ưu tiên: **`Exam Focus`** (156 câu: 60 câu `[RA THI]` Phần 2 + 96 câu trọng tâm Bài 5–6 Zoom, icon sao vàng), **`Exam Bank`** (112 câu Phần 2 còn lại, icon bookmark xanh), và **`Practice`** (176 câu biến thể Phần 1, icon sách).
  - Toàn bộ giao diện người dùng, câu hỏi và đáp án hiển thị bằng tiếng Anh (`<html lang="en">`), riêng phần giải thích đáp án hiển thị bằng tiếng Việt (`lang="vi"`).
  - Đặt phương án trả lời và nút hành động chính trong **vùng dễ chạm bằng một tay (thumb zone)** ở nửa dưới màn hình.
- **Viewport & Safe Areas (iPhone 15 Plus):**
  - Khai báo `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">` (tuyệt đối không tắt pinch-to-zoom).
  - Dùng `min-block-size: 100dvh` (tránh `100vh` bị thanh địa chỉ Safari iOS che khuất).
  - Đệm an toàn cho Dynamic Island và Home Indicator bằng `env(safe-area-inset-top)` và `env(safe-area-inset-bottom)`.
  - Không cuộn ngang ở mọi độ rộng từ `320px` đến `430px+`. Trên màn hình lớn (tablet/desktop), giới hạn bề rộng cột đơn tại `max-inline-size: 40rem` (~640px) và căn giữa.

## 2. Hệ màu & Chế độ Sáng/Tối (Color Tokens & Light/Dark Mode)

- **Chống chớp trắng (FOUC) & đồng bộ trình duyệt:**
  - Trong `<head>`: `<meta name="color-scheme" content="light dark">`.
  - Trên `:root`: khai báo `color-scheme: light dark;`.
- **Token 2 tầng (Literal → Semantic):** Khai báo biến màu trên `:root`, dùng hàm `light-dark()` kèm fallback `@media (prefers-color-scheme: dark)` (không viết raw hex trực tiếp trong rule component; khi pha sắc độ dùng `color-mix(in oklab, ...)`, tránh `in oklch` với màu trung tính).

| Vai trò (Semantic) | Light Mode | Dark Mode | Ghi chú tương phản (WCAG AA) |
|---|---|---|---|
| Nền trang (`--bg-canvas`) | `#F1F5F9` | `#0B1120` | Dịu mắt khi ôn thi ban đêm |
| Bề mặt thẻ (`--bg-surface`) | `#FFFFFF` | `#131C31` | Tách lớp rõ với viền mảnh |
| Bề mặt phụ (`--bg-surface-elevated`) | `#F8FAFC` | `#1C2742` | Thẻ thống kê & nút chữ cái |
| Chữ chính (`--text-primary`) | `#0F172A` | `#F1F5F9` | Tương phản `> 12:1` |
| Chữ phụ (`--text-muted`) | `#475569` | `#94A3B8` | Đạt chuẩn `≥ 4.5:1` |
| Viền chuẩn (`--border-default`) | `#CBD5E1` | `#334155` | Đạt `≥ 3:1` cho UI boundaries |
| Nhấn chính (`--color-primary`) | `#2563EB` | `#60A5FA` | Nút CTA & trạng thái chọn |
| Chữ trên nền nhấn (`--on-primary`) | `#FFFFFF` | `#0B1120` | Bảo đảm đọc rõ cả 2 mode |
| Đúng (`--color-success` / tint) | `#15803D` / `#DCFCE7` | `#4ADE80` / `#103725` | Luôn đi kèm icon checkmark |
| Sai (`--color-error` / tint) | `#DC2626` / `#FEE2E2` | `#FB7185` / `#3F1522` | Luôn đi kèm icon X |
| Xem đáp án (`--color-reveal` / tint) | `#B45309` / `#FEF3C7` | `#FBBF24` / `#3B2407` | Phân biệt với Đúng/Sai |

- **Không dùng màu đơn lẻ (WCAG 1.4.1):** Trạng thái Đúng/Sai/Đang chọn phải luôn kết hợp **màu sắc + icon SVG + chữ/viền rõ ràng**.
- **Forced Colors Mode:** Hỗ trợ `@media (forced-colors: active)` — dùng `border` thật và `outline` thay vì chỉ dựa vào `box-shadow` hay màu nền.

## 3. Typography & Nội dung song ngữ (VI/EN)

- **Font chữ:** `Be Vietnam Pro` (Google Fonts với `display=swap`, hỗ trợ đầy đủ dấu tiếng Việt và Latin tiếng Anh), fallback `system-ui, -apple-system, BlinkMacSystemFont, sans-serif`.
- **Hỗ trợ cỡ chữ hệ thống (OS Dynamic Type / Text Scale):**
  - Thêm `<meta name="text-scale" content="scale">` trong `<head>`.
  - **Không** đặt `font-size` cố định trên `html` hoặc `:root`; dùng `rem`/`em` cho cỡ chữ và khoảng cách gắn với chữ.
- **Kích thước & Nhịp đọc:**
  - Cỡ chữ body tối thiểu `1rem` (16px) — tránh iOS Safari tự zoom khi chạm vào ô nhập liệu.
  - `line-height` không đơn vị: `1.5` cho văn bản chung/câu hỏi, `1.6` cho đoạn giải thích.
  - Độ dài dòng tối đa `60ch–65ch`; dùng `text-wrap: balance` cho tiêu đề và `text-wrap: pretty` cho đoạn giải thích (không đặt lên `*`).
  - Dùng `font-variant-numeric: tabular-nums` cho các con số thống kê phiên (đã làm, đúng, sai, `%`) để số không bị xô lệch khi cập nhật.
  - Không đặt `height` cứng cho nút/thẻ chứa chữ — dùng `min-block-size` để nội dung tự giãn khi chữ phóng to 200%.
- **Khai báo ngôn ngữ song ngữ:** Đặt `<html lang="vi">` ở cấp trang, và gắn `lang="en"` cho khối câu hỏi/phương án tiếng Anh để VoiceOver iOS đọc đúng ngữ âm và xử lý ngắt dòng chuẩn.

## 4. Tương tác cảm ứng & Luồng làm bài (Touch & Quiz Flow UX)

- **Kích thước vùng chạm (Touch Targets):**
  - Tối thiểu `44×44px`; các nút phương án trả lời (A/B/C/D) và nút CTA chính khuyến nghị `min-block-size: 48px` (3rem) với `padding-block: 0.75rem`, `padding-inline: 1rem`.
  - Khoảng cách giữa các nút liền kề tối thiểu `8px` (`0.5rem`), khuyến nghị `12px` (`0.75rem`) giữa các phương án đáp án để tránh chạm nhầm.
  - Áp dụng `touch-action: manipulation` cho nút và thẻ chọn đáp án nhằm loại bỏ độ trễ tap 300ms trên mobile (không dùng `touch-action: none` trên vùng cuộn dọc).
- **Hệ thống phân cấp hành động & Phản hồi Đúng/Sai:**
  - Mỗi bước chỉ có **1 Primary CTA** nổi bật; các nút phụ ("Xem đáp án", "Đặt lại phiên") dùng kiểu secondary/ghost.
  - **Khi trả lời Đúng:** Hiển thị thanh/thẻ phản hồi Đúng (icon check + chữ "Chính xác"), cập nhật bảng thống kê, làm nổi bật nút **"Câu tiếp theo"**.
  - **Khi trả lời Sai:** Hiển thị phản hồi Sai (icon X + chữ "Chưa chính xác") và **giữ nguyên đáp án đúng ở trạng thái ẩn** để người học tự suy nghĩ hoặc thử chọn lại. Đồng thời hiện nút **"Xem đáp án"** (disclosure control dùng `<button aria-expanded>` hoặc `<details>`/`<summary>`). Chỉ khi người dùng chủ động nhấn nút này mới mở khung hiển thị đáp án đúng và giải thích (nếu có).
  - Thông báo kết quả Đúng/Sai cho trình đọc màn hình qua **1 vùng `aria-live="polite"`** tập trung (tránh `assertive`).
- **Biểu tượng (Iconography):** Chỉ dùng inline SVG đồng bộ `stroke-width: 1.75` hoặc `2`, `aria-hidden="true"` khi đi kèm nhãn chữ; **cấm dùng emoji** thay icon điều khiển.

## 5. Kiến trúc HTML/CSS hiện đại & Chuyển động

- **Semantic HTML:** Dùng `<header>`, `<main>`, `<button type="button">`, `<fieldset>`/`<legend>` cho nhóm đáp án, `<details>`/`<summary>` hoặc `<button aria-expanded>` cho phần giải thích/đáp án, `<dialog>` (kèm `.showModal()`) nếu có hộp thoại xác nhận đặt lại phiên. Chỉ 1 `<h1>` trên màn hình, không nhảy cóc heading, không `tabindex > 0`, không `onclick` inline.
- **CSS Architecture:**
  - Khai báo thứ tự tầng rõ ràng ở đầu CSS: `@layer reset, tokens, base, layout, components, utilities;`.
  - Không dùng reset toàn cục `*`; ưu tiên logical properties (`padding-inline`, `margin-block`, `min-block-size`).
  - Dùng `:not(:disabled)` để tránh hover/active ăn nhầm nút vô hiệu hóa; có thể dùng `:has()` để style thẻ cha theo trạng thái chọn; focus ring rõ ràng bằng `:focus-visible` (`outline: 3px solid ...; outline-offset: 2px`).
- **Chuyển động (Motion):**
  - Chỉ animate `opacity` và `transform` (VD: nhấn nút `scale(0.98)` trong 150ms), đảm bảo CLS `< 0.1`.
  - Đặt animation chuyển động trong `@media (prefers-reduced-motion: no-preference)` để tự động tắt khi người dùng bật Giảm chuyển động trên iOS, chỉ giữ transition màu sắc nhẹ.

## 6. Pre-Delivery Checklist (Kiểm tra trước khi nghiệm thu UI)

- [ ] Viewport `430×932` (iPhone 15 Plus) và `320px`: không cuộn ngang, không che bởi Dynamic Island / Home Indicator.
- [ ] Cả Light Mode và Dark Mode đều đạt tương phản chữ `≥ 4.5:1`, viền/trạng thái `≥ 3:1`.
- [ ] Phóng to chữ OS/trình duyệt lên 200%: không cắt chữ, không tràn khung nút/thẻ.
- [ ] Toàn bộ vùng chạm `≥ 44×44px`, khoảng cách giữa các đáp án `≥ 8px`.
- [ ] Trả lời sai tuyệt đối không tự lộ đáp án; nút "Xem đáp án" hoạt động đúng trạng thái mở/đóng.
- [ ] Điều hướng bàn phím (`Tab`, `Enter`, `Space`) và `:focus-visible` hoạt động đầy đủ; console không báo lỗi.
