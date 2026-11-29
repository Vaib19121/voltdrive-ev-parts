import { format, parseISO } from 'date-fns'
import { useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import { formatCompactCurrency, formatCurrency, formatNumber } from '@/shared/lib/formatters'
import type { DashboardData } from '../types/dashboard.types'
import { ChartTooltip } from './ChartTooltip'
import { DataTableDisclosure } from './DataTableDisclosure'

type Metric = 'revenue' | 'orders'

/**
 * One measure at a time (toggle) — revenue and order count have different scales,
 * so they never share a chart with two y-axes.
 */
export function OrdersOverviewChart({ data }: { data: DashboardData }) {
  const [metric, setMetric] = useState<Metric>('revenue')
  const money = (v: number) => formatCurrency(v, data.currency)
  const fmt = (v: number) => (metric === 'revenue' ? money(v) : formatNumber(v))
  const axisFmt = (v: number) => (metric === 'revenue' ? formatCompactCurrency(v, data.currency) : formatNumber(v))
  const total = data.daily.reduce((n, d) => n + d[metric], 0)

  return (
    <section aria-labelledby="overview-h" className="space-y-4 rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="overview-h" className="font-medium">
            {metric === 'revenue' ? 'Paid revenue per day' : 'Paid orders per day'}
          </h2>
          <p className="text-sm text-muted-foreground">
            {fmt(total)} over the last {data.periodDays} days
          </p>
        </div>
        <Tabs value={metric} onValueChange={(v) => setMetric(v as Metric)}>
          <TabsList>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.daily} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="0" />
            <XAxis
              dataKey="date"
              tickFormatter={(d: string) => format(parseISO(d), 'd MMM')}
              tickLine={false}
              axisLine={false}
              minTickGap={24}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
            />
            <YAxis
              tickFormatter={axisFmt}
              tickLine={false}
              axisLine={false}
              width={64}
              allowDecimals={false}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
            />
            <Tooltip
              cursor={{ stroke: 'var(--muted-foreground)', strokeWidth: 1 }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <ChartTooltip
                    title={format(parseISO(String(label)), 'EEE d MMM yyyy')}
                    value={fmt(Number(payload[0]!.value))}
                    label={metric === 'revenue' ? 'revenue' : 'orders'}
                  />
                ) : null
              }
            />
            <Area
              type="monotone"
              dataKey={metric}
              stroke="var(--chart-1)"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              fill="var(--chart-1)"
              fillOpacity={0.1}
              activeDot={{ r: 4, fill: 'var(--chart-1)', stroke: 'var(--card)', strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <DataTableDisclosure
        caption={`Daily paid revenue and orders, last ${data.periodDays} days`}
        headers={['Date', 'Orders', 'Revenue']}
        rows={[...data.daily].reverse().map((d) => [format(parseISO(d.date), 'd MMM yyyy'), d.orders, money(d.revenue)])}
      />
    </section>
  )
}
