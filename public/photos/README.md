# Thư mục chứa ảnh cưới tĩnh (`public/photos/`)

Bạn có thể chép trực tiếp các file ảnh cưới của bạn vào thư mục `public/photos/` này (ví dụ: `cong-nha-gai.jpg`, `cong-nha-trai.jpg`, `cong-bao-hy.jpg`, `cong-chinh.jpg`, `album-01.jpg`, ...).

Khi đó đường dẫn file ảnh trên React/Next.js server sẽ là:
- `/photos/cong-chinh.jpg`
- `/photos/cong-nha-gai.jpg`
- `/photos/cong-nha-trai.jpg`
- `/photos/cong-bao-hy.jpg`

Tất cả đường dẫn ảnh cổng và album được lưu tại file cấu hình `src/data/photosConfig.json` (có thể chỉnh trực tiếp trong file JSON hoặc cập nhật qua giao diện `/admin`).
