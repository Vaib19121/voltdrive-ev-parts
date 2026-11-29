export interface ApiErrorBody {
  message: string
  code?: string
  /** Field-level validation errors keyed by field name. */
  fieldErrors?: Record<string, string>
}

export interface Paginated<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
}

export interface PaginationParams {
  page?: number
  pageSize?: number
}
