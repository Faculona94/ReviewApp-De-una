export function Stars({ value, size = 'text-base' }: { value: number; size?: string }) {
  return (
    <span className={`${size} leading-none`} title={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= Math.round(value) ? 'text-amber-400' : 'text-slate-300'}>
          ★
        </span>
      ))}
    </span>
  );
}

export function StarInput({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  label: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <span className="text-sm">{label}</span>
      <span className="text-2xl leading-none whitespace-nowrap">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => onChange(i)}
            aria-label={`${label}: ${i} stars`}
            className={i <= value ? 'text-amber-400' : 'text-slate-300 hover:text-amber-200'}
          >
            ★
          </button>
        ))}
      </span>
    </div>
  );
}

export function RatingBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-52 shrink-0 text-slate-600">{label}</span>
      <div className="flex-1 h-2 bg-slate-200 rounded">
        <div
          className="h-2 bg-emerald-500 rounded"
          style={{ width: `${(value / 5) * 100}%` }}
        />
      </div>
      <span className="w-8 text-right font-medium">{value ? value.toFixed(1) : '—'}</span>
    </div>
  );
}
