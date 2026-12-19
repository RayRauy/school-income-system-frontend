export interface TeacherModel {
  id: number;
  name: string;
  gender: string;
  dateOfBirth: string;
  phone: string;
  address: string;
  status: boolean;
}
export interface AssignTeacherRequest {
  teacherId: number;
}
