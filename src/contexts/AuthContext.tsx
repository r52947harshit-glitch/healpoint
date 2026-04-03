'use client';

/**
 * @fileoverview AuthContext — provides authenticated user + profile to the entire app.
 * Wraps Firebase Auth state with Firestore profile resolution.
 */

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { User } from 'firebase/auth';
import { subscribeToAuthState } from '@/services/auth.service';
import { getUserProfile } from '@/services/auth.service';
import { type UserProfile, type DoctorProfile, type PatientProfile, UserRole } from '@/types';

/** Shape of the AuthContext value */
interface AuthContextValue {
  /** The raw Firebase Auth user (null if not logged in) */
  firebaseUser: User | null;
  /** The full user profile from Firestore */
  userProfile: UserProfile | null;
  /** Whether the app is still resolving auth state */
  loading: boolean;
  /** True if user has DOCTOR role */
  isDoctor: boolean;
  /** True if user has PATIENT role */
  isPatient: boolean;
  /** The profile cast as DoctorProfile (only valid if isDoctor) */
  doctorProfile: DoctorProfile | null;
  /** The profile cast as PatientProfile (only valid if isPatient) */
  patientProfile: PatientProfile | null;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/**
 * Provides authentication state to all child components.
 *
 * @param children - React children to wrap
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState(async (user) => {
      setFirebaseUser(user);
      if (user) {
        const profile = await getUserProfile(user.uid);
        setUserProfile(profile);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const isDoctor = userProfile?.role === UserRole.DOCTOR;
  const isPatient = userProfile?.role === UserRole.PATIENT;

  const value: AuthContextValue = {
    firebaseUser,
    userProfile,
    loading,
    isDoctor,
    isPatient,
    doctorProfile: isDoctor ? (userProfile as DoctorProfile) : null,
    patientProfile: isPatient ? (userProfile as PatientProfile) : null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to consume the AuthContext.
 * Must be used inside an AuthProvider.
 *
 * @returns AuthContextValue
 * @throws Error if used outside AuthProvider
 */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
