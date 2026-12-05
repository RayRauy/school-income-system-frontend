
import api from "./axios";
import type { ApiResponse, ApiPaginatedResponse } from "@/model/api-response.model";
import type { UserModel, UserFormData } from "@/model/user.model";
import type { Role } from "@/model/role.model";

export interface UserFilterResponse {
  data: UserModel[];
  pagination?: ApiPaginatedResponse<UserModel>["pagination"];
}

export async function getUser(
  page = 0,
  size = 10,
  name?: string,
): Promise<UserFilterResponse> {
  const response = await api.get<ApiPaginatedResponse<UserModel>>("/user", {
    params: {
      page,
      size,
      name: name?.trim() || undefined,
    },
  });

  return response.data;
}

export async function getUserById(id: number): Promise<UserModel> {
  const response = await api.get<ApiResponse<UserModel>>(`/user/${id}`);
  return response.data.data;
}

export async function getRole(): Promise<Role[]> {
  const response = await api.get<ApiResponse<Role[]>>("/role");
  return response.data.data ?? [];
}




export async function createUser(form: UserFormData): Promise<UserModel> {
  // 1. Create the user
  const response = await api.post<ApiResponse<UserModel>>("/user", {
    name: form.name.trim(),
    email: form.email.trim(),
    password: form.password,
    profile: form.profile?.trim() || null,
  });

  const user = response.data.data;
  const userId = user.id;

  // 2. Enable the account
  await api.patch(`/user/${userId}/enable`, {
    enabled: true,
  });

  // 3. Unlock the account
  await api.patch(`/user/${userId}/account-lock`, {
    accountNotLocked: true,
  });

  // 4. Make the account non-expired
  await api.patch(`/user/${userId}/account-expiry`, {
    accountNotExpired: true,
  });

  // 5. Make the credentials non-expired
  await api.patch(`/user/${userId}/credentials-expiry`, {
    credentialsNotExpired: true,
  });

  // 6. Assign the selected roles
  if (form.roleId.length > 0) {
    await api.patch(`/user/${userId}/role`, {
      roleId: form.roleId,
    });
  }

  // 7. Return the created user
  return user;
}




export async function updateUser(
  id: number,
  form: UserFormData,
): Promise<void> {
  await api.put(`/user/${id}`, {
    name: form.name.trim(),
    email: form.email.trim(),
    ...(form.password?.trim()
      ? { password: form.password }
      : {}),
    profile: form.profile?.trim() || null,
  });

  // Replace all selected roles in one request.
  await api.patch(`/user/${id}/role`, {
    roleId: form.roleId,
  });
}

export async function deleteUser(id: number): Promise<void> {
  await api.delete(`/user/${id}`);
}

export async function uploadProfileImage(
  userId: number,
  file: File,
): Promise<UserModel> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post<ApiResponse<UserModel>>(
    `/user/${userId}/profile-image`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return response.data.data;
}
