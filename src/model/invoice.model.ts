
export interface InvoiceDetailModel {
  id: number
  courseId: number
  invoiceId: number
  courseName: string
  levelName: string
  durationMinutes: number
  tuitionFee: number
  discountType: string | null
  discountValue: number
  discountAmount: number
  amount: number
}

export interface InvoiceModel {
  id: number
  invoiceNo: string
  studentId: number
  studentNo: string
  studentName: string
  invoiceDate: string
  dueDate: string | null
  subtotal: number
  discountType: string | null
  discountValue: number
  discountAmount: number
  totalAmount: number
  status: string
  overdue: boolean
  remark: string | null
  details: InvoiceDetailModel[]
}

export interface InvoiceDetailRequest {
  courseId: number
  discountType: string | null
  discountValue: number
}

export interface InvoiceRequest {
  studentId: number
  details: InvoiceDetailRequest[]
  dueDate: string | null
  discountType: string | null
  discountValue: number
  remark: string | null
}

export interface InvoiceFilter {
  invoiceNo?: string
  studentId?: number
  fromDate?: string
  toDate?: string
  sortBy?: string
  direction?: string
  page?: number
  size?: number
}

export interface InvoicePagination {
  pageNumber: number
  pageSize: number
  totalElements: number
  totalPages: number
  numberOfElements: number
  isFirst: boolean
  isLast: boolean
  isEmpty: boolean
}

export interface InvoicePageResponse {
  status: number
  title: string
  timestamp: string
  pagination: InvoicePagination
  data: InvoiceModel[]
}

export interface InvoiceApiResponse<T> {
  status: number
  title: string
  timestamp: string
  data: T
}
