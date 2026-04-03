'use client';

/**
 * @fileoverview Patient appointments page — lists all appointments with status and cancel action.
 */

import React, { useState } from 'react';
import { useAppointments } from '@/hooks/useAppointments';
import { AppointmentStatus, type Appointment } from '@/types';
import { getFriendlyDateLabel, formatTimeSlot, formatDate } from '@/lib/utils';
import { Calendar, Clock, X, Loader2, AlertCircle } from 'lucide-react';

const STATUS_BADGE: Record<AppointmentStatus, string> = {
  [AppointmentStatus.PENDING]: 'badge-warning',
  [AppointmentStatus.CONFIRMED]: 'badge-success',
  [AppointmentStatus.CANCELLED]: 'badge-error',
  [AppointmentStatus.COMPLETED]: 'badge-muted',
};

/**
 * Patient appointments list page.
 */
export default function AppointmentsPage() {
  const { appointments, loading, error, cancel } = useAppointments();
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState<string | null>(null);

  const handleCancel = async (id: string) => {
    setCancellingId(id);
    try {
      await cancel(id);
    } finally {
      setCancellingId(null);
      setConfirmCancel(null);
    }
  };

  const upcoming = appointments.filter((a) => a.status === AppointmentStatus.PENDING || a.status === AppointmentStatus.CONFIRMED);
  const past = appointments.filter((a) => a.status === AppointmentStatus.COMPLETED || a.status === AppointmentStatus.CANCELLED);

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">My Appointments</h1>
        <p className="page-subtitle">Manage and track all your scheduled appointments</p>
      </div>

      <div className="page-content">
        {error && (
          <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-error)', marginBottom: '1rem', background: '#FEF2F2', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)' }}>
            <AlertCircle size={16} aria-hidden="true" /> {error}
          </div>
        )}

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }} role="status" aria-label="Loading appointments">
            <div className="spinner" aria-hidden="true" />
            <span className="sr-only">Loading appointments…</span>
          </div>
        ) : (
          <>
            {/* Upcoming */}
            <section aria-labelledby="upcoming-heading" style={{ marginBottom: '2.5rem' }}>
              <h2 id="upcoming-heading" style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1rem' }}>
                Upcoming ({upcoming.length})
              </h2>
              {upcoming.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon" aria-hidden="true"><Calendar size={28} /></div>
                  <p className="empty-state-title">No upcoming appointments</p>
                  <p className="empty-state-desc">Book with a doctor to get started.</p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table className="table" aria-label="Upcoming appointments">
                    <thead>
                      <tr>
                        <th scope="col">Doctor</th>
                        <th scope="col">Specialization</th>
                        <th scope="col">Date</th>
                        <th scope="col">Time</th>
                        <th scope="col">Status</th>
                        <th scope="col"><span className="sr-only">Actions</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {upcoming.map((appt) => (
                        <AppointmentRow
                          key={appt.id}
                          appointment={appt}
                          onCancelRequest={() => setConfirmCancel(appt.id)}
                          cancelling={cancellingId === appt.id}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Past */}
            {past.length > 0 && (
              <section aria-labelledby="past-heading">
                <h2 id="past-heading" style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1rem' }}>
                  Past Appointments ({past.length})
                </h2>
                <div className="table-wrapper">
                  <table className="table" aria-label="Past appointments">
                    <thead>
                      <tr>
                        <th scope="col">Doctor</th>
                        <th scope="col">Specialization</th>
                        <th scope="col">Date</th>
                        <th scope="col">Time</th>
                        <th scope="col">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {past.map((appt) => (
                        <AppointmentRow key={appt.id} appointment={appt} cancelling={false} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {/* Cancel Confirmation Dialog */}
      {confirmCancel && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-dialog-title"
        >
          <div className="modal" style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <h2 id="cancel-dialog-title" className="modal-title">Cancel Appointment?</h2>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9375rem' }}>
                Are you sure you want to cancel this appointment? This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline btn-sm" onClick={() => setConfirmCancel(null)} aria-label="Keep appointment">
                Keep It
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => handleCancel(confirmCancel)}
                disabled={!!cancellingId}
                aria-label="Confirm cancellation"
              >
                {cancellingId ? <><Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} aria-hidden="true" /> Cancelling…</> : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** Single appointment row component */
function AppointmentRow({
  appointment: a,
  onCancelRequest,
  cancelling,
}: {
  appointment: Appointment;
  onCancelRequest?: () => void;
  cancelling: boolean;
}) {
  const canCancel = a.status === AppointmentStatus.PENDING || a.status === AppointmentStatus.CONFIRMED;
  return (
    <tr>
      <td style={{ fontWeight: 600 }}>Dr. {a.doctorName}</td>
      <td style={{ color: 'var(--color-text-secondary)' }}>{a.doctorSpecialization}</td>
      <td>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <Calendar size={14} color="var(--color-accent)" aria-hidden="true" />
          {getFriendlyDateLabel(a.date)}
        </span>
      </td>
      <td>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <Clock size={14} color="var(--color-text-muted)" aria-hidden="true" />
          {formatTimeSlot(a.timeSlot)}
        </span>
      </td>
      <td>
        <span className={`badge ${STATUS_BADGE[a.status]}`}>{a.status}</span>
      </td>
      {onCancelRequest && (
        <td>
          {canCancel && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={onCancelRequest}
              disabled={cancelling}
              aria-label={`Cancel appointment with Dr. ${a.doctorName} on ${formatDate(a.date)}`}
              style={{ color: 'var(--color-error)' }}
            >
              <X size={14} aria-hidden="true" /> Cancel
            </button>
          )}
        </td>
      )}
    </tr>
  );
}
