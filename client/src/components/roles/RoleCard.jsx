import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, TrendingUp } from 'lucide-react';
import { difficultyColors } from '../../utils/mockData';
import { useToast } from '../../context/ToastContext';

export default function RoleCard({ role }) {
  const navigate = useNavigate();
  const toast = useToast();
  const diff = difficultyColors[role.difficulty];

  const handleClick = () => {
    toast.info(`Analyzing for ${role.role}...`);
    navigate('/results', {
      state: {
        roleId: role.id,
        targetRole: role.role,
      },
    });
  };

  return (
    <button
      onClick={handleClick}
      className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md hover:border-blue-300 dark:hover:border-blue-800 hover:-translate-y-0.5 transition-all group"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {role.role}
          </h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            {role.category}
          </p>
        </div>
        <ArrowRight
          size={16}
          className="text-slate-300 dark:text-slate-600 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all mt-1"
        />
      </div>

      {/* Description */}
      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4 line-clamp-2">
        {role.description}
      </p>

      {/* Skills */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {role.skills.slice(0, 3).map((skill) => (
          <span
            key={skill}
            className="text-[10px] font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded"
          >
            {skill}
          </span>
        ))}
        {role.skills.length > 3 && (
          <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 px-2 py-0.5">
            +{role.skills.length - 3} more
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
        <span
          className={`text-[10px] font-semibold px-2 py-0.5 rounded ${diff.bg} ${diff.text}`}
        >
          {role.difficulty}
        </span>
        <span className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
          <TrendingUp size={11} /> {role.demand} demand
        </span>
      </div>
    </button>
  );
}