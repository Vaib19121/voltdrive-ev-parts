import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import type { KpiValue } from '../types/dashboard.types'

interface StatTileProps {
  label: string
  value: string
  kpi?: KpiValue
  periodLabel?: string
  /** Text shown instead of a delta (for metrics without a comparison). */
  hint?: string
}

/** KPI tile: label · value · signed delta vs the previous period (icon + text, never colour alone). */
export function RevenueCard({ label, value, kpi, periodLabel, hint }: StatTileProps) {
  let delta: { pct: number; dir: 'up' | 'down' | 'flat' } | null = null
  if (kpi && kpi.previous) {
    const pct = ((kpi.value - kpi.previous) / kpi.previous) * 100
    delta = { pct, dir: Math.abs(pct) < 0.5 ? 'flat' : pct > 0 ? 'up' : 'down' }
  }
  const Icon = delta?.dir === 'up' ? ArrowUpRight : delta?.dir === 'down' ? ArrowDownRight : Minus

  return (
    <div className="space-y-2 rounded-xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-heading text-3xl font-semibold tracking-tight">{value}</p>
      {delta ? (
        <p
          className={cn(
            'flex items-center gap-1 text-xs',
            delta.dir === 'up' && 'text-emerald-700 dark:text-emerald-400',
            delta.dir === 'down' && 'text-red-700 dark:text-red-400',
            delta.dir === 'flat' && 'text-muted-foreground',
          )}
        >
          <Icon className="size-3.5" aria-hidden />
          <span>
            {delta.dir === 'flat' ? 'No change' : `${delta.pct > 0 ? '+' : ''}${delta.pct.toFixed(1)}%`}
          </span>
          <span className="text-muted-foreground">vs previous {periodLabel}</span>
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">{hint ?? 'No earlier data to compare'}</p>
      )}
    </div>
  )
}
