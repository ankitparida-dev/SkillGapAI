import React, { useState, useMemo } from 'react';
import { Compass, SearchX } from 'lucide-react';
import { allRoles } from '../utils/mockData';
import RoleFilters from '../components/roles/RoleFilters';
import RoleCard from '../components/roles/RoleCard';

export default function RoleExplorer() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredRoles = useMemo(() => {
    return allRoles.filter((role) => {
      const matchesCategory =
        activeCategory === 'All' || role.category === activeCategory;

      const searchText = `${role.role} ${role.description} ${role.skills.join(' ')}`.toLowerCase();
      const matchesQuery = searchText.includes(query.toLowerCase().trim());

      return matchesCategory && matchesQuery;
    });
  }, [query, activeCategory]);

  return (
    <div>
      {/* Header */}
      <div className="mb-6 lg:mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Compass
            size={20}
            className="text-blue-600 dark:text-blue-400"
          />
          <p className="text-xs font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Explore
          </p>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          Role Explorer
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-2xl">
          Browse {allRoles.length} career paths and see which skills matter
          most.
        </p>
      </div>

      {/* Filters */}
      <RoleFilters
        query={query}
        onQueryChange={setQuery}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      {/* Results count */}
      <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">
        Showing {filteredRoles.length} of {allRoles.length} roles
      </p>

      {/* Grid */}
      {filteredRoles.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredRoles.map((role) => (
            <RoleCard key={role.id} role={role} />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <SearchX
            size={32}
            className="mx-auto mb-3 text-slate-300 dark:text-slate-600"
          />
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">
            No roles match your search
          </p>
          <p className="text-slate-400 dark:text-slate-500 text-xs">
            Try a different keyword or clear the filters.
          </p>
        </div>
      )}
    </div>
  );
}