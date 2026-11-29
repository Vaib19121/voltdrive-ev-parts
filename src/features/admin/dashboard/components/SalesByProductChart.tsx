import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { EmptyState } from '@/shared/components/EmptyState'
import { formatCompactCurrency, formatCurrency } from '@/shared/lib/formatters'
import type { DashboardData } from '../types/dashboard.types'
import { ChartTooltip } from './ChartTooltip'
import { DataTableDisclosure } from './DataTableDisclosure'

/** Single series (revenue by product): one hue, bars grow from one baseline, value at the tip. */
export function SalesByProductChart({ data }: { data: DashboardData }) {
  const rows = data.topProducts
  return (
    <section aria-labelledby="products-h" className="space-y-4 rounded-xl border bg-card p-5">
      <div>
        <h2 id="products-h" className="font-medium">
          Top products by revenue
        </h2>
        <p className="text-sm text-muted-foreground">Paid orders, last {data.periodDays} days</p>
      </div>
      {rows.length === 0 ? (
        <EmptyState title="No sales in this period" className="border-none py-10" />
      ) : (
        <>
          <div style={{ height: rows.length * 40 + 8 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 64, bottom: 0, left: 0 }} barCategoryGap={8} accessibilityLayer>
                <XAxis type="number" hide domain={[0, 'dataMax']} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={120}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'var(--foreground)', fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ fill: 'var(--muted)', opacity: 0.6 }}
                  content={({ active, payload }) => {
                    const row = active && payload?.[0]?.payload
                    return row ? (
                      <ChartTooltip title={row.name} value={formatCurrency(row.revenue, data.currency)} label={`${row.units} sold`} />
                    ) : null
                  }}
                />
                <Bar dataKey="revenue" fill="var(--chart-1)" barSize={20} radius={[0, 4, 4, 0]} isAnimationActive={false}>
                  <LabelList
                    dataKey="revenue"
                    position="right"
                    formatter={(v) => formatCompactCurrency(Number(v), data.currency)}
                    style={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <DataTableDisclosure
            caption="Revenue and units by product"
            headers={['Product', 'Units', 'Revenue']}
            rows={rows.map((r) => [r.name, r.units, formatCurrency(r.revenue, data.currency)])}
          />
        </>
      )}
    </section>
  )
}
