import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function RoadmapTimeline({ roadmap }) {
  // 1. Safe fallback: If roadmap is not an array or is empty, don't crash.
  if (!roadmap || !Array.isArray(roadmap) || roadmap.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
        <p className="text-sm font-medium">No roadmap generated for this analysis.</p>
        <p className="text-xs mt-1">Focus on the "Skill Gaps" listed above to improve your profile.</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-4 top-2 bottom-2 w-px bg-slate-200 dark:bg-slate-700" />

      <div className="flex flex-col gap-6">
        {roadmap.map((step, index) => (
          <div key={index} className="flex gap-4 relative">
            {/* Circle */}
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0 z-10">
              {/* 2. Use the week number if it exists, otherwise use the index */}
              {step.week || step.week_number || index + 1}
            </div>

            {/* Content */}
            <div className="flex-1 pt-1">
              {/* 3. Safely handle different key names from Python */}
              <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2">
                Week {step.week || step.week_number || index + 1}: {step.topic || step.title || step.milestone_title || 'Learning Milestone'}
              </h4>
              
              {/* 4. Safely render resources/skills if they exist */}
              <div className="flex flex-wrap gap-2">
                {step.skill && (
                  <span className="text-[11px] font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 rounded-md">
                    {step.skill}
                  </span>
                )}
                {step.resources && Array.isArray(step.resources) && step.resources.map((resource, i) => (
                  <span
                    key={i}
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