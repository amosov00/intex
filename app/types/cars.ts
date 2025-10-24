import type { Paginated, SortKey } from './catalog'

/** Базовая сущность автомобиля из локального JSON */
export interface CarBase {
  id: number
  make: string // бренд: "Toyota"
  model: string // модель: "Camry"
  year: number // год: 2020
  price: number // цена в USD (демо)
  body: 'Sedan' | 'SUV' | 'Hatch' | 'Liftback' | 'Coupe' | 'Wagon'
  image: string // путь к изображению (например: "/cars/camry.jpg")
}

/** Элемент списка каталога — равен базовой сущности */
export type CarListItem = CarBase

/** Расширенные данные для карточки — из внешнего API (CarQuery) */
export interface CarExtended {
  // Базовые поля дублируем, чтобы карточка была самодостаточной
  id: number
  make: string
  model: string
  year: number

  // Ниже — опциональные поля из CarQuery (могут отсутствовать)
  trim?: string // комплектация
  body?: string // тип кузова
  doors?: number
  seats?: number
  transmission?: string // тип/кол-во передач
  drive?: string // привод
  engine_position?: string
  engine_type?: string // бензин/дизель/гибрид и т.п.
  engine_cylinders?: number
  engine_power_hp?: number
  engine_power_ps?: number
  engine_torque_nm?: number
  fuel_capacity_l?: number
  fuel_type?: string
  co2?: number
  top_speed_kph?: number
  zero_to_100_kph?: number
  weight_kg?: number
  length_mm?: number
  width_mm?: number
  height_mm?: number
}

/** Ответы эндпоинтов нашего локального API */
export type CarsListResponse = Paginated<CarListItem>
export type CarByIdResponse = CarBase

/** Ответ внешнего API (CarQuery) — упрощённый список trim-ов */
export interface CarQueryTrim {
  model_make_id?: string
  model_name?: string
  model_year?: number
  model_trim?: string
  model_body?: string
  model_doors?: number
  model_seats?: number
  model_drive?: string
  model_transmission_type?: string
  model_engine_position?: string
  model_engine_type?: string
  model_engine_cyl?: number
  model_engine_power_ps?: number
  model_engine_power_hp?: number
  model_engine_torque_nm?: number
  model_fuel_cap_l?: number
  model_fuel_type?: string
  model_top_speed_kph?: number
  model_0_to_100_kph?: number
  model_weight_kg?: number
  model_length_mm?: number
  model_width_mm?: number
  model_height_mm?: number
}

/** Параметры фильтров/поиска каталога — пригодится для URL-синхронизации */
export interface CatalogFilters {
  q?: string // текстовый поиск
  bodies?: CarBase['body'][] // выбранные типы кузова
  yearFrom?: number
  yearTo?: number
  sort?: SortKey
}

/** Запросные параметры для /api/cars (серверный тип, если нужно) */
export interface CarsListQuery {
  q?: string
  make?: string
  model?: string
  body?: CarBase['body'] | string
  yearMin?: number
  yearMax?: number
  sort?: SortKey
  page?: number
  pageSize?: number
}

/** Удобный синоним (если где-то короче писать) */
export type Car = CarBase
