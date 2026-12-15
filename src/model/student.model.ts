
export interface Student {
  id: number;
  villageId: number | null;
  studentNo: string;
  fullNameKh: string;
  fullNameEn: string;
  birthCertificate: string | null;
  image: string | null;
  gender: string;
  startDate: string | null;
  dateOfBirth: string | null;
  placeOfBirth: string | null;
  currentAddress: string | null;
  status: string;
  note: string | null;
  createdAt: string | null;
  updatedBy: string | null;
}

export interface StudentFilter {
  keyword?: string;
  studentNo?: string;
  fullNameKh?: string;
  fullNameEn?: string;
  gender?: string;
  dateOfBirth?: string;
  currentAddress?: string;
  status?: string;
}

export type StudentRequest = Omit<
  Student,
  "id" | "createdAt" | "updatedBy"
> & {
  manualAddress: boolean;
};

export type StudentCreateRequest = Omit<
  StudentRequest,
  "studentNo"
>;


