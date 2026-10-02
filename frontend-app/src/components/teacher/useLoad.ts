import { useCallback, useEffect, useState } from 'react';

type Settled<T> = { loader: unknown; nonce: number; data: T | null; error: unknown };

/**
 * Runs `loader` on mount and whenever its identity changes (wrap it in useCallback).
 * `reload()` re-runs it. `loading` is derived, so a changed loader never shows stale data as fresh.
 */
export function useLoad<T>(loader: () => Promise<T>) {
  const [nonce, setNonce] = useState(0);
  const [res, setRes] = useState<Settled<T> | null>(null);

  useEffect(() => {
    let cancelled = false;
    loader().then(
      (data) => {
        if (!cancelled) setRes({ loader, nonce, data, error: null });
      },
      (error: unknown) => {
        if (!cancelled) setRes({ loader, nonce, data: null, error: error ?? new Error('load failed') });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [loader, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const loading = !res || res.loader !== loader || res.nonce !== nonce;

  return {
    data: loading ? null : res.data,
    loading,
    error: !loading && res?.error ? res.error : null,
    reload,
  };
}
