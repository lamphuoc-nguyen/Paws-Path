import { useMemo } from 'react';
import type { FeatureCollection } from 'geojson';

import { useProvinceGeoData } from './useProvinceGeoData';
import { INTERACTIVE_COUNTRIES } from '../config/mapConfig';
import { provinceDisplayName } from '../utils/provinceName';
import type { LandmarkDetail } from '../services/landmarkApi';

/** What Mai talks about: the open landmark, else the selected province, else the selected country. */
export function useMaiSubject(
  landmark: LandmarkDetail | null,
  selectedCountry: string | null,
  selectedProvince: string | null,
  provincesGeoJson: FeatureCollection | null,
) {
  const { data: provinceGeoData } = useProvinceGeoData(selectedProvince);
  const activeCountryName = selectedCountry ? INTERACTIVE_COUNTRIES[selectedCountry]?.name || selectedCountry : '';

  return useMemo(() => {
    // A selected world landmark takes priority so Mai can talk about it.
    if (landmark) {
      const d = landmark;
      return { name: d.nameEn, type: 'Landmark', description: d.descriptionEn || `${d.nameEn}, ${d.countryNameEn}` };
    }
    if (selectedProvince && provinceGeoData?.details) {
      const provinceName = provinceDisplayName(selectedProvince, provincesGeoJson);
      const description = provinceGeoData.details.description || 'A beautiful province.';
      return { name: provinceName, type: 'Province', description };
    }
    // Fallback to country if no province selected
    if (selectedCountry) {
      return {
        name: activeCountryName,
        type: 'Country',
        description: `This is ${activeCountryName}.`
      };
    }
    return null;
  }, [selectedProvince, provinceGeoData, provincesGeoJson, selectedCountry, activeCountryName, landmark]);
}
