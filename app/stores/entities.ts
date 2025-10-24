import { $fetch } from 'ofetch'
import { defineStore } from 'pinia'
import { getCatalogDef } from '@/registry/catalogs'

type ListKey = string // `${type}|<qs>`
type IdKey = string // `${type}:${id}`

type ListResp = {
  items: any[]
  total: number
  page: number
  pageSize: number
  ts: number
}

function makeListKey(type: string, params: Record<string, any>): ListKey {
  const ordered = Object.keys(params || {})
    .sort()
    .reduce((acc: Record<string, any>, k) => ((acc[k] = params[k]), acc), {})
  const qs = new URLSearchParams(
    Object.entries(ordered).reduce((e, [k, v]) => {
      if (v === undefined || v === null || v === '' || (typeof v === 'number' && Number.isNaN(v)))
        return e
      e.set(k, String(v))
      return e
    }, new URLSearchParams()),
  ).toString()
  return `${type}|${qs}`
}

const now = () => Date.now()

export const useEntitiesStore = defineStore('entities', {
  state: () => ({
    lists: {} as Record<ListKey, ListResp>,
    byId: {} as Record<IdKey, any>,
    extended: {} as Record<IdKey, any | null>,
  }),
  persist: { key: 'entities-v1' },

  actions: {
    /** Унифицированные endpoints для типа из registry */
    getEndpoints(type: string) {
      const def = getCatalogDef(type)
      if (!def) throw new Error(`Unknown catalog: ${type}`)
      const base = def.endpoint // например: '/api/cars' или '/api/laptops'
      return {
        list: base,
        byId: (id: number | string) => `${base}/${id}`,
        extended: (id: number | string) => `${base}/${id}/extended`,
      }
    },

    async fetchList(
      type: string,
      params: { q?: string; sort?: string; page?: number; pageSize?: number },
    ) {
      const key = makeListKey(type, params)
      const cache = this.lists[key]
      // кеш на 2 минуты
      if (cache && now() - cache.ts < 120_000) return cache

      const { list } = this.getEndpoints(type)
      const data = await $fetch<{ items: any[]; total: number; page: number; pageSize: number }>(
        list,
        {
          params: {
            q: params.q || undefined,
            sort: params.sort || 'relevance',
            page: params.page || 1,
            pageSize: params.pageSize || 12,
          },
        },
      )
      const resp: ListResp = { ...data, ts: now() }
      this.lists[key] = resp
      return resp
    },

    async fetchById(type: string, id: number | string) {
      const key: IdKey = `${type}:${id}`
      if (this.byId[key]) return this.byId[key]

      const { byId } = this.getEndpoints(type)
      const item = await $fetch<any>(byId(id))
      this.byId[key] = item
      return item
    },

    async fetchExtended(type: string, id: number | string) {
      const key: IdKey = `${type}:${id}`
      if (this.extended[key] !== undefined) return this.extended[key]

      const { extended } = this.getEndpoints(type)
      try {
        const ext = await $fetch<any>(extended(id))
        this.extended[key] = ext ?? null
      } catch (e) {
        this.extended[key] = null
        throw e
      }
      return this.extended[key]
    },

    clearListCache(type?: string) {
      if (!type) {
        this.lists = {}
        return
      }
      for (const k of Object.keys(this.lists)) if (k.startsWith(`${type}|`)) delete this.lists[k]
    },
    clearItem(type: string, id: number | string) {
      const key: IdKey = `${type}:${id}`
      delete this.byId[key]
      delete this.extended[key]
    },
  },
})
