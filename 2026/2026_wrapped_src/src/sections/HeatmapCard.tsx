import type { Stats } from '../stats'
import { YEAR } from '../stats'
import { Card } from '../components/Card'
import { Heatmap } from '../components/Heatmap'

export function HeatmapCard({ s }: { s: Stats }) {
  const days = Object.keys(s.perDay).length
  return (
    <Card title="Your year in orders" subtitle={`${days} different days with an order in ${YEAR} (hover a square for the date)`} span={12}>
      <Heatmap perDay={s.perDay} />
    </Card>
  )
}
