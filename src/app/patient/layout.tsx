'use client';

/**
 * @fileoverview Patient dashboard layout with sidebar navigation.
 * Protects routes — redirects unauthenticated or doctor users.
 */

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { signOutUser } from '@/services/auth.service';
import { UserRole } from '@/types';
import { cn, getInitials } from '@/lib/utils';
import {
  Heart,
  LayoutDashboard,
  Calendar,
  Stethoscope,
  FileText,
  LogOut,
  User,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/patient/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
  { href: '/patient/doctors', label: 'Find Doctors', icon: <Stethoscope size={18} /> },
  { href: '/patient/appointments', label: 'My Appointments', icon: <Calendar size={18} /> },
  { href: '/patient/records', label: 'Health Records', icon: <FileText size={18} /> },
];

/**
 * Patient layout — wraps all patient pages with sidebar navigation.
 *
 * @param children - Page content
 */
export default function PatientLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { firebaseUser, userProfile, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (!firebaseUser) {
        router.replace('/');
      } else if (userProfile && userProfile.role !== UserRole.PATIENT) {
        router.replace('/doctor/dashboard');
      }
    }
  }, [firebaseUser, userProfile, loading, router]);

  const handleSignOut = async () => {
    await signOutUser();
    router.replace('/');
  };

  if (loading || !userProfile) {
    return (
      <div
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}
        role="status"
        aria-label="Loading patient portal"
      >
        <div className="spinner" aria-hidden="true" />
        <span className="sr-only">Loading…</span>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar" aria-label="Patient navigation">
        <div className="sidebar-logo">
          <Heart size={20} color="var(--color-accent-light)" fill="var(--color-accent-light)" aria-hidden="true" />
          {' '}Heal<span>Point</span>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <ul role="list" style={{ listStyle: 'none' }}>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn('sidebar-link', pathname === item.href && 'active')}
                  aria-current={pathname === item.href ? 'page' : undefined}
                >
                  <span aria-hidden="true">{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div
              style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'var(--color-accent)', color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.875rem', fontWeight: 700, flexShrink: 0,
              }}
              aria-hidden="true"
            >
              {getInitials(userProfile.displayName)}
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {userProfile.displayName}
              </p>
              <p style={{ fontSize: '0.75rem', color: 'rgb(255 255 255 / 0.6)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {userProfile.email}
              </p>
            </div>
          </div>
          <button
            className="sidebar-link"
            onClick={handleSignOut}
            aria-label="Sign out of HealPoint"
            style={{ width: '100%', border: 'none', cursor: 'pointer', background: 'transparent' }}
            type="button"
          >
            <LogOut size={18} aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="dashboard-main" id="main-content" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
