/// <reference types="pinia-plugin-persistedstate" />
// ↑ не обязателен, но не мешает; основная магия — в app/types/pinia-persist.d.ts

import { defineStore } from 'pinia'
import { $fetch } from 'ofetch'
import type { SortKey } from '@/types/catalog'
import type { CarsListResponse, CarBase, CarExtended, CarQueryTrim } from '@/types/cars'

// --- Вспомогательные типы/утилиты ---
export type ListParams = {
  q?: string
  make?: string
  model?: string
  body?: string
  yearMin?: number
  yearMax?: number
  sort?: SortKey | string
  page?: number
  pageSize?: number
}

function listKey(p: ListParams) {
  const u = new URLSearchParams()
  for (const [k, v] of Object.entries(p)) {
    if (v === undefined || v === null || v === '') continue
    u.set(k, String(v))
  }
  return u.toString()
}

export const useCatalogStore = defineStore('catalog', {
  state: () => ({
    listCache: {} as Record<string, CarsListResponse>,
    itemsById: {} as Record<number, CarBase>,
    extendedById: {} as Record<number, CarExtended | null>,
    filters: {
      q: '',
      sort: 'relevance' as SortKey,
      bodies: [] as CarBase['body'][],
      yearFrom: undefined as number | undefined,
      yearTo: undefined as number | undefined,
      page: 1,
      pageSize: 12,
    },
  }),

  getters: {
    getItem:
      (state) =>
      (id: number): CarBase | undefined =>
        state.itemsById[id],

    getExtended:
      (state) =>
      (id: number): CarExtended | null | undefined =>
        state.extendedById[id],
  },

  actions: {
    async fetchList(params: ListParams): Promise<CarsListResponse> {
      const key = listKey(params)
      if (this.listCache[key]) return this.listCache[key]

      const data = await $fetch<CarsListResponse>('/api/cars', { params })
      this.listCache[key] = data
      // одновременно проставим базу по id
      for (const item of data.items) this.itemsById[item.id] = item
      return data
    },

    async fetchById(id: number): Promise<CarBase> {
      if (this.itemsById[id]) return this.itemsById[id]
      const data = await $fetch<CarBase>(`/api/cars/${id}`)
      this.itemsById[id] = data
      return data
    },

    async fetchExtended(id: number): Promise<CarExtended | null> {
      // 1) база
      const base = await this.fetchById(id).catch(() => undefined)
      if (!base) {
        this.extendedById[id] = null
        return null
      }

      // 2) кеш, без undefined
      if (id in this.extendedById) return this.extendedById[id] ?? null

      // 3) запрос тримов
      const trims = await $fetch<CarQueryTrim[] | null>(`/api/cars/${id}/extended`).catch(
        () => null,
      )
      const t = trims?.[0]
      if (!t) {
        this.extendedById[id] = null
        return null
      }

      const ext: CarExtended = {
        id: base.id,
        make: base.make,
        model: base.model,
        year: base.year,
        trim: t.model_trim,
        body: t.model_body,
        doors: t.model_doors,
        seats: t.model_seats,
        transmission: t.model_transmission_type,
        drive: t.model_drive,
        engine_position: t.model_engine_position,
        engine_type: t.model_engine_type,
        engine_cylinders: t.model_engine_cyl,
        engine_power_hp: t.model_engine_power_hp,
        engine_power_ps: t.model_engine_power_ps,
        engine_torque_nm: t.model_engine_torque_nm,
        fuel_capacity_l: t.model_fuel_cap_l,
        fuel_type: t.model_fuel_type,
        co2: undefined,
        top_speed_kph: t.model_top_speed_kph,
        zero_to_100_kph: t.model_0_to_100_kph,
        weight_kg: t.model_weight_kg,
        length_mm: t.model_length_mm,
        width_mm: t.model_width_mm,
        height_mm: t.model_height_mm,
      }

      this.extendedById[id] = ext
      return ext
    },
  },

  // персистим нужные куски (приводим к any, чтобы не было войны типов)
  persist: [
    {
      key: 'catalog',
      paths: ['filters', 'itemsById', 'extendedById'],
      // storage можно не указывать — по умолчанию localStorage на клиенте
    },
  ] as any,
})
