import api from "@/api/axios";
import type {
  PermissionModel,
  PermissionRequest,
} from "@/model/permission.model";

interface BaseApi<T> {
  data: T;
}

// Get all permissions
export const getAllPermissions = async (): Promise<PermissionModel[]> => {
  const response = await api.get<BaseApi<PermissionModel[]>>(
    "/permissions",
  );

  return response.data.data;
};

// Get permission by ID
export const getPermissionById = async (
  id: number,
): Promise<PermissionModel> => {
  const response = await api.get<BaseApi<PermissionModel>>(
    `/permissions/${id}`,
  );

  return response.data.data;
};

// Create permission
export const createPermission = async (
  request: PermissionRequest,
): Promise<PermissionModel> => {
  const response = await api.post<BaseApi<PermissionModel>>(
    "/permissions",
    request,
  );

  return response.data.data;
};

// Update permission
export const updatePermission = async (
  id: number,
  request: PermissionRequest,
): Promise<PermissionModel> => {
  const response = await api.put<BaseApi<PermissionModel>>(
    `/permissions/${id}`,
    request,
  );

  return response.data.data;
};

// Delete permission
export const deletePermission = async (id: number): Promise<void> => {
  await api.delete(`/permissions/${id}`);
};