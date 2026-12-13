
import api from "@/api/axios";
import type { LevelTypeModel, LevelTypeRequest } from "@/model/course.model";

interface BaseApi<T> {
  data: T;
}

interface Pagination {
  empty: boolean;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
}


// Get all level types with pagination and name search
interface PaginatedApi<T> {
  data: T;
  pagination: Pagination;
}

export const getAllLevelTypes = async (
  page: number = 0,
  size: number = 10,
  name?: string,
) => {
  return await api.get<PaginatedApi<LevelTypeModel[]>>(
    "/level-type",
    {
      params: {
        page,
        size,
        name,
      },
    },
  );
};

// Get level type by ID
export const getLevelTypeById = async (
  id: number,
): Promise<LevelTypeModel> => {
  const response = await api.get<BaseApi<LevelTypeModel>>(
    `/level-type/${id}`,
  );

  return response.data.data;
};

// Create level type
export const createLevelType = async (
  request: LevelTypeRequest,
): Promise<LevelTypeModel> => {
  const response = await api.post<BaseApi<LevelTypeModel>>(
    "/level-type",
    request,
  );

  return response.data.data;
};

export const updateLevelType = async (
  id: number,
  request: LevelTypeRequest,
): Promise<LevelTypeModel> => {
  const response = await api.put<BaseApi<LevelTypeModel>>(
    `/level-type/${id}`,
    request,
  );

  return response.data.data;
};

// Delete level type
export const deleteLevelType = async (id: number): Promise<void> => {
  await api.delete(`/level-type/${id}`);
};
