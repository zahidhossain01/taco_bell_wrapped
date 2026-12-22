import type { Stats } from '../stats'
import { YEAR } from '../stats'
import { hourLabel, money, plural, storeLabel } from '../format'
import { Card } from '../components/Card'

export function Summary({ s }: { s: Stats }) {
  const topItem = s.items[0]
  const topStore = s.stores[0]
  return (
    <Card title={`${YEAR} recap`} subtitle="The short version" span={12}>
      <ol className="recap">
        <li>
          You placed <b>{s.orderCount}</b> orders and spent <b>{money(s.totalCents)}</b>.
        </li>
        <li>
          Your busiest month was <b>{s.peakMonth.month}</b> ({plural(s.peakMonth.orders, 'order')}).
        </li>
        <li>
          You usually order on <b>{s.favoriteDay}s</b> around <b>{hourLabel(s.favoriteHour)}</b>.
        </li>
        {topItem && (
          <li>
            Your most ordered item was <b>{topItem.name}</b> ({topItem.count}).
          </li>
        )}
        <li>
          You took <b>{s.totalSauces}</b> sauce packets.
        </li>
        <li>
          Your favorite store was <b>{storeLabel(topStore.store)}</b> ({plural(topStore.orders, 'visit')}).
        </li>
        <li>
          Your longest streak was <b>{plural(s.dayStreak.length, 'day')}</b> in a row.
        </li>
        <li>
          You earned <b>{s.loyalty.earned.toLocaleString('en-US')}</b> loyalty points.
        </li>
      </ol>
    </Card>
  )
}
