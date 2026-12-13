
import api from "@/api/axios"

import type {
  InvoiceModel,
  InvoiceRequest,
  InvoiceFilter,
  InvoiceApiResponse,
  InvoicePageResponse,
} from "@/model/invoice.model"

// Get paginated invoices
export const getInvoices = async (filter: InvoiceFilter) => {
  const response = await api.get<InvoicePageResponse>("/invoices", {
    params: filter,
  })

  return response.data
}

// Get all invoices
export const getAllInvoices = async (filter: InvoiceFilter = {}) => {
  const response = await api.get<InvoiceApiResponse<InvoiceModel[]>>(
    "/invoices/all",
    { params: filter },
  )

  return response.data
}

// Get invoice by ID
export const getInvoiceById = async (id: number) => {
  const response = await api.get<InvoiceApiResponse<InvoiceModel>>(
    `/invoices/${id}`,
  )

  return response.data
}

// Create invoice
export const createInvoice = async (request: InvoiceRequest) => {
  const response = await api.post<InvoiceApiResponse<InvoiceModel>>(
    "/invoices",
    request,
  )

  return response.data
}

// Update invoice
export const updateInvoice = async (
  id: number,
  request: InvoiceRequest,
) => {
  const response = await api.put<InvoiceApiResponse<InvoiceModel>>(
    `/invoices/${id}`,
    request,
  )

  return response.data
}

// Mark invoice as paid
export const markInvoicePaid = async (id: number) => {
  const response = await api.patch<InvoiceApiResponse<InvoiceModel>>(
    `/invoices/${id}/paid`,
  )

  return response.data
}

// Delete invoice
export const deleteInvoice = async (id: number) => {
  const response = await api.delete<InvoiceApiResponse<null>>(
    `/invoices/${id}`,
  )

  return response.data
}
