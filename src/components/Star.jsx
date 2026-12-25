import { useApp } from "../app/context.js";
import { Bookmark } from "lucide-react";

export function Star({ card }) {
  const { book, setBook } = useApp();
  const isSaved = book.stars.includes(card.id);
  return (
    <button
      className={"icon " + (isSaved ? "gold" : "")}
      aria-label={isSaved ? "Bỏ lưu" : "Lưu thẻ"}
      onClick={() =>
        setBook({
          ...book,
          stars: isSaved
            ? book.stars.filter((i) => i !== card.id)
            : [...book.stars, card.id],
        })
      }
    >
      <Bookmark fill={isSaved ? "currentColor" : "none"} />
    </button>
  );
}
