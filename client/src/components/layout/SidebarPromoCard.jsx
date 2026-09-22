import React from 'react';
import { Sparkles } from 'lucide-react';

export default function SidebarPromoCard() {
  return (
    <div className="relative mt-auto bg-gradient-to-br from-blue-50 to-sky-100/60 dark:from-blue-950/40 dark:to-sky-900/20 border border-blue-100 dark:border-blue-900/40 rounded-xl p-4 overflow-hidden">
      <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center mb-3">
        <Sparkles size={16} className="text-blue-600 dark:text-blue-400" />
      </div>

      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-snug mb-1">
        Build the skills.
        <br />
        Close the gap.
      </h4>
      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
        Grow your career.
      </p>

      <div className="absolute -bottom-1 -right-1 w-20 h-14 pointer-events-none opacity-70">
        <svg
          viewBox="0 0 100 60"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          <path
            d="M0 60 L30 25 L55 45 L80 15 L100 30 L100 60 Z"
            fill="#93c5fd"
            opacity="0.5"
          />
          <path
            d="M10 60 L40 35 L70 50 L100 25 L100 60 Z"
            fill="#60a5fa"
            opacity="0.4"
          />
        </svg>
      </div>
    </div>
  );
}