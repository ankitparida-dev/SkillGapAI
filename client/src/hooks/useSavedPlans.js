import { useEffect, useState } from 'react';
import { initialSavedPlans } from '../utils/mockData';

const STORAGE_KEY = 'saved-plans';

export default function useSavedPlans() {
  const [plans, setPlans] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialSavedPlans));
      return initialSavedPlans;
    } catch {
      return initialSavedPlans;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
  }, [plans]);

  /**
   * Add a plan, or remove it if a plan with the same `key` already exists.
   * Returns { action: 'added' | 'removed' }.
   */
  const toggle = (plan) => {
    const exists = plans.some((p) => p.key === plan.key);
    if (exists) {
      setPlans((prev) => prev.filter((p) => p.key !== plan.key));
      return { action: 'removed' };
    }
    setPlans((prev) => [plan, ...prev]);
    return { action: 'added' };
  };

  const remove = (id) => {
    setPlans((prev) => prev.filter((p) => p.id !== id));
  };

  const clearAll = () => setPlans([]);

  const findByKey = (key) => plans.find((p) => p.key === key);

  return { plans, toggle, remove, clearAll, findByKey };
}