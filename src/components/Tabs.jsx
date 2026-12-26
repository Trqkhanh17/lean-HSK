export function Tabs({ options, value, change, counts }) {
  return (
    <div className="tabs">
      {options.map((t) => (
        <button
          key={t}
          aria-pressed={value === t}
          className={value === t ? "selected" : ""}
          onClick={() => change(t)}
        >
          {t}
          {counts && <small>{counts[t]}</small>}
        </button>
      ))}
    </div>
  );
}
