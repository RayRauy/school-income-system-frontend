import api from "./axios";
import type { ApiResponse } from "@/model/api-response.model";

export interface Address {
  id: number;
  nameKh: string;
}

export async function getProvinces(): Promise<Address[]> {
  const response = await api.get<ApiResponse<Address[]>>(
    "/address/provinces",
  );
  return response.data.data;
}

export async function getDistricts(
  provinceId: number,
): Promise<Address[]> {
  const response = await api.get<ApiResponse<Address[]>>(
    `/address/districts/${provinceId}`,
  );
  return response.data.data;
}

export async function getCommunes(
  districtId: number,
): Promise<Address[]> {
  const response = await api.get<ApiResponse<Address[]>>(
    `/address/communes/${districtId}`,
  );
  return response.data.data;
}

export async function getVillages(
  communeId: number,
): Promise<Address[]> {
  const response = await api.get<ApiResponse<Address[]>>(
    `/address/villages/${communeId}`,
  );
  return response.data.data;
}