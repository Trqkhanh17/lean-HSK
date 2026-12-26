# Ôn luyện HSK · HSK 1

Ứng dụng React và Vite dành cho người Việt học tiếng Trung. Có 12 bài chính, từ vựng của 19 ảnh và chuyên đề tiền tệ. Trang Hôm nay ưu tiên thẻ đến hạn, sau đó mới thêm từ. Mỗi lượt gồm nhận mặt chữ, nghe chọn chữ và tự nhớ nghĩa.

## Chạy trên máy

Dùng Node.js 22.12 trở lên và npm.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5186 --strictPort
```

Mở http://127.0.0.1:5186/ trong cùng trình duyệt mỗi lần học. Tiến độ lưu ở localStorage theo địa chỉ, không đồng bộ giữa thiết bị. Vào Cài đặt để xuất hoặc nhập JSON. Khi chuyển từ HTML, mở trang cũ trong trình duyệt đã học và chọn **Xuất tiến độ sang React** ở cuối trang.

## Tìm mã nguồn

Bắt đầu từ [main.jsx](src/main.jsx) và [App.jsx](src/app/App.jsx). Tên màn hình trong hàm CurrentPage tương ứng với các thành phần trong pages.

| Muốn sửa | Nơi đọc |
| --- | --- |
| Điều hướng, thanh bên, tìm kiếm và lưu tiến độ | [app](src/app) |
| Trang chủ, thư viện, chi tiết bài, buổi học, kết quả và cài đặt | [pages](src/pages) |
| Thẻ từ, nút lưu, chữ Hán và nút nghe | [components](src/components) |
| Lịch ôn, hàng đợi câu hỏi và kiểm tra bản sao tiến độ | [scheduler.js](src/study/scheduler.js) |
| Tra âm từng chữ, thứ tự nguồn và phát âm thanh | [catalog.js](src/audio/catalog.js), [sources.js](src/audio/sources.js), [player.js](src/audio/player.js) |
| Dữ liệu khóa học và chỉ mục MP3 | [data](src/data) |
| Thứ tự nạp CSS và bố cục màn hình nhỏ | [styles](src/styles) |
| Kiểm thử học tập và âm thanh | [tests](tests) |

Giữ nguyên mã thẻ và khóa lưu hanzi-study-v1 khi đổi giao diện để tương thích với tiến độ đã lưu.

## Dữ liệu

Thư viện có 1.249 thẻ theo bài, 491 thẻ theo ảnh và 57 thẻ tiền tệ. Một từ có thể xuất hiện ở nhiều nguồn. Lộ trình gộp thẻ theo chữ Hán, giữ riêng các tab ví dụ và hội thoại. Gõ tv19 vào ô tìm kiếm để xem thẻ của ảnh 19.

Mục Luyện âm có cả chữ Hán gợi ý cho pinyin và hình minh họa. Mục Tách từ tách thành phần trong cụm để dễ ôn. Tên cá nhân trên ảnh 14 và 16 được thay bằng ví dụ trong bản công khai. Các số điện thoại thật trên ảnh 18 không phải thẻ từ vựng.

- 1.797 thẻ, trong đó có 130 từ chính. Mỗi lượt mặc định 5 thẻ. Ôn sau 1, 3, 7, 14, 30 và 60 ngày. Thẻ quên được hỏi lại cuối lượt và vào ngày tiếp theo.
- Tệp src/data/course.json dùng tên ví dụ thay cho tên cá nhân trong ảnh. Thư mục .local không đưa lên Git. Máy có bản gốc có thể nhập lại bằng lệnh bên dưới với tệp HTML tương thích và các tài liệu cùng thư mục. Lệnh chỉ gắn tài liệu cục bộ, giữ nguyên thẻ đã đối chiếu. Mục Ảnh giữ pinyin có trong ảnh. Thẻ luyện thêm được tách riêng. Kiểm tra nội dung riêng tư trước khi commit nếu thay đổi nguồn.
- Máy phát triển có tài liệu gốc hiển thị mục đối chiếu trong từng bài. Chỉ chạy máy chủ phát triển trên loopback, không đưa máy chủ này ra mạng. Bản build tĩnh không phục vụ tài liệu gốc.
- Giọng đọc mặc định ưu tiên Baidu, tiếp đến Youdao. Nếu hai nguồn đều lỗi, ứng dụng thử giọng tiếng Trung trên máy, sau đó phát các âm tiết có sẵn theo thứ tự. Riêng 你 dùng bản thu ni3, sau đó thử Baidu nếu cần. Các dịch vụ trực tuyến nhận nội dung khi phát âm. Dự phòng có [kho Pinyin](https://github.com/davinfifield/mp3-chinese-pinyin-sound) và giọng trình duyệt. Khả năng phát phụ thuộc mạng và nhà cung cấp.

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

1.035 MP3 dưới public/audio được đóng gói cùng ứng dụng. Mỗi chữ có thể dùng chung một âm với chữ khác cùng cách đọc. Chế độ tự động ưu tiên bản thu cho chữ và từ. Hội thoại, ví dụ và câu có dấu kết câu ưu tiên MP3 Xiaoxiao, sau đó tìm Xiaoxiao trong trình duyệt. Khi thiếu âm, ứng dụng thử Baidu rồi Youdao. Riêng 你 tránh Youdao vì có tiếng thừa. Chế độ **Chỉ bản thu sẵn** không gọi dịch vụ giọng nói, bỏ qua phần trắc nghiệm nghe với thẻ thiếu bản thu nguyên dòng khi tạo lượt mới. Âm của các chữ đứng riêng có thể khác khi ghép thành từ.

Xem [nguồn và giấy phép](public/audio/CREDITS.txt) và [danh sách từng tệp](public/audio/sources.json). Không cần tải lại khi cài app. Để tái tạo, dùng Python với numpy và soundfile >= 0.13, chạy lệnh dưới đây sau khi chuẩn bị kho đệm trong .local.

- pinyin.zip từ nhánh master của davinfifield/mp3-chinese-pinyin-sound
- mandarin.zip từ Creative Commons Mandarin Audio Pack 1.0.0, Trevor L. Davis
- chen/ gồm các MP3 o1, xiang2, sang3, xiu1, zhai4 từ hugolpz/audio-cmn, thư mục 64k/syllabs, đã bỏ tiền tố cmn-

~~~sh
python scripts/prepare_audio.py
~~~

## Tạo MP3 hội thoại một lần

Chạy `npm run audio:plan` để đếm các câu chưa có MP3 mà không kết nối Azure. Khi chưa tạo MP3, khả năng dùng Xiaoxiao phụ thuộc vào giọng có trên trình duyệt.

Để tạo tệp với [Azure Speech](https://learn.microsoft.com/azure/ai-services/speech-service/rest-text-to-speech), kiểm tra hạn mức, chi phí và quyền phân phối của tài khoản trước. Đặt AZURE_SPEECH_KEY và AZURE_SPEECH_REGION trong .env.local ngoài Git, mỗi dòng có dạng TÊN=giá_trị. Không dùng tiền tố VITE_ cho khóa.

Chạy npm run audio:generate để gửi các câu trong src/data/course.json đến Azure với giọng zh-CN-XiaoxiaoNeural. Lệnh này có thể phát sinh phí. Nếu bị gián đoạn, chạy lại để bỏ qua các tệp đã lưu. Sau khi hoàn thành, kiểm tra public/audio/xiaoxiao và src/data/xiaoxiao.json rồi chạy npm run build. Máy người học không cần khóa.
