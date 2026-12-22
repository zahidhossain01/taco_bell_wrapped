// Types for 2026_orders_normalized.json (see schema/normalized.schema.json)

export interface Money {
  cents: number
  dollars: number
  currencyCode: string
}

export interface EarnedSource {
  title: string
  value: string
  rawValue: number
}

export interface Loyalty {
  burned: number
  earned: number
  earnedSources: EarnedSource[]
}

export interface Address {
  address1: string
  address2: string | null
  city: string
  countryCode: string
  phone: string | null
  postalCode: string
  state: string
}

export interface Store {
  storeNumber: string
  timezone: string
  autoCheckIn: boolean | null
  address: Address
}

export interface ProductRef {
  name: string
  productCode: string
  variantCode: string | null
  variantName: string | null
  imageUrl: string | null
}

export interface ProductLineItem {
  type: 'product'
  lineItemId: string
  name: string
  quantity: number
  product: ProductRef
}

export interface BundleLineItem {
  type: 'bundle'
  lineItemId: string
  name: string
  quantity: number
  bundleCode: string
  imageUrl: string | null
  choices: ProductRef[]
}

export type LineItem = ProductLineItem | BundleLineItem

export interface InAppResolution {
  submissionDate: string | null
  offerDate: string | null
}

export interface Order {
  orderId: string
  orderNumber: string
  inStoreOrderId: string | null
  orderTime: string // ISO 8601 in the store's local time, with UTC offset
  orderTimeUtc: string // same instant in UTC
  timezone: string
  orderType: string
  occasion: string | null
  status: string
  total: Money
  loyalty: Loyalty | null
  store: Store
  lineItems: LineItem[]
  refunds: unknown[]
  inAppResolution: InAppResolution | null
}

export interface OrdersFile {
  orders: Order[]
}
