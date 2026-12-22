import type { Count } from '../stats'
import { Thumb } from './Thumb'

interface Props {
  items: Count[]
  limit?: number
  startAt?: number // rank number of the first row
}

// Ranked list with a proportional bar under each row.
// Rows show an image when the items carry one (item.image is not undefined).
export function RankList({ items, limit = 8, startAt = 1 }: Props) {
  const shown = items.slice(0, limit)
  const max = Math.max(1, ...shown.map((i) => i.count))
  return (
    <ol className="rank">
      {shown.map((it, i) => (
        <li key={it.name}>
          <span className="rank-n">{startAt + i}</span>
          {it.image !== undefined && <Thumb src={it.image} name={it.name} size={36} />}
          <div className="rank-body">
            <div className="rank-top">
              <span className="rank-name">{it.name}</span>
              <span className="rank-count">{Number.isInteger(it.count) ? it.count : it.count.toFixed(1)}</span>
            </div>
            <div className="rank-bar">
              <div style={{ width: `${(it.count / max) * 100}%` }} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}
