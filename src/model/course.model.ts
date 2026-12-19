import type { TeacherModel } from "./teacher.model";


export interface LevelTypeModel {
  id: number;
  name: string;
}

export interface LevelTypeRequest {
  name: string;
}
export interface CourseTypeModel {
  id: number;
  name: string;
}

export interface CourseTypeRequest {
  name: string;
}


export interface CourseModel {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  duration: number;
  tuitionFee: number;
  status: boolean;
  levelTypeId: number;
  levelTypeName: string;
  courseTypeId: number;
  courseTypeName: string;
  teachers: TeacherModel[];
}

export interface CourseRequest {
  name: string;
  startTime: string;
  endTime: string;
  tuitionFee: number;
  levelTypeId: number;
  courseTypeId: number;
}

export interface CourseStatusRequest {
  status: boolean;
}

