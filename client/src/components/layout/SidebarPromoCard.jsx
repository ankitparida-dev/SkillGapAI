import { Sparkles } from 'lucide-react';

export default function SidebarPromoCard() {
  return (
    <div className="relative mt-auto bg-gradient-to-br from-blue-50 to-sky-100/60 dark:from-[#191c1a] dark:to-[#151715] border border-blue-100 dark:border-[#2b302b] rounded-xl p-4 overflow-hidden">
      <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-[#252a25] flex items-center justify-center mb-3">
        <Sparkles size={18} className="text-blue-600 dark:text-lime-300" />
      </div>

      <h4 className="text-base font-bold text-slate-800 dark:text-slate-100 leading-snug mb-1">
        Build the skills.
        <br />
        Close the gap.
      </h4>
      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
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
            fill="#a3b18a"
            opacity="0.5"
          />
          <path
            d="M10 60 L40 35 L70 50 L100 25 L100 60 Z"
            fill="#78856a"
            opacity="0.4"
          />
        </svg>
      </div>
    </div>
  );
}