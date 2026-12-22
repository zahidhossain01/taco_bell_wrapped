import type { Stats } from '../stats'
import { money, plural, storeLabel } from '../format'
import { Card } from '../components/Card'
import { RankList } from '../components/RankList'

export function Stores({ s }: { s: Stats }) {
  const top = s.stores[0]
  const rows = s.stores.map((st) => ({ name: storeLabel(st.store), count: st.orders }))
  const a = top.store.address

  return (
    <Card title="Favorite store" subtitle={`${plural(s.stores.length, 'store')} visited`}>
      <div className="feature">
        <div className="big">{a.address1}</div>
        <p>
          {a.city}, {a.state} {a.postalCode}
          {a.phone ? ` \u00B7 ${a.phone}` : ''}
        </p>
        <p>
          Store #{top.store.storeNumber} &middot; {plural(top.orders, 'order')} &middot; {money(top.cents)} spent
        </p>
      </div>
      <RankList items={rows} limit={6} />
    </Card>
  )
}
