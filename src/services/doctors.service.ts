/**
 * @fileoverview Doctor service — Firestore queries for doctor profiles.
 */

import {
  collection,
  getDocs,
  query,
  where,
  doc,
  getDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { UserRole, type DoctorProfile, type DoctorSearchFilters } from '@/types';

const USERS_COLLECTION = 'users';

/**
 * Fetches all doctor profiles from Firestore.
 *
 * @returns Array of DoctorProfile objects
 */
export async function getAllDoctors(): Promise<DoctorProfile[]> {
  const q = query(
    collection(db, USERS_COLLECTION),
    where('role', '==', UserRole.DOCTOR)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as DoctorProfile);
}

/**
 * Fetches doctors filtered by specialization and/or name.
 * Client-side filtering is used for name search since Firestore doesn't support
 * full-text search natively.
 *
 * @param filters - DoctorSearchFilters containing optional specialization and name
 * @returns Filtered array of DoctorProfile objects
 */
export async function searchDoctors(filters: DoctorSearchFilters): Promise<DoctorProfile[]> {
  let q = query(
    collection(db, USERS_COLLECTION),
    where('role', '==', UserRole.DOCTOR)
  );

  if (filters.specialization) {
    q = query(q, where('specialization', '==', filters.specialization));
  }

  const snap = await getDocs(q);
  let doctors = snap.docs.map((d) => d.data() as DoctorProfile);

  // Client-side name filtering
  if (filters.name) {
    const lowerName = filters.name.toLowerCase();
    doctors = doctors.filter((doc) =>
      doc.displayName.toLowerCase().includes(lowerName)
    );
  }

  if (filters.maxFee !== undefined) {
    doctors = doctors.filter((doc) => doc.consultationFee <= (filters.maxFee as number));
  }

  return doctors;
}

/**
 * Fetches a single doctor's profile by their UID.
 *
 * @param doctorId - Firebase Auth UID of the doctor
 * @returns DoctorProfile or null if not found
 */
export async function getDoctorById(doctorId: string): Promise<DoctorProfile | null> {
  const ref = doc(db, USERS_COLLECTION, doctorId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data() as DoctorProfile;
}

/**
 * Returns all unique specializations from the doctors collection.
 *
 * @returns Array of unique specialization strings
 */
export async function getAllSpecializations(): Promise<string[]> {
  const doctors = await getAllDoctors();
  const specializations = doctors.map((d) => d.specialization).filter(Boolean);
  return [...new Set(specializations)].sort();
}
