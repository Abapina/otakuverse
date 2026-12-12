import { useCallback, useEffect, useState } from 'react';
import { getNews } from '../services/newsService.js';

const REFRESH_MS = 10 * 60 * 1000;

/** Live news that refreshes itself every 10 minutes and when you come back to the tab. */
export function useNews() {
  const [state, setState] = useState({ data: null, error: null, loading: true });

  const load = useCallback(async (force = false) => {
    setState((s) => ({ ...s, loading: !s.data, error: null }));
    try {
      const data = await getNews({ force });
      setState({ data, error: null, loading: false });
    } catch (error) {
      setState((s) => ({ ...s, error, loading: false }));
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(() => load(true), REFRESH_MS);
    const onVisible = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [load]);

  return { ...state, items: state.data?.items ?? [], retry: () => load(true) };
}
