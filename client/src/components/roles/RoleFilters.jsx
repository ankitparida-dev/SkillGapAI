import React from 'react';
import { Search } from 'lucide-react';

// Removed 'Database' from the chips
const CATEGORIES = [
  'All',
  'Frontend & Design',
  'Full Stack',
  'Backend & Cloud',
  'Data & AI',
  'Mobile Development',
  'Security',
  'Product & Management'
];

export default function RoleFilters({ query, onQueryChange, activeCategory, onCategoryChange }) {
  return (
    <div className="flex flex-col gap-4 mb-6">
      <div className="relative max-w-md">
        <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search roles or skills..."
          className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => onCategoryChange(cat)}
            className={`text-sm font-medium px-4 py-2 rounded-full transition-colors ${
              activeCategory === cat
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-300 dark:hover:border-blue-800 hover:text-blue-600 dark:hover:text-blue-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
    </div>
  );
}