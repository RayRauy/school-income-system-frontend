
import apiClient from './axios'
import type { ApiResponse, ApiPaginatedResponse } from '@/model/api-response.model'
import type {
  GuardianType,
} from '@/model/gurdian-type.model'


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
