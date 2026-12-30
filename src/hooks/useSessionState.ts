import { useEffect, useState } from 'react';

/** State that survives a refresh within this tab. Falls back to plain state if storage is blocked. */
export function useSessionState<T>(key: string, initial: () => T) {
  const [value, setValue] = useState<T>(() => {
    try { const raw = sessionStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : initial(); } catch { return initial(); }
  });
  useEffect(() => { try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* keep in memory */ } }, [key, value]);
  return [value, setValue] as const;
}
export const clearSessionState = (key: string) => { try { sessionStorage.removeItem(key); } catch { /* nothing stored */ } };
