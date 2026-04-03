'use client';

/**
 * @fileoverview Login/Register page — unified auth flow for doctors and patients.
 * Role is determined from Firestore after sign-in and used to redirect accordingly.
 */

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signInUser, registerUser } from '@/services/auth.service';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types';
import {
  Heart,
  Mail,
  Lock,
  User,
  Stethoscope,
  Calendar,
  FileText,
  Shield,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type AuthTab = 'login' | 'register';
type RoleTab = 'patient' | 'doctor';

/**
 * The unified authentication page for HealPoint.
 * Handles both login and registration.
 */
export default function LoginPage() {
  const router = useRouter();
  const { firebaseUser, userProfile, loading } = useAuth();

  const [authTab, setAuthTab] = useState<AuthTab>('login');
  const [roleTab, setRoleTab] = useState<RoleTab>('patient');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [specialization, setSpecialization] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (!loading && firebaseUser && userProfile) {
      router.replace(
        userProfile.role === UserRole.DOCTOR ? '/doctor/dashboard' : '/patient/dashboard'
      );
    }
  }, [firebaseUser, userProfile, loading, router]);

  /**
   * Handles form submission for either login or registration.
   *
   * @param e - Form submit event
   */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (authTab === 'login') {
        await signInUser(email, password);
        // Redirect handled by useEffect watching userProfile
      } else {
        const role = roleTab === 'doctor' ? UserRole.DOCTOR : UserRole.PATIENT;
        const extra =
          role === UserRole.DOCTOR
            ? {
                specialization,
                qualifications: [],
                experienceYears: 0,
                hospital: '',
                consultationFee: 0,
                availableSlots: {},
                rating: 0,
                totalReviews: 0,
              }
            : { dateOfBirth: '', bloodGroup: '', allergies: [] };

        await registerUser(email, password, displayName, role, extra);
      }
    } catch (err: unknown) {
      const firebaseErr = err as { code?: string; message?: string };
      const code = firebaseErr?.code ?? '';
      if (code === 'auth/user-not-found' || code === 'auth/wrong-password') {
        setError('Invalid email or password. Please try again.');
      } else if (code === 'auth/email-already-in-use') {
        setError('This email is already registered. Please log in instead.');
      } else if (code === 'auth/weak-password') {
        setError('Password must be at least 6 characters.');
      } else {
        setError(firebaseErr?.message ?? 'Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div
        className="flex items-center justify-center min-h-screen"
        role="status"
        aria-label="Loading HealPoint"
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div className="spinner" aria-hidden="true" />
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9375rem' }}>Loading HealPoint…</p>
        </div>
      </div>
    );
  }

  return (
    <main className="auth-page" aria-label="HealPoint Authentication">
      {/* Hero Panel */}
      <section className="auth-hero" aria-hidden="true">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="navbar-logo" style={{ marginBottom: '2rem', fontSize: '1.5rem' }}>
            <Heart size={28} color="var(--color-accent-light)" fill="var(--color-accent-light)" />
            Heal<span>Point</span>
          </div>
          <h1 className="auth-hero-title">
            Healthcare,<br />
            <span>Reimagined</span><br />
            for the Digital Age
          </h1>
          <p className="auth-hero-desc">
            A unified platform connecting patients and doctors with seamless appointment booking,
            digital health records, and real-time scheduling.
          </p>
          <ul className="auth-feature-list" role="list">
            {[
              { icon: <Calendar size={18} />, text: 'Book appointments in seconds' },
              { icon: <FileText size={18} />, text: 'Access your health records anytime' },
              { icon: <Stethoscope size={18} />, text: 'Connect with specialized doctors' },
              { icon: <Shield size={18} />, text: 'Your data, always private & secure' },
            ].map((f) => (
              <li key={f.text} className="auth-feature-item">
                <div className="auth-feature-icon" aria-hidden="true">{f.icon}</div>
                <span>{f.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Form Panel */}
      <section className="auth-form-side">
        <div className="auth-form-box">
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.25rem' }}>
              {authTab === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9375rem' }}>
              {authTab === 'login'
                ? 'Sign in to continue to HealPoint'
                : 'Join HealPoint — it only takes a minute'}
            </p>
          </div>

          {/* Auth Tab Toggle */}
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              role="tab"
              aria-selected={authTab === 'login'}
              className={cn('auth-tab', authTab === 'login' && 'active')}
              onClick={() => { setAuthTab('login'); setError(''); }}
              type="button"
            >
              Sign In
            </button>
            <button
              role="tab"
              aria-selected={authTab === 'register'}
              className={cn('auth-tab', authTab === 'register' && 'active')}
              onClick={() => { setAuthTab('register'); setError(''); }}
              type="button"
            >
              Register
            </button>
          </div>

          {/* Role Toggle (only on register) */}
          {authTab === 'register' && (
            <div className="auth-tabs" role="tablist" aria-label="Role selection" style={{ marginBottom: '1.5rem' }}>
              <button
                role="tab"
                aria-selected={roleTab === 'patient'}
                className={cn('auth-tab', roleTab === 'patient' && 'active')}
                onClick={() => setRoleTab('patient')}
                type="button"
                id="role-patient"
              >
                <User size={14} style={{ display: 'inline', marginRight: '6px' }} />
                Patient
              </button>
              <button
                role="tab"
                aria-selected={roleTab === 'doctor'}
                className={cn('auth-tab', roleTab === 'doctor' && 'active')}
                onClick={() => setRoleTab('doctor')}
                type="button"
                id="role-doctor"
              >
                <Stethoscope size={14} style={{ display: 'inline', marginRight: '6px' }} />
                Doctor
              </button>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              aria-live="polite"
              style={{
                background: '#FEF2F2',
                color: '#DC2626',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                marginBottom: '1.25rem',
                border: '1px solid #FECACA',
              }}
            >
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate aria-label={authTab === 'login' ? 'Sign in form' : 'Registration form'}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

              {authTab === 'register' && (
                <div className="input-group">
                  <label htmlFor="displayName" className="input-label">Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <User size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} aria-hidden="true" />
                    <input
                      id="displayName"
                      type="text"
                      className="input"
                      style={{ paddingLeft: '2.25rem' }}
                      placeholder="Dr. Jane Smith"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      required
                      autoComplete="name"
                      aria-required="true"
                    />
                  </div>
                </div>
              )}

              {authTab === 'register' && roleTab === 'doctor' && (
                <div className="input-group">
                  <label htmlFor="specialization" className="input-label">Specialization</label>
                  <select
                    id="specialization"
                    className="input"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    required
                    aria-required="true"
                  >
                    <option value="">Select specialization…</option>
                    {[
                      'Cardiology', 'Dermatology', 'General Medicine',
                      'Neurology', 'Orthopedics', 'Pediatrics',
                      'Psychiatry', 'Radiology', 'Surgery',
                    ].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="input-group">
                <label htmlFor="email" className="input-label">Email address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} aria-hidden="true" />
                  <input
                    id="email"
                    type="email"
                    className="input"
                    style={{ paddingLeft: '2.25rem' }}
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    aria-required="true"
                  />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="password" className="input-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} aria-hidden="true" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    className="input"
                    style={{ paddingLeft: '2.25rem', paddingRight: '2.5rem' }}
                    placeholder={authTab === 'register' ? 'Min. 6 characters' : '••••••••'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete={authTab === 'login' ? 'current-password' : 'new-password'}
                    aria-required="true"
                    minLength={6}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                    style={{
                      position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', padding: 0, cursor: 'pointer',
                      color: 'var(--color-text-muted)',
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-accent btn-lg"
                disabled={submitting}
                aria-label={authTab === 'login' ? 'Sign in to HealPoint' : 'Create account'}
                style={{ marginTop: '0.5rem', width: '100%' }}
              >
                {submitting ? (
                  <>
                    <Loader2 size={18} style={{ animation: 'spin 0.7s linear infinite' }} aria-hidden="true" />
                    {authTab === 'login' ? 'Signing in…' : 'Creating account…'}
                  </>
                ) : (
                  authTab === 'login' ? 'Sign In' : 'Create Account'
                )}
              </button>
            </div>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
            {authTab === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              onClick={() => { setAuthTab(authTab === 'login' ? 'register' : 'login'); setError(''); }}
              style={{ color: 'var(--color-accent-dark)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            >
              {authTab === 'login' ? 'Register here' : 'Sign in'}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
