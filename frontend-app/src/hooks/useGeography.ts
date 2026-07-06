import { useState, useEffect } from 'react';
import apiClient from '../services/apiClient';
import type { RegionData, GeoSpecies, GeoClimate, GeoStatistic } from '../types/geography';

export function useGeography(targetType: 'CONTINENT' | 'COUNTRY' | 'PROVINCE', slug: string | null) {
  const [data, setData] = useState<RegionData | null>(null);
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
        const [speciesRes, climatesRes, statisticsRes] = await Promise.all([
          apiClient.get<GeoSpecies[]>(`/earth/entities/${targetType}/${slug}/species`),
          apiClient.get<GeoClimate[]>(`/earth/entities/${targetType}/${slug}/climates`),
          apiClient.get<GeoStatistic[]>(`/earth/entities/${targetType}/${slug}/statistics`),
        ]);

        setData({
          species: speciesRes.data,
          climates: climatesRes.data,
          statistics: statisticsRes.data,
        });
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
