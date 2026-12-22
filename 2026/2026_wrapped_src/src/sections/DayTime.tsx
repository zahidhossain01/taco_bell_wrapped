import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Stats } from '../stats'
import { DAY_NAMES } from '../stats'
import { hourLabel, hourShort } from '../format'
import { COLORS, tooltipCursor, tooltipStyle } from '../theme'
import { Card } from '../components/Card'

export function DayTime({ s }: { s: Stats }) {
  const favoriteDayShort = s.dow[DAY_NAMES.indexOf(s.favoriteDay)].day
  const hourData = s.hours.map((h) => ({ ...h, label: hourShort(h.hour) }))

  return (
    <Card title="Favorite day and time" subtitle="Times are the store's local time" span={12}>
      <div className="two-charts">
        <div>
          <p className="chart-title">Orders by day of week</p>
          <div style={{ height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={s.dow} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid stroke={COLORS.grid} vertical={false} />
                <XAxis dataKey="day" stroke={COLORS.axis} />
                <YAxis allowDecimals={false} stroke={COLORS.axis} />
                <Tooltip contentStyle={tooltipStyle} cursor={tooltipCursor} />
                <Bar dataKey="orders" radius={[4, 4, 0, 0]}>
                  {s.dow.map((d) => (
                    <Cell key={d.day} fill={d.day === favoriteDayShort ? COLORS.pink : COLORS.purple} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div>
          <p className="chart-title">Orders by hour of day</p>
          <div style={{ height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={hourData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid stroke={COLORS.grid} vertical={false} />
                <XAxis dataKey="label" stroke={COLORS.axis} interval={2} />
                <YAxis allowDecimals={false} stroke={COLORS.axis} />
                <Tooltip contentStyle={tooltipStyle} cursor={tooltipCursor} />
                <Bar dataKey="orders" radius={[4, 4, 0, 0]}>
                  {hourData.map((h) => (
                    <Cell key={h.hour} fill={h.hour === s.favoriteHour ? COLORS.pink : COLORS.purple} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="badges">
        <span className="badge">
          Favorite day: <b>{s.favoriteDay}</b>
        </span>
        <span className="badge">
          Favorite hour: <b>{hourLabel(s.favoriteHour)}</b>
        </span>
        <span className="badge">
          Late-night orders (10 PM to 4 AM): <b>{s.lateNight}</b>
        </span>
      </div>
    </Card>
  )
}
