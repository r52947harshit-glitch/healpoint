/**
 * @fileoverview Appointment service — Firestore CRUD for appointments.
 */

import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  updateDoc,
  serverTimestamp,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  type Appointment,
  type BookAppointmentPayload,
  AppointmentStatus,
} from '@/types';

const APPOINTMENTS_COLLECTION = 'appointments';

/**
 * Books a new appointment for a patient with a doctor.
 * Checks for slot conflicts before creating the document.
 *
 * @param patientId - UID of the patient
 * @param patientName - Display name of the patient
 * @param doctorId - UID of the doctor
 * @param doctorName - Display name of the doctor
 * @param doctorSpecialization - Doctor's specialization string
 * @param payload - Booking details including date and time slot
 * @returns The newly created Appointment document
 * @throws Error if the slot is already booked
 */
export async function bookAppointment(
  patientId: string,
  patientName: string,
  doctorId: string,
  doctorName: string,
  doctorSpecialization: string,
  payload: BookAppointmentPayload
): Promise<Appointment> {
  // Check for existing booking at same slot
  const conflict = await checkSlotConflict(doctorId, payload.date, payload.timeSlot);
  if (conflict) {
    throw new Error(`The slot ${payload.timeSlot} on ${payload.date} is already booked.`);
  }

  const now = new Date().toISOString();
  const newAppointment: Omit<Appointment, 'id'> = {
    patientId,
    patientName,
    doctorId,
    doctorName,
    doctorSpecialization,
    date: payload.date,
    timeSlot: payload.timeSlot,
    status: AppointmentStatus.PENDING,
    notes: payload.notes ?? '',
    createdAt: now,
    updatedAt: now,
  };

  const ref = await addDoc(collection(db, APPOINTMENTS_COLLECTION), {
    ...newAppointment,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return { id: ref.id, ...newAppointment };
}

/**
 * Checks if a doctor's time slot on a given date is already booked.
 *
 * @param doctorId - UID of the doctor
 * @param date - ISO date string (YYYY-MM-DD)
 * @param timeSlot - Time slot string (e.g., '10:00')
 * @returns True if a confirmed/pending appointment exists for that slot
 */
export async function checkSlotConflict(
  doctorId: string,
  date: string,
  timeSlot: string
): Promise<boolean> {
  const q = query(
    collection(db, APPOINTMENTS_COLLECTION),
    where('doctorId', '==', doctorId),
    where('date', '==', date),
    where('timeSlot', '==', timeSlot),
    where('status', 'in', [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED])
  );
  const snap = await getDocs(q);
  return !snap.empty;
}

/**
 * Fetches all appointments for a specific patient.
 *
 * @param patientId - UID of the patient
 * @returns Array of Appointment objects sorted by date descending
 */
export async function getPatientAppointments(patientId: string): Promise<Appointment[]> {
  const q = query(
    collection(db, APPOINTMENTS_COLLECTION),
    where('patientId', '==', patientId),
    orderBy('date', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Appointment));
}

/**
 * Fetches all appointments for a specific doctor.
 *
 * @param doctorId - UID of the doctor
 * @returns Array of Appointment objects sorted by date ascending
 */
export async function getDoctorAppointments(doctorId: string): Promise<Appointment[]> {
  const q = query(
    collection(db, APPOINTMENTS_COLLECTION),
    where('doctorId', '==', doctorId),
    orderBy('date', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Appointment));
}

/**
 * Subscribes to real-time appointment updates for a patient.
 *
 * @param patientId - UID of the patient
 * @param callback - Called with latest appointments array on each update
 * @returns Unsubscribe function to clean up the listener
 */
export function subscribeToPatientAppointments(
  patientId: string,
  callback: (appointments: Appointment[]) => void
): Unsubscribe {
  const q = query(
    collection(db, APPOINTMENTS_COLLECTION),
    where('patientId', '==', patientId),
    orderBy('date', 'desc')
  );
  return onSnapshot(q, (snap) => {
    const appointments = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Appointment));
    callback(appointments);
  });
}

/**
 * Updates the status of an appointment.
 *
 * @param appointmentId - Firestore document ID
 * @param status - New AppointmentStatus value
 */
export async function updateAppointmentStatus(
  appointmentId: string,
  status: AppointmentStatus
): Promise<void> {
  const ref = doc(db, APPOINTMENTS_COLLECTION, appointmentId);
  await updateDoc(ref, { status, updatedAt: serverTimestamp() });
}

/**
 * Fetches a single appointment by ID.
 *
 * @param appointmentId - Firestore document ID
 * @returns Appointment object or null if not found
 */
export async function getAppointmentById(appointmentId: string): Promise<Appointment | null> {
  const ref = doc(db, APPOINTMENTS_COLLECTION, appointmentId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Appointment;
}
