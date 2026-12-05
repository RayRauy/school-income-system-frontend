
import type { ApiPaginatedResponse } from "./api-response.model";

export interface Role {
  id: number;
  name: string;
  description: string | null;
  systemRole?: boolean;
}

export interface RoleFormData {
  name: string;
  description: string;
}

export type RoleResponse = ApiPaginatedResponse<Role>;
