import { useRoute, useRouter } from 'vue-router'
import { computed } from 'vue'
import { useNavStore } from '@/stores/nav'

/**
 * Универсальный «возврат в каталог»:
 * - запоминаем текущую страницу списка как origin
 * - в деталке умеем вернуться обратно или на fallback
 */
export function useReturnTo(userType?: string) {
  const route = useRoute()
  const router = useRouter()
  const nav = useNavStore()

  // Пытаемся угадать тип каталога (для общих маршрутов /catalog/:type/...)
  const inferredType = computed(() => {
    // приоритет: явный аргумент -> :type из params -> 'cars' как дефолт
    return userType || (route.params.type as string) || 'cars'
  })

  function rememberListOrigin() {
    const type = inferredType.value
    // сохраняем текущее полное состояние урла со всеми query
    nav.remember(type, route.fullPath)
  }

  function backTarget(fallback?: string) {
    const type = inferredType.value
    return nav.get(type) || fallback || `/catalog/${type}`
  }

  // Показывать ли «умную» кнопку назад (history.back), чтобы не уводить на чужой origin
  function canSmartGoBack(): boolean {
    if (!import.meta.client) return false
    const hasHistory = window.history.length > 1
    const sameOrigin = document.referrer
      ? document.referrer.startsWith(window.location.origin)
      : false
    return hasHistory && sameOrigin
  }

  async function goBackSmart(fallback?: string) {
    if (canSmartGoBack()) {
      window.history.back()
      return
    }
    const to = backTarget(fallback)
    await router.push(to)
  }

  return { rememberListOrigin, backTarget, goBackSmart, inferredType, canSmartGoBack }
}
