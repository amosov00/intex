import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export function useCatalogQuery() {
  const route = useRoute()
  const router = useRouter()

  const q = ref<string>((route.query.q as string) || '')
  const sort = ref<string>((route.query.sort as string) || 'relevance')
  const page = ref<number>(Number(route.query.page || 1))
  const pageSize = ref<number>(Number(route.query.pageSize || 12))
  const bodies = ref<string[]>(
    typeof route.query.bodies === 'string'
      ? (route.query.bodies as string).split(',').filter(Boolean)
      : [],
  )

  function syncUrl() {
    router.replace({
      query: {
        q: q.value || undefined,
        sort: sort.value !== 'relevance' ? sort.value : undefined,
        page: page.value > 1 ? String(page.value) : undefined,
        pageSize: pageSize.value !== 12 ? String(pageSize.value) : undefined,
        bodies: bodies.value.length ? bodies.value.join(',') : undefined,
      },
    })
  }

  watch([q, sort, page, pageSize, bodies], syncUrl, { deep: true })

  return { q, sort, page, pageSize, bodies, syncUrl }
}
