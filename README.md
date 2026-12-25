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

## Kho phát âm có sẵn

834 MP3 dưới public/audio được đóng gói cùng ứng dụng. Mỗi chữ có thể dùng chung một âm với chữ khác cùng cách đọc. Chế độ mặc định ưu tiên bản thu, sau đó thử Baidu, Youdao và nguồn dự phòng. Chế độ **Chỉ bản thu sẵn** không gọi dịch vụ giọng nói, bỏ qua phần trắc nghiệm nghe với thẻ thiếu bản thu nguyên dòng khi tạo lượt mới. Âm của các chữ đứng riêng có thể khác khi ghép thành từ.

Xem [nguồn và giấy phép](public/audio/CREDITS.txt) và [danh sách từng tệp](public/audio/sources.json). Không cần tải lại khi cài app. Để tái tạo, dùng Python với numpy và soundfile >= 0.13, chạy lệnh dưới đây sau khi chuẩn bị kho đệm trong .local.

- pinyin.zip từ nhánh master của davinfifield/mp3-chinese-pinyin-sound
- mandarin.zip từ Creative Commons Mandarin Audio Pack 1.0.0, Trevor L. Davis
- chen/ gồm các MP3 ba5, o1, sang3, xiu1, zhai4 từ hugolpz/audio-cmn, thư mục 64k/syllabs, đã bỏ tiền tố cmn-

~~~sh
python scripts/prepare_audio.py
~~~
