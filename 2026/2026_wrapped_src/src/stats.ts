// Pure functions: orders -> stats. No UI code in here.
import type { Order, Store } from './types'

export const YEAR = '2026'
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const DAY_MS = 24 * 60 * 60 * 1000

export interface Count {
  name: string
  count: number
  image?: string | null // image url (undefined = this list has no images)
}
export interface StoreStat {
  store: Store
  orders: number
  cents: number
}
export interface Streak {
  length: number
  start: string
  end: string
}
export interface Gap {
  days: number
  from: string
  to: string
}
export interface MonthStat {
  month: string
  orders: number
  dollars: number
}

export interface Stats {
  orders: Order[]
  orderCount: number
  firstDate: string
  lastDate: string
  totalCents: number
  avgCents: number
  months: MonthStat[]
  peakMonth: MonthStat
  perDay: Record<string, number>
  dow: { day: string; orders: number }[]
  hours: { hour: number; orders: number }[]
  favoriteDay: string
  favoriteHour: number
  lateNight: number
  items: Count[]
  sauces: Count[]
  totalSauces: number
  bundles: Count[]
  totalBundles: number
  ordersWithBundle: number
  stores: StoreStat[]
  dayStreak: Streak
  weekStreak: Streak
  longestGap: Gap | null
  busiestDay: { date: string; orders: number }
  priciestDay: { date: string; cents: number }
  biggestOrder: Order
  loyalty: {
    earned: number
    burned: number
    avgPerOrder: number
    sources: Count[]
    bestOrder: Order
  }
  cumulative: { t: number; date: string; total: number }[] // t = UTC midnight ms (numeric x axis)
}

// ---- date helpers (all dates are 'YYYY-MM-DD' strings in store-local time) ----

export function dayNumber(date: string): number {
  return Math.round(Date.parse(date + 'T00:00:00Z') / DAY_MS)
}

export function addDays(date: string, n: number): string {
  return new Date(Date.parse(date + 'T00:00:00Z') + n * DAY_MS).toISOString().slice(0, 10)
}

// Monday = 0 ... Sunday = 6
export function weekdayIndex(date: string): number {
  return (new Date(date + 'T00:00:00Z').getUTCDay() + 6) % 7
}

function dayToDate(n: number): string {
  return new Date(n * DAY_MS).toISOString().slice(0, 10)
}

// Monday-based week index (1970-01-01 was a Thursday)
function weekIndex(date: string): number {
  return Math.floor((dayNumber(date) + 3) / 7)
}

function weekToDate(w: number): string {
  return dayToDate(w * 7 - 3)
}

// orderTime looks like 2026-12-19T19:43:41.940000-08:00 (store-local)
export const localDate = (o: Order) => o.orderTime.slice(0, 10)
export const localHour = (o: Order) => parseInt(o.orderTime.slice(11, 13), 10)

// ---- helpers ----

const isSauce = (name: string) => name.includes('Sauce Packet')

function inc(map: Map<string, number>, key: string, n: number) {
  map.set(key, (map.get(key) ?? 0) + n)
}

