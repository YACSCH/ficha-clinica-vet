export type Role = "vet" | "owner"

export interface PetFormData {
  name: string
  species: string
  breed?: string
  birthDate?: string
  weight?: number
  color?: string
}

export interface AppointmentFormData {
  date: string
  time: string
  reason: string
  petId: string
  vetId?: string
  notes?: string
}

export interface ClinicalRecordFormData {
  reason: string
  diagnosis?: string
  treatment?: string
  notes?: string
  petId: string
}

export interface VaccinationFormData {
  name: string
  date: string
  nextDoseDate?: string
  notes?: string
  petId: string
}

export type PetWithOwner = {
  id: string
  name: string
  species: string
  breed: string | null
  birthDate: Date | null
  weight: number | null
  color: string | null
  ownerId: string
  owner: { id: string; name: string; email: string }
  createdAt: Date
  _count?: {
    appointments: number
    clinicalRecords: number
    vaccinations: number
  }
}
