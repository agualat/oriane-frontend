import { useState, useEffect, useCallback } from "react";

export function useData<T>(
  fetcher: () => Promise<T>,
  deps: any[] = [],
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error fetching data");
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => { fetch(); }, [fetch]);

  return { data, loading, error, refetch: fetch };
}

export function useList<T>(
  fetcher: () => Promise<T>,
  deps: any[] = [],
) {
  return useData(fetcher, deps);
}

export function useMutation<T, R = any>(
  mutator: (data: T) => Promise<R>,
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutate = useCallback(async (data: T): Promise<R | null> => {
    setLoading(true);
    setError(null);
    try {
      const result = await mutator(data);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
      return null;
    } finally {
      setLoading(false);
    }
  }, [mutator]);

  return { mutate, loading, error };
}
