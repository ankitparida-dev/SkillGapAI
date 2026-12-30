import { useState, useEffect, useMemo } from 'react';
import { Compass, SearchX } from 'lucide-react';
import api from '../services/api';
import RoleFilters from '../components/roles/RoleFilters';
import RoleCard from '../components/roles/RoleCard';
import Skeleton from '../components/ui/Skeleton';

const getRoleCategory = (role) => {
  const r = role.toLowerCase();
  if (r.includes('full-stack') || r.includes('full stack')) return 'Full Stack';
  if (r.includes('front') || r.includes('web') || r.includes('ui') || r.includes('designer')) return 'Frontend & Design';
  if (r.includes('back-end') || r.includes('backend') || r.includes('devops') || r.includes('cloud') || r.includes('sysadmin')) return 'Backend & Cloud';
  if (r.includes('database') || r.includes('dba')) return 'Database';
  if (r.includes('data') || r.includes('machine learning') || /\bai\b/.test(r) || r.includes('scientist')) return 'Data & AI';
  if (r.includes('mobile') || r.includes('ios') || r.includes('android')) return 'Mobile Development';
  if (r.includes('security') || r.includes('cyber')) return 'Security';
  if (r.includes('manager') || r.includes('product') || r.includes('executive') || r.includes('advocate')) return 'Product & Management';
  return 'Other Roles';
};

const CATEGORY_ORDER = [
  'Frontend & Design', 'Full Stack', 'Backend & Cloud', 'Data & AI', 'Database',
  'Mobile Development', 'Security', 'Product & Management', 'Other Roles'
];

export default function RoleExplorer() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await api.get('/roles');
        const formattedRoles = response.data.map((roleItem, index) => {
          const roleName = typeof roleItem === 'string' ? roleItem : roleItem.role || roleItem.base_devtype;
          return {
            ...roleItem,
            id: roleItem.id || roleItem.role_id || `role-${index}`,
            role: roleName,
            category: roleItem.category || getRoleCategory(roleName),
            description: roleItem.description
              || `Explore the required skills, market demand, and learning path for a ${roleName}.`,
            skills: roleItem.skills || ['View Skills', 'Market Data'],
            difficulty: roleItem.difficulty || 'Intermediate',
            demand: roleItem.demand || 'High',
            source: roleItem.source || 'catalog',
            isDynamic: Boolean(roleItem.isDynamic),
          };
        });
        setRoles(formattedRoles);
      } catch (error) {
        console.error("Failed to load roles from CSV", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRoles();
  }, []);

  const filteredRoles = useMemo(() => {
    return roles.filter((role) => {
      const matchesCategory = activeCategory === 'All' || role.category === activeCategory;
      const searchText = `${role.role} ${role.description} ${(role.skills || []).join(' ')}`.toLowerCase();
      const matchesQuery = searchText.includes(query.toLowerCase().trim());
      return matchesCategory && matchesQuery;
    });
  }, [roles, query, activeCategory]);

  const groupedRoles = useMemo(() => {
    const groups = {};
    filteredRoles.forEach(role => {
      if (!groups[role.category]) groups[role.category] = [];
      groups[role.category].push(role);
    });
    return groups;
  }, [filteredRoles]);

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
          Browse {roles.length} career paths from the role catalog, including roles added from job descriptions.
        </p>
      </div>

      <RoleFilters
        query={query}
        onQueryChange={setQuery}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      <p className="text-sm text-slate-400 dark:text-slate-500 mb-8 border-b border-slate-200 dark:border-slate-800 pb-4">
        Showing {filteredRoles.length} of {roles.length} roles
      </p>

      {filteredRoles.length > 0 ? (
        <div className="flex flex-col gap-12">
          {CATEGORY_ORDER.map((category) => {
            const categoryRoles = groupedRoles[category];
            if (!categoryRoles || categoryRoles.length === 0) return null;

            return (
              <div key={category}>
                <div className="flex items-center gap-3 mb-5">
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                    {category}
                  </h2>
                  <span className="bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 text-xs font-bold px-2.5 py-1 rounded-full">
                    {categoryRoles.length} {categoryRoles.length === 1 ? 'role' : 'roles'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {categoryRoles.map((role) => (
                    <RoleCard key={role.id} role={role} />
                  ))}
                </div>
              </div>
            );
          })}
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