
import api from "./axios";
import type { ApiResponse, ApiPaginatedResponse } from "@/model/api-response.model";
import type { Role, RoleFormData } from "@/model/role.model";

export async function getRoles(
  page = 0,
  size = 10,
  name?: string,
): Promise<ApiPaginatedResponse<Role>> {
  const response = await api.get<ApiPaginatedResponse<Role>>(
    "/role/pagination",
    {
      params: {
        page,
        size,
        name: name?.trim() || undefined,
      },
    },
  );

  return response.data;
}

export async function getAllRoles(): Promise<Role[]> {
  const response = await api.get<ApiResponse<Role[]>>("/role");
  return response.data.data ?? [];
}

export async function getRoleById(id: number): Promise<Role> {
  const response = await api.get<ApiResponse<Role>>(`/role/${id}`);
  return response.data.data;
}

export async function createRole(data: RoleFormData): Promise<Role> {
  const response = await api.post<ApiResponse<Role>>("/role/create", {
    name: data.name.trim(),
    description: data.description.trim(),
  });

  return response.data.data;
}

export async function updateRole(
  id: number,
  data: RoleFormData,
): Promise<Role> {
  const response = await api.put<ApiResponse<Role>>(`/role/${id}`, {
    name: data.name.trim(),
    description: data.description.trim(),
  });

  return response.data.data;
}

export async function deleteRole(id: number): Promise<void> {
  await api.delete(`/role/${id}`);
}
