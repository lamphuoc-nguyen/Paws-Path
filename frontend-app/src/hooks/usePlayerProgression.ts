import { useState, useCallback } from 'react';

interface ProgressionState {
  level: number;
  xp: number;
  maxXp: number;
}

export function usePlayerProgression(initialLevel = 12, initialXp = 650, initialMaxXp = 1000) {
  const [state, setState] = useState<ProgressionState>({
    level: initialLevel,
    xp: initialXp,
    maxXp: initialMaxXp,
  });

  const addXp = useCallback((amount: number) => {
    if (amount <= 0) return;

    setState((prev) => {
      let newXp = prev.xp + amount;
      let newLevel = prev.level;
      let newMaxXp = prev.maxXp;

      while (newXp >= newMaxXp) {
        newXp -= newMaxXp;
        newLevel += 1;
        // Basic progression curve: increase next level's requirement by 20%
        newMaxXp = Math.floor(newMaxXp * 1.2); 
      }

      return {
        level: newLevel,
        xp: newXp,
        maxXp: newMaxXp,
      };
    });
  }, []);

  const setProgress = useCallback((level: number, xp: number, maxXp: number) => {
    setState({ level, xp, maxXp });
  }, []);

  return { ...state, addXp, setProgress };
}
