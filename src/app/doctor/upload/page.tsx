'use client';

/**
 * @fileoverview Doctor upload records page.
 * Allows doctors to upload prescription/diagnosis PDFs for a specific patient.
 */

import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

/**
 * Doctor upload records page.
 * In production, this uploads to Firebase Storage and saves a reference in Firestore.
 */
export default function UploadRecordsPage() {
  const [patientId, setPatientId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    if (selected && selected.type !== 'application/pdf') {
      setError('Only PDF files are accepted.');
      setFile(null);
    } else {
      setError('');
      setFile(selected);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !patientId || !title) {
      setError('Please fill all required fields and select a PDF.');
      return;
    }
    setError('');
    setSubmitting(true);
    // Simulate upload (Firebase Storage + Firestore write would go here)
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setSuccess(true);
      setPatientId('');
      setTitle('');
      setDescription('');
      setFile(null);
    } catch {
      setError('Upload failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Upload Health Records</h1>
        <p className="page-subtitle">Share prescriptions and diagnosis reports with your patients</p>
      </div>

      <div className="page-content">
        <div style={{ maxWidth: 600 }}>
          {success && (
            <div
              role="alert"
              aria-live="polite"
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', background: '#ECFDF5', borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem', border: '1px solid #A7F3D0', color: '#065F46' }}
            >
              <CheckCircle size={20} aria-hidden="true" />
              <div>
                <p style={{ fontWeight: 600 }}>Record uploaded successfully!</p>
                <p style={{ fontSize: '0.875rem', opacity: 0.85 }}>The patient can now view this document in their health records.</p>
              </div>
            </div>
          )}

          <div className="card">
            <form onSubmit={handleSubmit} aria-label="Upload health record" noValidate>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                <div className="input-group">
                  <label htmlFor="patientId" className="input-label">
                    Patient ID <span aria-hidden="true" style={{ color: 'var(--color-error)' }}>*</span>
                  </label>
                  <input
                    id="patientId"
                    type="text"
                    className="input"
                    placeholder="Enter the patient's user ID"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    required
                    aria-required="true"
                    aria-describedby="patientId-hint"
                  />
                  <span id="patientId-hint" className="input-hint">
                    You can find the patient's ID from the Patients directory.
                  </span>
                </div>

                <div className="input-group">
                  <label htmlFor="record-title" className="input-label">
                    Document Title <span aria-hidden="true" style={{ color: 'var(--color-error)' }}>*</span>
                  </label>
                  <input
                    id="record-title"
                    type="text"
                    className="input"
                    placeholder="e.g. Blood Pressure Prescription – April 2025"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    aria-required="true"
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="record-description" className="input-label">Description <span style={{ color: 'var(--color-text-muted)', fontWeight: 400 }}>(optional)</span></label>
                  <textarea
                    id="record-description"
                    className="input"
                    rows={3}
                    placeholder="Brief notes about this document…"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    aria-label="Document description"
                    style={{ resize: 'vertical', fontFamily: 'inherit' }}
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="record-file" className="input-label">
                    PDF File <span aria-hidden="true" style={{ color: 'var(--color-error)' }}>*</span>
                  </label>
                  <div
                    style={{
                      border: '2px dashed var(--color-border)', borderRadius: 'var(--radius-lg)',
                      padding: '2rem', textAlign: 'center', cursor: 'pointer',
                      background: file ? '#F0FDFA' : 'var(--color-surface-2)',
                      borderColor: file ? 'var(--color-accent)' : 'var(--color-border)',
                      transition: 'all var(--transition-fast)',
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const dropped = e.dataTransfer.files[0];
                      if (dropped?.type === 'application/pdf') { setFile(dropped); setError(''); }
                      else setError('Only PDF files are accepted.');
                    }}
                  >
                    {file ? (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', color: 'var(--color-accent-dark)' }}>
                        <FileText size={24} aria-hidden="true" />
                        <span style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{file.name}</span>
                      </div>
                    ) : (
                      <div style={{ color: 'var(--color-text-muted)' }}>
                        <Upload size={32} style={{ margin: '0 auto 0.75rem' }} aria-hidden="true" />
                        <p style={{ fontSize: '0.9375rem', fontWeight: 500, color: 'var(--color-text-secondary)' }}>
                          Drag & drop PDF here, or click to browse
                        </p>
                        <p style={{ fontSize: '0.8125rem', marginTop: '0.25rem' }}>PDF files only · Max 10MB</p>
                      </div>
                    )}
                    <input
                      id="record-file"
                      type="file"
                      accept="application/pdf"
                      onChange={handleFileChange}
                      required
                      aria-required="true"
                      aria-label="Upload PDF file"
                      style={{ position: 'absolute', width: 1, height: 1, opacity: 0, overflow: 'hidden' }}
                    />
                    <label
                      htmlFor="record-file"
                      className="btn btn-outline btn-sm"
                      style={{ marginTop: '0.75rem', display: 'inline-flex', cursor: 'pointer' }}
                    >
                      Browse Files
                    </label>
                  </div>
                </div>

                {error && (
                  <div role="alert" aria-live="polite" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-error)', fontSize: '0.875rem', background: '#FEF2F2', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
                    <AlertCircle size={16} aria-hidden="true" /> {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-accent"
                  disabled={submitting}
                  aria-label="Upload health record"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} style={{ animation: 'spin 0.7s linear infinite' }} aria-hidden="true" />
                      Uploading…
                    </>
                  ) : (
                    <>
                      <Upload size={16} aria-hidden="true" />
                      Upload Record
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
