import { computed, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useState } from '#imports'
import { getCatalogDef, AVAILABLE_CATALOGS } from '@/registry/catalogs'

/**
 * Глобальный «хвост» — текст последней крошки на деталке (название товара).
 * SSR-friendly через useState.
 */
export function useBreadcrumbTail() {
  const tail = useState<string | null>('breadcrumbTail', () => null)
  function setBreadcrumbTail(v: string | null) {
    tail.value = v
  }
  return { tail, setBreadcrumbTail }
}

export type Crumb = { label: string; to?: string }

/**
 * Надёжно определяем тип каталога.
 * 1) Если есть route.params.type — берём его.
 * 2) Иначе вытаскиваем первый сегмент после /catalog/... из route.path.
 * 3) Валидируем по AVAILABLE_CATALOGS.
 */
function inferCatalogType(route: ReturnType<typeof useRoute>): string | undefined {
  const byParam = (route.params as any)?.type as string | undefined
  if (byParam) return byParam

  // Пример путей: /catalog/cars/123, /catalog/laptops/42
  const m = route.path.match(/^\/catalog\/([^/]+)/)
  if (!m) return undefined
  const candidate = m[1]
  return AVAILABLE_CATALOGS.includes(candidate as any) ? candidate : undefined
}

/**
 * Крошки:
 * - Список:   «Главная → {Название каталога}»
 * - Деталка:  «Главная → {Название каталога} → {Название товара}»
 * Без лишнего шага «Каталоги».
 */
export function useBreadcrumbs() {
  const route = useRoute()
  const { tail } = useBreadcrumbTail()

  const items = computed<Crumb[]>(() => {
    const list: Crumb[] = []
    list.push({ label: 'Главная', to: '/' })

    const type = inferCatalogType(route)
    const id = (route.params as any)?.id as string | undefined
    const isDetails = Boolean(id)

    if (type) {
      const def = getCatalogDef(type)
      if (def) {
        // На списке — текст без ссылки; на деталке — делаем ссылку на список
        list.push({ label: def.title, to: isDetails ? `/catalog/${def.type}` : undefined })
      }
    } else {
      // Если есть страница /catalog (без типа) и хочешь,
      // можно показать «Каталоги» только когда их > 1:
      // if (route.path === '/catalog' && AVAILABLE_CATALOGS.length > 1) list.push({ label: 'Каталоги' })
    }

    if (isDetails) {
      list.push({ label: tail.value?.trim() || `#${id}` })
    }

    return list
  })

  return { items }
}

/**
 * Хелпер для деталок: установить хвост и очистить при размонтировании.
 */
export function useAutoBreadcrumbTail(labelGetter: () => string | null | undefined) {
  const { setBreadcrumbTail } = useBreadcrumbTail()
  const label = labelGetter()
  if (label) setBreadcrumbTail(label)
  onUnmounted(() => setBreadcrumbTail(null))
  return {
    set: (v: string | null) => setBreadcrumbTail(v),
    clear: () => setBreadcrumbTail(null),
  }
}
