import { ref, computed, watch } from 'vue'
import type { Ref } from 'vue'
import { $fetch } from 'ofetch'
import type { CatalogDef } from '@/registry/catalogs'

export type UiCard = {
  id: number | string
  to?: string
  image: string
  title: string
  subtitle?: string
  price: number
  tag?: string
}

type UseCatalogListOpts = {
  def: CatalogDef
  q: Ref<string>
  sort: Ref<string>
  page: Ref<number>
  pageSize: Ref<number>
  tags: Ref<string[]>
  maxClient?: number
}

export function useCatalogList(opts: UseCatalogListOpts) {
  const { def, q, sort, page, pageSize, tags } = opts
  const MAX_CLIENT = opts.maxClient ?? 500

  const pending = ref(true)
  const error = ref<string | null>(null)

  const serverTotal = ref(0)
  const uiAll = ref<UiCard[]>([]) // текущая серверная страница
  const clientAll = ref<UiCard[]>([]) // полная клиентская выборка
  const mode = ref<'server' | 'client'>('server')

  const source = computed(() => (mode.value === 'client' ? clientAll.value : uiAll.value))

  async function fetchPage(p = page.value, ps = pageSize.value) {
    const res = await $fetch<{ items: any[]; total: number; page: number; pageSize: number }>(
      def.endpoint,
      {
        params: { q: q.value || undefined, sort: sort.value || 'relevance', page: p, pageSize: ps },
      },
    )
    serverTotal.value = res.total || 0
    uiAll.value = (res.items || []).map(def.adapt)
  }

  async function load() {
    pending.value = true
    error.value = null
    try {
      await fetchPage()
    } catch (e: any) {
      error.value = e?.message || 'error'
    } finally {
      pending.value = false
    }
  }

  async function ensureClientMode() {
    if (mode.value === 'client') return
    pending.value = true
    error.value = null
    try {
      const total = serverTotal.value
      const perPage = pageSize.value || 12
      const pages = Math.min(Math.ceil(total / perPage), Math.ceil(MAX_CLIENT / perPage))
      const acc: UiCard[] = []
      for (let p = 1; p <= pages; p++) {
        const r = await $fetch<{ items: any[] }>(def.endpoint, {
          params: {
            q: q.value || undefined,
            sort: sort.value || 'relevance',
            page: p,
            pageSize: perPage,
          },
        })
        acc.push(...(r.items || []).map(def.adapt))
      }
      clientAll.value = acc
      mode.value = 'client'
      page.value = 1
    } catch (e: any) {
      error.value = e?.message || 'error'
    } finally {
      pending.value = false
    }
  }

  // авто-переход в client при тегах / малой выдаче
  watch(
    () => tags.value.slice().sort().join(','),
    async (t) => {
      if (t) await ensureClientMode()
      else if (!t && mode.value === 'client' && serverTotal.value > MAX_CLIENT) {
        mode.value = 'server'
        await load()
      }
    },
  )

  watch(
    () => serverTotal.value,
    async (t) => {
      if (t > 0 && t <= MAX_CLIENT && mode.value === 'server') await ensureClientMode()
    },
    { immediate: true },
  )

  const allTags = computed(() => {
    const set = new Set<string>()
    for (const it of source.value) if (it.tag) set.add(it.tag)
    return Array.from(set).sort()
  })

  const filtered = computed(() => {
    const ql = q.value.trim().toLowerCase()
    const hasQ = !!ql
    const hasTags = tags.value.length > 0
    let arr = [...source.value]
    if (hasQ) {
      arr = arr.filter((i) =>
        [i.title, i.subtitle, i.tag]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(ql)),
      )
    }
    if (hasTags) {
      const set = new Set(tags.value)
      arr = arr.filter((i) => (i.tag ? set.has(i.tag) : false))
    }
    if (sort.value === 'price-asc') arr.sort((a, b) => a.price - b.price)
    else if (sort.value === 'price-desc') arr.sort((a, b) => b.price - a.price)
    return arr
  })

  const paged = computed(() =>
    mode.value === 'client'
      ? filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value)
      : filtered.value,
  )

  const totalForPagination = computed(() =>
    mode.value === 'client' ? filtered.value.length : serverTotal.value,
  )

  async function revalidateTotal() {
    try {
      const head = await $fetch<{ total: number }>(def.endpoint, {
        params: { page: 1, pageSize: 1, q: q.value || undefined, sort: sort.value || 'relevance' },
      })
      if ((head.total ?? 0) !== serverTotal.value) await load()
    } catch {
      /* no-op */
    }
  }

  return {
    // state
    pending,
    error,
    mode,
    serverTotal,
    source,
    allTags,
    filtered,
    paged,
    totalForPagination,
    // actions
    load,
    ensureClientMode,
    revalidateTotal,
  }
}
