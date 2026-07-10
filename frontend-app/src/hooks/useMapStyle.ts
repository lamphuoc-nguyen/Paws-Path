import { useState, useEffect } from 'react';
import { config } from '@maptiler/sdk';
import { MAP_STYLES } from '../config/mapConfig';
import type { MapVariant } from '../components/HUD/StyleSwitcher';

export function useMapStyle(mapVariant: MapVariant) {
  const [styleUrl, setStyleUrl] = useState<string>(`${MAP_STYLES[mapVariant]}?key=${config.apiKey}`);

  useEffect(() => {
    setStyleUrl(`${MAP_STYLES[mapVariant]}?key=${config.apiKey}`);
  }, [mapVariant]);

  return styleUrl;
}
