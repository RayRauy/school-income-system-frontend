import type { ApiPaginatedResponse } from "./api-response.model";
export interface UserModel {
    id: number;
    name: string;
    email: string;
    enabled: boolean;
    activeTokenId: string;
    profile:string;
    profileUrl:string;
    roles: string[]
}

export interface UserFormData {
  name: string;
  email: string;
  password?: string;
  profile?: string;
  roleId: number[];
}
export type UserResponse = ApiPaginatedResponse<UserModel>;