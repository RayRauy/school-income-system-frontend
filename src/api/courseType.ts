
import api from "@/api/axios";
import type { CourseTypeModel,CourseTypeRequest } from "@/model/course.model";

interface BaseApi<T> {
  data: T;
}

export const getAllCourseTypes = async (
   page: number = 0,
  size: number = 10,
  name?: string,
) => {
  return await api.get("/course-type", {
    params: {
      page,
      size,
      name,
    },
  });
};


export const getCourseTypeById = async (
  id: number,
): Promise<CourseTypeModel> => {
  const response = await api.get<BaseApi<CourseTypeModel>>(
    `/course-type/${id}`,
  );
  return response.data.data;
};

export const createCourseType = async (
  request: CourseTypeRequest,
): Promise<CourseTypeModel> => {
  const response = await api.post<BaseApi<CourseTypeModel>>(
    "/course-type",
    request,
  );
  return response.data.data;
};

export const updateCourseType = async (
  id: number,
  request: CourseTypeRequest,
): Promise<CourseTypeModel> => {
  const response = await api.put<BaseApi<CourseTypeModel>>(
    `/course-type/${id}`,
    request,
  );
  return response.data.data;
};

export const deleteCourseType = async (id: number): Promise<void> => {
  await api.delete(`/course-type/${id}`);
};