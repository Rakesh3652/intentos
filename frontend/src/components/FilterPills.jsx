export default function FilterPills({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1 rounded-full border border-line bg-[#0c0c12] p-1">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.label}
            onClick={() => onChange(option.value)}
            className={`rounded-full px-3.5 py-2 text-[13px] font-bold transition ${
              active ? "bg-white text-ink" : "text-muted hover:text-white"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}