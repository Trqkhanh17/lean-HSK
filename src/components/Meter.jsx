import { useApp } from "../app/context.js";
import { key } from "../study/scheduler.js";

export function Meter({ list }) {
  const { book } = useApp();
  return (
    <progress
      value={list.filter((card) => book.cards[key(card)]).length}
      max={list.length || 1}
    />
  );
}
