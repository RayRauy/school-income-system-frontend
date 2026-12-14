
export interface StudentEnrollment {
  id: number;
  studentId: number;
  studentNameKh: string;
  studentNameEn: string;
  courseId: number;
  courseName: string;
  enrollmentDate: string;
  status: boolean;
}

export interface StudentEnrollmentRequest {
  studentId: number;
  courseId: number;
  enrollmentDate: string;
  status: boolean;
}
