import { useState, useEffect, useRef } from 'react';
import { lsGet, lsSet } from '@/lib/formatters';

/**
 * useState backed by localStorage.
 * Reads initial value from storage, writes back on every change.
 */
export function useLocalStorage<T>(key: string, fallback: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => lsGet(key, fallback));

  useEffect(() => {
    lsSet(key, value);
  }, [key, value]);

  return [value, setValue];
}

/**
 * Write `value` to localStorage, optionally debounced.
 * delay=0  → immediate (critical data)
 * delay>0  → debounced (heavy/frequent writes)
 */
export function useLsWrite(key: string, value: unknown, delay = 0): void {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!delay) {
      lsSet(key, value);
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => lsSet(key, value), delay);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  });
}
