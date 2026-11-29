/** Tooltip body: value first (strong), label second, keyed by a short line in the series colour. */
export function ChartTooltip({ title, value, label }: { title: string; value: string; label: string }) {
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-popover-foreground shadow-md">
      <p className="mb-1 text-xs text-muted-foreground">{title}</p>
      <div className="flex items-center gap-2">
        <span className="h-0.5 w-3 rounded-full bg-[var(--chart-1)]" aria-hidden />
        <span className="text-sm font-semibold tabular-nums">{value}</span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
    </div>
  )
}
