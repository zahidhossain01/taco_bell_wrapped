import type { Stats } from '../stats'
import { Card } from '../components/Card'
import { RankList } from '../components/RankList'
import { Stat } from '../components/Stat'

export function Bundles({ s }: { s: Stats }) {
  const pct = Math.round((s.ordersWithBundle / s.orderCount) * 100)
  return (
    <Card title="Luxe Boxes and bundles" subtitle="Combo orders">
      <div className="tiles">
        <Stat label="Bundles ordered">{s.totalBundles}</Stat>
        <Stat label="Orders with a bundle" note={`${s.ordersWithBundle} of ${s.orderCount}`}>
          {pct}%
        </Stat>
      </div>
      <RankList items={s.bundles} limit={6} />
    </Card>
  )
}
