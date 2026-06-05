import { useState, useCallback } from "react";

/**
 * Works exactly like useState but keeps the value in sync with localStorage.
 * Safely falls back to `initialValue` when localStorage is unavailable or
 * the stored JSON is corrupted.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? (JSON.parse(raw) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const next =
          typeof value === "function"
            ? (value as (prev: T) => T)(prev)
            : value;
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          console.warn(`[useLocalStorage] Could not persist key "${key}"`, next);
        }
        return next;
      });
    },
    [key]
  );

  return [storedValue, setValue];
}
