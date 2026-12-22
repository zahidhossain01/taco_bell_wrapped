import type { Stats } from '../stats'
import { localDate } from '../stats'
import { prettyDate } from '../format'
import { Card } from '../components/Card'
import { CountUp } from '../components/CountUp'
import { RankList } from '../components/RankList'
import { Stat } from '../components/Stat'

export function Loyalty({ s }: { s: Stats }) {
  const l = s.loyalty
  const best = l.bestOrder
  return (
    <Card title="Loyalty points" subtitle="Rewards activity" span={12}>
      <div className="tiles">
        <Stat label="Points earned">
          <span className="accent">
            <CountUp value={l.earned} />
          </span>
        </Stat>
        <Stat label="Points redeemed">{l.burned.toLocaleString('en-US')}</Stat>
        <Stat label="Average per order">{l.avgPerOrder.toFixed(0)}</Stat>
        <Stat label="Best single order" note={prettyDate(localDate(best))}>
          {best.loyalty?.earned ?? 0} pts
        </Stat>
      </div>
      <p className="chart-title">Where the points came from</p>
      <RankList items={l.sources} limit={5} />
    </Card>
  )
}
