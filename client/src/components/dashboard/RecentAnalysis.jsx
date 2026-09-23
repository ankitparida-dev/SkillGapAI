import React from 'react';
import { Clock, FileText, ChevronRight } from 'lucide-react';
import { recentAnalyses } from '../../utils/mockData';

export default function RecentAnalysis() {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Clock size={20} className="text-slate-500 dark:text-slate-400" />
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-base">
            Your Recent Analysis
          </h3>
        </div>
        <a
          href="#"
          className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1"
        >
          View All <ChevronRight size={16} />
        </a>
      </div>

      <div className="flex flex-col gap-3">
        {recentAnalyses.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between group hover:bg-slate-50 dark:hover:bg-slate-800/60 -mx-2 px-2 py-2 rounded-lg transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center shrink-0">
                <FileText
                  size={18}
                  className="text-blue-600 dark:text-blue-400"
                />
              </div>
              <div>
                <p className="text-base font-medium text-slate-800 dark:text-slate-100">
                  {item.role}
                </p>
                <p className="text-sm text-slate-400 dark:text-slate-500">
                  {item.type} · {item.date}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-medium px-2.5 py-1 rounded-md whitespace-nowrap ${
                  item.status === 'Completed'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                    : 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                }`}
              >
                {item.status}
              </span>
              <ChevronRight
                size={16}
                className="text-slate-300 dark:text-slate-600 group-hover:text-slate-500 transition-colors"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}