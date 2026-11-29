import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export const MAX_COMPARE = 3

interface ShortlistState {
  favorites: string[]
  compare: string[]
  toggleFavorite: (productId: string) => void
  /** Returns false when the compare list is already full. */
  toggleCompare: (productId: string) => boolean
  clearCompare: () => void
}

/**
 * Favourites and compare selections are device-local preferences (client-owned
 * state), so they live in Zustand + localStorage rather than on the server.
 */
export const useShortlistStore = create<ShortlistState>()(
  persist(
    (set, get) => ({
      favorites: [],
      compare: [],
      toggleFavorite: (id) =>
        set((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [id, ...s.favorites] })),
      toggleCompare: (id) => {
        const { compare } = get()
        if (compare.includes(id)) {
          set({ compare: compare.filter((x) => x !== id) })
          return true
        }
        if (compare.length >= MAX_COMPARE) return false
        set({ compare: [...compare, id] })
        return true
      },
      clearCompare: () => set({ compare: [] }),
    }),
    { name: 'ev-shortlist:v2', storage: createJSONStorage(() => localStorage) },
  ),
)
