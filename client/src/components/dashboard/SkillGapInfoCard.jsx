import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Target,
  Share2,
  BookOpen,
  GraduationCap,
  ChevronRight,
  Crosshair,
} from 'lucide-react';

export default function SkillGapInfoCard() {
  const navigate = useNavigate();

  // Define the features with their navigation routes
  const features = [
    {
      id: 1,
      Icon: Target,
      title: 'Match with Job Role',
      description: 'See skills required for your target role',
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-100 dark:bg-blue-950/50',
      route: '/role-explorer', // Navigates to explore roles
    },
    {
      id: 2,
      Icon: Share2,
      title: 'Identify Skill Gaps',
      description: "Find what's missing in your resume",
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-100 dark:bg-emerald-950/50',
      route: '/saved', // Navigates to saved analyses to see past gaps
    },
    {
      id: 3,
      Icon: BookOpen,
      title: 'Get Learning Roadmap',
      description: 'Step-by-step plan to build missing skills',
      color: 'text-purple-600 dark:text-purple-400',
      bg: 'bg-purple-100 dark:bg-purple-950/50',
      route: '/roadmap', // Navigates to the roadmap page
    },
    {
      id: 4,
      Icon: GraduationCap,
      title: 'Explore Resources',
      description: 'Curated courses, projects and more',
      color: 'text-orange-600 dark:text-orange-400',
      bg: 'bg-orange-100 dark:bg-orange-950/50',
      route: '/roadmap', // Navigates to the roadmap page (where resources live)
    },
  ];

  return (
    <div className="bg-blue-50/50 dark:bg-slate-900/50 rounded-2xl border border-blue-100 dark:border-slate-800 p-6 shadow-sm">
      <div className="flex justify-center mb-4">
        <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center">
          <Crosshair className="w-8 h-8 text-blue-600 dark:text-blue-400" />
        </div>
      </div>

      <h3 className="text-center font-bold text-slate-800 dark:text-slate-100 text-lg mb-2">
        Get Your Personalized
        <br />
        Skill Gap Analysis
      </h3>
      <p className="text-center text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-[260px] mx-auto">
        Know what skills you have, what you need, and how to get there — step
        by step.
      </p>

      <div className="flex flex-col gap-2">
        {features.map((feature) => (
          <div
            key={feature.id}
            onClick={() => navigate(feature.route)}
            className="flex items-center justify-between bg-white dark:bg-slate-900 rounded-xl px-3 py-3 hover:shadow-md hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer group border border-transparent dark:border-slate-800"
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-lg ${feature.bg} flex items-center justify-center shrink-0`}
              >
                <feature.Icon size={18} className={feature.color} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {feature.title}
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  {feature.description}
                </p>
              </div>
            </div>
            <ChevronRight
              size={16}
              className="text-slate-300 dark:text-slate-600 group-hover:text-slate-500 group-hover:translate-x-0.5 transition-all"
            />
          </div>
        ))}
      </div>
    </div>
  );
}