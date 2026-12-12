---
description: Deploy AV3 static site to GitHub Pages
---

Quy trình cập nhật và triển khai code lên GitHub Pages từ nhánh `main`.

1. Xác nhận đã kiểm tra cục bộ qua HTTP server (`python -m http.server 8000`), không có lỗi console hay 404 đường dẫn tương đối.
2. Kiểm tra `git status` để đảm bảo không lẫn file tạm, secrets hoặc file PDF gốc.
3. Stage thay đổi bằng `git add ...`.
4. Commit theo Conventional Commits (`git commit -m "type(scope): description"`), không ghi tham chiếu AI.
5. Đẩy lên nhánh chính: `git push origin main`.
6. Kiểm tra trạng thái triển khai tại `https://danguyen139.github.io/AV3/`.
