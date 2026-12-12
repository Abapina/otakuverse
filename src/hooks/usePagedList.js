import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * "Load more" lists. fetchPage(page) must resolve to { items, hasNextPage, source }.
 * Resets to page 1 whenever deps change (e.g. filters).
 */
export function usePagedList(fetchPage, deps) {
  const [state, setState] = useState({ items: [], page: 0, hasNextPage: false, loading: true, loadingMore: false, error: null, source: null });
  const run = useRef(0);

  const load = useCallback(
    async (page, id) => {
      setState((s) => ({ ...s, error: null, loading: page === 1, loadingMore: page > 1 }));
      try {
        const res = await fetchPage(page);
        if (id !== run.current) return; // filters changed meanwhile
        setState((s) => {
          const seen = new Set(page === 1 ? [] : s.items.map((a) => a.id));
          const fresh = res.items.filter((a) => !seen.has(a.id));
          return {
            items: page === 1 ? res.items : [...s.items, ...fresh],
            page,
            hasNextPage: res.hasNextPage,
            loading: false,
            loadingMore: false,
            error: null,
            source: res.source,
          };
        });
      } catch (error) {
        if (id !== run.current) return;
        setState((s) => ({ ...s, loading: false, loadingMore: false, error }));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    deps,
  );

  useEffect(() => {
    run.current += 1;
    setState((s) => ({ ...s, items: [], page: 0 }));
    load(1, run.current);
  }, [load]);

  return {
    ...state,
    loadMore: () => load(state.page + 1, run.current),
    retry: () => load(Math.max(1, state.page + (state.items.length ? 1 : 0)), run.current),
  };
}
