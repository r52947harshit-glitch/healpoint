'use client';

/**
 * @fileoverview Doctor dashboard home — shows today's appointments and key stats.
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getDoctorAppointments } from '@/services/appointments.service';
import { type Appointment, AppointmentStatus } from '@/types';
import { getFriendlyDateLabel, formatTimeSlot, formatDate } from '@/lib/utils';
import { Calendar, Users, CheckCircle, Clock, UserCircle } from 'lucide-react';
import { format } from 'date-fns';

/**
 * Doctor dashboard overview page.
 */
export default function DoctorDashboardPage() {
  const { userProfile } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userProfile?.uid) return;
    getDoctorAppointments(userProfile.uid)
      .then(setAppointments)
      .finally(() => setLoading(false));
  }, [userProfile?.uid]);

  const today = format(new Date(), 'yyyy-MM-dd');
  const todayAppts = appointments.filter((a) => a.date === today && a.status !== AppointmentStatus.CANCELLED);
  const upcomingTotal = appointments.filter((a) => a.status === AppointmentStatus.PENDING || a.status === AppointmentStatus.CONFIRMED).length;
  const completedTotal = appointments.filter((a) => a.status === AppointmentStatus.COMPLETED).length;
  const uniquePatients = new Set(appointments.map((a) => a.patientId)).size;

  const greetingHour = new Date().getHours();
  const greeting = greetingHour < 12 ? 'Good morning' : greetingHour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">
          {greeting}, Dr. {userProfile?.displayName?.split(' ')[0]} 👨‍⚕️
        </h1>
        <p className="page-subtitle">
          {todayAppts.length} appointment{todayAppts.length !== 1 ? 's' : ''} scheduled for today
        </p>
      </div>

      <div className="page-content">
        {/* Stats */}
        <div className="stats-grid" role="list" aria-label="Practice statistics">
          {[
            { label: "Today's Appointments", value: loading ? '–' : todayAppts.length, icon: <Calendar size={22} />, cls: 'stat-icon-accent' },
            { label: 'Upcoming', value: loading ? '–' : upcomingTotal, icon: <Clock size={22} />, cls: 'stat-icon-warning' },
            { label: 'Completed', value: loading ? '–' : completedTotal, icon: <CheckCircle size={22} />, cls: 'stat-icon-success' },
            { label: 'Total Patients', value: loading ? '–' : uniquePatients, icon: <Users size={22} />, cls: 'stat-icon-blue' },
          ].map((s) => (
            <div key={s.label} className="stat-card" role="listitem">
              <div className={`stat-icon ${s.cls}`} aria-hidden="true">{s.icon}</div>
              <div>
                <div className="stat-value" aria-label={`${s.value} ${s.label}`}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Today's Schedule */}
        <section aria-labelledby="today-schedule-heading">
          <div className="card">
            <h2 id="today-schedule-heading" style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={18} color="var(--color-accent)" aria-hidden="true" />
              Today's Schedule
            </h2>

            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }} aria-label="Loading today schedule">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="skeleton" style={{ height: 56, borderRadius: 'var(--radius-lg)' }} aria-hidden="true" />
                ))}
              </div>
            ) : todayAppts.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem 0' }}>
                <div className="empty-state-icon" aria-hidden="true"><Calendar size={28} /></div>
                <p className="empty-state-title">No appointments today</p>
                <p className="empty-state-desc">Enjoy your free day!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }} role="list" aria-label="Today's appointments">
                {todayAppts.map((appt) => (
                  <div
                    key={appt.id}
                    role="listitem"
                    style={{
                      display: 'flex', alignItems: 'center', gap: '1rem',
                      padding: '0.875rem 1rem', borderRadius: 'var(--radius-lg)',
                      background: 'var(--color-surface-2)', border: '1.5px solid var(--color-surface-3)',
                    }}
                  >
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--color-accent)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.875rem', fontWeight: 700 }} aria-hidden="true">
                      <UserCircle size={20} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{appt.patientName}</p>
                      {appt.notes && (
                        <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {appt.notes}
                        </p>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem', color: 'var(--color-accent-dark)', fontWeight: 600, flexShrink: 0 }}>
                      <Clock size={14} aria-hidden="true" />
                      {formatTimeSlot(appt.timeSlot)}
                    </div>
                    <span className={`badge ${appt.status === AppointmentStatus.CONFIRMED ? 'badge-success' : 'badge-warning'}`}>
                      {appt.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
