import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Trash2,
  Target,
  ArrowRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export default function SavedPlanCard({ plan, onDelete }) {
  const navigate = useNavigate();
  const toast = useToast();

  const formattedDate = new Date(plan.savedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleOpen = () => {
    navigate('/results', {
      state: { planId: plan.id, targetRole: plan.role },
    });
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`Delete the saved plan for "${plan.role}"?`)) {
      onDelete(plan.id);
      toast.success(`"${plan.role}" deleted`);
    }
  };

  return (
    <div
      onClick={handleOpen}
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md hover:border-blue-300 dark:hover:border-blue-800 hover:-translate-y-0.5 transition-all cursor-pointer group"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {plan.role}
          </h3>
          <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-400 dark:text-slate-500">
            <Calendar size={12} />
            <span>{formattedDate}</span>
          </div>
        </div>

        <span
          className={`text-[10px] font-semibold px-2 py-1 rounded-md whitespace-nowrap ${
            plan.status === 'Completed'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
              : 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
          }`}
        >
          {plan.status}
        </span>
      </div>

      {/* Scores */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-slate-50 dark:bg-slate-800/60 rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            {plan.status === 'Completed' ? (
              <CheckCircle2 size={11} />
            ) : (
              <Clock size={11} />
            )}
            ATS Score
          </div>
          <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {plan.atsScore}
            <span className="text-xs font-normal text-slate-400 dark:text-slate-500 ml-0.5">
              %
            </span>
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/60 rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            <Target size={11} />
            Match Score
          </div>
          <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {plan.matchScore}
            <span className="text-xs font-normal text-slate-400 dark:text-slate-500 ml-0.5">
              %
            </span>
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={handleDelete}
          className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 transition-colors"
        >
          <Trash2 size={13} /> Delete
        </button>
        <span className="flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 group-hover:gap-1.5 transition-all">
          View results <ArrowRight size={12} />
        </span>
      </div>
    </div>
  );
}