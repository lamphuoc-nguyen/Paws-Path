import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { passportApi } from "../services/passportApi";
import type { PassportStamp, StampResult } from "../services/passportApi";

const FOG_STORAGE_KEY = "pawpaths_fog_of_war";

function readFogPref(): boolean {
    try {
        return localStorage.getItem(FOG_STORAGE_KEY) !== "off";
    } catch {
        return true;
    }
}

/** The stamp shown on the open landmark card; `isNew` only on the visit that earned it. */
export interface CardStamp {
    landmarkId: string;
    stampedAt: string;
    isNew: boolean;
    xpAwarded: number;
}

/**
 * Passport stamps (landmarks visited) and the explored countries they reveal through the fog of
 * war. Stamping is server-side and idempotent; the hook skips the request for known stamps.
 */
export function usePassport(enabled: boolean) {
    const [stamps, setStamps] = useState<Map<string, PassportStamp>>(new Map());
    const [loaded, setLoaded] = useState(false);
    const [error, setError] = useState(false);
    const [cardStamp, setCardStamp] = useState<CardStamp | null>(null);
    const [fogEnabled, setFogEnabled] = useState<boolean>(readFogPref);
    const inFlight = useRef(new Set<string>());
    const stampsRef = useRef(stamps);
    useEffect(() => {
        stampsRef.current = stamps;
    }, [stamps]);

    const fetchPassport = useCallback(
        () =>
            passportApi
                .get()
                .then((passport) => {
                    setStamps(new Map(passport.stamps.map((s) => [s.landmarkId, s])));
                    setLoaded(true);
                    setError(false);
                })
                .catch(() => setError(true)),
        []
    );

    const load = useCallback(() => {
        setError(false);
        return fetchPassport();
    }, [fetchPassport]);

    useEffect(() => {
        if (enabled) void fetchPassport();
    }, [enabled, fetchPassport]);

    /** Stamps a landmark the player opened. Resolves with the server result only for new requests. */
    const visit = useCallback(async (landmarkId: string): Promise<StampResult | null> => {
        const known = stampsRef.current.get(landmarkId);
        if (known) {
            setCardStamp({ landmarkId, stampedAt: known.stampedAt, isNew: false, xpAwarded: 0 });
            return null;
        }
        if (inFlight.current.has(landmarkId)) return null;
        inFlight.current.add(landmarkId);
        try {
            const result = await passportApi.stamp(landmarkId);
            setStamps((prev) => new Map(prev).set(landmarkId, result.stamp));
            // Never downgrade a "new stamp" celebration with a later duplicate response.
            setCardStamp((cur) =>
                cur?.landmarkId === landmarkId && cur.isNew
                    ? cur
                    : { landmarkId, stampedAt: result.stamp.stampedAt, isNew: result.newStamp, xpAwarded: result.xpAwarded }
            );
            return result;
        } finally {
            inFlight.current.delete(landmarkId);
        }
    }, []);

    const clearCardStamp = useCallback(() => setCardStamp(null), []);

    const setFog = useCallback((on: boolean) => {
        setFogEnabled(on);
        try {
            localStorage.setItem(FOG_STORAGE_KEY, on ? "on" : "off");
        } catch {
            // preference only
        }
    }, []);

    const exploredIsos = useMemo(() => [...new Set([...stamps.values()].map((s) => s.countryIso2))], [stamps]);

    return {
        stamps,
        stampCount: stamps.size,
        exploredIsos,
        loaded,
        error,
        reload: load,
        visit,
        cardStamp,
        clearCardStamp,
        fogEnabled,
        setFog,
    };
}
