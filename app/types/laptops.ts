import type { Paginated } from './catalog'

export interface LaptopBase {
  id: number
  brand: string
  model: string
  year: number
  cpu: string
  ram: number
  storage: number
  size: string
  price: number
  image: string
}

export type LaptopListItem = LaptopBase
export type LaptopsListResponse = Paginated<LaptopListItem>
export type LaptopByIdResponse = LaptopBase

export type Laptop = LaptopBase

export interface LaptopExtended {
  screen_size_in?: number
  screen_resolution?: string
  battery_wh?: number
  weight_kg?: number
  ports?: string[]
  os?: string
}

export interface ApiResult<T> {
  data: T | null
  error: string | null
}
