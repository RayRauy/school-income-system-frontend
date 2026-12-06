
import apiClient from './axios'
import type { ApiResponse, ApiPaginatedResponse } from '@/model/api-response.model'
import type {
  GuardianType,
} from '@/model/guardian-type.model'
export interface GuardianTypeRequest {
  name: string;
}

export const getGuardianTypes = (
  page: number,
  size: number,
) => {
  return apiClient.get<ApiPaginatedResponse<GuardianType>>(
    '/guardian-type',
    {
      params: { page, size },
    },
  )
}

export const createGuardianType = (
  data: GuardianTypeRequest,
) => {
  return apiClient.post<ApiResponse<GuardianType>>(
    '/guardian-type',
    data,
  )
}

// PUT: Update guardian type
export const updateGuardianType = (
  id: number,
  data: GuardianTypeRequest,
) => {
  return apiClient.put<ApiResponse<GuardianType>>(
    `/guardian-type/${id}`,
    data,
  )
}

// DELETE: Delete guardian type
export const deleteGuardianType = (id: number) => {
  return apiClient.delete<ApiResponse<null>>(
    `/guardian-type/${id}`,
  )
}
