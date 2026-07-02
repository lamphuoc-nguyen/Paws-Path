import { useState, useRef, useCallback } from 'react';
import type { MapRef, MapLayerMouseEvent } from 'react-map-gl/maplibre';
import type { ViewMode } from '../types';
import { CROSS_SECTION_ZOOM_THRESHOLD, ZOOMED_IN_ZOOM, FLY_DURATION, INTERACTIVE_COUNTRIES } from '../config/mapConfig';

export function useMapInteractions(
  mapRef: React.RefObject<MapRef | null>,
  viewMode: ViewMode,
  isTransitioning: boolean,
  setIsTransitioning: (val: boolean) => void,
  initialZoom: number
) {
  const [hoveredCountry, setHoveredCountry] = useState<{
    featureId: number | string | undefined;
    iso: string;
    name: string;
  } | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [currentZoom, setCurrentZoom] = useState(initialZoom);

  const hoveredFeatureId = useRef<number | string | undefined>(undefined);
  const zoomRef = useRef(initialZoom);
  const throttleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleZoom = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const zoom = map.getZoom();
    zoomRef.current = zoom;
    setCurrentZoom(zoom);

    if (zoom >= CROSS_SECTION_ZOOM_THRESHOLD && hoveredFeatureId.current !== undefined) {
      map.setFeatureState(
        { source: 'natural-earth', id: hoveredFeatureId.current },
        { hovered: false }
      );
      hoveredFeatureId.current = undefined;
      setHoveredCountry(null);
      map.getCanvas().style.cursor = '';
    }

    if (zoom < initialZoom + 1) {
      setSelectedCountry(null);
    }
  }, [mapRef, initialZoom]);

  const handleMouseMove = useCallback((evt: MapLayerMouseEvent) => {
    if (isTransitioning || viewMode !== 'GLOBE' || zoomRef.current >= CROSS_SECTION_ZOOM_THRESHOLD) return;
    
    if (throttleTimeoutRef.current) return;
    throttleTimeoutRef.current = setTimeout(() => {
      throttleTimeoutRef.current = null;
    }, 50);

    const map = mapRef.current;
    if (!map) return;

    let features: maplibregl.MapGeoJSONFeature[] = [];
    try {
      if (map.getLayer('countries-hover-fill')) {
        features = map.queryRenderedFeatures(evt.point, {
          layers: ['countries-hover-fill'],
        });
      }
    } catch {}

    if (hoveredFeatureId.current !== undefined) {
      map.setFeatureState(
        { source: 'natural-earth', id: hoveredFeatureId.current },
        { hovered: false }
      );
      hoveredFeatureId.current = undefined;
      setHoveredCountry(null);
    }

    if (features.length > 0) {
      const feature = features[0];
      const id = feature.id;
      const iso = (feature.properties?.ISO_A2 as string) ?? '';
      const name = (feature.properties?.NAME as string) ?? '';

      hoveredFeatureId.current = id;
      map.setFeatureState(
        { source: 'natural-earth', id },
        { hovered: true }
      );
      setHoveredCountry({ featureId: id, iso, name });
      map.getCanvas().style.cursor = INTERACTIVE_COUNTRIES[iso] ? 'pointer' : 'crosshair';
    } else {
      map.getCanvas().style.cursor = '';
    }
  }, [isTransitioning, viewMode, mapRef]);

  const handleMouseLeave = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    if (hoveredFeatureId.current !== undefined) {
      map.setFeatureState(
        { source: 'natural-earth', id: hoveredFeatureId.current },
        { hovered: false }
      );
      hoveredFeatureId.current = undefined;
    }
    setHoveredCountry(null);
    map.getCanvas().style.cursor = '';
  }, [mapRef]);

  const handleMapClick = useCallback((evt: MapLayerMouseEvent) => {
    if (isTransitioning || viewMode !== 'GLOBE') return;
    const map = mapRef.current;
    if (!map) return;

    let features: maplibregl.MapGeoJSONFeature[] = [];
    try {
      if (map.getLayer('countries-hover-fill')) {
        features = map.queryRenderedFeatures(evt.point, {
          layers: ['countries-hover-fill'],
        });
      }
    } catch {}

    if (features.length === 0) return;
    const iso = (features[0].properties?.ISO_A2 as string) ?? '';
    const country = INTERACTIVE_COUNTRIES[iso];
    if (!country) return;

    setIsTransitioning(true);
    setSelectedCountry(iso);

    map.flyTo({
      center: country.coordinates,
      zoom: ZOOMED_IN_ZOOM,
      pitch: 0,
      bearing: 0,
      duration: FLY_DURATION,
      essential: true,
    });

    setTimeout(() => {
      setIsTransitioning(false);
    }, FLY_DURATION + 200);
  }, [isTransitioning, viewMode, mapRef, setIsTransitioning]);

  return {
    hoveredCountry,
    selectedCountry,
    currentZoom,
    setSelectedCountry,
    handleZoom,
    handleMouseMove,
    handleMouseLeave,
    handleMapClick,
  };
}
