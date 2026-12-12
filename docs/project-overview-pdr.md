# Tổng quan dự án (Project Overview & PDR)

## Mục tiêu sản phẩm

**AV3** là ứng dụng web tĩnh miễn phí chạy trên GitHub Pages, giúp sinh viên đại học ôn tập và luyện thi môn **Tiếng Anh 3 (AN3)** mọi lúc trên điện thoại — tối ưu trực tiếp cho **iPhone 15 Plus** (`430×932` CSS px, Safari iOS).

## Luật vận hành cốt lõi (Core Quiz Contract)

1. **Hình thức & chọn câu hỏi ngẫu nhiên tỷ lệ 80% / 20%:** Toàn bộ bài tập dùng dạng **trắc nghiệm 4 lựa chọn (MCQ)** và được chọn theo mô hình **2 tầng (Two-Stage Weighted Random)**:
   - **Tầng 1 (tỷ lệ nguồn cố định):** **80%** câu hỏi lấy từ nhóm trọng tâm thi ([data/questions-part2.json](../data/questions-part2.json) + [data/questions-unit5-6-focus.json](../data/questions-unit5-6-focus.json)), **20%** lấy từ biến thể Phần 1 ([data/questions-part1-generated.json](../data/questions-part1-generated.json)).
   - **Tầng 2 (trọng số trong từng nguồn):**
     - Trong nhóm 80%: câu gắn nhãn `[RA THI]` của Phần 2 (`examFocus: true`, `priority: "exam-focus"`) có **`weight: 5`**, câu trọng tâm Bài 5–6 từ slide Zoom (`examFocus: true`, `priority: "exam-focus"`) có **`weight: 3`**, và các câu Phần 2 còn lại (`examFocus: false`, `priority: "high"`) có **`weight: 3`**.
     - Trong nhóm biến thể Phần 1 (20%): chọn đều giữa các câu (`priority: "practice"`, **`weight: 1`**).
2. **Bảo toàn thứ tự phương án khi cần:** Các câu có `preserveOptionOrder: true` (ví dụ `"B & C are correct"`) phải giữ nguyên thứ tự A–D khi hiển thị.
3. **Phản hồi tức thì Đúng / Sai:** Ngay khi người dùng chọn hoặc gửi câu trả lời, giao diện báo rõ kết quả **Đúng** hay **Sai**.
4. **Ẩn đáp án khi trả lời sai (Luật bắt buộc):** Nếu người dùng trả lời sai, hệ thống **không tự động hiển thị đáp án đúng** để người học tự suy nghĩ và thử lại. Đáp án đúng (kèm giải thích trong trường `explanation` nếu có) chỉ mở ra khi người dùng chủ động nhấn nút **"Xem đáp án"**.
5. **Thống kê phiên làm bài:** Theo dõi liên tục trong phiên hiện tại 4 chỉ số gọn rõ:
   - Số câu đã làm
   - Số câu đúng
   - Số câu sai
   - Tỷ lệ đúng (`%`)

## Nguồn tài liệu AN3 & Bản lưu trữ Markdown

- **File PDF nguồn (ngoài repo):** `C:\Users\dangu\Downloads\Tổng hợp bài học và bài tập AN3.pdf` (31 trang). Không commit file PDF gốc vào repository.
- **Bản lưu trữ Markdown tái sử dụng lâu dài trong `data/source/`:**
  - [data/source/an3-part1-lessons.md](../data/source/an3-part1-lessons.md) — Toàn bộ kiến thức trọng tâm Bài 1–Bài 4 (từ vựng du lịch/kinh doanh, đồng nghĩa/phân biệt, 8 thì ngữ pháp đặc biệt HTHT, `V + O + V/to-V`, mạo từ `a/an/the/Ø`, ẩm thực, bị động thì hiện tại, mệnh đề thời gian, cấu trúc giao tiếp `If I were you...`, câu điều kiện loại 2 với 5 công thức mở rộng, Past Modals) kèm bài tập thực hành.
  - [data/source/an3-part2-exam-bank.md](../data/source/an3-part2-exam-bank.md) — Toàn bộ 4 bộ đề trắc nghiệm ở Phần 2 giữ nguyên nhãn `[RA THI]`, ghi chú giáo viên và đáp án in đậm (`**...**`).
  - [data/source/an3-unit5-6-slides.md](../data/source/an3-unit5-6-slides.md) — Toàn bộ kiến thức trọng tâm Bài 5–Bài 6 và Reported Speech trích xuất từ 59 ảnh chụp slide Zoom (không commit file `.jpg` gốc vào repository).
- **Ghi chú dữ liệu gốc:** Trong Bộ đề 4 của PDF gốc, câu 6 và câu 12 bị cắt mất lựa chọn A–D trong ảnh nguồn (vẫn giữ nguyên văn trong bản `.md` lưu trữ và loại khỏi JSON luyện tập); 1 câu trùng lặp giữa Bộ đề 3 câu 24 và Bộ đề 4 câu 24 được gộp để tránh lặp khi luyện tập.

## Phạm vi loại trừ (Non-goals)

- **Không backend, không tài khoản người dùng:** Toàn bộ logic chạy phía trình duyệt; không đăng nhập, không máy chủ API hay cơ sở dữ liệu từ xa.
- **Không build tool / bundler:** Không dùng Vite/Webpack/React/Tailwind build step (tham khảo sự gọn nhẹ của dự án [Toan](https://github.com/danguyen139/Toan)); chỉnh sửa HTML/CSS/JS có hiệu lực ngay khi tải lại trang.
- **Không gamification trẻ em:** Không dùng linh vật hoạt hình, hệ thống sao/phần thưởng hay hiệu ứng rườm rà; giữ giao diện học thuật, nghiêm túc, tập trung cho sinh viên đại học.
