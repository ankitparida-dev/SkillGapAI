import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Search, SearchX, Upload } from 'lucide-react';
import api from '../services/api';
import Skeleton from '../components/ui/Skeleton';
import { useToast } from '../context/ToastContext';
import ModelScopeDrawer from '../components/ModelScopeDrawer';
import { sanitizeAnalysis } from '../utils/skillSignal';

const SORT_OPTIONS = [
  { value: 'recent', label: 'Most recent' },
  { value: 'ats', label: 'Highest ATS' },
  { value: 'match', label: 'Highest match' },
];

export default function SavedPlans() {
  const navigate = useNavigate();
  const toast = useToast();
  
  // State for fetching data
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');

  // Fetch real data from MongoDB on page load
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/analyze/history');
        setPlans(response.data.map(sanitizeAnalysis));
      } catch (error) {
        console.error("Failed to fetch history:", error);
        toast.error("Failed to load saved plans. Are you logged in?");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [toast]);

  // Filter and Sort Logic
  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    let list = plans.filter((p) => p.matchedRole.toLowerCase().includes(q));

    if (sortBy === 'recent') {
      list = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'ats') {
      list = [...list].sort((a, b) => b.atsScore - a.atsScore);
    } else if (sortBy === 'match') {
      list = [...list].sort((a, b) => b.matchScore - a.matchScore);
    }
    return list;
  }, [plans, query, sortBy]);

  // Loading State (Skeleton)
  if (loading) {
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
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 lg:mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Bookmark size={22} className="text-blue-600 dark:text-blue-400" />
          <p className="text-sm font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">Library</p>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-slate-100 mb-2">Saved Plans</h1>
            <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg max-w-2xl">Your bookmarked analyses and roadmaps.</p>
          </div>
          <ModelScopeDrawer />
        </div>
      </div>

      {plans.length === 0 ? (
        /* Empty State */
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center max-w-xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center mx-auto mb-4">
            <Bookmark size={26} className="text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-lg mb-2">Nothing saved yet</h2>
          <p className="text-base text-slate-500 dark:text-slate-400 mb-6 max-w-sm mx-auto">
            Run a resume analysis to see your history here.
          </p>
          <button onClick={() => navigate('/resume-analysis')} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-base px-6 py-3 rounded-lg transition-colors">
            <Upload size={18} /> Upload a resume
          </button>
        </div>
      ) : (
        <>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text" value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by role..."
                className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base font-medium cursor-pointer">
              {SORT_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>

          <p className="text-sm text-slate-400 dark:text-slate-500 mb-4">Showing {filtered.length} of {plans.length} analyses</p>

          {/* Grid */}
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((plan) => (
                <div key={plan._id} onClick={() => navigate('/results', { state: { analysisData: plan } })} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group">
                  
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-lg truncate group-hover:text-blue-600 transition-colors">{plan.matchedRole}</h3>
                      <p className="text-sm text-slate-400 mt-1">{new Date(plan.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-600">Completed</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-slate-50 dark:bg-slate-800/60 rounded-lg p-3">
                      <p className="text-xs font-medium text-slate-500 mb-1">ATS Score</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{plan.atsScore}%</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/60 rounded-lg p-3">
                      <p className="text-xs font-medium text-slate-500 mb-1">Match Score</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{plan.matchScore}%</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                    <span className="flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400 group-hover:gap-1.5 transition-all">
                      View results <span>→</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 p-12 text-center">
              <SearchX size={36} className="mx-auto mb-3 text-slate-300" />
              <p className="text-slate-500 text-base font-medium mb-1">No plans match "{query}"</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}