import { useState, useEffect } from 'react';
import apiClient from '../services/apiClient';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ProvinceStatistic {
  population: number;
  gdp: number;
}

export interface ProvinceMineral {
  id: string;
  mineral: {
    name: string;
    iconUrl?: string;
    description?: string;
  };
}

export interface ProvinceSpecies {
  id: string;
  species: {
    id?: string;
    name: string;
    description: string;
    nameVi?: string | null;
    descriptionVi?: string | null;
    type: 'FLORA' | 'FAUNA' | 'MINERAL';
    iconUrl?: string;
  };
}

export interface ProvinceTitle {
  name: string;
  icon: string;
  /** Vietnamese title (null when not translated). */
  nameVi: string | null;
}

export interface ProvinceDetails {
  description: string | null;
  funFacts: string[];
  formerProvinces: string[];
  titles: ProvinceTitle[];
  /** Vietnamese description and fun facts (null / empty when not translated). */
  descriptionVi: string | null;
  funFactsVi: string[];
}

export interface ProvinceGeoData {
  statistics: ProvinceStatistic[];
  minerals: ProvinceMineral[];
  species: ProvinceSpecies[];
  details: ProvinceDetails | null;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useProvinceGeoData(slug: string | null) {
  const [data, setData] = useState<ProvinceGeoData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) {
      setData(null);
      return;
    }

    let isCurrentRequest = true;
    setData(null); // Instantly clear stale state
    setLoading(true);
    setError(null);

    Promise.all([
      apiClient.get(`/earth/entities/PROVINCE/${slug}/statistics`),
      apiClient.get(`/earth/entities/PROVINCE/${slug}/minerals`),
      apiClient.get(`/earth/entities/PROVINCE/${slug}/species`),
      apiClient.get(`/earth/entities/PROVINCE/${slug}/details`),
    ])
      .then(([statsRes, mineralsRes, speciesRes, detailsRes]) => {
        if (isCurrentRequest) {
          setData({
            statistics: statsRes.data?.data ?? [],
            minerals: mineralsRes.data?.data ?? [],
            species: speciesRes.data?.data ?? [],
            details: detailsRes.data?.data ?? null,
          });
        }
      })
      .catch((err) => {
        if (isCurrentRequest) {
          console.error(err);
          setError('Failed to load province data');
        }
      })
      .finally(() => {
        if (isCurrentRequest) setLoading(false);
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [slug]);

  return { data, loading, error };
}
