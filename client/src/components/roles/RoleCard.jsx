import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, TrendingUp } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export default function RoleCard({ role }) {
  const navigate = useNavigate();
  const toast = useToast();

  // Hardcoded colors for dynamic categories
  const diffColors = {
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    text: 'text-blue-600 dark:text-blue-400'
  };

  const handleClick = () => {
    toast.info(`Starting analysis for ${role.role}...`);
    navigate('/results', {
      state: { targetRole: role.role, roleId: role.id },
    });
  };

  return (
    <button
      onClick={handleClick}
      className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md hover:border-blue-300 dark:hover:border-blue-800 hover:-translate-y-0.5 transition-all group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-lg group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
            {role.role}
          </h3>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-0.5">
            {role.category}
          </p>
        </div>
        <ArrowRight size={18} className="text-slate-300 dark:text-slate-600 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all mt-1 shrink-0" />
      </div>

      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-4 line-clamp-2">
        {role.description}
      </p>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {role.skills.slice(0, 3).map((skill) => (
          <span key={skill} className="text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded">
            {skill}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
        <span className={`text-xs font-semibold px-2.5 py-1 rounded ${diffColors.bg} ${diffColors.text}`}>
          {role.difficulty}
        </span>
        <span className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
          <TrendingUp size={12} /> {role.demand} demand
        </span>
      </div>
    </button>
  );
}