
import { useState } from 'react';

// A custom hook to synchronize state with localStorage.
function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(key, JSON.stringify(valueToStore));
        } catch (e: any) {
          // Robust handling for 'QuotaExceededError' - prevents app crashes
          if (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.message?.includes('exceeded the quota')) {
            if (Array.isArray(valueToStore)) {
              // Aggressive pruning to keep only the most recent 12 messages to free up space
              const pruned = valueToStore.slice(-12);
              try {
                window.localStorage.setItem(key, JSON.stringify(pruned));
                setStoredValue(pruned as unknown as T);
              } catch (retryError) {
                // If even 12 items fail, clear everything for this key
                window.localStorage.removeItem(key);
                setStoredValue(initialValue);
              }
            } else {
              window.localStorage.removeItem(key);
            }
          }
        }
      }
    } catch (error) {
      // Silent error handling for state update failures
    }
  };

  return [storedValue, setValue];
}

export default useLocalStorage;
