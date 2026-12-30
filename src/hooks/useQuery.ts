import { useEffect, useRef, useState, type DependencyList } from 'react';
import { services } from '@/services';

export interface QueryState<T> { data: T | undefined; loading: boolean; error: string | null }

/** Runs a service read and repeats it whenever shared data changes, in this tab or another. */
export function useQuery<T>(read: () => Promise<T>, deps: DependencyList = []): QueryState<T> {
  const [state, setState] = useState<QueryState<T>>({ data: undefined, loading: true, error: null });
  const latest = useRef(read);
  latest.current = read;

  useEffect(() => {
    let run = 0;
    let live = true;
    const load = async () => {
      const mine = ++run;
      try {
        const data = await latest.current();
        if (live && mine === run) setState({ data, loading: false, error: null });
      } catch (e) {
        if (live && mine === run) setState((s) => ({ ...s, loading: false, error: (e as Error).message }));
      }
    };
    setState((s) => ({ ...s, loading: true }));
    void load();
    const stop = services.changes.subscribe(() => void load());
    return () => { live = false; stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
