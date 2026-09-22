import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, RotateCcw, Upload, Sparkles } from 'lucide-react';
import { fullRoadmap } from '../utils/mockData';
import ProgressBar from '../components/roadmap/ProgressBar';
import WeekCard from '../components/roadmap/WeekCard';
import useRoadmapProgress from '../hooks/useRoadmapProgress';
import { useToast } from '../context/ToastContext';

export default function LearningRoadmap() {
  const navigate = useNavigate();
  const toast = useToast();
  const { completed, toggle, reset } = useRoadmapProgress();

  const totalWeeks = fullRoadmap.length;
  const completedCount = completed.length;

  const handleReset = () => {
    reset();
    toast.info('Roadmap progress reset');
  };

  const handleToggleWeek = (id) => {
    const wasCompleted = completed.includes(id);
    toggle(id);
    toast.success(
      wasCompleted ? 'Week marked as incomplete' : 'Week marked as complete'
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6 lg:mb-8">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen size={20} className="text-blue-600 dark:text-blue-400" />
          <p className="text-xs font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Learning Path
          </p>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
              Your Learning Roadmap
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-2xl">
              A step-by-step plan to close your skill gaps and land your target
              role.
            </p>
          </div>

          {completedCount > 0 && (
            <button
              onClick={handleReset}
              className="self-start flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 px-3 py-2 rounded-lg transition-colors"
            >
              <RotateCcw size={14} /> Reset progress
            </button>
          )}
        </div>
      </div>

      {/* Progress card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm mb-6">
        <ProgressBar completed={completedCount} total={totalWeeks} />
      </div>

      {/* Roadmap cards */}
      <div className="flex flex-col gap-4">
        {fullRoadmap.map((week) => (
          <WeekCard
            key={week.id}
            week={week}
            isCompleted={completed.includes(week.id)}
            onToggle={handleToggleWeek}
          />
        ))}
      </div>

      {/* CTA at bottom */}
      {completedCount === totalWeeks ? (
        <div className="mt-6 bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-950/40 dark:to-emerald-900/20 border border-emerald-200 dark:border-emerald-900/60 rounded-2xl p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
            <Sparkles
              size={20}
              className="text-emerald-600 dark:text-emerald-400"
            />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-1">
              🎉 You've completed your roadmap!
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
              Upload a fresh resume to see how far you've come, or explore a new
              role.
            </p>
            <button
              onClick={() => navigate('/')}
              className="text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg transition-colors"
            >
              Analyze a new resume
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center shrink-0">
            <Upload size={18} className="text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-1">
              Ready for a different role?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Upload a new resume or pick a different target role to generate a
              fresh roadmap.
            </p>
            <button
              onClick={() => navigate('/resume-analysis')}
              className="text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg transition-colors"
            >
              Start new analysis
            </button>
          </div>
        </div>
      )}
    </div>
  );
}