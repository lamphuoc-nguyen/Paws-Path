import { useCallback, useState } from 'react';

/** A "+XP" chip shown on the map for two seconds. */
export interface XpPopup {
  id: number;
  lng: number;
  lat: number;
  xp: number;
}

/** The "+XP" chips on the map; `showXpPopup` adds one that removes itself after two seconds. */
export function useXpPopups() {
  const [xpPopups, setXpPopups] = useState<XpPopup[]>([]);
  const showXpPopup = useCallback((lng: number, lat: number, xpAmount: number) => {
    const popup = { id: Date.now(), lng, lat, xp: xpAmount };
    setXpPopups(prev => [...prev, popup]);
    setTimeout(() => setXpPopups(prev => prev.filter(p => p.id !== popup.id)), 2000);
  }, []);
  return { xpPopups, showXpPopup };
}
