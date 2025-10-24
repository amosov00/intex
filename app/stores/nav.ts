import { defineStore } from 'pinia'

/**
 * Храним «откуда пришли в детали» для разных каталогов.
 * Ключ — тип каталога (например, 'cars'), значение — fullPath списка.
 */
export const useNavStore = defineStore('nav', {
  state: () => ({
    returnToByType: {} as Record<string, string | null>,
  }),
  actions: {
    remember(type: string, fullPath: string) {
      this.returnToByType[type] = fullPath
    },
    get(type: string): string | null {
      return this.returnToByType[type] ?? null
    },
    clear(type: string) {
      this.returnToByType[type] = null
    },
  },
})
