import { useState, useRef, useCallback } from 'react';
import type { MapGeoJSONFeature } from 'maplibre-gl';
import type { MapRef, MapLayerMouseEvent, ViewStateChangeEvent } from 'react-map-gl/maplibre';
import type { ViewMode } from '../types';
import { CROSS_SECTION_ZOOM_THRESHOLD, ZOOMED_IN_ZOOM, FLY_DURATION, INTERACTIVE_COUNTRIES } from '../config/mapConfig';
import { trackFeature } from '../services/featureAnalytics';

export function useMapInteractions(
  mapRef: React.RefObject<MapRef | null>,
  viewMode: ViewMode,
  isTransitioning: boolean,
  setIsTransitioning: (val: boolean) => void,
  initialZoom: number,
  setSelectedProvince: (val: string | null) => void,
  selectedProvince: string | null
) {
  const [hoveredCountry, setHoveredCountry] = useState<{
    featureId: number | string | undefined;
    iso: string;
    name: string;
  } | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [currentZoom, setCurrentZoom] = useState(initialZoom);
  const [hasCameraSettled, setHasCameraSettled] = useState(true);

  const hoveredFeatureId = useRef<number | string | undefined>(undefined);
  const hoveredProvinceId = useRef<number | string | undefined>(undefined);
  const zoomRef = useRef(initialZoom);
  const throttleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Remove the country highlight (fill + border) so it never draws on top of the provinces layer.
  const clearCountryHover = useCallback(() => {
    const map = mapRef.current;
    if (map && hoveredFeatureId.current !== undefined) {
      map.setFeatureState(
        { source: 'natural-earth', id: hoveredFeatureId.current },
        { hovered: false }
      );
    }
    hoveredFeatureId.current = undefined;
    setHoveredCountry(null);
  }, [mapRef]);

  const handleZoom = useCallback((evt?: ViewStateChangeEvent) => {
    const map = mapRef.current;
    if (!map) return;
    const zoom = map.getZoom();
    zoomRef.current = zoom;
    // Quantize React zoom state to 0.2 steps (matches all layer thresholds: 2.6, 3, 4, 5, 6)
    // so wheel zooming and flyTo animations don't trigger 60fps full-tree React re-renders.
    const bucket = Math.floor(zoom * 5) / 5;
    setCurrentZoom((prev) => (prev === bucket ? prev : bucket));

    if (zoom >= CROSS_SECTION_ZOOM_THRESHOLD - 2 && hoveredFeatureId.current !== undefined) {
      clearCountryHover();
      map.getCanvas().style.cursor = '';
    }

    // Zooming out far leaves the country, but only when the player zooms (wheel, pinch, drag).
    // The app's own camera flights also pass through low zooms: the fly-in to a country starts
    // there (and flyTo dips out mid-flight), and deselecting then left the fly-in waiting forever
    // for provinces that never loaded, ignoring every later click.
    if (zoom < initialZoom + 1 && evt?.originalEvent) {
      setSelectedCountry(null);
      setIsTransitioning(false);
      setHasCameraSettled(true);
    }
  }, [mapRef, initialZoom, clearCountryHover, setIsTransitioning]);

  const handleMouseMove = useCallback((evt: MapLayerMouseEvent) => {
    if (isTransitioning || viewMode !== 'GLOBE') return;

    if (throttleTimeoutRef.current) return;
    throttleTimeoutRef.current = setTimeout(() => {
      throttleTimeoutRef.current = null;
    }, 50);

    const map = mapRef.current;
    if (!map) return;

    if (zoomRef.current >= CROSS_SECTION_ZOOM_THRESHOLD - 2 && selectedCountry) {
      if (map.getLayer('provinces-fill')) {
        try {
          const provinceFeatures = map.queryRenderedFeatures(evt.point, { layers: ['provinces-fill'] });

          if (provinceFeatures.length > 0) {
            const feature = provinceFeatures[0];
            const slug = feature.properties?.slug;

            // Already-selected province: no hover interaction
            if (slug && slug === selectedProvince) {
              if (hoveredProvinceId.current !== undefined) {
                map.setFeatureState(
                  { source: 'provinces', id: hoveredProvinceId.current },
                  { hover: false }
                );
                hoveredProvinceId.current = undefined;
              }
              map.getCanvas().style.cursor = '';
              return;
            }

            const featureId = feature.id;

            if (featureId !== undefined) {
              if (hoveredProvinceId.current !== undefined && hoveredProvinceId.current !== featureId) {
                map.setFeatureState(
                  { source: 'provinces', id: hoveredProvinceId.current },
                  { hover: false }
                );
              }

              hoveredProvinceId.current = featureId;
              map.setFeatureState(
                { source: 'provinces', id: featureId },
                { hover: true }
              );
              
              map.getCanvas().style.cursor = 'pointer';
              return;
            }
          } else {
            if (hoveredProvinceId.current !== undefined) {
              map.setFeatureState(
                { source: 'provinces', id: hoveredProvinceId.current },
                { hover: false }
              );
              hoveredProvinceId.current = undefined;
            }
          }
        } catch (e) { console.error("Province hover error:", e); }
      }
    }

    // A country is selected: the provinces layer owns hover. Falling through here used to
    // re-highlight the whole country on top of the provinces whenever the cursor was not
    // exactly over a province polygon (coast gaps, islands, sub-pixel borders).
    if (selectedCountry) {
      clearCountryHover();
      map.getCanvas().style.cursor = '';
      return;
    }

    let features: MapGeoJSONFeature[] = [];
    try {
      if (map.getLayer('countries-hover-fill')) {
        features = map.queryRenderedFeatures(evt.point, {
          layers: ['countries-hover-fill'],
        });
      }
    } catch {
      // The style is still loading: no hover this time.
    }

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
      const iso = (feature.properties?.ISO_A2_EH as string) ?? '';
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
  }, [isTransitioning, viewMode, mapRef, selectedCountry, selectedProvince, clearCountryHover]);

  const handleMouseLeave = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    if (hoveredProvinceId.current !== undefined) {
      map.setFeatureState(
        { source: 'provinces', id: hoveredProvinceId.current },
        { hover: false }
      );
      hoveredProvinceId.current = undefined;
    }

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

    // Check for province clicks first if zoomed in
    if (zoomRef.current >= CROSS_SECTION_ZOOM_THRESHOLD - 2) {
      if (map.getLayer('provinces-fill')) {
        try {
          const provinceFeatures = map.queryRenderedFeatures(evt.point, { layers: ['provinces-fill'] });
          if (provinceFeatures.length > 0) {
            const feature = provinceFeatures[0];
            const slug = feature.properties?.slug;
            if (slug && slug !== selectedProvince) {
              trackFeature('map.province_click');
              setSelectedProvince(slug);

              // Fly to the clicked point (acts as a proxy for centroid on vector tiles)
              map.flyTo({
                center: evt.lngLat,
                zoom: 7,
                pitch: 0,
                bearing: 0,
                duration: FLY_DURATION,
                essential: true,
              });
            }
            return;
          }
        } catch {
          // layer might not exist yet
        }
      }
    }

    let features: MapGeoJSONFeature[] = [];
    if (!selectedCountry) {
      try {
        if (map.getLayer('countries-hover-fill')) {
          features = map.queryRenderedFeatures(evt.point, {
            layers: ['countries-hover-fill'],
          });
        }
      } catch {
        // The style is still loading: treat it as a click on nothing.
      }

      if (features.length === 0) return;
      const iso = (features[0].properties?.ISO_A2_EH as string) ?? '';
      const country = INTERACTIVE_COUNTRIES[iso];
      if (!country) return;

      setIsTransitioning(true);
      clearCountryHover();
      setSelectedCountry(iso);
      setHasCameraSettled(false);

      map.once('moveend', () => {
        setHasCameraSettled(true);
      });

      map.flyTo({
        center: country.coordinates,
        zoom: country.zoom ?? ZOOMED_IN_ZOOM,
        pitch: 0,
        bearing: 0,
        duration: FLY_DURATION,
        essential: true,
      });
    }
  }, [isTransitioning, viewMode, mapRef, setIsTransitioning, setSelectedProvince, selectedProvince, selectedCountry, clearCountryHover, setHasCameraSettled]);

  return {
    hoveredCountry,
    selectedCountry,
    currentZoom,
    setSelectedCountry,
    setHoveredCountry,
    hasCameraSettled,
    handleZoom,
    handleMouseMove,
    handleMouseLeave,
    handleMapClick,
  };
}
