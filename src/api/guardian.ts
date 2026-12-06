import api from './axios'
import type {
  ApiResponse,
  ApiPaginatedResponse,
} from '@/model/api-response.model'
import type {
  Guardian,
  GuardianFormData,
} from '@/model/guardian.model'

export const getGuardians = (
  page: number,
  size: number,
  fullName?: string,
  phone?: string,
  guardianTypeId?: number,
) => {
  return api.get<ApiPaginatedResponse<Guardian>>('/guardian', {
    params: {
      page,
      size,
      fullName,
      phone,
      guardianTypeId,
    },
  })
}

export const getGuardianById = (id: number) => {
  return api.get<ApiResponse<Guardian>>(`/guardian/${id}`)
}

export const createGuardian = (data: GuardianFormData) => {
  return api.post<ApiResponse<Guardian>>('/guardian', data)
}

export const updateGuardian = (
  id: number,
  data: GuardianFormData,
) => {
  return api.put<ApiResponse<Guardian>>(`/guardian/${id}`, data)
}

export const deleteGuardian = (id: number) => {
  return api.delete<ApiResponse<null>>(`/guardian/${id}`)
}