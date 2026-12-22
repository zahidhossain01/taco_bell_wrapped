import type { Store } from './types'

export const money = (cents: number) =>
  '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// date is 'YYYY-MM-DD'
export function prettyDate(date: string): string {
  return new Date(date + 'T00:00:00Z').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function shortDate(date: string): string {
  return new Date(date + 'T00:00:00Z').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

// 19 -> "7 PM"
export function hourLabel(h: number): string {
  const hr = h % 12 === 0 ? 12 : h % 12
  return `${hr} ${h < 12 ? 'AM' : 'PM'}`
}

// 19 -> "7p" (for chart axes)
export function hourShort(h: number): string {
  const hr = h % 12 === 0 ? 12 : h % 12
  return `${hr}${h < 12 ? 'a' : 'p'}`
}

export const storeLabel = (s: Store) => `${s.address.address1}, ${s.address.city}, ${s.address.state}`

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

// orderTime looks like 2026-12-19T19:43:41.940000-08:00 -> "7:43 PM"
export function orderTimeLabel(orderTime: string): string {
  const h = parseInt(orderTime.slice(11, 13), 10)
  const m = orderTime.slice(14, 16)
  const hr = h % 12 === 0 ? 12 : h % 12
  return `${hr}:${m} ${h < 12 ? 'AM' : 'PM'}`
}
