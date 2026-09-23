import React, { useState, useMemo } from 'react';
import { Compass, SearchX } from 'lucide-react';
import { allRoles } from '../utils/mockData';
import RoleFilters from '../components/roles/RoleFilters';
import RoleCard from '../components/roles/RoleCard';
import Skeleton from '../components/ui/Skeleton';
import useDelayedReady from '../hooks/useDelayedReady';

export default function RoleExplorer() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const ready = useDelayedReady(600);

  const filteredRoles = useMemo(() => {
    return allRoles.filter((role) => {
      const matchesCategory =
        activeCategory === 'All' || role.category === activeCategory;
      const searchText = `${role.role} ${role.description} ${role.skills.join(' ')}`.toLowerCase();
      const matchesQuery = searchText.includes(query.toLowerCase().trim());
      return matchesCategory && matchesQuery;
    });
  }, [query, activeCategory]);

  if (!ready) {
    return (
      <div>
        <div className="mb-6 lg:mb-8">
          <Skeleton className="h-4 w-24 mb-2" />
          <Skeleton className="h-12 w-80 mb-2" />
          <Skeleton className="h-5 w-96 max-w-full" />
        </div>
        <Skeleton className="h-12 w-full max-w-md rounded-lg mb-4" />
        <div className="flex gap-2 mb-6">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-9 w-24 rounded-full" />
          ))}
        </div>
        <Skeleton className="h-4 w-48 mb-4" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5"
            >
              <Skeleton className="h-6 w-44 mb-2" />
              <Skeleton className="h-4 w-24 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-5/6 mb-4" />
              <div className="flex gap-2 mb-4">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-14" />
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
          <Compass size={22} className="text-blue-600 dark:text-blue-400" />
          <p className="text-sm font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Explore
          </p>
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          Role Explorer
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg max-w-2xl">
          Browse {allRoles.length} career paths and see which skills matter most.
        </p>
      </div>

      <RoleFilters
        query={query}
        onQueryChange={setQuery}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      <p className="text-sm text-slate-400 dark:text-slate-500 mb-4">
        Showing {filteredRoles.length} of {allRoles.length} roles
      </p>

      {filteredRoles.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredRoles.map((role) => (
            <RoleCard key={role.id} role={role} />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <SearchX
            size={36}
            className="mx-auto mb-3 text-slate-300 dark:text-slate-600"
          />
          <p className="text-slate-500 dark:text-slate-400 text-base font-medium mb-1">
            No roles match your search
          </p>
          <p className="text-slate-400 dark:text-slate-500 text-sm">
            Try a different keyword or clear the filters.
          </p>
        </div>
      )}
    </div>
  );
}