import type { Stats } from '../stats'
import { YEAR } from '../stats'
import { money, prettyDate } from '../format'
import { CountUp } from '../components/CountUp'
import { Stat } from '../components/Stat'

// Intro: bell icon, title, plus the four headline numbers.
export function Hero({ s }: { s: Stats }) {
  return (
    <>
      <header className="hero">
        <div className="brand">
          <img src={`${import.meta.env.BASE_URL}bell.svg`} alt="" width={60} height={60} />
          <h1>Your {YEAR} in Taco Bell</h1>
        </div>
        <p>
          {prettyDate(s.firstDate)} to {prettyDate(s.lastDate)}
        </p>
      </header>
      <div className="kpis">
        <Stat label="Orders">
          <CountUp value={s.orderCount} />
        </Stat>
        <Stat label="Total spent">
          <CountUp value={s.totalCents} format={(v) => money(v)} />
        </Stat>
        <Stat label="Average order">
          <CountUp value={s.avgCents} format={(v) => money(v)} />
        </Stat>
        <Stat label="Points earned">
          <CountUp value={s.loyalty.earned} />
        </Stat>
      </div>
    </>
  )
}
