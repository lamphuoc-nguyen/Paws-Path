import { Marker } from 'react-map-gl/maplibre';
import ProvinceProgressMarker from '../ProvinceProgressMarker';
import { CROSS_SECTION_ZOOM_THRESHOLD } from '../../config/mapConfig';

const MARKER_MIN_ZOOM = CROSS_SECTION_ZOOM_THRESHOLD - 1;

interface ProvinceMarkersProps {
  selectedCountry: string | null;
  currentZoom: number;
  provincesGeoJson: any;
  setSelectedProvince: (slug: string) => void;
}

export default function ProvinceMarkers({
  selectedCountry,
  currentZoom,
  provincesGeoJson,
  setSelectedProvince
}: ProvinceMarkersProps) {
  if (!selectedCountry || currentZoom < MARKER_MIN_ZOOM || !provincesGeoJson?.features) {
    return null;
  }

  return (
    <>
      {provincesGeoJson.features.map((feature: any) => {
        const province = feature.properties;
        const lng = province?.centerLng ?? province?.center_lng;
        const lat = province?.centerLat ?? province?.center_lat;

        if (lng == null || lat == null) return null;
        if (province.slug === 'lang-son') return null;

        return (
          <Marker
            key={province.slug || province.id || Math.random()}
            longitude={lng}
            latitude={lat}
            anchor="center"
          >
            <ProvinceProgressMarker
              provinceName={province.name || 'Unknown'}
              discoveredCount={province.discoveredCount || 0}
              totalCount={province.totalCount || 5}
              onClick={() => {
                setSelectedProvince(province.slug);
              }}
            />
          </Marker>
        );
      })}
    </>
  );
}
