
import api from "@/api/axios";
import type { ApiResponse } from "@/model/api-response.model";
import type {
  StudentEnrollment,
  StudentEnrollmentRequest,
} from "@/model/student-enrollment.model";

// Get All Student Enrollments
export const getAllStudentEnrollments = async (): Promise<
  StudentEnrollment[]
> => {
  const response = await api.get<ApiResponse<StudentEnrollment[]>>(
    "/student-enrollment",
  );

  return response.data.data;
};

// Get Student Enrollment By ID
export const getStudentEnrollmentById = async (
  id: number,
): Promise<StudentEnrollment> => {
  const response = await api.get<ApiResponse<StudentEnrollment>>(
    `/student-enrollment/${id}`,
  );

  return response.data.data;
};

// Create Student Enrollment
export const createStudentEnrollment = async (
  request: StudentEnrollmentRequest,
): Promise<StudentEnrollment> => {
  const response = await api.post<ApiResponse<StudentEnrollment>>(
    "/student-enrollment",
    request,
  );

  return response.data.data;
};

// Update Student Enrollment
export const updateStudentEnrollment = async (
  id: number,
  request: StudentEnrollmentRequest,
): Promise<StudentEnrollment> => {
  const response = await api.put<ApiResponse<StudentEnrollment>>(
    `/student-enrollment/${id}`,
    request,
  );

  return response.data.data;
};

// Delete Student Enrollment
export const deleteStudentEnrollment = async (
  id: number,
): Promise<void> => {
  await api.delete(`/student-enrollment/${id}`);
};
