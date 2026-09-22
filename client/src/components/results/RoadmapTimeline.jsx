import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function RoadmapTimeline({ roadmap }) {
  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-4 top-2 bottom-2 w-px bg-slate-200 dark:bg-slate-700" />

      <div className="flex flex-col gap-6">
        {roadmap.map((step) => (
          <div key={step.week} className="flex gap-4 relative">
            {/* Circle */}
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0 z-10">
              {step.week}
            </div>

            {/* Content */}
            <div className="flex-1 pt-1">
              <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2">
                Week {step.week}: {step.title}
              </h4>
              <div className="flex flex-wrap gap-2">
                {step.resources.map((resource) => (
                  <span
                    key={resource}
                    className="text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md"
                  >
                    {resource}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}