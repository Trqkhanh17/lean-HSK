import { useApp } from "../app/context.js";
import { rows } from "../data/course.js";
import { norm, dateText } from "../study/scheduler.js";
import { Cards } from "../components/Cards.jsx";
import { Han } from "../components/Pronunciation.jsx";

export function ListPage({ page, query }) {
  const { reviews, saved, book, today } = useApp();
  const review = page === "review";
  const photo = /^(?:tv|ảnh)\s*(\d+)(?:\.jpg)?$/i.exec(query.trim());
  const list = review
    ? reviews
    : page === "saved"
      ? saved
      : photo
        ? rows.filter(
            (card) => card.unit === 99 + Number(photo[1]) && card.unit >= 100,
          )
        : rows.filter((card) =>
            [card.zh, card.py, card.vi].some(
              (t) =>
                norm(t).includes(norm(query)) ||
                norm(t)
                  .replace(/[（）]/g, "")
                  .includes(norm(query)),
            ),
          );
  const future = Object.values(book.cards)
    .filter((x) => x.next > today)
    .sort((a, b) => a.next - b.next);
  return (
    <>
      <h1>
        {review ? "Ôn tập" : page === "saved" ? "Đã lưu" : "Kết quả tìm kiếm"}
      </h1>
      {list.length ? (
        <Cards items={list} name={review ? "Ôn tập" : "Luyện thẻ"} />
      ) : (
        <p className="tip">
          {review
            ? "Không còn thẻ đến hạn hôm nay. Mỗi lượt học hoàn tất sẽ tạo lịch ôn."
            : page === "saved"
              ? "Bấm hình dấu trang trên thẻ để lưu từ hoặc câu bạn muốn ôn."
              : "Thử tìm bằng chữ Hán, pinyin không dấu hoặc tiếng Việt."}
        </p>
      )}
      {review && (
        <>
          <h2>Lịch sắp tới</h2>
          <p>
            Ôn sau 1, 3, 7, 14, 30 và 60 ngày. Thẻ trả lời sai sẽ quay lại cuối
            lượt và ngày mai.
          </p>
          {future.map((v) => (
            <div key={v.id} className="upcoming">
              <small>{dateText(v.next)}</small>
              <Han card={rows[v.id]} />
              {rows[v.id].vi}
            </div>
          ))}
        </>
      )}
    </>
  );
}
