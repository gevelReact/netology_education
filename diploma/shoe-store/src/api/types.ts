export interface OrderOwner {
  phone: string
  address: string
}

export interface OrderLine {
  id: number
  price: number
  count: number
}

export interface OrderPayload {
  owner: OrderOwner
  items: OrderLine[]
}

export interface ItemsQuery {
  categoryId?: number
  q?: string
  offset?: number
}

export interface Category {
  id: number
  title: string
}

export interface ItemCard {
  id: number
  category: number
  title: string
  price: number
  images: string[]
  // Not in the reference list shape, but renderers must not ignore it if present.
  oldPrice?: number
}

export interface ItemSize {
  size: string
  available: boolean
}

export interface Item extends ItemCard {
  // The product page shows these as a fixed table; the page must tolerate
  // any of them missing from the response (renders an empty cell), so the
  // type says what the wire can actually do.
  sku?: string
  manufacturer?: string
  color?: string
  material?: string
  reason?: string
  season?: string
  heelSize: string
  sizes: ItemSize[]
}
