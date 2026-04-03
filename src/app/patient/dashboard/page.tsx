'use client';

/**
 * @fileoverview Patient dashboard home page — shows summary stats and upcoming appointments.
 */

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useAppointments } from '@/hooks/useAppointments';
import { AppointmentStatus } from '@/types';
import { getFriendlyDateLabel, formatTimeSlot } from '@/lib/utils';
import { Calendar, Stethoscope, FileText, Clock, ArrowRight, Heart } from 'lucide-react';

/**
 * Patient dashboard overview page.
 * Displays stats and next upcoming appointment.
 */
export default function PatientDashboardPage() {
  const { userProfile } = useAuth();
  const { appointments, loading } = useAppointments();

  const upcoming = appointments.filter(
    (a) => a.status === AppointmentStatus.PENDING || a.status === AppointmentStatus.CONFIRMED
  );
  const completed = appointments.filter((a) => a.status === AppointmentStatus.COMPLETED);
  const nextAppt = upcoming[0] ?? null;

  const greetingHour = new Date().getHours();
  const greeting = greetingHour < 12 ? 'Good morning' : greetingHour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">
          {greeting}, {userProfile?.displayName?.split(' ')[0]} 👋
        </h1>
        <p className="page-subtitle">Here's a summary of your health activity today.</p>
      </div>

      <div className="page-content">
        {/* Stats */}
        <div className="stats-grid" role="list" aria-label="Health statistics">
          <div className="stat-card" role="listitem">
            <div className="stat-icon stat-icon-accent" aria-hidden="true">
              <Calendar size={22} />
            </div>
            <div>
              <div className="stat-value" aria-label={`${upcoming.length} upcoming appointments`}>
                {loading ? '–' : upcoming.length}
              </div>
              <div className="stat-label">Upcoming Appointments</div>
            </div>
          </div>
          <div className="stat-card" role="listitem">
            <div className="stat-icon stat-icon-blue" aria-hidden="true">
              <Stethoscope size={22} />
            </div>
            <div>
              <div className="stat-value" aria-label={`${appointments.length} total appointments`}>
                {loading ? '–' : appointments.length}
              </div>
              <div className="stat-label">Total Appointments</div>
            </div>
          </div>
          <div className="stat-card" role="listitem">
            <div className="stat-icon stat-icon-success" aria-hidden="true">
              <Heart size={22} />
            </div>
            <div>
              <div className="stat-value" aria-label={`${completed.length} completed visits`}>
                {loading ? '–' : completed.length}
              </div>
              <div className="stat-label">Completed Visits</div>
            </div>
          </div>
          <div className="stat-card" role="listitem">
            <div className="stat-icon stat-icon-warning" aria-hidden="true">
              <FileText size={22} />
            </div>
            <div>
              <div className="stat-value">0</div>
              <div className="stat-label">Health Records</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Next Appointment */}
          <section aria-labelledby="next-appt-heading">
            <div className="card">
              <h2 id="next-appt-heading" style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={18} color="var(--color-accent)" aria-hidden="true" />
                Next Appointment
              </h2>
              {loading ? (
                <div>
                  <div className="skeleton" style={{ height: 20, width: '60%', marginBottom: '0.5rem' }} aria-hidden="true" />
                  <div className="skeleton" style={{ height: 16, width: '40%' }} aria-hidden="true" />
                </div>
              ) : nextAppt ? (
                <div>
                  <p style={{ fontWeight: 700, fontSize: '1.0625rem' }}>Dr. {nextAppt.doctorName}</p>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                    {nextAppt.doctorSpecialization}
                  </p>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem', color: 'var(--color-accent-dark)' }}>
                      <Calendar size={14} aria-hidden="true" />
                      {getFriendlyDateLabel(nextAppt.date)}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                      <Clock size={14} aria-hidden="true" />
                      {formatTimeSlot(nextAppt.timeSlot)}
                    </span>
                  </div>
                  <span className={`badge badge-${nextAppt.status === AppointmentStatus.CONFIRMED ? 'success' : 'warning'}`} style={{ marginTop: '1rem' }}>
                    {nextAppt.status}
                  </span>
                </div>
              ) : (
                <div className="empty-state" style={{ padding: '1rem 0' }}>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9375rem' }}>No upcoming appointments.</p>
                  <Link href="/patient/doctors" className="btn btn-accent btn-sm" style={{ marginTop: '0.75rem', display: 'inline-flex' }}>
                    Book Now
                  </Link>
                </div>
              )}
            </div>
          </section>

          {/* Quick Actions */}
          <section aria-labelledby="quick-actions-heading">
            <div className="card">
              <h2 id="quick-actions-heading" style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>
                Quick Actions
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  { href: '/patient/doctors', label: 'Find a Doctor', icon: <Stethoscope size={16} />, color: 'var(--color-accent)' },
                  { href: '/patient/appointments', label: 'View All Appointments', icon: <Calendar size={16} />, color: 'var(--color-blue)' },
                  { href: '/patient/records', label: 'Health Records', icon: <FileText size={16} />, color: 'var(--color-success)' },
                ].map((action) => (
                  <Link
                    key={action.href}
                    href={action.href}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '0.75rem 1rem', borderRadius: 'var(--radius-lg)',
                      border: '1.5px solid var(--color-surface-3)', background: 'var(--color-surface-2)',
                      transition: 'all var(--transition-fast)',
                      textDecoration: 'none', color: 'inherit',
                    }}
                    aria-label={action.label}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', fontWeight: 500, fontSize: '0.9375rem' }}>
                      <span style={{ color: action.color }} aria-hidden="true">{action.icon}</span>
                      {action.label}
                    </span>
                    <ArrowRight size={16} color="var(--color-text-muted)" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
