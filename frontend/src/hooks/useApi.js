import { useCallback, useEffect, useState } from "react";

// Runs `fetcher` whenever `deps` change and returns { data, error, loading, reload }.
//
// `loading` is DERIVED: a result is only "current" if it was fetched for the
// same deps as right now. So the instant deps change (page 1 -> 2) loading is
// true again, with no extra state juggling. The `cancelled` flag also stops a
// slow outdated response from overwriting a newer one.
// `deps` must be plain strings/numbers (they're compared via JSON).
export default function useApi(fetcher, deps = []) {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: null });

  const key = JSON.stringify([...deps, reloadKey]);

  useEffect(() => {
    let cancelled = false;
    fetcher()
      .then((data) => !cancelled && setResult({ key, data, error: null }))
      .catch((err) => !cancelled && setResult({ key, data: null, error: err.message }));
    return () => {
      cancelled = true;
    };
    // `fetcher` is a new function every render; `key` already captures its inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  const loading = result.key !== key;
  return {
    data: loading ? null : result.data,
    error: loading ? null : result.error,
    loading,
    reload,
  };
}