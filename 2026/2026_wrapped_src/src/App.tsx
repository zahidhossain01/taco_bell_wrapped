import { useEffect, useState } from 'react'
import type { OrdersFile } from './types'
import { computeStats, filterYear, YEAR } from './stats'
import type { Stats } from './stats'
import { Hero } from './sections/Hero'
import { Spent } from './sections/Spent'
import { Months } from './sections/Months'
import { HeatmapCard } from './sections/HeatmapCard'
import { DayTime } from './sections/DayTime'
import { TopItems } from './sections/TopItems'
import { Sauces } from './sections/Sauces'
import { Stores } from './sections/Stores'
import { Bundles } from './sections/Bundles'
import { Streaks } from './sections/Streaks'
import { Biggest } from './sections/Biggest'
import { Loyalty } from './sections/Loyalty'
import { Summary } from './sections/Summary'
import { AllOrders } from './sections/AllOrders'

export default function App() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}orders.json`)
      .then((resp) => {
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
        return resp.json() as Promise<OrdersFile>
      })
      .then((data) => {
        const orders = filterYear(data.orders)
        if (orders.length === 0) throw new Error(`No ${YEAR} orders found`)
        setStats(computeStats(orders))
      })
      .catch((e) => setError(String(e)))
  }, [])

  if (error) return <div className="message">Could not load orders: {error}</div>
  if (!stats) return <div className="message">Loading...</div>

  return (
    <div className="page">
      <Hero s={stats} />
      <div className="grid">
        <Spent s={stats} />
        <Months s={stats} />
        <HeatmapCard s={stats} />
        <DayTime s={stats} />
        <TopItems s={stats} />
        <Sauces s={stats} />
        <Stores s={stats} />
        <Bundles s={stats} />
        <Streaks s={stats} />
        <Biggest s={stats} />
        <Loyalty s={stats} />
        <Summary s={stats} />
      </div>
      <AllOrders orders={stats.orders} />
    </div>
  )
}
