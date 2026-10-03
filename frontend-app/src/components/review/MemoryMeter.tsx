/** Progress bar for the review games, e.g. "Remembered 4 of 9 places". */
export default function MemoryMeter({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="flex flex-col gap-1">
      <p className="text-xs font-black uppercase tracking-wide text-[#4a4f68]">{label}</p>
      <div className="h-3 w-full overflow-hidden rounded-full bg-[#2b2f45]/15" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label}>
        <div className="h-full rounded-full bg-gradient-to-r from-[#4ade80] to-[#16a34a] transition-[width] duration-700" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
