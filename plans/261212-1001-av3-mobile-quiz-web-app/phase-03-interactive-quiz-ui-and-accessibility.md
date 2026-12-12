---
phase: 3
title: "Interactive Quiz UI and Accessibility"
status: completed
priority: P1
effort: "2h"
dependencies: [1, 2]
---

# Phase 3: Interactive Quiz UI and Accessibility

## Goal

Kết nối giao diện mobile với engine câu hỏi: hoàn thiện luồng trả lời tức thì Đúng/Sai, khóa tuyệt đối không lộ đáp án khi trả lời sai, cơ chế mở đáp án chủ động qua nút **"Xem đáp án"**, cập nhật thống kê phiên theo thời gian thực và đảm bảo Accessibility chuẩn WCAG AA.

## Skills to Execute (`/ak-find-skills`)

- **`modern-web-guidance`**: áp dụng chuẩn `accessibility` (live regions, `<dialog>`, disclosure `aria-expanded`, quản lý focus), `html`, `forms` và `content-first-noise-reduction`.
- **`/ak-ui-ux-pro-max`**: bảo đảm thao tác một tay trên iPhone 15 Plus, phản hồi chạm mượt không làm nhảy layout (CLS `< 0.1`).
- **`/ak-frontend-design`**: trau chuốt biểu tượng icon câu trọng tâm (`examFocus: true`), trạng thái nút phương án (idle / wrong / correct), khung đáp án mở ra.
- **`/ak-cook`**: triển khai `js/quiz-view.js` và `js/main.js`.

## Context & Constraints

- Tham khảo [docs/design-guidelines.md](../../docs/design-guidelines.md) và [AGENTS.md](../../AGENTS.md).
- Giữ mỗi file `.js` dưới `200` dòng; cấm `onclick` inline và cấm emoji làm icon UI.

## Files to Create / Modify

- Modify: `index.html` (thêm `<script type="module" src="./js/main.js"></script>` vào cuối `<head>` hoặc `<body>`) <!-- Red Team: gắn module entry ở Phase 3 để Phase 1 không bị 404 -->
- Create: `js/quiz-view.js` (<190 dòng)
- Create: `js/main.js` (<140 dòng)

## Tasks & Steps

