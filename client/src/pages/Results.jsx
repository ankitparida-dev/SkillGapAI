import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Target,
  Info,
  Bookmark,
  BookmarkCheck,
} from 'lucide-react';

import ScoreGauge from '../components/results/ScoreGauge';
import SkillGapChart from '../components/results/SkillGapChart';
import RoadmapTimeline from '../components/results/RoadmapTimeline';
import ResultsSkeleton from '../components/results/ResultsSkeleton';

import { mockResults, priorityColors } from '../utils/mockData';
import useSavedPlans from '../hooks/useSavedPlans';
import useDelayedReady from '../hooks/useDelayedReady';
import { useToast } from '../context/ToastContext';

export default function Results() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { toggle, findByKey } = useSavedPlans();
  const ready = useDelayedReady(800);

  const { fileName, fileSize, targetRole } = location.state || {};
  const hasContext = Boolean(fileName || targetRole);

  const {
    atsScore,
    matchScore,
    summary,
    skillsFound,
    skillGaps,
    roadmap,
  } = mockResults;

  // Stable dedupe key
  const today = new Date().toISOString().slice(0, 10);
  const roleSlug = (targetRole || 'frontend-developer')
    .toLowerCase()
    .replace(/\s+/g, '-');
  const planKey = `${roleSlug}-${today}`;

  const isSaved = Boolean(findByKey(planKey));

  const handleToggleSave = () => {
    const result = toggle({
      id: `plan-${Date.now()}`,
      key: planKey,
      role: targetRole || 'Frontend Developer',
      savedAt: new Date().toISOString(),
      atsScore,
      matchScore,
      status: 'In Progress',
    });

    if (result.action === 'added') {
      toast.success('Saved to Plans');
    } else {
      toast.info('Removed from saved plans');
    }
  };

  // Show skeleton while loading
  if (!ready) {
    return <ResultsSkeleton />;
  }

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

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
              Analysis Results
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-2xl">
              Here's how your resume stacks up — and what to learn next.
            </p>
          </div>

          <button
            onClick={handleToggleSave}
            className={`self-start flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors border ${
              isSaved
                ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950/60'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck size={16} /> Saved
              </>
            ) : (
              <>
                <Bookmark size={16} /> Save to Plans
              </>
            )}
          </button>
        </div>
      </div>

      {/* Context banner */}
      {hasContext ? (
        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 rounded-xl px-4 py-3 mb-6 flex flex-wrap items-center gap-x-6 gap-y-2">
          {fileName && (
            <div className="flex items-center gap-2">
              <FileText
                size={14}
                className="text-blue-600 dark:text-blue-400 shrink-0"
              />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate max-w-[240px]">
                {fileName}
              </span>
              {fileSize && (
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  ({(fileSize / 1024 / 1024).toFixed(2)} MB)
                </span>
              )}
            </div>
          )}
          {targetRole && (
            <div className="flex items-center gap-2">
              <Target
                size={14}
                className="text-emerald-600 dark:text-emerald-400 shrink-0"
              />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Target: {targetRole}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50 rounded-xl px-4 py-3 mb-6 flex items-center gap-2">
          <Info
            size={14}
            className="text-amber-600 dark:text-amber-400 shrink-0"
          />
          <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
            You're viewing a <strong>sample analysis</strong>. Upload a resume to
            get your personalized results.
          </span>
          <button
            onClick={() => navigate('/resume-analysis')}
            className="ml-auto text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
          >
            Upload now →
          </button>
        </div>
      )}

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

        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {summary}
          </p>
        </div>
      </div>

      {/* Two-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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