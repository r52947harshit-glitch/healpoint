/**
 * @fileoverview Root layout — wraps the entire app with providers and global styles.
 */

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'HealPoint – Modern Healthcare Hub',
  description:
    'HealPoint streamlines doctor-patient interaction with digital appointment booking, health record access, and real-time scheduling for healthcare professionals.',
  keywords: ['healthcare', 'doctor', 'appointment', 'medical records', 'HealPoint'],
  openGraph: {
    title: 'HealPoint – Modern Healthcare Hub',
    description: 'Streamlined doctor-patient management platform.',
    type: 'website',
  },
};

/**
 * Root layout component.
 * Wraps all pages with the AuthProvider for global auth state.
 *
 * @param children - Page content
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