1. **Tạo `js/quiz-view.js` (bắt buộc dùng DOM an toàn `textContent` / `createElement` / `createElementNS`, cấm `innerHTML` với dữ liệu JSON <!-- Red Team: chống XSS DOM sink ngay từ Phase 3 -->):**
   - Render thanh thống kê phiên (`total`, `correct`, `wrong`, `accuracy%`).
   - Render thẻ câu hỏi: **dọn sạch trạng thái câu trước** (`.replaceChildren()` cho `#answer-reveal-panel`, đặt `hidden = true`, `aria-expanded = "false"`, ẩn nút `"Xem đáp án"`, xóa banner phản hồi và `aria-live`, disable `"Câu tiếp theo"` ở trạng thái `idle`/`wrong-thinking`) <!-- Red Team: teardown DOM sạch sẽ giữa các câu & chống double-tap skip -->; chỉ hiển thị 1 inline SVG icon nổi bật (màu accent + nhãn ẩn `.visually-hidden` `'Trọng tâm ra thi'`) khi `question.examFocus === true` và không hiển thị badge/text phân loại nguồn cho các câu còn lại để giữ UI tối giản <!-- Updated: Validation Session 1 - examFocus icon only -->, đề bài `lang="en"`, 4 nút `<button type="button">` cho phương án A–D kèm chữ cái đầu dòng và inline SVG icon (`aria-hidden="true"`). Không gắn bất kỳ thuộc tính `data-correct` hay class đáp án đúng nào lên DOM khi chưa trả lời đúng hoặc chưa bấm `"Xem đáp án"`.
   - **Luồng trả lời Sai (bất biến quan trọng):**
     - Chỉ đánh dấu sai + disable nút vừa chọn nhầm; giữ nguyên các lựa chọn còn lại ở trạng thái bấm được để người học tự suy nghĩ và thử lại.
     - Hiển thị banner phản hồi Sai (icon X SVG + `"Chưa chính xác. Hãy suy nghĩ và thử lại hoặc nhấn Xem đáp án."`).
     - Hiện nút phụ `"Xem đáp án"` (`aria-expanded="false"`). **Tuyệt đối không chèn nội dung đáp án đúng vào `#answer-reveal-panel` hay DOM cho đến khi nút `"Xem đáp án"` được bấm.**
   - **Luồng bấm `"Xem đáp án"`:**
     - Chuyển `aria-expanded="true"`, hiện `#answer-reveal-panel` chứa nổi bật **`Đáp án đúng: {displayLetter}. {correctOptionText}`** + nội dung `explanation` (nếu có).
     - Tô trạng thái đúng (viền + nền + icon checkmark SVG) lên nút phương án đúng, khóa 4 nút chọn, bật và nâng nút `"Câu tiếp theo"` thành CTA chính nổi bật ở thanh sticky đáy.
   - **Luồng trả lời Đúng:**
     - Khóa 4 nút phương án, tô trạng thái đúng trên phương án vừa chọn, hiện banner `"Chính xác!"` (hoặc `"Chính xác sau khi thử lại!"`), hiển thị **`Đáp án: {displayLetter}. {correctOptionText}`** kèm `explanation` (nếu có) <!-- Red Team: đồng bộ hiển thị displayLetter cho cả luồng Đúng -->, bật và làm nổi bật CTA `"Câu tiếp theo"`.
   - Cập nhật **1 vùng `aria-live="polite"`** duy nhất cho VoiceOver iOS; điều khiển `<dialog id="reset-dialog">` bằng `.showModal()`.
2. **Tạo `js/main.js`:**
   - Khởi động: hiện trạng thái tải, gọi `loadQuestionBank()`, nạp `session-stats`, dựng câu hỏi đầu tiên (ghi `pushRecentId` ngay khi hiển thị câu); nếu `fetch` lỗi thì hiện thông báo thân thiện và nút `"Thử tải lại"`.
   - Gắn mọi event listener bằng `addEventListener` (chọn đáp án, nhấn `"Xem đáp án"`, `"Câu tiếp theo"`, mở/xác nhận `<dialog>` `"Làm mới phiên"`).
   - **Bảo vệ phím tắt bàn phím (`1`–`4` chọn A–D, `Enter` sang câu tiếp theo) <!-- Red Team: chống xung đột dialog & double-Enter -->:** bỏ qua `keydown` khi `resetDialog.open` hoặc `e.ctrlKey || e.metaKey || e.altKey || e.repeat`; với `1`–`4` chỉ kích hoạt nếu `(state === 'idle' || state === 'wrong-thinking')` và nút phương án tương ứng `!btn.disabled`; với `Enter` chỉ gọi `nextQuestion()` khi `(state === 'solved' || state === 'revealed')` và `!e.target.closest('button, a, dialog, summary, input, select, textarea')`.
   - Quản lý trạng thái câu hiện tại (`idle` → `wrong-thinking` → `revealed` | `solved`) kèm khóa chống bấm đúp khi chuyển câu, và chuyển focus hợp lý khi sang câu mới.

## Todo

- [x] Viết `js/quiz-view.js` (<190 dòng)
- [x] Viết `js/main.js` (<130 dòng)
- [x] Kiểm tra thủ công qua `python -m http.server 8000` đầy đủ mọi luồng tương tác

## Verification

- Kiểm tra đủ 5 kịch bản tương tác trên trình duyệt: đúng ngay lần đầu; sai → đáp án giữ kín → thử lại đúng; sai → bấm `"Xem đáp án"` → hiện đáp án đúng; làm mới phiên qua `<dialog>`; reload trang giữ thống kê phiên.
- Kiểm tra mọi file trong `js/` đều `<200` dòng.
