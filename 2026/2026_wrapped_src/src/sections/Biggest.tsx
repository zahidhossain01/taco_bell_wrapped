import type { Stats } from '../stats'
import { localDate } from '../stats'
import { money, plural, prettyDate, storeLabel } from '../format'
import { Card } from '../components/Card'
import { Stat } from '../components/Stat'
import { Thumb } from '../components/Thumb'

export function Biggest({ s }: { s: Stats }) {
  const o = s.biggestOrder

  return (
    <Card title="Biggest moments" subtitle="Your record-setting orders">
      <div className="feature">
        <div className="big">
          Biggest order: <span className="accent">{money(o.total.cents)}</span>
        </div>
        <p>
          {prettyDate(localDate(o))} &middot; {storeLabel(o.store)}
        </p>
        <ul className="mini-items">
          {o.lineItems.map((li) => (
            <li key={li.lineItemId}>
              <Thumb src={li.type === 'bundle' ? li.imageUrl : li.product.imageUrl} name={li.name} size={28} />
              <span>
                {li.quantity} x {li.name}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="tiles">
        <Stat label="Most expensive day" note={prettyDate(s.priciestDay.date)}>
          {money(s.priciestDay.cents)}
        </Stat>
        <Stat label="Busiest day" note={prettyDate(s.busiestDay.date)}>
          {plural(s.busiestDay.orders, 'order')}
        </Stat>
      </div>
    </Card>
  )
}