function toCounts(map: Map<string, number>, images?: Map<string, string>): Count[] {
  return [...map]
    .map(([name, count]) => ({ name, count, image: images ? (images.get(name) ?? null) : undefined }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

// longest run of consecutive integers in a sorted, unique list
function longestRun(nums: number[]): { length: number; start: number; end: number } {
  let best = { length: 0, start: 0, end: 0 }
  let runStart = 0
  for (let i = 0; i < nums.length; i++) {
    if (i > 0 && nums[i] !== nums[i - 1] + 1) runStart = i
    const length = i - runStart + 1
    if (length > best.length) best = { length, start: nums[runStart], end: nums[i] }
  }
  return best
}

function maxIndex(values: number[]): number {
  let best = 0
  values.forEach((v, i) => {
    if (v > values[best]) best = i
  })
  return best
}

// keep only the target year, oldest first
export function filterYear(all: Order[]): Order[] {
  return all
    .filter((o) => o.orderTime.startsWith(YEAR))
    .sort((a, b) => a.orderTimeUtc.localeCompare(b.orderTimeUtc))
}

// orders must be non-empty and already filtered/sorted with filterYear
export function computeStats(orders: Order[]): Stats {
  const perDay: Record<string, number> = {}
  const centsPerDay: Record<string, number> = {}
  const months = MONTHS.map((month) => ({ month, orders: 0, cents: 0 }))
  const dow = DAYS.map((day) => ({ day, orders: 0 }))
  const hours = Array.from({ length: 24 }, (_, hour) => ({ hour, orders: 0 }))
  const items = new Map<string, number>()
  const sauces = new Map<string, number>()
  const bundles = new Map<string, number>()
  const sources = new Map<string, number>()
  const stores = new Map<string, StoreStat>()
  const cumulative: { t: number; date: string; total: number }[] = [
    { t: Date.parse(YEAR + '-01-01T00:00:00Z'), date: YEAR + '-01-01', total: 0 },
  ]
  const images = new Map<string, string>() // product name -> image url
  const bundleImages = new Map<string, string>() // bundle name -> image url

  const countItem = (name: string, n: number, image: string | null) => {
    inc(isSauce(name) ? sauces : items, name, n)
    if (image && !images.has(name)) images.set(name, image)
  }

  let totalCents = 0
  let earned = 0
  let burned = 0
  let lateNight = 0
  let ordersWithBundle = 0
  let biggest = orders[0]
  let bestPoints = orders[0]

  for (const o of orders) {
    const date = localDate(o)
    const hour = localHour(o)

    totalCents += o.total.cents
    perDay[date] = (perDay[date] ?? 0) + 1
    centsPerDay[date] = (centsPerDay[date] ?? 0) + o.total.cents

    const m = months[parseInt(date.slice(5, 7), 10) - 1]
    m.orders += 1
    m.cents += o.total.cents
    dow[weekdayIndex(date)].orders += 1
    hours[hour].orders += 1
    if (hour >= 22 || hour < 4) lateNight += 1

    cumulative.push({ t: Date.parse(date + 'T00:00:00Z'), date, total: totalCents / 100 })
    if (o.total.cents > biggest.total.cents) biggest = o

    const st = stores.get(o.store.storeNumber) ?? { store: o.store, orders: 0, cents: 0 }
    st.orders += 1
    st.cents += o.total.cents
    stores.set(o.store.storeNumber, st)

    if (o.loyalty) {
      earned += o.loyalty.earned
      burned += o.loyalty.burned
      for (const src of o.loyalty.earnedSources) inc(sources, src.title, Number(src.value))
      if (o.loyalty.earned > (bestPoints.loyalty?.earned ?? 0)) bestPoints = o
    }

    let hasBundle = false
    for (const li of o.lineItems) {
      if (li.type === 'product') {
        countItem(li.product.name, li.quantity, li.product.imageUrl)
      } else {
        hasBundle = true
        inc(bundles, li.name, li.quantity)
        if (li.imageUrl && !bundleImages.has(li.name)) bundleImages.set(li.name, li.imageUrl)
        for (const c of li.choices) countItem(c.name, li.quantity, c.imageUrl)
      }
    }
    if (hasBundle) ordersWithBundle += 1
  }

  // streaks and gaps (dates are sorted ascending)
  const dates = Object.keys(perDay).sort()
  const dayRun = longestRun(dates.map(dayNumber))
  const weekRun = longestRun([...new Set(dates.map(weekIndex))])

  let longestGap: Gap | null = null
  for (let i = 1; i < dates.length; i++) {
    const days = dayNumber(dates[i]) - dayNumber(dates[i - 1]) - 1
    if (!longestGap || days > longestGap.days) longestGap = { days, from: dates[i - 1], to: dates[i] }
  }

  // busiest and priciest day
  let busiestDay = { date: dates[0], orders: 0 }
  let priciestDay = { date: dates[0], cents: 0 }
  for (const d of dates) {
    if (perDay[d] > busiestDay.orders) busiestDay = { date: d, orders: perDay[d] }
    if (centsPerDay[d] > priciestDay.cents) priciestDay = { date: d, cents: centsPerDay[d] }
  }

  const monthStats: MonthStat[] = months.map((m) => ({ month: m.month, orders: m.orders, dollars: m.cents / 100 }))
  const sauceCounts = toCounts(sauces, images)
  const bundleCounts = toCounts(bundles, bundleImages)

  return {
    orders,
    orderCount: orders.length,
    firstDate: localDate(orders[0]),
    lastDate: localDate(orders[orders.length - 1]),
    totalCents,
    avgCents: Math.round(totalCents / orders.length),
    months: monthStats,
    peakMonth: monthStats[maxIndex(monthStats.map((m) => m.orders))],
    perDay,
    dow,
    hours,
    favoriteDay: DAY_NAMES[maxIndex(dow.map((d) => d.orders))],
    favoriteHour: maxIndex(hours.map((h) => h.orders)),
    lateNight,
    items: toCounts(items, images),
    sauces: sauceCounts,
    totalSauces: sauceCounts.reduce((sum, c) => sum + c.count, 0),
    bundles: bundleCounts,
    totalBundles: bundleCounts.reduce((sum, c) => sum + c.count, 0),
    ordersWithBundle,
    stores: [...stores.values()].sort((a, b) => b.orders - a.orders),
    dayStreak: { length: dayRun.length, start: dayToDate(dayRun.start), end: dayToDate(dayRun.end) },
    weekStreak: {
      length: weekRun.length,
      start: weekToDate(weekRun.start),
      end: addDays(weekToDate(weekRun.end), 6),
    },
    longestGap,
    busiestDay,
    priciestDay,
    biggestOrder: biggest,
    loyalty: {
      earned,
      burned,
      avgPerOrder: earned / orders.length,
      sources: toCounts(sources),
      bestOrder: bestPoints,
    },
    cumulative,
  }
}
