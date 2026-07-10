import { useState, useEffect } from 'react';
import apiClient from '../services/apiClient';
import type { RegionCrossSectionData } from '../types/geography';

export function useGeography(targetType: 'CONTINENT' | 'COUNTRY' | 'PROVINCE', slug: string | null) {
  const [data, setData] = useState<RegionCrossSectionData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    if (!slug) {
      setTimeout(() => {
        if (isMounted) {
          setData(null);
          setLoading(false);
          setError(null);
        }
      }, 0);
      return () => { isMounted = false; };
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await apiClient.get<RegionCrossSectionData>(`/earth/entities/${targetType}/${slug}/cross-section`);
        setData(res.data);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('Failed to fetch geography data');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [targetType, slug]);

  return { data, loading, error };
}
