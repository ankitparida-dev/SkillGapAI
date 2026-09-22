import { useEffect, useState } from 'react';

/**
 * Simulates a loading state.
 * @param {number} delay - ms to wait before returning true
 * @returns {boolean} - false while loading, true when ready
 */
export default function useDelayedReady(delay = 800) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  return ready;
}