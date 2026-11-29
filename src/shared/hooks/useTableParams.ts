import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { SortState } from '@/shared/components/DataTable/data-table.features'

/**
 * URL-backed list state for admin tables: page, sort ("field:dir"), search and
 * named string filters. Shareable and survives reloads/back navigation.
 */
export function useTableParams<TFilter extends string>(filterKeys: readonly TFilter[], defaultSort: SortState) {
  const [searchParams, setSearchParams] = useSearchParams()

  const state = useMemo(() => {
    const [field, dir] = (searchParams.get('sort') ?? '').split(':')
    const sort: SortState = field ? { field, dir: dir === 'asc' ? 'asc' : 'desc' } : defaultSort
    const filters = Object.fromEntries(
      filterKeys.map((key) => [key, searchParams.get(key) || undefined]),
    ) as Partial<Record<TFilter, string>>
    return {
      page: Math.max(1, Number(searchParams.get('page')) || 1),
      q: searchParams.get('q') || undefined,
      sort,
      filters,
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- filterKeys/defaultSort are static per page
  }, [searchParams])

  /** Merge changes; any change other than page resets to page 1. */
  const update = (changes: { page?: number; q?: string; sort?: SortState } & Partial<Record<TFilter, string | undefined>>) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (!('page' in changes)) next.delete('page')
        for (const [key, value] of Object.entries(changes)) {
          if (key === 'sort' && value) next.set('sort', `${(value as SortState).field}:${(value as SortState).dir}`)
          else if (key === 'page') {
            if ((value as number) > 1) next.set('page', String(value))
            else next.delete('page')
          }
          else if (value === undefined || value === '') next.delete(key)
          else next.set(key, String(value))
        }
        return next
      },
      { preventScrollReset: true },
    )
  }

  /** Query params for the API call. */
  const apiParams = {
    page: state.page,
    q: state.q,
    sort: `${state.sort.field}:${state.sort.dir}`,
    ...state.filters,
  }

  return { ...state, update, apiParams }
}
