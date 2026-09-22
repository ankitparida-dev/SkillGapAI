import { useEffect, useState } from 'react';
import { initialSavedPlans } from '../utils/mockData';

const STORAGE_KEY = 'saved-plans';

export default function useSavedPlans() {
  const [plans, setPlans] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
      // First visit → seed with the mock data
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialSavedPlans));
      return initialSavedPlans;
    } catch {
      return initialSavedPlans;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
  }, [plans]);

  const remove = (id) => {
    setPlans((prev) => prev.filter((p) => p.id !== id));
  };

  const clearAll = () => {
    setPlans([]);
  };

  return { plans, remove, clearAll };
}