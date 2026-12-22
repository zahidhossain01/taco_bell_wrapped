import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Stats } from '../stats'
import { plural } from '../format'
import { COLORS, tooltipCursor, tooltipStyle } from '../theme'
import { Card } from '../components/Card'

export function Months({ s }: { s: Stats }) {
  return (
    <Card title="Orders per month" subtitle={`Peak month: ${s.peakMonth.month} with ${plural(s.peakMonth.orders, 'order')}`}>
      <div style={{ height: 260 }}>
        <ResponsiveContainer>
          <BarChart data={s.months} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid stroke={COLORS.grid} vertical={false} />
            <XAxis dataKey="month" stroke={COLORS.axis} />
            <YAxis allowDecimals={false} stroke={COLORS.axis} />
            <Tooltip contentStyle={tooltipStyle} cursor={tooltipCursor} />
            <Bar dataKey="orders" radius={[4, 4, 0, 0]}>
              {s.months.map((m) => (
                <Cell key={m.month} fill={m.month === s.peakMonth.month ? COLORS.pink : COLORS.purple} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
