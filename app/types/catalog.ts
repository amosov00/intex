/** Универсальная обёртка пагинации для списков */
export type Paginated<T> = {
  items: T[]
  total: number
  page: number
  pageSize: number
}

/** Универсальная «обёртка результата» для useFetch/$fetch внутри проекта */
export interface ApiResult<T> {
  data: T | null
  error: string | null
}

/** Сортировка списка */
export type SortKey = 'relevance' | 'price-asc' | 'price-desc' | 'year-asc' | 'year-desc'
