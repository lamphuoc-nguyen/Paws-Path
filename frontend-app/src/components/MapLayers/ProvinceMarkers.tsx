import { useState, useEffect, useRef, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Marker } from 'react-map-gl/maplibre';
import type { MapRef } from 'react-map-gl/maplibre';
import ProvinceProgressMarker from '../ProvinceProgressMarker';
import { CROSS_SECTION_ZOOM_THRESHOLD } from '../../config/mapConfig';
import { useAuth } from '../../context/AuthContext';
import { trackFeature } from '../../services/featureAnalytics';
import { fetchAllProvincesProgress, type ProvinceProgress } from '../../services/progressApi';

const MARKER_MIN_ZOOM = CROSS_SECTION_ZOOM_THRESHOLD - 1;

/** The bits of a province GeoJSON feature the markers read (backend may use either casing). */
interface ProvinceFeatureProperties {
  slug?: string;
  id?: string | number;
  name?: string;
  centerLng?: number;
  centerLat?: number;
  center_lng?: number;
  center_lat?: number;
  discoveredCount?: number;
  totalCount?: number;
  [key: string]: unknown;
}

interface ProvinceFeature {
  properties?: ProvinceFeatureProperties | null;
}

interface ProvincesGeoJson {
  features?: ProvinceFeature[];
}

function useDeclusteredMarkers(
  features: ProvinceFeature[],
  mapRef: React.RefObject<MapRef | null>,
  enabled: boolean,
  minDistance = 86
) {
  const [visibleFeatures, setVisibleFeatures] = useState<ProvinceFeature[]>([]);
  const throttleRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!enabled || !features?.length) return;
    const map = mapRef.current?.getMap();
    if (!map) return;

    const recompute = () => {
      const bounds = map.getBounds();
      const placed: { x: number; y: number }[] = [];
      const kept: ProvinceFeature[] = [];

      for (const feature of features) {
        const props = feature.properties;
        const lng = props?.centerLng ?? props?.center_lng;
        const lat = props?.centerLat ?? props?.center_lat;
        if (lng == null || lat == null) continue;
        if (!bounds.contains([lng, lat])) continue;

        const point = map.project([lng, lat]);
        const tooClose = placed.some(
          (p) => Math.hypot(p.x - point.x, p.y - point.y) < minDistance
        );

        if (!tooClose) {
          placed.push({ x: point.x, y: point.y });
          kept.push(feature);
        }
      }

      setVisibleFeatures(kept);
    };

    const throttledRecompute = () => {
      if (throttleRef.current) return;
      recompute();
      throttleRef.current = setTimeout(() => {
        throttleRef.current = null;
      }, 120);
    };

    recompute(); // initial pass, unthrottled
    map.on('move', throttledRecompute);
    map.on('moveend', recompute);

    return () => {
      map.off('move', throttledRecompute);
      map.off('moveend', recompute);
      if (throttleRef.current) clearTimeout(throttleRef.current);
    };
  }, [features, mapRef, enabled, minDistance]);

  return enabled ? visibleFeatures : [];
}

interface ProvinceMarkersProps {
  selectedCountry: string | null;
  currentZoom: number;
  provincesGeoJson: ProvincesGeoJson | null | undefined;
  setSelectedProvince: (slug: string) => void;
  mapRef: React.RefObject<MapRef | null>;
  /** Optional shared progress list lifted into GlobeMap so borders & labels stay in sync. */
  provincesProgress?: readonly ProvinceProgress[];
}

export default function ProvinceMarkers({
  selectedCountry,
  currentZoom,
  provincesGeoJson,
  setSelectedProvince,
  mapRef,
  provincesProgress: externalProgress,
}: ProvinceMarkersProps) {
  const { t } = useTranslation('geology');
  const { user } = useAuth();
  const [localProgress, setLocalProgress] = useState<ProvinceProgress[]>([]);

  useEffect(() => {
    if (externalProgress !== undefined) return;
    if (user?.id && selectedCountry) {
      const loadProgress = () => {
        fetchAllProvincesProgress(user.id)
          .then(data => setLocalProgress([...data]))
          .catch(err => console.error("Failed to load province progress for markers", err));
      };

      loadProgress();

      window.addEventListener('map-discovery', loadProgress);
      return () => window.removeEventListener('map-discovery', loadProgress);
    }
  }, [user?.id, selectedCountry, externalProgress]);

  const provincesProgress = externalProgress ?? localProgress;
  const adjustedFeatures = useMemo(() => {
    const features: ProvinceFeature[] = provincesGeoJson?.features ?? [];
    return features.map((feature) => {
      if (feature.properties?.slug === 'khanh-hoa') {
        return {
          ...feature,
          properties: {
            ...feature.properties,
            // Move from the sea (centroid includes Spratly islands) to mainland
            centerLng: 108.95,
            centerLat: 12.25,
            // Override legacy snake_case variants if present
            center_lng: 108.95,
            center_lat: 12.25
          }
        };
      }
      return feature;
    });
  }, [provincesGeoJson]);

  const markersActive = Boolean(
    selectedCountry && currentZoom >= MARKER_MIN_ZOOM && adjustedFeatures.length > 0
  );

  const declusteredFeatures = useDeclusteredMarkers(
    adjustedFeatures,
    mapRef,
    markersActive
  );

  if (!markersActive) {
    return null;
  }

  return (
    <>
      {declusteredFeatures.map((feature, index) => {
        const province = feature.properties;
        const lng = province?.centerLng ?? province?.center_lng;
        const lat = province?.centerLat ?? province?.center_lat;

        if (!province || lng == null || lat == null) return null;

        const progress = provincesProgress.find(p => p.provinceId === province.slug);
        const discoveredCount = progress?.currentDiscoveries || province.discoveredCount || 0;
        const totalCount = progress?.totalInteractables || province.totalCount || 5;

        return (
          <Marker
            key={province.slug || province.id || `province-${index}`}
            longitude={lng}
            latitude={lat}
            anchor="center"
          >
            <ProvinceProgressMarker
              provinceName={province.name || t('marker.unknownProvince')}
              discoveredCount={discoveredCount}
              totalCount={totalCount}
              onClick={() => {
                trackFeature('map.province_marker');
                setSelectedProvince(province.slug as string);
              }}
            />
          </Marker>
        );
      })}
    </>
  );
}
