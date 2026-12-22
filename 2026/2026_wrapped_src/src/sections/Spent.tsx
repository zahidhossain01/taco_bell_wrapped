import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Stats } from '../stats'
import { money, shortDate } from '../format'
import { COLORS, tooltipStyle } from '../theme'
import { Card } from '../components/Card'
import { CountUp } from '../components/CountUp'
import { Stat } from '../components/Stat'

export function Spent({ s }: { s: Stats }) {
  return (
    <Card title="Total spent" subtitle="Running total across the year" span={12}>
      <div className="tiles">
        <Stat label="Total spent">
          <span className="accent">
            <CountUp value={s.totalCents} format={(v) => money(v)} />
          </span>
        </Stat>
        <Stat label="Average order">{money(s.avgCents)}</Stat>
        <Stat label="Per month" note="on average">
          {money(s.totalCents / 12)}
        </Stat>
      </div>
      <div style={{ height: 240 }}>
        <ResponsiveContainer>
          <AreaChart data={s.cumulative} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="spentFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={COLORS.pink} stopOpacity={0.5} />
                <stop offset="100%" stopColor={COLORS.pink} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={COLORS.grid} vertical={false} />
            <XAxis dataKey="date" tickFormatter={shortDate} stroke={COLORS.axis} minTickGap={40} />
            <YAxis stroke={COLORS.axis} tickFormatter={(v) => '$' + v} width={52} />
            <Tooltip
              contentStyle={tooltipStyle}
              labelFormatter={(label) => shortDate(String(label))}
              formatter={(v) => ['$' + Number(v).toFixed(2), 'Total so far']}
            />
            <Area type="monotone" dataKey="total" stroke={COLORS.pink} strokeWidth={2} fill="url(#spentFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
