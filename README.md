# Hanzi · HSK 1

Ứng dụng React và Vite dành cho người Việt học tiếng Trung. Có 12 bài chính, từ vựng của 19 ảnh và chuyên đề tiền tệ. Trang Hôm nay ưu tiên thẻ đến hạn, sau đó mới thêm từ. Mỗi lượt gồm nhận mặt chữ, nghe chọn chữ và tự nhớ nghĩa.

## Chạy trên máy

Dùng Node.js 22.12 trở lên và npm.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5186 --strictPort
```

Mở http://127.0.0.1:5186/ trong cùng trình duyệt mỗi lần học. Tiến độ lưu ở localStorage theo địa chỉ, không đồng bộ giữa thiết bị. Vào Cài đặt để xuất hoặc nhập JSON. Khi chuyển từ HTML, mở trang cũ trong trình duyệt đã học và chọn **Xuất tiến độ sang React** ở cuối trang.

## Dữ liệu

- 1.296 thẻ, trong đó có 130 từ chính. Mỗi lượt mặc định 5 thẻ. Ôn sau 1, 3, 7, 14, 30 và 60 ngày. Thẻ quên được hỏi lại cuối lượt và vào ngày tiếp theo.
- Tệp src/course.json dùng tên ví dụ thay cho tên cá nhân trong ảnh. Thư mục .local không đưa lên Git. Máy có bản gốc có thể nhập lại bằng lệnh bên dưới với tệp HTML tương thích và các tài liệu cùng thư mục. Lệnh chỉ gắn tài liệu cục bộ, giữ nguyên thẻ đã đối chiếu. Mục Ảnh giữ pinyin có trong ảnh. Thẻ luyện thêm được tách riêng. Kiểm tra nội dung riêng tư trước khi commit nếu thay đổi nguồn.
- Máy phát triển có tài liệu gốc hiển thị mục đối chiếu trong từng bài. Chỉ chạy máy chủ phát triển trên loopback, không đưa máy chủ này ra mạng. Bản build tĩnh không phục vụ tài liệu gốc.
- Giọng đọc mặc định ưu tiên Baidu, tiếp đến Youdao. Riêng 你 dùng bản thu ni3, sau đó thử Baidu nếu cần. Các dịch vụ trực tuyến nhận nội dung khi phát âm. Dự phòng có [kho Pinyin](https://github.com/davinfifield/mp3-chinese-pinyin-sound) và giọng trình duyệt. Khả năng phát phụ thuộc mạng và nhà cung cấp.

```sh
node scripts/import.mjs D:/HSK
```

## Kiểm tra

```sh
npm test
npm run build
npm run preview
```

Bản tĩnh nằm trong dist. Khi thay đổi dữ liệu, giữ nguyên mã thẻ để tránh ảnh hưởng đến dấu trang và lịch ôn.
