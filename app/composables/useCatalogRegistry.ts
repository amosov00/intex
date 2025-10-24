import { computed } from 'vue'
import {
  AVAILABLE_CATALOGS,
  catalogs,
  type CatalogType,
  type CatalogDef,
} from '@/registry/catalogs'

export function useCatalogRegistry() {
  const list = computed<CatalogDef[]>(() => AVAILABLE_CATALOGS.map((k) => catalogs[k]))
  const count = computed(() => list.value.length)
  const isSingle = computed(() => count.value === 1)
  const first = computed<CatalogDef | null>(() => list.value[0] ?? null)

  function getByType(type?: string | null): CatalogDef | null {
    if (!type) return null
    return (catalogs as Record<string, CatalogDef>)[type] ?? null
  }

  function hasType(type?: string | null): type is CatalogType {
    return !!type && AVAILABLE_CATALOGS.includes(type as CatalogType)
  }

  return { list, count, isSingle, first, getByType, hasType }
}
