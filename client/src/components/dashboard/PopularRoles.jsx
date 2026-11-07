import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Flame,
  Code2,
  BarChart3,
  Server,
  Users,
  ChevronRight,
} from 'lucide-react';
import { popularRoles } from '../../utils/mockData';

const roleIconMap = {
  'Frontend Developer': {
    Icon: Code2,
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
  },
  'Data Analyst': {
    Icon: BarChart3,
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
  },
  'Backend Developer': {
    Icon: Server,
    color: 'text-purple-600 dark:text-purple-400',
    bg: 'bg-purple-50 dark:bg-purple-950/40',
  },
  'Product Manager': {
    Icon: Users,
    color: 'text-orange-600 dark:text-orange-400',
    bg: 'bg-orange-50 dark:bg-orange-950/40',
  },
};

export default function PopularRoles() {
  const navigate = useNavigate();

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Flame size={20} className="text-slate-500 dark:text-slate-400" />
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-base">
            Popular Roles
          </h3>
        </div>
        <button
          onClick={() => navigate('/role-explorer')}
          className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1"
        >
          View All <ChevronRight size={16} />
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {popularRoles.map((item) => {
          const { Icon, color, bg } =
            roleIconMap[item.role] || roleIconMap['Frontend Developer'];

          return (
            <div
              key={item.id}
              onClick={() => navigate('/role-explorer')}
              className="flex items-center justify-between group hover:bg-slate-50 dark:hover:bg-slate-800/60 -mx-2 px-2 py-2 rounded-lg transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center shrink-0`}
                >
                  <Icon size={18} className={color} />
                </div>
                <div>
                  <p className="text-base font-medium text-slate-800 dark:text-slate-100">
                    {item.role}
                  </p>
                  <p className="text-sm text-slate-400 dark:text-slate-500">
                    {item.skills}
                  </p>
                </div>
              </div>
              <ChevronRight
                size={16}
                className="text-slate-300 dark:text-slate-600 group-hover:text-slate-500 transition-colors"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}