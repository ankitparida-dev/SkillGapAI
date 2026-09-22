import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertTriangle } from 'lucide-react';

import ScoreGauge from '../components/results/ScoreGauge';
import SkillGapChart from '../components/results/SkillGapChart';
import RoadmapTimeline from '../components/results/RoadmapTimeline';

import { mockResults, priorityColors } from '../utils/mockData';

export default function Results() {
  const navigate = useNavigate();
  const {
    atsScore,
    matchScore,
    summary,
    skillsFound,
    skillGaps,
    roadmap,
  } = mockResults;

  return (
    <div>
      {/* Header */}
      <div className="mb-6 lg:mb-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors mb-3"
        >
          <ArrowLeft size={14} /> Back to Home
        </button>

        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          Analysis Results
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-2xl">
          Here's how your resume stacks up — and what to learn next.
        </p>
      </div>

      {/* Score gauges */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm mb-6">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-6">
          Score Overview
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <ScoreGauge value={atsScore} label="ATS Integrity" color="#3b82f6" />
          <ScoreGauge
            value={matchScore}
            label="Skill Match Score"
            color="#10b981"
          />
        </div>

        {/* Summary */}
        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {summary}
          </p>
        </div>
      </div>

      {/* Two-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: Skill gaps chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle
              size={18}
              className="text-amber-500 dark:text-amber-400"
            />
            <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
              Skill Gaps to Close
            </h2>
          </div>

          <SkillGapChart data={skillGaps} />

          {/* Priority legend */}
          <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            {Object.entries(priorityColors).map(([level, colors]) => (
              <div key={level} className="flex items-center gap-2">
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: colors.bar }}
                />
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {level} priority
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: Skills found */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2
              size={18}
              className="text-emerald-500 dark:text-emerald-400"
            />
            <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
              Skills Found
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {skillsFound.map((skill) => (
              <span
                key={skill}
                className="text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-md"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Roadmap */}
      <div className="mt-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-6">
          Your 4-Week Learning Roadmap
        </h2>
        <RoadmapTimeline roadmap={roadmap} />
      </div>
    </div>
  );
}