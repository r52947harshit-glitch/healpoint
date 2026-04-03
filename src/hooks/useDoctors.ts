'use client';

/**
 * @fileoverview useDoctors hook — fetches and filters doctor listings.
 */

import { useEffect, useState, useCallback } from 'react';
import { searchDoctors, getAllSpecializations } from '@/services/doctors.service';
import { type DoctorProfile, type DoctorSearchFilters } from '@/types';

interface UseDoctorsReturn {
  doctors: DoctorProfile[];
  specializations: string[];
  loading: boolean;
  error: string | null;
  search: (filters: DoctorSearchFilters) => Promise<void>;
}

/**
 * Hook to manage doctor listings with search and filter capabilities.
 *
 * @returns Doctors list, specializations, loading/error state, and a search function
 */
export function useDoctors(): UseDoctorsReturn {
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [docs, specs] = await Promise.all([
          searchDoctors({}),
          getAllSpecializations(),
        ]);
        setDoctors(docs);
        setSpecializations(specs);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load doctors');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  /**
   * Searches for doctors with the given filters.
   *
   * @param filters - DoctorSearchFilters
   */
  const search = useCallback(async (filters: DoctorSearchFilters) => {
    setLoading(true);
    setError(null);
    try {
      const results = await searchDoctors(filters);
      setDoctors(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  }, []);

  return { doctors, specializations, loading, error, search };
}
