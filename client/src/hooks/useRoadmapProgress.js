import { useEffect, useState } from 'react';

const STORAGE_KEY = 'roadmap-progress';

export default function useRoadmapProgress() {
  const [completed, setCompleted] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
  }, [completed]);

  const toggle = (weekId) => {
    setCompleted((prev) =>
      prev.includes(weekId)
        ? prev.filter((id) => id !== weekId)
        : [...prev, weekId]
    );
  };

  const reset = () => setCompleted([]);

  return { completed, toggle, reset };
}