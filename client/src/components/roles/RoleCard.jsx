import { useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

// Color themes for the top border based on category
const THEMES = {
  'Frontend & Design': { border: 'border-t-blue-500', bg: 'bg-blue-50 dark:bg-blue-950/40', text: 'text-blue-600 dark:text-blue-400' },
  'Full Stack': { border: 'border-t-purple-500', bg: 'bg-purple-50 dark:bg-purple-950/40', text: 'text-purple-600 dark:text-purple-400' },
  'Backend & Cloud': { border: 'border-t-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-600 dark:text-emerald-400' },
  'Data & AI': { border: 'border-t-orange-500', bg: 'bg-orange-50 dark:bg-orange-950/40', text: 'text-orange-600 dark:text-orange-400' },
  'Mobile Development': { border: 'border-t-pink-500', bg: 'bg-pink-50 dark:bg-pink-950/40', text: 'text-pink-600 dark:text-pink-400' },
  'Database': { border: 'border-t-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-950/40', text: 'text-indigo-600 dark:text-indigo-400' },
  'Security': { border: 'border-t-red-500', bg: 'bg-red-50 dark:bg-red-950/40', text: 'text-red-600 dark:text-red-400' },
  'Product & Management': { border: 'border-t-amber-500', bg: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-600 dark:text-amber-400' },
  'Other Roles': { border: 'border-t-slate-500', bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-600 dark:text-slate-400' },
};

export default function RoleCard({ role }) {
  const navigate = useNavigate();
  const toast = useToast();
  
  const theme = THEMES[role.category] || THEMES['Other Roles'];

  const handleClick = () => {
    toast.info(`Starting analysis for ${role.role}...`);
    navigate('/results', {
      state: { targetRole: role.role, roleId: role.id },
    });
  };

  return (
    <button
      onClick={handleClick}
      className={`text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 border-t-4 ${theme.border} p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between h-full`}
    >
      <div>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-lg group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
              {role.role}
            </h3>
            <span className={`inline-flex items-center gap-1 mt-2 text-xs font-semibold px-2.5 py-1 rounded-md ${theme.bg} ${theme.text}`}>
              <Briefcase size={12} /> {role.category}
            </span>
            {role.isDynamic && (
              <span className="inline-flex mt-2 ml-2 text-xs font-semibold px-2.5 py-1 rounded-md bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
                Added from JD
              </span>
            )}
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center group-hover:bg-blue-50 dark:group-hover:bg-blue-950 transition-colors shrink-0">
            <ArrowRight size={16} className="text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>

        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6 line-clamp-2">
          {role.description}
        </p>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 mt-auto">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          {role.demand} Demand
        </span>
        <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:underline">
          Analyze Role
        </span>
      </div>
    </button>
  );
}