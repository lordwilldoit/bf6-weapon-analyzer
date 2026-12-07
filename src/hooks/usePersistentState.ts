import { useEffect, useState } from 'react';

/** useState that remembers its value in localStorage. Falls back silently when storage is blocked. */
export function usePersistentState<T>(key: string, initial: T, isValid: (v: unknown) => boolean = () => true) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw != null) {
        const parsed = JSON.parse(raw);
        if (isValid(parsed)) return parsed as T;
      }
    } catch {
      /* storage unavailable */
    }
    return initial;
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  }, [key, value]);
  return [value, setValue] as const;
}
