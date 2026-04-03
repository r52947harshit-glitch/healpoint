'use client';

/**
 * @fileoverview useAppointments hook — manages patient appointments with real-time updates.
 */

import { useEffect, useState, useCallback } from 'react';
import {
  subscribeToPatientAppointments,
  bookAppointment,
  updateAppointmentStatus,
} from '@/services/appointments.service';
import { type Appointment, type BookAppointmentPayload, AppointmentStatus } from '@/types';
import { useAuth } from '@/contexts/AuthContext';

interface UseAppointmentsReturn {
  appointments: Appointment[];
  loading: boolean;
  error: string | null;
  book: (
    doctorId: string,
    doctorName: string,
    doctorSpecialization: string,
    payload: BookAppointmentPayload
  ) => Promise<Appointment>;
  cancel: (appointmentId: string) => Promise<void>;
}

/**
 * Hook to manage a patient's appointments.
 * Sets up a real-time Firestore subscription and exposes booking/cancellation methods.
 *
 * @returns Appointments list, loading state, error state, and action functions
 */
export function useAppointments(): UseAppointmentsReturn {
  const { firebaseUser, userProfile } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!firebaseUser) {
      setAppointments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToPatientAppointments(firebaseUser.uid, (data) => {
      setAppointments(data);
      setLoading(false);
    });

    return unsubscribe;
  }, [firebaseUser]);

  /**
   * Books a new appointment for the logged-in patient.
   */
  const book = useCallback(
    async (
      doctorId: string,
      doctorName: string,
      doctorSpecialization: string,
      payload: BookAppointmentPayload
    ): Promise<Appointment> => {
      if (!firebaseUser || !userProfile) throw new Error('Not authenticated');
      setError(null);
      try {
        return await bookAppointment(
          firebaseUser.uid,
          userProfile.displayName,
          doctorId,
          doctorName,
          doctorSpecialization,
          payload
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Booking failed';
        setError(message);
        throw err;
      }
    },
    [firebaseUser, userProfile]
  );

  /**
   * Cancels an appointment by setting its status to CANCELLED.
   */
  const cancel = useCallback(async (appointmentId: string): Promise<void> => {
    setError(null);
    try {
      await updateAppointmentStatus(appointmentId, AppointmentStatus.CANCELLED);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Cancellation failed';
      setError(message);
      throw err;
    }
  }, []);

  return { appointments, loading, error, book, cancel };
}
