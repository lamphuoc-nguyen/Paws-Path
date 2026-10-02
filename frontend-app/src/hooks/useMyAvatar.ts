import { useCallback, useEffect, useState } from 'react';

import { avatarApi } from '../services/avatarApi';

/** The signed-in player's saved avatar code; `save` persists a new one (null = default). */
export function useMyAvatar(enabled: boolean) {
    const [code, setCode] = useState<string | null>(null);

    useEffect(() => {
        if (!enabled) return;
        let cancelled = false;
        avatarApi
            .get()
            .then((c) => {
                if (!cancelled) setCode(c);
            })
            .catch(() => undefined); // keep the default avatar
        return () => {
            cancelled = true;
        };
    }, [enabled]);

    const save = useCallback(async (next: string | null) => {
        const saved = await avatarApi.save(next);
        setCode(saved);
        return saved;
    }, []);

    return { code, save };
}
