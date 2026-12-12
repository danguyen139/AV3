---
phase: 2
title: "Core Quiz Engine and Session Stats"
status: completed
priority: P1
effort: "2h"
dependencies: [1]
---

# Phase 2: Core Quiz Engine and Session Stats

## Goal

Cài đặt tầng logic thuần ES Modules (không phụ thuộc DOM) gồm: nạp ngân hàng câu hỏi qua đường dẫn tương đối, bộ chọn ngẫu nhiên 2 tầng **80% Phần 2 / 20% Phần 1 biến thể**, xáo trộn phương án tôn trọng `preserveOptionOrder`, chấm điểm không lộ đáp án khi sai, và thống kê phiên bền vững.

## Skills to Execute (`/ak-find-skills`)

- **`/ak-cook`**: triển khai các module JS thuần dưới ~200 dòng/file.
- **`/ak-scenario`**: rà soát các trường hợp biên (mạng lỗi, `preserveOptionOrder`, pool nhỏ hơn bộ đệm chống lặp, `localStorage` bị chặn ở chế độ ẩn danh Safari, thống kê `0/0`).
- **`/ak-test`**: viết và chạy kiểm thử đơn vị + mô phỏng Monte Carlo bằng Node ESM (`scripts/test-quiz-engine.mjs`).

## Context & Constraints

- Dữ liệu đầu vào: `data/questions-part2.json` (172 câu: 60 `[RA THI]` `weight: 5`, 112 khác `weight: 3`) và `data/questions-part1-generated.json` (80 câu `weight: 1`).
- Tuân thủ giới hạn `<200` dòng mỗi file `.js` trong [docs/code-standards.md](../../docs/code-standards.md).

## Files to Create / Modify

- Modify: `scripts/build-part2-json.py`, `scripts/validate-question-bank.py`, `data/questions-part2.json` <!-- Red Team: vá lỗi p2-s3-07 lộ đáp án & 4 câu có chữ cái C/D trong explanation -->
- Create: `js/question-bank.js` (<70 dòng)
- Create: `js/quiz-engine.js` (<140 dòng)
- Create: `js/session-stats.js` (<110 dòng)
- Create: `scripts/test-quiz-engine.mjs`

## Tasks & Steps

0. **Làm sạch dữ liệu Phần 2 trước khi chạy engine (Red Team Critical Fix):**
   - Trong `scripts/build-part2-json.py`: bổ sung `Cô nhấn mạnh` vào `TEACHER_NOTE_RE` để tách ghi chú của `p2-s3-07` (`"(Cô nhấn mạnh \"lúc nào cũng thi / lúc nào cũng có\": to be interested in + V-ing)"`) khỏi `prompt` sang `explanation`, đồng thời viết lại 4 `explanation` có chữ cái vị trí cố định (`p2-s1-20`, `p2-s2-25`, `p2-s2-27`, `p2-s3-03`) sang mô tả theo nội dung đáp án (không nêu `C.` / `D`) để không mâu thuẫn khi xáo trộn A–D.
   - Trong `scripts/validate-question-bank.py`: bổ sung `Cô nhấn mạnh` vào `SPOILER_RE` và kiểm tra `explanation` không chứa chữ cái đáp án đứng riêng (`\b[A-D]\b` / `Đáp án [A-D]`) khi `preserveOptionOrder === false`. Chạy lại `build-part2-json.py` và `validate-question-bank.py` (`0` lỗi).
1. **Tạo `js/question-bank.js`:**
   - Xuất `loadQuestionBank()` gọi song song `fetch('./data/questions-part2.json')` và `fetch('./data/questions-part1-generated.json')`.
   - Kiểm tra `response.ok`, validate từng phần tử trong mảng (`id` chuỗi không rỗng, `options` đúng 4 chuỗi không rỗng, `answerIndex` số nguyên `0..3`, `weight` số hữu hạn `> 0`) <!-- Red Team: ngăn dữ liệu hỏng gây lỗi chia 0 / NaN -->; ném lỗi rõ ràng bằng tiếng Việt khi mạng/HTTP lỗi để UI hiển thị nút thử lại.
