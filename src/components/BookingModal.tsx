'use client';

/**
 * @fileoverview BookingModal — the core patient appointment booking flow.
 * Includes date selection, time slot picker, notes, and Firestore write.
 * Fully keyboard navigable and WCAG 2.1 AA compliant.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAppointments } from '@/hooks/useAppointments';
import { checkSlotConflict } from '@/services/appointments.service';
import { type DoctorProfile } from '@/types';
import {
  getAvailableBookingDates,
  getFriendlyDateLabel,
  formatTimeSlot,
  getInitials,
  formatDate,
} from '@/lib/utils';
import {
  X,
  Calendar,
  Clock,
  CheckCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface BookingModalProps {
  /** The doctor to book with */
  doctor: DoctorProfile;
  /** Called when the modal should close */
  onClose: () => void;
}

type Step = 'date' | 'time' | 'confirm' | 'success';

// Default time slots if doctor hasn't configured specific ones
const DEFAULT_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
];

/**
 * Booking modal component for patient appointment scheduling.
 * Uses a multi-step flow: date → time slot → confirm → success.
 *
 * @param doctor - The DoctorProfile to book with
 * @param onClose - Callback to close the modal
 */
export default function BookingModal({ doctor, onClose }: BookingModalProps) {
  const { book } = useAppointments();

  const [step, setStep] = useState<Step>('date');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const dates = getAvailableBookingDates(14);

  // Focus the modal on mount for accessibility
  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  // Trap focus within modal (WCAG 2.1 - 2.1.2 No Keyboard Trap)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !modalRef.current) return;

      const focusable = modalRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last?.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Load conflicted slots when date changes
  useEffect(() => {
    if (!selectedDate) return;
    const load = async () => {
      setLoadingSlots(true);
      setBookedSlots([]);
      const slots = availableSlotsForDate(selectedDate);
      const results = await Promise.all(
        slots.map(async (slot) => {
          const conflict = await checkSlotConflict(doctor.uid, selectedDate, slot);
          return conflict ? slot : null;
        })
      );
      setBookedSlots(results.filter(Boolean) as string[]);
      setLoadingSlots(false);
    };
    load();
  }, [selectedDate, doctor.uid]);

  /**
   * Returns the available time slots for a given date.
   * Uses doctor's configured slots if available, otherwise defaults.
   *
   * @param date - ISO date string
   * @returns Array of time slot strings
   */
  const availableSlotsForDate = useCallback((date: string): string[] => {
    const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'long' });
    return doctor.availableSlots?.[dayName] ?? DEFAULT_SLOTS;
  }, [doctor.availableSlots]);

  /**
   * Submits the appointment booking to Firestore.
   */
  const handleConfirmBooking = async () => {
    setError('');
    setSubmitting(true);
    try {
      await book(doctor.uid, doctor.displayName, doctor.specialization, {
        doctorId: doctor.uid,
        date: selectedDate,
        timeSlot: selectedSlot,
        notes,
      });
      setStep('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const slots = availableSlotsForDate(selectedDate);

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      aria-describedby="booking-modal-desc"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal" ref={modalRef}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <h2 id="booking-modal-title" className="modal-title">
              {step === 'success' ? 'Appointment Booked!' : 'Book Appointment'}
            </h2>
            <p id="booking-modal-desc" style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: '0.125rem' }}>
              {step !== 'success' && `Dr. ${doctor.displayName} · ${doctor.specialization}`}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="btn btn-ghost btn-sm"
            aria-label="Close booking modal"
            type="button"
            style={{ padding: '0.375rem' }}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          {/* Step Indicator */}
          {step !== 'success' && (
            <div
              style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}
              role="list"
              aria-label="Booking progress"
            >
              {(['date', 'time', 'confirm'] as const).map((s, i) => {
                const stepNum = { date: 0, time: 1, confirm: 2 };
                const currentNum = stepNum[step] ?? 0;
                return (
                  <div key={s} role="listitem" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                    <div
                      style={{
                        width: 28, height: 28, borderRadius: '50%',
                        background: stepNum[s] <= currentNum ? 'var(--color-accent)' : 'var(--color-surface-3)',
                        color: stepNum[s] <= currentNum ? '#fff' : 'var(--color-text-muted)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.75rem', fontWeight: 700, flexShrink: 0,
                        transition: 'all 0.25s ease',
                      }}
                      aria-current={step === s ? 'step' : undefined}
                    >
                      {i + 1}
                    </div>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: stepNum[s] <= currentNum ? 'var(--color-text-primary)' : 'var(--color-text-muted)', textTransform: 'capitalize' }}>
                      {s}
                    </span>
                    {i < 2 && <div style={{ flex: 1, height: 1, background: 'var(--color-surface-3)' }} aria-hidden="true" />}
                  </div>
                );
              })}
            </div>
          )}

          {/* STEP: Date selection */}
          {step === 'date' && (
            <section aria-label="Select appointment date">
              <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={16} color="var(--color-accent)" aria-hidden="true" />
                Choose a date
              </h3>
              <div className="date-tabs" role="listbox" aria-label="Available appointment dates">
                {dates.map((date) => {
                  const d = new Date(date);
                  const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
                  const dayNum = d.getDate();
                  return (
                    <button
                      key={date}
                      role="option"
                      aria-selected={selectedDate === date}
                      className={`date-tab ${selectedDate === date ? 'active' : ''}`}
                      onClick={() => setSelectedDate(date)}
                      type="button"
                      aria-label={`${dayName} ${formatDate(date, 'MMMM d')}`}
                    >
                      <div className="date-tab-day">{dayName}</div>
                      <div className="date-tab-num">{dayNum}</div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* STEP: Time slot selection */}
          {step === 'time' && (
            <section aria-label="Select appointment time">
              <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
                <Calendar size={14} style={{ display: 'inline', marginRight: '0.375rem' }} aria-hidden="true" />
                {getFriendlyDateLabel(selectedDate)} — {formatDate(selectedDate, 'EEEE, MMMM d')}
              </p>
              <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={16} color="var(--color-accent)" aria-hidden="true" />
                Choose a time slot
              </h3>
              {loadingSlots ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--color-text-muted)' }} role="status" aria-label="Loading available slots">
                  <div className="spinner" aria-hidden="true" />
                  <span>Checking availability…</span>
                </div>
              ) : (
                <div
                  className="slot-grid"
                  role="listbox"
                  aria-label="Available time slots"
                >
                  {slots.map((slot) => {
                    const booked = bookedSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        role="option"
                        aria-selected={selectedSlot === slot}
                        aria-disabled={booked}
                        disabled={booked}
                        className={`slot-btn ${selectedSlot === slot ? 'selected' : ''}`}
                        onClick={() => setSelectedSlot(slot)}
                        type="button"
                        aria-label={booked ? `${formatTimeSlot(slot)} — unavailable` : formatTimeSlot(slot)}
                      >
                        {formatTimeSlot(slot)}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* STEP: Confirm */}
          {step === 'confirm' && (
            <section aria-label="Confirm your appointment">
              <div style={{ background: 'var(--color-surface-2)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div className="doctor-avatar" style={{ width: 44, height: 44, fontSize: '1rem', background: 'var(--color-primary)' }}>
                    {getInitials(doctor.displayName)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700 }}>Dr. {doctor.displayName}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{doctor.specialization}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9375rem' }}>
                    <Calendar size={16} color="var(--color-accent)" aria-hidden="true" />
                    <span>{formatDate(selectedDate, 'EEEE, MMMM d, yyyy')}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9375rem' }}>
                    <Clock size={16} color="var(--color-accent)" aria-hidden="true" />
                    <span>{formatTimeSlot(selectedSlot)}</span>
                  </div>
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="booking-notes" className="input-label">Notes for Doctor <span style={{ color: 'var(--color-text-muted)', fontWeight: 400 }}>(optional)</span></label>
                <textarea
                  id="booking-notes"
                  className="input"
                  rows={3}
                  placeholder="Describe your symptoms or reason for visit…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  aria-label="Optional notes for the doctor"
                  style={{ resize: 'vertical', fontFamily: 'inherit' }}
                />
              </div>

              {error && (
                <div role="alert" aria-live="assertive" style={{ color: 'var(--color-error)', fontSize: '0.875rem', marginTop: '0.75rem', background: '#FEF2F2', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
                  {error}
                </div>
              )}
            </section>
          )}

          {/* STEP: Success */}
          {step === 'success' && (
            <section aria-live="polite" aria-label="Booking confirmation" style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#ECFDF5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', animation: 'pulse-glow 2s infinite' }}>
                <CheckCircle size={36} color="var(--color-success)" aria-hidden="true" />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--color-text-primary)' }}>
                Booking Confirmed!
              </h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9375rem', lineHeight: 1.6 }}>
                Your appointment with <strong>Dr. {doctor.displayName}</strong> on&nbsp;
                <strong>{formatDate(selectedDate, 'MMMM d, yyyy')}</strong> at&nbsp;
                <strong>{formatTimeSlot(selectedSlot)}</strong> has been requested.
              </p>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginTop: '0.75rem' }}>
                The doctor will confirm your appointment shortly.
              </p>
              <button className="btn btn-accent" style={{ marginTop: '1.5rem' }} onClick={onClose} aria-label="Close and return to doctor list">
                Done
              </button>
            </section>
          )}
        </div>

        {/* Footer Navigation */}
        {step !== 'success' && (
          <div className="modal-footer">
            {step !== 'date' ? (
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setStep(step === 'confirm' ? 'time' : 'date')}
                type="button"
                aria-label="Go back to previous step"
              >
                <ChevronLeft size={16} aria-hidden="true" /> Back
              </button>
            ) : (
              <button className="btn btn-ghost btn-sm" onClick={onClose} type="button" aria-label="Cancel booking">
                Cancel
              </button>
            )}

            {step === 'date' && (
              <button
                className="btn btn-accent"
                disabled={!selectedDate}
                onClick={() => setStep('time')}
                type="button"
                aria-label="Continue to time slot selection"
              >
                Continue <ChevronRight size={16} aria-hidden="true" />
              </button>
            )}

            {step === 'time' && (
              <button
                className="btn btn-accent"
                disabled={!selectedSlot || loadingSlots}
                onClick={() => setStep('confirm')}
                type="button"
                aria-label="Continue to confirm booking"
              >
                Continue <ChevronRight size={16} aria-hidden="true" />
              </button>
            )}

            {step === 'confirm' && (
              <button
                className="btn btn-accent"
                disabled={submitting}
                onClick={handleConfirmBooking}
                type="button"
                aria-label="Confirm and book appointment"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} style={{ animation: 'spin 0.7s linear infinite' }} aria-hidden="true" />
                    Booking…
                  </>
                ) : (
                  'Confirm Booking'
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
