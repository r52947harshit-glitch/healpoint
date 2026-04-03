/**
 * @fileoverview Unit tests for the appointment booking algorithm.
 * Covers: checkSlotConflict logic via service function (mocked Firestore).
 */

import { bookAppointment, checkSlotConflict } from '@/services/appointments.service';
import { AppointmentStatus } from '@/types';

// Mock firebase/firestore
jest.mock('firebase/firestore', () => ({
  collection: jest.fn(),
  doc: jest.fn(),
  addDoc: jest.fn(),
  getDoc: jest.fn(),
  getDocs: jest.fn(),
  query: jest.fn(),
  where: jest.fn(),
  orderBy: jest.fn(),
  updateDoc: jest.fn(),
  serverTimestamp: jest.fn(() => new Date().toISOString()),
  onSnapshot: jest.fn(),
}));

// Mock firebase lib
jest.mock('@/lib/firebase', () => ({
  db: {},
  auth: {},
}));

const { getDocs, addDoc, query, where, collection } = require('firebase/firestore');

describe('checkSlotConflict()', () => {
  it('returns true when a conflicting appointment exists', async () => {
    getDocs.mockResolvedValueOnce({ empty: false, docs: [{ id: 'appt1' }] });
    const result = await checkSlotConflict('doctor123', '2025-04-15', '10:00');
    expect(result).toBe(true);
  });

  it('returns false when no conflicting appointment exists', async () => {
    getDocs.mockResolvedValueOnce({ empty: true, docs: [] });
    const result = await checkSlotConflict('doctor123', '2025-04-15', '10:00');
    expect(result).toBe(false);
  });
});

describe('bookAppointment()', () => {
  const baseArgs = {
    patientId: 'patient1',
    patientName: 'Alice Johnson',
    doctorId: 'doctor1',
    doctorName: 'Bob Smith',
    doctorSpecialization: 'Cardiology',
    payload: { doctorId: 'doctor1', date: '2025-04-20', timeSlot: '09:00', notes: 'Chest pain follow-up' },
  };

  it('creates an appointment when slot is free', async () => {
    // No conflict
    getDocs.mockResolvedValueOnce({ empty: true, docs: [] });
    addDoc.mockResolvedValueOnce({ id: 'new-appt-id' });

    const appt = await bookAppointment(
      baseArgs.patientId,
      baseArgs.patientName,
      baseArgs.doctorId,
      baseArgs.doctorName,
      baseArgs.doctorSpecialization,
      baseArgs.payload
    );

    expect(appt.id).toBe('new-appt-id');
    expect(appt.status).toBe(AppointmentStatus.PENDING);
    expect(appt.doctorId).toBe('doctor1');
    expect(appt.timeSlot).toBe('09:00');
  });

  it('throws an error when the slot is already booked', async () => {
    // Slot is taken
    getDocs.mockResolvedValueOnce({ empty: false, docs: [{ id: 'existing' }] });

    await expect(
      bookAppointment(
        baseArgs.patientId,
        baseArgs.patientName,
        baseArgs.doctorId,
        baseArgs.doctorName,
        baseArgs.doctorSpecialization,
        baseArgs.payload
      )
    ).rejects.toThrow(/already booked/i);
  });

  it('sets notes correctly when provided', async () => {
    getDocs.mockResolvedValueOnce({ empty: true, docs: [] });
    addDoc.mockResolvedValueOnce({ id: 'appt-with-notes' });

    const appt = await bookAppointment(
      baseArgs.patientId,
      baseArgs.patientName,
      baseArgs.doctorId,
      baseArgs.doctorName,
      baseArgs.doctorSpecialization,
      { ...baseArgs.payload, notes: 'My notes' }
    );

    expect(appt.notes).toBe('My notes');
  });

  it('defaults notes to empty string when not provided', async () => {
    getDocs.mockResolvedValueOnce({ empty: true, docs: [] });
    addDoc.mockResolvedValueOnce({ id: 'appt-no-notes' });

    const appt = await bookAppointment(
      baseArgs.patientId,
      baseArgs.patientName,
      baseArgs.doctorId,
      baseArgs.doctorName,
      baseArgs.doctorSpecialization,
      { doctorId: 'doctor1', date: '2025-04-20', timeSlot: '09:00' }
    );

    expect(appt.notes).toBe('');
  });
});
