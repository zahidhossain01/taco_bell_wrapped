import type { Order } from '../types'
import { localDate } from '../stats'
import { money, orderTimeLabel, prettyDate, storeLabel } from '../format'
import { Thumb } from '../components/Thumb'

// Every individual order. Collapsed by default so it stays out of the way.
// Orders are expected oldest first (as returned by filterYear); shown newest first.
export function AllOrders({ orders }: { orders: Order[] }) {
  const newestFirst = [...orders].reverse()

  return (
    <details className="all-orders">
      <summary>View all orders ({orders.length})</summary>
      <div className="orders-list">
        {newestFirst.map((o) => (
          <details key={o.orderId} className="order-row">
            <summary>
              <span className="o-date">
                {prettyDate(localDate(o))}, {orderTimeLabel(o.orderTime)}
              </span>
              <span className="o-total">{money(o.total.cents)}</span>
              <span className="o-store">{storeLabel(o.store)}</span>
            </summary>
            <ul className="o-items">
              {o.lineItems.map((li) => (
                <li key={li.lineItemId}>
                  <Thumb src={li.type === 'bundle' ? li.imageUrl : li.product.imageUrl} name={li.name} size={32} />
                  <div>
                    {li.quantity} x {li.name}
                    {li.type === 'bundle' && (
                      <ul className="o-choices">
                        {li.choices.map((c, i) => (
                          <li key={i}>
                            <Thumb src={c.imageUrl} name={c.name} size={22} />
                            <span>{c.name}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <p className="o-meta">
              Order #{o.orderNumber}
              {o.occasion ? ` \u2022 ${o.occasion.replace(/_/g, ' ').toLowerCase()}` : ''}
              {o.loyalty ? ` \u2022 ${o.loyalty.earned} points earned` : ''}
            </p>
          </details>
        ))}
      </div>
    </details>
  )
}
