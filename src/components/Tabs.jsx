export function Tabs({ options, value, change }) {
  return (
    <div className="tabs">
      {options.map((t) => (
        <button
          key={t}
          className={value === t ? "selected" : ""}
          onClick={() => change(t)}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
