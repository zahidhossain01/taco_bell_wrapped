import type { Stats } from '../stats'
import { Card } from '../components/Card'
import { CountUp } from '../components/CountUp'
import { RankList } from '../components/RankList'
import { Stat } from '../components/Stat'

export function Sauces({ s }: { s: Stats }) {
  const top = s.sauces[0]
  return (
    <Card title="Sauce packets" subtitle="The condiment stats">
      <div className="tiles">
        <Stat label="Packets taken">
          <span className="gold">
            <CountUp value={s.totalSauces} />
          </span>
        </Stat>
        <Stat label="Per order" note="on average">
          {(s.totalSauces / s.orderCount).toFixed(1)}
        </Stat>
      </div>
      <RankList items={s.sauces} limit={6} />
      {top && (
        <p className="note">
          Your go-to: <b>{top.name}</b> ({top.count} packets).
        </p>
      )}
    </Card>
  )
}
