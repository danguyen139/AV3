# Hướng dẫn triển khai (Deployment Guide)

## Thông tin môi trường GitHub Pages

- **Repository:** `https://github.com/danguyen139/AV3`
- **Nguồn phát hành:** Nhánh `main`, thư mục gốc `/` (GitHub Pages Static Hosting — không cần build step).
- **URL dự kiến:** `https://danguyen139.github.io/AV3/`

## Lưu ý bắt buộc với Project Site (`/AV3/`)

- Trang web được host dưới subpath `/AV3/` thay vì domain gốc `/`.
- Mọi liên kết nội bộ trong HTML, CSS, JS (`<link>`, `<script>`, `<img>`, `import`, `fetch`) phải dùng đường dẫn tương đối `./...` để hoạt động đồng nhất cả khi chạy ở `http://localhost:8000/` lẫn `https://danguyen139.github.io/AV3/`.

## Kiểm tra trước khi deploy

1. Khởi chạy HTTP server cục bộ (`python -m http.server 8000`) và kiểm tra luồng làm bài thực tế.
2. Kiểm tra trên kích thước iPhone 15 Plus (`430×932`) và `320px`, ở cả Light Mode và Dark Mode.
3. Đảm bảo trình duyệt DevTools Console không có lỗi JS hay 404 tài nguyên.
4. Thực hiện theo quy trình đẩy code trong [.agent/workflows/deploy.md](../.agent/workflows/deploy.md).
