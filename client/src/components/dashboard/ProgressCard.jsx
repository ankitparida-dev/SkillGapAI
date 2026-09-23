import React from 'react';
import { TrendingUp, Flag } from 'lucide-react';

export default function ProgressCard() {
  return (
    <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-950/40 dark:to-emerald-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-900/40 p-6 shadow-sm relative overflow-hidden min-h-[220px]">
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp
          size={20}
          className="text-emerald-600 dark:text-emerald-400"
        />
      </div>

      <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-2">
        Small Steps. Big Progress.
      </h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-[240px]">
        Close your skill gaps, unlock new opportunities, and build the career
        you want.
      </p>

      <div className="absolute bottom-0 right-0 w-32 h-24 pointer-events-none">
        <svg
          viewBox="0 0 120 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          <path
            d="M0 100 L45 40 L75 70 L120 20 L120 100 Z"
            fill="#34d399"
            opacity="0.3"
          />
          <path
            d="M20 100 L60 55 L95 85 L120 60 L120 100 Z"
            fill="#10b981"
            opacity="0.5"
          />
        </svg>

        <div className="absolute top-3 right-4">
          <Flag
            size={18}
            className="text-emerald-700 dark:text-emerald-400 fill-emerald-600 dark:fill-emerald-500"
          />
        </div>
      </div>
    </div>
  );
}