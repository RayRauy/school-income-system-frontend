export interface Guardian {
  id: number
  guardianTypeId: number
  guardianTypeName: string
  fullName: string
  job: string | null
  phone: string | null
  currentAddress: string | null
}

export interface GuardianFormData {
  guardianTypeId: number
  fullName: string
  job: string
  phone: string
  currentAddress: string
}