2. **Tạo `js/quiz-engine.js` (thuần, không đụng DOM/browser globals):**
   - `pickNextQuestion(part2Pool, part1Pool, recentIds = [], rng = Math.random)`:
     - **Tầng 1:** Chọn `part2Pool` nếu `rng() < 0.80`, ngược lại chọn `part1Pool`.
     - Lọc bỏ các câu có `id` nằm trong `recentIds` (tránh lặp câu liên tiếp); nếu mọi câu trong nguồn đều nằm trong `recentIds` thì fallback về toàn bộ nguồn đó.
     - **Tầng 2:** Chọn có trọng số theo `question.weight` (`5` vs `3` trong Phần 2; `1` trong Phần 1).
   - `prepareQuestionView(question, rng = Math.random)`:
     - Nếu `question.preserveOptionOrder === true` (như `p2-s3-26..28`), giữ nguyên mảng `options` và `answerIndex`.
     - Ngược lại, xáo trộn bản sao mảng phương án bằng Fisher-Yates và ánh xạ lại `correctIndex` chính xác.
   - `evaluateAttempt(questionView, chosenIndex)`:
     - Trả về `{ isCorrect: chosenIndex === questionView.correctIndex, chosenIndex }` — tuyệt đối không trả về hay bật cờ lộ đáp án đúng khi `isCorrect === false`.
3. **Tạo `js/session-stats.js`:** <!-- Updated: Validation Session 1 - confirmed first-attempt scoring & localStorage -->
   - Quản lý trạng thái `{ total, correct, wrong, recentIds }` (giữ tối đa 15 `recentIds` gần nhất), lưu vào `localStorage` dưới khóa `av3_session_v1` kèm `try/catch` an toàn cho Safari Private Browsing.
   - Validate schema khi đọc từ `localStorage` (vì GitHub Pages dùng chung origin `danguyen139.github.io`): bắt buộc `Number.isSafeInteger` `>= 0` cho `total`/`correct`/`wrong`, `correct + wrong <= total`, `Array.isArray(recentIds)` toàn chuỗi và cắt tối đa 15 phần tử, chỉ copy các khóa hợp lệ vào object mới — sai định dạng thì reset sạch về mặc định <!-- Red Team: chống crash NaN/TypeError do dữ liệu hỏng/cùng origin -->.
   - Quy tắc tính điểm: mỗi lượt hiển thị câu hỏi chỉ cộng vào `total` và (`correct` hoặc `wrong`) **1 lần ở lần trả lời đầu tiên của lượt đó** (thử lại hoặc bấm `"Xem đáp án"` sau khi sai không cộng trùng); tách rõ `pushRecentId(id)` gọi ngay khi hiển thị câu mới để câu bị reload/bỏ qua cũng không lặp ngay lập tức <!-- Red Team: rõ scope per-presentation & timing recentIds -->.
   - `getAccuracy(stats)` trả `0` khi `total === 0`, ngược lại `Math.round((correct / total) * 100)`.
   - `resetSession()` đưa bộ đếm về 0 và xóa `recentIds`.
4. **Tạo và chạy `scripts/test-quiz-engine.mjs`:**
   - Kiểm thử Monte Carlo 10.000 lượt với `recentIds = []` trên dữ liệu thật trong `data/`: xác nhận tỷ lệ Phần 2 nằm trong `80% ± 2%` (`78%–82%`), tỷ lệ `[RA THI]` trong `37.7% ± 2%` <!-- Red Team: tách kiểm thử phân phối thuần với recentIds=[] -->.
   - Kiểm thử riêng cho lọc `recentIds` (kể cả fallback khi toàn bộ pool nằm trong `recentIds`), 1.000 lượt `prepareQuestionView` trên `p2-s3-26` không đổi thứ tự `"B & C are correct"`, validate dữ liệu corrupt từ `localStorage`, `evaluateAttempt`, và `session-stats` không cộng trùng.

## Todo

- [x] Viết `js/question-bank.js`, `js/quiz-engine.js`, `js/session-stats.js`
- [x] Viết `scripts/test-quiz-engine.mjs`
- [x] Chạy `node scripts/test-quiz-engine.mjs` và `python scripts/validate-question-bank.py`

## Verification

- `node scripts/test-quiz-engine.mjs` thoát mã `0` với mọi assertion đạt chuẩn.
- `python scripts/validate-question-bank.py` thoát mã `0`.
- Mỗi file `.js` dưới `200` dòng.
