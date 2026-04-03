'use client';

/**
 * @fileoverview Find Doctors page — searchable, filterable list of doctors.
 * Includes specialization filter and a booking modal.
 */

import React, { useState } from 'react';
import { useDoctors } from '@/hooks/useDoctors';
import { type DoctorProfile } from '@/types';
import { cn, getInitials, formatTimeSlot } from '@/lib/utils';
import {
  Search,
  Filter,
  Star,
  MapPin,
  DollarSign,
  Clock,
  ChevronDown,
  X,
  Loader2,
  Stethoscope,
} from 'lucide-react';
import BookingModal from '@/components/BookingModal';

/**
 * Patient Find Doctors page — browse and filter the doctor directory.
 */
export default function FindDoctorsPage() {
  const { doctors, specializations, loading, error, search } = useDoctors();
  const [nameQuery, setNameQuery] = useState('');
  const [selectedSpec, setSelectedSpec] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfile | null>(null);

  /** Apply search/filter to the doctor list */
  const handleSearch = async (name: string, spec: string) => {
    await search({ name: name || undefined, specialization: spec || undefined });
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNameQuery(e.target.value);
    handleSearch(e.target.value, selectedSpec);
  };

  const handleSpecChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSpec(e.target.value);
    handleSearch(nameQuery, e.target.value);
  };

  const clearFilters = () => {
    setNameQuery('');
    setSelectedSpec('');
    search({});
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Find Doctors</h1>
        <p className="page-subtitle">
          Browse our network of {loading ? '…' : doctors.length} healthcare professionals
        </p>
      </div>

      <div className="page-content">
        {/* Search & Filter Bar */}
        <section aria-label="Doctor search and filter" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {/* Name Search */}
            <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
                aria-hidden="true"
              />
              <input
                id="doctor-search"
                type="search"
                className="input"
                style={{ paddingLeft: '2.25rem' }}
                placeholder="Search by doctor name…"
                value={nameQuery}
                onChange={handleNameChange}
                aria-label="Search doctors by name"
              />
            </div>

            {/* Specialization Filter */}
            <div style={{ position: 'relative', minWidth: '200px' }}>
              <Filter
                size={16}
                style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }}
                aria-hidden="true"
              />
              <select
                id="spec-filter"
                className="input"
                style={{ paddingLeft: '2.25rem', paddingRight: '2rem', appearance: 'none' }}
                value={selectedSpec}
                onChange={handleSpecChange}
                aria-label="Filter by specialization"
              >
                <option value="">All Specializations</option>
                {specializations.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <ChevronDown size={14} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }} aria-hidden="true" />
            </div>

            {(nameQuery || selectedSpec) && (
              <button
                className="btn btn-outline btn-sm"
                onClick={clearFilters}
                aria-label="Clear all filters"
              >
                <X size={14} aria-hidden="true" /> Clear
              </button>
            )}
          </div>
        </section>

        {/* Doctor Grid */}
        {error && (
          <div role="alert" style={{ color: 'var(--color-error)', marginBottom: '1rem', fontSize: '0.9375rem' }}>
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }} aria-live="polite" aria-busy="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card" aria-hidden="true">
                <div className="skeleton" style={{ height: 80, borderRadius: 'var(--radius-lg)', marginBottom: '1rem' }} />
                <div className="skeleton" style={{ height: 16, width: '60%', marginBottom: '0.5rem' }} />
                <div className="skeleton" style={{ height: 14, width: '40%' }} />
              </div>
            ))}
          </div>
        ) : doctors.length === 0 ? (
          <div className="empty-state" aria-live="polite">
            <div className="empty-state-icon" aria-hidden="true"><Stethoscope size={32} /></div>
            <p className="empty-state-title">No doctors found</p>
            <p className="empty-state-desc">Try adjusting your search filters.</p>
            <button className="btn btn-outline btn-sm" onClick={clearFilters} style={{ marginTop: '1rem' }}>
              Clear Filters
            </button>
          </div>
        ) : (
          <ul
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem', listStyle: 'none' }}
            role="list"
            aria-label="Doctor listings"
            aria-live="polite"
          >
            {doctors.map((doctor) => (
              <li key={doctor.uid}>
                <article
                  className="doctor-card"
                  onClick={() => setSelectedDoctor(doctor)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedDoctor(doctor);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Book appointment with Dr. ${doctor.displayName}, ${doctor.specialization}`}
                >
                  <div className="doctor-card-header">
                    <div className="doctor-avatar" aria-hidden="true">
                      {getInitials(doctor.displayName)}
                    </div>
                    <div>
                      <div className="doctor-name">Dr. {doctor.displayName}</div>
                      <div className="doctor-specialization">{doctor.specialization}</div>
                    </div>
                  </div>
                  <div className="doctor-card-body">
                    <div className="doctor-meta">
                      {doctor.hospital && (
                        <div className="doctor-meta-item">
                          <MapPin size={14} aria-hidden="true" />
                          <span>{doctor.hospital}</span>
                        </div>
                      )}
                      <div className="doctor-meta-item">
                        <Clock size={14} aria-hidden="true" />
                        <span>{doctor.experienceYears} years experience</span>
                      </div>
                      <div className="doctor-meta-item">
                        <DollarSign size={14} aria-hidden="true" />
                        <span>₹{doctor.consultationFee} consultation fee</span>
                      </div>
                      {doctor.rating > 0 && (
                        <div className="doctor-meta-item">
                          <Star size={14} color="var(--color-warning)" fill="var(--color-warning)" aria-hidden="true" />
                          <span>{doctor.rating.toFixed(1)} ({doctor.totalReviews} reviews)</span>
                        </div>
                      )}
                    </div>
                    <button
                      className="btn btn-accent"
                      style={{ width: '100%' }}
                      onClick={(e) => { e.stopPropagation(); setSelectedDoctor(doctor); }}
                      aria-label={`Book appointment with Dr. ${doctor.displayName}`}
                    >
                      Book Appointment
                    </button>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Booking Modal */}
      {selectedDoctor && (
        <BookingModal
          doctor={selectedDoctor}
          onClose={() => setSelectedDoctor(null)}
        />
      )}
    </>
  );
}
