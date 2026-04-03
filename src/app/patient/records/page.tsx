'use client';

/**
 * @fileoverview Patient health records page — table view of prescription PDFs.
 */

import React from 'react';
import { FileText, Download, Eye } from 'lucide-react';
import { formatDate } from '@/lib/utils';

/**
 * Patient records page — shows uploaded medical record PDFs.
 * Records are fetched from Firestore `medical_records` collection.
 * (Displayed with placeholder data until doctor uploads records.)
 */
export default function RecordsPage() {
  // In a full implementation, this would use a useRecords() hook with Firestore
  const records: {
    id: string;
    title: string;
    doctorName: string;
    uploadedAt: string;
    description: string;
    fileUrl: string;
  }[] = [];

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Health Records</h1>
        <p className="page-subtitle">Access your prescriptions and medical documents</p>
      </div>

      <div className="page-content">
        {records.length === 0 ? (
          <div className="empty-state" style={{ marginTop: '3rem' }}>
            <div className="empty-state-icon" aria-hidden="true">
              <FileText size={36} />
            </div>
            <p className="empty-state-title">No Records Yet</p>
            <p className="empty-state-desc">
              Your health records will appear here once your doctor uploads them after a consultation.
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table" aria-label="Health records">
              <thead>
                <tr>
                  <th scope="col">Document</th>
                  <th scope="col">Doctor</th>
                  <th scope="col">Date</th>
                  <th scope="col">Description</th>
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                        <FileText size={16} color="var(--color-blue)" aria-hidden="true" />
                        {record.title}
                      </span>
                    </td>
                    <td>Dr. {record.doctorName}</td>
                    <td>{formatDate(record.uploadedAt)}</td>
                    <td style={{ color: 'var(--color-text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {record.description}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <a
                          href={record.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline btn-sm"
                          aria-label={`View ${record.title}`}
                        >
                          <Eye size={14} aria-hidden="true" /> View
                        </a>
                        <a
                          href={record.fileUrl}
                          download
                          className="btn btn-ghost btn-sm"
                          aria-label={`Download ${record.title}`}
                        >
                          <Download size={14} aria-hidden="true" /> Download
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
