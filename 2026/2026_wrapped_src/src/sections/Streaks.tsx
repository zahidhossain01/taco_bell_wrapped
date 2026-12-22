import type { Stats } from '../stats'
import { plural, prettyDate, shortDate } from '../format'
import { Card } from '../components/Card'
import { Stat } from '../components/Stat'

export function Streaks({ s }: { s: Stats }) {
  return (
    <Card title="Streaks and gaps" subtitle="How consistent you were">
      <div className="tiles">
        <Stat label="Longest day streak" note={`${shortDate(s.dayStreak.start)} to ${shortDate(s.dayStreak.end)}`}>
          {plural(s.dayStreak.length, 'day')}
        </Stat>
        <Stat label="Longest week streak" note={`${shortDate(s.weekStreak.start)} to ${shortDate(s.weekStreak.end)}`}>
          {plural(s.weekStreak.length, 'week')}
        </Stat>
        {s.longestGap && (
          <Stat label="Longest break" note={`${prettyDate(s.longestGap.from)} to ${prettyDate(s.longestGap.to)}`}>
            {plural(s.longestGap.days, 'day')}
          </Stat>
        )}
      </div>
      <p className="note">
        A day streak means an order on each day in a row. A week streak means at least one order in each week in a
        row (Monday to Sunday).
      </p>
    </Card>
  )
}
