<template>
  <section class="catalog section-container section space-y-6">
    <header class="catalog__head">
      <h1 class="catalog__title">{{ def.title }}</h1>
      <p class="catalog__subtitle">Мини Каталог</p>
    </header>

    <CatalogToolbar
      v-model:q="q"
      v-model:sort="sort"
      :sort-options="sortOptions"
      aria-describedby="result-count"
    />

    <TagChips :tags="allTags" selection="multiple" v-model="tags" @toggle="() => (page = 1)" />

    <p id="result-count" class="catalog__count" aria-live="polite">
      <template v-if="pending">Загрузка…</template>
      <template v-else>Найдено: {{ totalForPagination }}</template>
    </p>

    <div v-if="error" class="catalog__empty">Не удалось загрузить список.</div>

    <div v-else-if="pending" class="catalog__grid">
      <SkeletonCard v-for="i in 6" :key="i" />
    </div>

    <div v-else-if="paged.length" class="catalog__grid">
      <MediaCard
        v-for="item in paged"
        :key="item.id"
        :to="item.to"
        :image="item.image"
        :title="item.title"
        :subtitle="item.subtitle"
        :price="item.price"
        :tag="item.tag"
      />
    </div>

    <div v-else class="catalog__empty">Ничего не найдено. Измените запрос или фильтры.</div>

    <div class="mt-4">
      <Pagination
        :page="page"
        :total="totalForPagination"
        :page-size="pageSize"
        @update:page="(val: any) => (page = val)"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, watchEffect } from 'vue'
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router'
import { useHead } from '#imports'
import { createError } from 'h3'
import { getCatalogDef } from '@/registry/catalogs'
import CatalogToolbar from '@/components/catalog/CatalogToolbar.vue'
import TagChips from '@/components/catalog/TagChips.vue'
import MediaCard from '@/components/MediaCard.vue'
import SkeletonCard from '@/components/SkeletonCard.vue'
import Pagination from '@/components/Pagination.vue'
import { useUrlQuerySync } from '@/composables/useUrlQuerySync'
import { useReturnTo } from '@/composables/useReturnTo'
import { useBreadcrumbTail } from '@/composables/useBreadcrumbs'
import { $fetch } from 'ofetch'
import type { CatalogDef } from '@/registry/catalogs'

type UiCard = {
  id: number | string
  to?: string
  image: string
  title: string
  subtitle?: string
  price: number
  tag?: string
}

/* ---------------- Тип каталога ---------------- */
const route = useRoute()
const router = useRouter()

// ★ мы на списке, если нет :id
const isListRoute = computed(() => route.params?.id == null)

const typeParam = computed(() => route.params.type as string | undefined)

/** Делаем def «не-null»: если тип неизвестен — сразу 404 (SSR/CSR) */
const def = computed((): CatalogDef => {
  const d = getCatalogDef(typeParam.value)
  if (!d) throw createError({ statusCode: 404, statusMessage: 'Unknown catalog type' })
  return d
})

/* сортировки (реактивно от каталога) */
const sortOptions = computed(() => def.value.sorts)

/* ---------------- URL-синк ---------------- */
const { q, sort, page, pageSize, tags } = useUrlQuerySync()

function syncUrl() {
  // ★ не синкаем URL, если это уже не список (например, во время клика на карточку)
  if (!isListRoute.value) return

  router.replace({
    // ★ фиксируем текущий path списка, чтобы точно не затронуть переход на деталку
    path: route.path,
    query: {
      q: q.value || undefined,
      sort: sort.value !== 'relevance' ? sort.value : undefined,
      page: page.value > 1 ? String(page.value) : undefined,
      pageSize: pageSize.value !== 12 ? String(pageSize.value) : undefined,
      tags: tags.value.length ? tags.value.join(',') : undefined,
    },
  })
}
watch([q, sort, page, pageSize, tags], syncUrl, { deep: true })

/* breadcrumbs: на уровне списка хвост не показываем */
const { setBreadcrumbTail } = useBreadcrumbTail()
watchEffect(() => setBreadcrumbTail(null))

/* ---------------- Данные ---------------- */
const pending = ref(true)
const error = ref<string | null>(null)
const serverTotal = ref(0)
const uiAll = ref<UiCard[]>([]) // текущая серверная страница
const clientAll = ref<UiCard[]>([]) // полная клиентская выборка

