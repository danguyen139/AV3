# Kiến trúc hệ thống (System Architecture)

## Luồng dữ liệu & Tầng ứng dụng

```text
data/*.json ──(fetch './data/...')──▶ question-bank.js (schema guard)
                                              │
                                              ▼
session-stats.js ◀──(recentIds/stats)──▶ quiz-engine.js (thuần, không DOM)
       │                                      │
       ▼                                      ▼
 localStorage ('av3_session_v1')        quiz-view.js (DOM an toàn + SVG + ARIA)
                                              ▲
                                              │
                                           main.js (state machine & events)
```

## Thuật toán chọn câu hỏi 2 tầng (Two-Stage Weighted Random)

1. **Tầng 1 (chọn nguồn):** `rng() < 0.80` rút từ `part2Pool`, ngược lại rút từ `part1Pool`.
2. **Chống lặp gần đây:** Lọc bỏ các câu có `id` trong `recentIds` (tối đa 15 câu gần nhất). Nếu mọi câu trong nguồn đang chọn đều nằm trong `recentIds`, fallback về toàn bộ nguồn đó.
3. **Tầng 2 (trọng số nội bộ):** Chọn theo `weight`:
   - Phần 2 `[RA THI]` (`examFocus: true`): `weight: 5` (~37.7% hiệu dụng).
   - Phần 2 còn lại (`examFocus: false`): `weight: 3` (~42.3% hiệu dụng).
   - Phần 1 biến thể: `weight: 1` (20.0% hiệu dụng).
4. **Chuẩn bị phương án (`prepareQuestionView`):** Chỉ xáo trộn Fisher-Yates khi `preserveOptionOrder === false`; các câu có `preserveOptionOrder: true` (`p2-s3-26`, `p2-s3-27`, `p2-s3-28`) giữ nguyên thứ tự A–D.

## Máy trạng thái giao diện (Quiz State Machine)

- `loading` → tải JSON thành công → `idle` (lỗi mạng/dữ liệu → `error` kèm nút `"Thử tải lại"`).
- `idle` → chọn đúng → `solved` (khóa 4 nút, mở đáp án + giải thích, bật CTA `"Câu tiếp theo"`).
- `idle` → chọn sai → `wrong-thinking`:
  - Khóa duy nhất nút vừa chọn sai; **không** gắn `data-correct` hay ghi đáp án đúng vào `#answer-reveal-panel`.
  - Hiện nút `"Xem đáp án"` (`aria-expanded="false"`).
- `wrong-thinking` → chọn lại đúng → `solved` (không cộng trùng thống kê).
- `wrong-thinking` → bấm `"Xem đáp án"` → `revealed` (`aria-expanded="true"`, hiện đáp án đúng + giải thích, khóa 4 nút, bật CTA `"Câu tiếp theo"`).

## Chính sách thống kê & lưu trữ (`localStorage`)

- Khóa lưu trữ: `av3_session_v1` gồm `{ total, correct, wrong, recentIds }`.
- **First-attempt scoring:** Mỗi lượt hiển thị câu chỉ tính 1 lần ở lần chọn đầu tiên (`hasScoredCurrent`). `pushRecentId(id)` ghi ngay khi hiển thị câu mới.
- **Bảo vệ cùng origin (`danguyen139.github.io`):** `sanitizeStats()` kiểm tra `Number.isSafeInteger`, `correct + wrong <= total`, `recentIds` là mảng chuỗi hợp lệ và chỉ sao chép 4 khóa cho phép; mọi lỗi `localStorage` (Safari Private Browsing) được nuốt an toàn.
