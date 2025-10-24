export type UiCard = {
  id: number | string
  to?: string
  image: string
  title: string
  subtitle?: string
  price: number
  tag?: string
}

export type UiSortKey = 'relevance' | 'price-asc' | 'price-desc' | 'year-asc' | 'year-desc'

export type UiListParams = {
  q?: string
  sort?: UiSortKey | string
  page?: number
  pageSize?: number
  // ВАЖНО: на сервер не шлём — тэги фильтруем на клиенте
  tags?: string[]
}

export type UiListResult = {
  items: UiCard[]
  total: number
  page: number
  pageSize: number
}
