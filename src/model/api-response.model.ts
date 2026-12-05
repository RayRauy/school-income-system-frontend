
export interface ApiResponse<T> {
  status: number
  message?: string;
  title: string
  timestamp: string
  data: T
}

export interface Pagination {
  empty: boolean
  first: boolean
  last: boolean
  numberOfElements: number
  pageNumber: number
  pageSize: number
  totalElements: number
  totalPages: number
}

export interface ApiPaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: Pagination;
}
