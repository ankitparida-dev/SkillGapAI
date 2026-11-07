import React, { useState, useEffect, useMemo } from 'react';
import { Compass, SearchX, Loader2 } from 'lucide-react';
import api from '../services/api';
import RoleFilters from '../components/roles/RoleFilters';
import RoleCard from '../components/roles/RoleCard';
import Skeleton from '../components/ui/Skeleton';

// Helper function to assign a category based on the role name
const getRoleCategory = (role) => {
  const r = role.toLowerCase();
  if (r.includes('front')) return 'Frontend';
  if (r.includes('back') || r.includes('full')) return 'Backend';
  if (r.includes('data') || r.includes('machine')) return 'Data';
  if (r.includes('manager') || r.includes('product')) return 'Product';
  return 'Other';
};

export default function RoleExplorer() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  // Fetch real roles from your CSV via the Node backend
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await api.get('/roles');
        
        // Map the raw strings into the object format your RoleCard expects
        const formattedRoles = response.data.map((roleName, index) => ({
          id: `role-${index}`,
          role: roleName,
          category: getRoleCategory(roleName),
          description: `Explore the required skills, market demand, and personalized learning path for a ${roleName}.`,
          skills: ['View Skills', 'Market Data'], // Placeholder for UI
          difficulty: 'Intermediate',
          demand: 'High'
        }));

        setRoles(formattedRoles);
      } catch (error) {
        console.error("Failed to load roles from CSV", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRoles();
  }, []);

  // Filter based on search and category
  const filteredRoles = useMemo(() => {
    return roles.filter((role) => {
      const matchesCategory = activeCategory === 'All' || role.category === activeCategory;
      const searchText = `${role.role} ${role.description}`.toLowerCase();
      const matchesQuery = searchText.includes(query.toLowerCase().trim());
      return matchesCategory && matchesQuery;
    });
  }, [roles, query, activeCategory]);

  if (loading) {
    return (
      <div>
        <div className="mb-6 lg:mb-8">
          <Skeleton className="h-4 w-24 mb-2" />
          <Skeleton className="h-12 w-80 mb-2" />
          <Skeleton className="h-5 w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
             <Skeleton key={i} className="h-64 rounded-2xl w-full" />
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
          <p className="text-sm font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">Explore</p>
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-slate-100 mb-2">Role Explorer</h1>
        <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg max-w-2xl">
          Browse {roles.length} career paths extracted directly from the real-world job market dataset.
        </p>
      </div>

      <RoleFilters
        query={query}
        onQueryChange={setQuery}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      <p className="text-sm text-slate-400 dark:text-slate-500 mb-4">
        Showing {filteredRoles.length} of {roles.length} roles
      </p>

      {filteredRoles.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredRoles.map((role) => (
            <RoleCard key={role.id} role={role} />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <SearchX size={36} className="mx-auto mb-3 text-slate-300 dark:text-slate-600" />
          <p className="text-slate-500 dark:text-slate-400 text-base font-medium mb-1">No roles match your search</p>
          <p className="text-slate-400 dark:text-slate-500 text-sm">Try a different keyword or clear the filters.</p>
        </div>
      )}
    </div>
  );
}