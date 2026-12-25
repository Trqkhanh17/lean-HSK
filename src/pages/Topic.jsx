import { useApp } from "../app/context.js";
import {
  cardsForUnit,
  notes,
  unitLabel,
  unitTitle,
  originals,
} from "../data/course.js";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Han, Listen } from "../components/Pronunciation.jsx";
import { Tabs } from "../components/Tabs.jsx";
import { Cards } from "../components/Cards.jsx";

export function Topic() {
  const { unit: n, navigate, book } = useApp();
  const list = cardsForUnit(n);
  const types = Array.from(new Set(list.map((card) => card.type)));
  const [type, choose] = useState(types[0]);
  const info = notes[n];

  return (
    <>
      <button className="back" onClick={() => navigate("library")}>
        <ArrowLeft /> Thư viện
      </button>
      <h1>
        {unitLabel(n)} · {unitTitle(n)}
      </h1>
      {info && (
        <section className="tip">
          <b>Mẹo nhớ mặt chữ · Bổ sung</b>
          <p>
            <Han text={info[3]} />
          </p>
          <details>
            <summary>Ngữ pháp và phát âm · Bổ sung</summary>
            <p>
              <Han text={info[1]} />
            </p>
            <p>
              <Han text={info[2]} />
            </p>
          </details>
        </section>
      )}
      {n >= 100 && (
        <div className="tip">
          Chữ Hán và pinyin theo ảnh của laoshi. Nghĩa tiếng Việt dùng để tham
          khảo. {n === 102 && <p>LAO3 SHI1 · CHI4 SHI4</p>}
        </div>
      )}
      {originals && (
        <details className="source">
          <summary>Tài liệu gốc</summary>
          {originals.files.map(
            (file, i) =>
              originals.ids[i] === n && (
                <div key={i}>
                  <a href={"/originals/" + i} target="_blank" rel="noreferrer">
                    {file}
                  </a>
                  {n >= 100 && <img src={"/originals/" + i} alt={file} />}
                  <details>
                    <summary>
                      {n >= 100
                        ? "Chữ và pinyin từ ảnh"
                        : "Nội dung trích từ tài liệu"}
                    </summary>
                    {originals.raw
                      .filter((x) => x[0] === i)
                      .map((x, j) => (
                        <p key={j}>
                          {/[一-鿿]/.test(x[2]) && (
                            <Listen card={{ zh: x[2] }} />
                          )}
                          <Han text={x[2]} />
                        </p>
                      ))}
                  </details>
                </div>
              ),
          )}
        </details>
      )}
      <Tabs options={types} value={type} change={choose} />
      <Cards
        key={type}
        items={list.filter((card) => card.type === type)}
        name={unitTitle(n)}
      />
    </>
  );
}
