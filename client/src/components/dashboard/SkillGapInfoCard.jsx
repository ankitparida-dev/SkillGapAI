import React from 'react';
import {
  Target,
  Share2,
  BookOpen,
  GraduationCap,
  ChevronRight,
  Crosshair,
} from 'lucide-react';
import { infoFeatures } from '../../utils/mockData';

const iconMap = {
  Target: {
    Icon: Target,
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-100 dark:bg-blue-950/50',
  },
  Share2: {
    Icon: Share2,
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-100 dark:bg-emerald-950/50',
  },
  BookOpen: {
    Icon: BookOpen,
    color: 'text-purple-600 dark:text-purple-400',
    bg: 'bg-purple-100 dark:bg-purple-950/50',
  },
  GraduationCap: {
    Icon: GraduationCap,
    color: 'text-orange-600 dark:text-orange-400',
    bg: 'bg-orange-100 dark:bg-orange-950/50',
  },
};

export default function SkillGapInfoCard() {
  return (
    <div className="bg-blue-50/50 dark:bg-blue-950/20 rounded-2xl border border-blue-100 dark:border-blue-900/40 p-6 shadow-sm">
      <div className="flex justify-center mb-4">
        <div className="w-14 h-14 rounded-full bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center">
          <Crosshair className="w-7 h-7 text-blue-600 dark:text-blue-400" />
        </div>
      </div>

      <h3 className="text-center font-bold text-slate-800 dark:text-slate-100 text-base mb-2">
        Get Your Personalized
        <br />
        Skill Gap Analysis
      </h3>
      <p className="text-center text-xs text-slate-500 dark:text-slate-400 mb-6 max-w-[240px] mx-auto">
        Know what skills you have, what you need, and how to get there — step
        by step.
      </p>

      <div className="flex flex-col gap-2">
        {infoFeatures.map((feature) => {
          const { Icon, color, bg } = iconMap[feature.icon];

          return (
            <div
              key={feature.id}
              className="flex items-center justify-between bg-white dark:bg-slate-900 rounded-xl px-3 py-3 hover:shadow-sm transition-shadow cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center shrink-0`}
                >
                  <Icon size={16} className={color} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {feature.title}
                  </p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">
                    {feature.description}
                  </p>
                </div>
              </div>
              <ChevronRight
                size={14}
                className="text-slate-300 dark:text-slate-600"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}