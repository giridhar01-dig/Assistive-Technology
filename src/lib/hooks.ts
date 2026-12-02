"use client";

/**
 * Small data-fetching hook that gives every page consistent
 * loading / success / error / empty handling for mock API calls.
 *
 * The fetcher runs in a microtask so the effect body itself never
 * performs synchronous state updates (react-hooks/set-state-in-effect).
 */

import { useCallback, useEffect, useRef, useState } from "react";

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useAsync<T>(
  fetcher: () => Promise<T>,
  deps: React.DependencyList = []
): AsyncState<T> & { reload: () => void } {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: true,
    error: null,
  });
  const fetcherRef = useRef(fetcher);
  const mounted = useRef(true);

  // Keep the latest fetcher available without touching refs during render.
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(() => {
    // Defer to a microtask: callers (effects, event handlers) stay sync,
    // state updates happen outside the effect body.
    queueMicrotask(() => {
      setState((prev) => ({ ...prev, loading: true, error: null }));
      fetcherRef
        .current()
        .then((data) => {
          if (mounted.current) setState({ data, loading: false, error: null });
        })
        .catch((err: unknown) => {
          if (mounted.current) {
            setState({
              data: null,
              loading: false,
              error: err instanceof Error ? err.message : "Something went wrong.",
            });
          }
        });
    });
  }, []);

  useEffect(() => {
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deps are caller-provided
  }, deps);

  return { ...state, reload: run };
}
