/**
 * @fileoverview Global TypeScript type definitions for HealPoint.
 * All shared interfaces and enums are defined here.
 */

/** User roles within the HealPoint system */
export enum UserRole {
  PATIENT = 'patient',
  DOCTOR = 'doctor',
  ADMIN = 'admin',
}

/** Appointment status values */
export enum AppointmentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

/**
 * Base user profile stored in Firestore `users` collection.
 */
export interface UserProfile {
  /** Firebase Auth UID */
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  photoURL?: string;
  createdAt: string; // ISO date string
  updatedAt: string;
}

/**
 * Doctor profile extending UserProfile with medical-specific fields.
 */
export interface DoctorProfile extends UserProfile {
  role: UserRole.DOCTOR;
  specialization: string;
  qualifications: string[];
  experienceYears: number;
  hospital: string;
  consultationFee: number;
  /** Available time slots per weekday, e.g. { "Monday": ["09:00","10:00"] } */
  availableSlots: Record<string, string[]>;
  rating: number;
  totalReviews: number;
}

/**
 * Patient profile extending UserProfile with health-specific fields.
 */
export interface PatientProfile extends UserProfile {
  role: UserRole.PATIENT;
  dateOfBirth: string; // ISO date string
  bloodGroup?: string;
  allergies?: string[];
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
}

/**
 * Appointment document stored in Firestore `appointments` collection.
 */
export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialization: string;
  date: string; // ISO date string (YYYY-MM-DD)
  timeSlot: string; // e.g. "10:00"
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Medical record document stored in Firestore `medical_records` collection.
 */
export interface MedicalRecord {
  id: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  title: string;
  description?: string;
  fileUrl: string;
  fileType: 'pdf' | 'image';
  appointmentId?: string;
  uploadedAt: string;
}

/**
 * Payload for creating a new appointment.
 */
export interface BookAppointmentPayload {
  doctorId: string;
  date: string;
  timeSlot: string;
  notes?: string;
}

/**
 * Filter options for doctor search.
 */
export interface DoctorSearchFilters {
  specialization?: string;
  name?: string;
  maxFee?: number;
}
