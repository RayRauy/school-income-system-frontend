
import api from "@/api/axios";
import type { TeacherModel
  
 } from "@/model/teacher.model";

interface BaseApi<T> {
  data: T;
}

export interface TeacherRequest {
  name: string;
  gender: string;
  dateOfBirth: string;
  phone: string;
  address: string;
  status: boolean;
}

export interface TeacherStatusRequest {
  status: boolean;
}

// Get all teachers
export const getAllTeachers = async (): Promise<TeacherModel[]> => {
  const response = await api.get<BaseApi<TeacherModel[]>>("/teacher/all");
  return response.data.data;
};

// Get teacher by ID
export const getTeacherById = async (
  id: number,
): Promise<TeacherModel> => {
  const response = await api.get<BaseApi<TeacherModel>>(`/teacher/${id}`);
  return response.data.data;
};

// Create teacher
export const createTeacher = async (
  request: TeacherRequest,
): Promise<TeacherModel> => {
  const response = await api.post<BaseApi<TeacherModel>>(
    "/teacher",
    request,
  );
  return response.data.data;
};

// Update teacher
export const updateTeacher = async (
  id: number,
  request: TeacherRequest,
): Promise<TeacherModel> => {
  const response = await api.put<BaseApi<TeacherModel>>(
    `/teacher/${id}`,
    request,
  );
  return response.data.data;
};

// Delete teacher
export const deleteTeacher = async (id: number): Promise<void> => {
  await api.delete(`/teacher/${id}`);
};

// Change teacher status
export const updateTeacherStatus = async (
  id: number,
  request: TeacherStatusRequest,
): Promise<TeacherModel> => {
  const response = await api.patch<BaseApi<TeacherModel>>(
    `/teacher/${id}`,
    request,
  );
  return response.data.data;
};

// Restore teacher
export const restoreTeacher = async (
  id: number,
): Promise<TeacherModel> => {
  const response = await api.patch<BaseApi<TeacherModel>>(
    `/teacher/${id}/restore`,
  );
  return response.data.data;
};
