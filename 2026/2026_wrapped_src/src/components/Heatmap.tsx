import type { ReactElement } from 'react'
import { DAYS, MONTHS, YEAR, addDays, weekdayIndex } from '../stats'

// GitHub-style grid: rows = Mon..Sun, columns = weeks of the year.
export function Heatmap({ perDay }: { perDay: Record<string, number> }) {
  const start = `${YEAR}-01-01`
  const numDays = (Date.parse(`${YEAR}-12-31T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000 + 1
  const startWeekday = weekdayIndex(start)
  const numWeeks = Math.ceil((numDays + startWeekday) / 7)

  const labels: string[] = []
  const cells: ReactElement[] = []

  for (let w = 0; w < numWeeks; w++) {
    let label = ''
    for (let r = 0; r < 7; r++) {
      const i = w * 7 + r - startWeekday // days since Jan 1
      if (i < 0 || i >= numDays) {
        cells.push(<div key={`${w}-${r}`} className="cell empty" />)
        continue
      }
      const date = addDays(start, i)
      if (date.slice(8) === '01') label = MONTHS[parseInt(date.slice(5, 7), 10) - 1]
      const n = perDay[date] ?? 0
      cells.push(
        <div
          key={date}
          className={`cell l${Math.min(n, 4)}`}
          title={`${date}: ${n} order${n === 1 ? '' : 's'}`}
        />,
      )
    }
    labels.push(label)
  }

  return (
    <div className="heat-scroll">
      <div className="heat">
        <div className="heat-days">
          {DAYS.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div>
          <div className="heat-months">
            {labels.map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </div>
          <div className="heat-grid">{cells}</div>
        </div>
      </div>
      <div className="heat-legend">
        Less
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className={`cell l${l}`} />
        ))}
        More
      </div>
    </div>
  )
}
