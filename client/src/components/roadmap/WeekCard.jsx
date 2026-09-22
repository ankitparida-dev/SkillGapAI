import React, { useState } from 'react';
import {
  ChevronDown,
  Clock,
  ExternalLink,
  Check,
} from 'lucide-react';
import { resourceTypeColors } from '../../utils/mockData';

export default function WeekCard({ week, isCompleted, onToggle }) {
  const [open, setOpen] = useState(!isCompleted);

  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all ${
        isCompleted
          ? 'border-emerald-200 dark:border-emerald-900/60'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* Header */}
      <div
        className="flex items-center gap-4 p-5 cursor-pointer"
        onClick={() => setOpen((v) => !v)}
      >
        {/* Week badge */}
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 transition-colors ${
            isCompleted
              ? 'bg-emerald-500 text-white'
              : 'bg-blue-600 text-white'
          }`}
        >
          {isCompleted ? <Check size={18} /> : week.week}
        </div>

        {/* Title + meta */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
            Week {week.week}: {week.title}
          </h3>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
              <Clock size={12} /> ~{week.hours}h
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500">
              {week.resources.length} resources
            </span>
          </div>
        </div>

        {/* Expand arrow */}
        <ChevronDown
          size={18}
          className={`text-slate-400 dark:text-slate-500 transition-transform shrink-0 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </div>

      {/* Body */}
      {open && (
        <div className="px-5 pb-5 border-t border-slate-100 dark:border-slate-800 pt-5">
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            {week.description}
          </p>

          {/* Resources */}
          <div className="flex flex-col gap-2 mb-5">
            {week.resources.map((r) => {
              const colors =
                resourceTypeColors[r.type] || resourceTypeColors.Tool;
              return (
                <a
                  key={r.name}
                  href={r.url}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded ${colors.bg} ${colors.text}`}
                    >
                      {r.type}
                    </span>
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                      {r.name}
                    </span>
                  </div>
                  <ExternalLink
                    size={14}
                    className="text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                  />
                </a>
              );
            })}
          </div>

          {/* Mark complete */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggle(week.id);
            }}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isCompleted
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-950/60'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isCompleted ? (
              <>
                <Check size={16} /> Mark as incomplete
              </>
            ) : (
              <>
                <Check size={16} /> Mark as complete
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}