import { useState, useCallback, useEffect } from 'react';
import apiClient from '../services/apiClient';

export function usePopulationDensity(selectedProvince: string | null) {
  const [densityGeoJson, setDensityGeoJson] = useState<any>(null);
  const [isFetchingDensity, setIsFetchingDensity] = useState(false);

  // Reset density heatmap whenever the user selects a different province
  useEffect(() => {
    setDensityGeoJson(null);
  }, [selectedProvince]);

  const handleFetchPopulationDensity = useCallback(async () => {
    // Safety latch: prevent spam — bail if already fetching or data is loaded
    if (!selectedProvince || isFetchingDensity || densityGeoJson !== null) return;
    console.log("🎯 handleFetchPopulationDensity triggered for:", selectedProvince);
    setIsFetchingDensity(true);
    try {
      const response = await apiClient.get(`/earth/provinces/${selectedProvince}/population-density`);
      setDensityGeoJson(response.data);
    } catch (error: any) {
      if (error.response && error.response.status) {
        console.error(`Backend API failed with status: ${error.response.status}`);
      } else {
        console.error("Failed to fetch population density GeoJSON", error);
      }
    } finally {
      setIsFetchingDensity(false);
    }
  }, [selectedProvince, isFetchingDensity, densityGeoJson]);

  return {
    densityGeoJson,
    isFetchingDensity,
    handleFetchPopulationDensity,
    setDensityGeoJson,
  };
}
