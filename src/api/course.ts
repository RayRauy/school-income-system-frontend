
import api from "@/api/axios";
import type {
  CourseModel,
  CourseRequest,
  CourseStatusRequest,
  AssignTeacherRequest,
} from "@/model/course.model";

interface BaseApi<T> {
  data: T;
}

// export const getAllCourses = async (): Promise<CourseModel[]> => {
//   const response = await api.get<BaseApi<CourseModel[]>>("/course");
//   return response.data.data;
// };

// export const getAllCourses = async (): Promise<CourseModel[]> => {
//   const response = await api.get<BaseApi<CourseModel[]>>("/course");

//   console.log("Full API response:", response.data);

//   return response.data.data;
// };
export const getAllCourses = async (): Promise<CourseModel[]> => {
  const response = await api.get<BaseApi<CourseModel[]>>("/course");

  console.log("Course API data:", response.data.data);
  console.log("Is array:", Array.isArray(response.data.data));

  return response.data.data;
};

export const getCourseById = async (id: number): Promise<CourseModel> => {
  const response = await api.get<BaseApi<CourseModel>>(`/course/${id}`);
  return response.data.data;
};

export const createCourse = async (
  request: CourseRequest,
): Promise<CourseModel> => {
  const response = await api.post<BaseApi<CourseModel>>("/course", request);
  return response.data.data;
};

export const updateCourse = async (
  id: number,
  request: CourseRequest,
): Promise<CourseModel> => {
  const response = await api.put<BaseApi<CourseModel>>(
    `/course/${id}`,
    request,
  );
  return response.data.data;
};

export const deleteCourse = async (id: number): Promise<void> => {
  await api.delete(`/course/${id}`);
};

export const updateCourseStatus = async (
  id: number,
  request: CourseStatusRequest,
): Promise<CourseModel> => {
  const response = await api.patch<BaseApi<CourseModel>>(
    `/course/${id}`,
    request,
  );
  return response.data.data;
};

export const assignTeacher = async (
  id: number,
  request: AssignTeacherRequest,
): Promise<CourseModel> => {
  const response = await api.patch<BaseApi<CourseModel>>(
    `/course/${id}/assign-teacher`,
    request,
  );
  return response.data.data;
};

export const unassignTeacher = async (
  id: number,
  request: AssignTeacherRequest,
): Promise<CourseModel> => {
  const response = await api.patch<BaseApi<CourseModel>>(
    `/course/${id}/unassign-teacher`,
    request,
  );
  return response.data.data;
};

export const restoreCourse = async (id: number): Promise<CourseModel> => {
  const response = await api.patch<BaseApi<CourseModel>>(
    `/course/${id}/restore`,
  );
  return response.data.data;
};