const MAX_CLIENT = 500 as const
const mode = ref<'server' | 'client'>('server')
const source = computed(() => (mode.value === 'client' ? clientAll.value : uiAll.value))

async function fetchPage(p = page.value, ps = pageSize.value) {
  const res = await $fetch<{ items: any[]; total: number; page: number; pageSize: number }>(
    def.value.endpoint,
    {
      params: { q: q.value || undefined, sort: sort.value || 'relevance', page: p, pageSize: ps },
    },
  )
  serverTotal.value = res.total || 0
  uiAll.value = (res.items || []).map(def.value.adapt)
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
watch([typeParam, q, sort, page, pageSize], load, { immediate: true })

// сброс локального состояния при смене типа
watch(typeParam, () => {
  tags.value = []
  page.value = 1
  mode.value = 'server'
  uiAll.value = []
  clientAll.value = []
})

async function ensureClientMode() {
  if (mode.value === 'client') return
  pending.value = true
  try {
    const total = serverTotal.value
    const perPage = pageSize.value || 12
    const pages = Math.min(Math.ceil(total / perPage), Math.ceil(MAX_CLIENT / perPage))

    const acc: UiCard[] = []
    for (let p = 1; p <= pages; p++) {
      const res = await $fetch<{ items: any[] }>(def.value.endpoint, {
        params: {
          q: q.value || undefined,
          sort: sort.value || 'relevance',
          page: p,
          pageSize: perPage,
        },
      })
      acc.push(...(res.items || []).map(def.value.adapt))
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

/* ---------------- Переключение в client при тегах/малых total ---------------- */
watch(
  () => tags.value.slice().sort().join(','),
  async (t) => {
    if (t) {
      await ensureClientMode()
    } else if (!t && mode.value === 'client' && serverTotal.value > MAX_CLIENT) {
      mode.value = 'server'
      await load()
    }
  },
)

watch(
  () => serverTotal.value,
  async (t) => {
    if (t > 0 && t <= MAX_CLIENT && mode.value === 'server') {
      await ensureClientMode()
    }
  },
  { immediate: true },
)

/* ---------------- Тэги / фильтрация / пагинация ---------------- */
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

/* ---------------- Remember origin + ревалидация total ---------------- */
const { rememberListOrigin } = useReturnTo(typeParam.value)
let revalidateTimer: number | undefined
let onVisibilityChange: (() => void) | undefined

async function revalidateTotal() {
  try {
    const head = await $fetch<{ total: number }>(def.value.endpoint, {
      params: { page: 1, pageSize: 1, q: q.value || undefined, sort: sort.value || 'relevance' },
    })
    if ((head.total ?? 0) !== serverTotal.value) await load()
  } catch {
    /* no-op */
  }
}

onMounted(() => {
  rememberListOrigin()
  revalidateTimer = window.setInterval(revalidateTotal, 60_000)
  onVisibilityChange = () => {
    if (!document.hidden) revalidateTotal()
  }
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onBeforeUnmount(() => {
  if (revalidateTimer) window.clearInterval(revalidateTimer)
  if (onVisibilityChange) document.removeEventListener('visibilitychange', onVisibilityChange)
})

// ★ flush: 'post' чтобы синк происходил после рендер-тика и меньше конфликтовал с навигацией
const stopSync = watch([q, sort, page, pageSize, tags], syncUrl, { deep: true, flush: 'post' })

// ★ при уходе со страницы полностью снимаем вотчер, чтобы он не перебивал переход
onBeforeRouteLeave(() => {
  stopSync()
})

useHead(() => ({ title: def.value.title }))
</script>

<style scoped lang="postcss">
.catalog__head {
  @apply space-y-1;
}
.catalog__title {
  @apply text-2xl sm:text-3xl font-semibold;
  color: var(--text-primary);
}
.catalog__subtitle {
  @apply text-sm;
  color: var(--text-tertiary);
}
.catalog__count {
  @apply text-xs;
  color: var(--text-tertiary);
}
.catalog__grid {
  @apply grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3;
}
.catalog__empty {
  @apply text-sm;
  color: var(--text-tertiary);
}
</style>
