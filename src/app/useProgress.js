import { restore, initial } from "../study/scheduler.js";
import { rows } from "../data/course.js";
import { useState, useEffect } from "react";

const store = "hanzi-study-v1";

function load() {
  try {
    return restore(JSON.parse(localStorage.getItem(store)), rows);
  } catch {
    return initial;
  }
}

export function useProgress() {
  const [book, setBook] = useState(load);
  const [warn, warning] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(store, JSON.stringify(book));
    } catch {
      warning(
        "Không lưu được tiến độ trên trình duyệt này. Hãy xuất bản sao ở Cài đặt.",
      );
    }
  }, [book]);
  return { book, setBook, warn };
}
