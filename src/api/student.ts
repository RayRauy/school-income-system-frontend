
import api from "./axios";
import type {
  ApiPaginatedResponse,
  ApiResponse,
} from "@/model/api-response.model";

import type {
  Student,
  StudentFilter,
  StudentRequest,
  StudentCreateRequest,
} from "@/model/student.model";

// Get all students
export async function getStudents(
  page = 0,
  size = 10,
  filters: StudentFilter = {},
): Promise<ApiPaginatedResponse<Student>> {
  const response = await api.get<ApiPaginatedResponse<Student>>(
    "/student",
    {
      params: {
        page,
        size,
        keyword: filters.keyword?.trim() || undefined,
        gender: filters.gender || undefined,
        dateOfBirth: filters.dateOfBirth || undefined,
        currentAddress: filters.currentAddress?.trim() || undefined,
        status: filters.status || undefined,
      },
    },
  );

  return response.data;
}

// Get student by ID
export async function getStudentById(id: number): Promise<Student> {
  const response = await api.get<ApiResponse<Student>>(`/student/${id}`);
  return response.data.data;
}

// Create a new student
export async function createStudent(
  request: StudentCreateRequest,
): Promise<Student> {
  const response = await api.post<ApiResponse<Student>>(
    "/student",
    request,
  );

  return response.data.data;
}

// Update existing student
export async function updateStudent(
  id: number,
  request: StudentRequest,
): Promise<Student> {
  const response = await api.put<ApiResponse<Student>>(
    `/student/${id}`,
    request,
  );

  return response.data.data;
}

// Upload student image
export async function uploadStudentImage(
  id: number,
  file: File,
): Promise<Student> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post<ApiResponse<Student>>(
    `/student/${id}/image`,
    formData,
  );

  return response.data.data;
}

// Upload birth certificate image
export async function uploadBirthCertificateImage(
  id: number,
  file: File,
): Promise<Student> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post<ApiResponse<Student>>(
    `/student/${id}/certificate-image`,
    formData,
  );

  return response.data.data;
}

// Delete student
export async function deleteStudent(id: number): Promise<void> {
  await api.delete(`/student/${id}`);
}
