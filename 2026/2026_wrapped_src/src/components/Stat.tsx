import type { ReactNode } from 'react'

interface Props {
  label: string
  note?: string
  children: ReactNode
}

// A big number with a label (and an optional small note underneath).
export function Stat({ label, note, children }: Props) {
  return (
    <div className="stat">
      <div className="stat-value">{children}</div>
      <div className="stat-label">{label}</div>
      {note && <div className="stat-note">{note}</div>}
    </div>
  )
}
