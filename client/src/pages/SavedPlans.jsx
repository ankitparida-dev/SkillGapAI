import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Search, SearchX, Trash2, Upload } from 'lucide-react';
import useSavedPlans from '../hooks/useSavedPlans';
import SavedPlanCard from '../components/saved/SavedPlanCard';
import Skeleton from '../components/ui/Skeleton';
import useDelayedReady from '../hooks/useDelayedReady';
import { useToast } from '../context/ToastContext';

const SORT_OPTIONS = [
  { value: 'recent', label: 'Most recent' },
  { value: 'ats', label: 'Highest ATS' },
  { value: 'match', label: 'Highest match' },
];

export default function SavedPlans() {
  const navigate = useNavigate();
  const toast = useToast();
  const { plans, remove, clearAll } = useSavedPlans();
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const ready = useDelayedReady(500);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    let list = plans.filter((p) => p.role.toLowerCase().includes(q));

    if (sortBy === 'recent') {
      list = [...list].sort(
        (a, b) => new Date(b.savedAt) - new Date(a.savedAt)
      );
    } else if (sortBy === 'ats') {
      list = [...list].sort((a, b) => b.atsScore - a.atsScore);
    } else if (sortBy === 'match') {
      list = [...list].sort((a, b) => b.matchScore - a.matchScore);
    }

    return list;
  }, [plans, query, sortBy]);

  const handleClearAll = () => {
    if (window.confirm('Delete all saved plans? This cannot be undone.')) {
      clearAll();
      toast.success('All saved plans cleared');
    }
  };

  if (!ready) {
    return (
      <div>
        <div className="mb-6 lg:mb-8">
          <Skeleton className="h-4 w-24 mb-2" />
          <Skeleton className="h-12 w-72 mb-2" />
          <Skeleton className="h-5 w-96 max-w-full" />
        </div>
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <Skeleton className="h-12 flex-1 max-w-md rounded-lg" />
          <Skeleton className="h-12 w-44 rounded-lg" />
        </div>
        <Skeleton className="h-4 w-48 mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5"
            >
              <div className="flex justify-between mb-3">
                <div className="flex-1">
                  <Skeleton className="h-6 w-36 mb-2" />
                  <Skeleton className="h-4 w-28" />
                </div>
                <Skeleton className="h-7 w-24 rounded-md" />
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <Skeleton className="h-20 w-full rounded-lg" />
                <Skeleton className="h-20 w-full rounded-lg" />
              </div>
              <div className="flex justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-5 w-28" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 lg:mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Bookmark size={22} className="text-blue-600 dark:text-blue-400" />
          <p className="text-sm font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Library
          </p>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-slate-100 mb-2">
              Saved Plans
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg max-w-2xl">
              Your bookmarked analyses and roadmaps.
            </p>
          </div>

          {plans.length > 0 && (
            <button
              onClick={handleClearAll}
              className="self-start flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 border border-slate-200 dark:border-slate-700 hover:border-red-300 dark:hover:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/30 px-4 py-2.5 rounded-lg transition-colors"
            >
              <Trash2 size={16} /> Clear all
            </button>
          )}
        </div>
      </div>

      {plans.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center max-w-xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center mx-auto mb-4">
            <Bookmark size={26} className="text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-lg mb-2">
            Nothing saved yet
          </h2>
          <p className="text-base text-slate-500 dark:text-slate-400 mb-6 max-w-sm mx-auto">
            Run a resume analysis and bookmark the results to see them here.
          </p>
          <button
            onClick={() => navigate('/resume-analysis')}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-base px-6 py-3 rounded-lg transition-colors"
          >
            <Upload size={18} /> Upload a resume
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search
                size={20}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by role..."
                className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <p className="text-sm text-slate-400 dark:text-slate-500 mb-4">
            Showing {filtered.length} of {plans.length} plans
          </p>

          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((plan) => (
                <SavedPlanCard key={plan.id} plan={plan} onDelete={remove} />
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
              <SearchX
                size={36}
                className="mx-auto mb-3 text-slate-300 dark:text-slate-600"
              />
              <p className="text-slate-500 dark:text-slate-400 text-base font-medium mb-1">
                No plans match "{query}"
              </p>
              <p className="text-slate-400 dark:text-slate-500 text-sm">
                Try a different keyword.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}