import type { Stats } from '../stats'
import { Card } from '../components/Card'
import { RankList } from '../components/RankList'
import { Thumb } from '../components/Thumb'

const MEDALS = ['\u{1F947}', '\u{1F948}', '\u{1F949}']

export function TopItems({ s }: { s: Stats }) {
  const top3 = s.items.slice(0, 3)
  // podium order: 2nd, 1st, 3rd
  const podium = [1, 0, 2].filter((i) => top3[i])

  return (
    <Card title="Top items" subtitle="Most ordered, sauce packets excluded (bundle contents included)">
      <div className="podium">
        {podium.map((i) => (
          <div key={top3[i].name} className={`pod${i === 0 ? ' first' : ''}`}>
            <div className="medal">{MEDALS[i]}</div>
            <Thumb src={top3[i].image} name={top3[i].name} size={i === 0 ? 72 : 56} />
            <div className="pod-name">{top3[i].name}</div>
            <div className="pod-count">{top3[i].count}</div>
          </div>
        ))}
      </div>
      <RankList items={s.items.slice(3)} limit={7} startAt={4} />
    </Card>
  )
}
