/**
 * @fileoverview Authentication service — wraps Firebase Auth methods.
 * All functions are documented for JSDoc coverage.
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User,
  type Unsubscribe,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { UserRole, type UserProfile } from '@/types';

/**
 * Registers a new user in Firebase Auth and creates their Firestore profile.
 *
 * @param email - User email address
 * @param password - User password (min 6 chars enforced by Firebase)
 * @param displayName - User display name
 * @param role - User role: 'patient' or 'doctor'
 * @param extraData - Additional profile fields (e.g., specialization for doctors)
 * @returns The created UserProfile
 * @throws Firebase AuthError if registration fails
 */
export async function registerUser(
  email: string,
  password: string,
  displayName: string,
  role: UserRole,
  extraData: Record<string, unknown> = {}
): Promise<UserProfile> {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const { uid } = credential.user;

  const now = new Date().toISOString();
  const profile: UserProfile = {
    uid,
    email,
    displayName,
    role,
    createdAt: now,
    updatedAt: now,
    ...extraData,
  };

  await setDoc(doc(db, 'users', uid), {
    ...profile,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return profile;
}

/**
 * Signs in an existing user with email and password.
 *
 * @param email - User email address
 * @param password - User password
 * @returns Firebase User object
 * @throws Firebase AuthError if sign-in fails
 */
export async function signInUser(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

/**
 * Signs out the currently logged-in user.
 *
 * @returns Promise that resolves when sign-out is complete
 */
export async function signOutUser(): Promise<void> {
  await firebaseSignOut(auth);
}

/**
 * Fetches a user's profile from Firestore by their UID.
 *
 * @param uid - Firebase Auth UID
 * @returns UserProfile if found, null otherwise
 */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

/**
 * Subscribes to Firebase Auth state changes.
 *
 * @param callback - Function called with User or null on auth state change
 * @returns Unsubscribe function to clean up the listener
 */
export function subscribeToAuthState(callback: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, callback);
}
