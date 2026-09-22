import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home as HomeIcon,
  ArrowLeft,
  Compass,
  FileText,
  LifeBuoy,
} from 'lucide-react';
import logo from '../assets/logo.png';
import useAuth from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

const suggestions = [
  {
    Icon: FileText,
    label: 'Resume Analysis',
    description: 'Upload and analyze your resume',
    to: '/resume-analysis',
  },
  {
    Icon: Compass,
    label: 'Role Explorer',
    description: 'Browse career paths and skills',
    to: '/role-explorer',
  },
];

export default function NotFound() {
  const navigate = useNavigate();
  const toast = useToast();
  const { isAuthenticated } = useAuth();

  const homePath = isAuthenticated ? '/' : '/login';

  const handleReport = () => {
    toast.info('Thanks — we noted this broken link');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      {/* Top bar with brand */}
      <header className="h-16 flex items-center px-6 lg:px-12">
        <button
          onClick={() => navigate(homePath)}
          className="flex items-center gap-2.5"
        >
          <img
            src={logo}
            alt="SkillGapAI"
            className="w-9 h-9 object-contain rounded-lg"
          />
          <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-slate-100">
            SkillGap
            <span className="bg-gradient-to-r from-blue-500 to-emerald-500 bg-clip-text text-transparent">
              AI
            </span>
          </span>
        </button>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl">
          {/* Big 404 */}
          <div className="text-center mb-8">
            <div className="inline-block relative">
              <span className="block text-[120px] sm:text-[160px] font-black leading-none bg-gradient-to-br from-blue-500 via-blue-600 to-emerald-500 bg-clip-text text-transparent select-none">
                404
              </span>
              {/* Glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-emerald-500/20 blur-3xl -z-10" />
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mb-3">
              This page doesn't exist
            </h1>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              The link may be broken, or the page may have been moved. Let's get
              you back on track.
            </p>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12">
            <button
              onClick={() => navigate(homePath)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm px-5 py-2.5 rounded-lg transition-colors shadow-sm"
            >
              <HomeIcon size={16} />
              {isAuthenticated ? 'Back to Home' : 'Go to Sign In'}
            </button>

            <button
              onClick={() => navigate(-1)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium text-sm px-5 py-2.5 rounded-lg transition-colors"
            >
              <ArrowLeft size={16} />
              Go back
            </button>
          </div>

          {/* Suggestions */}
          {isAuthenticated && (
            <div className="mb-10">
              <p className="text-xs font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase text-center mb-4">
                Try one of these
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {suggestions.map(({ Icon, label, description, to }) => (
                  <button
                    key={label}
                    onClick={() => navigate(to)}
                    className="text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-800 hover:-translate-y-0.5 transition-all group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center mb-3 group-hover:bg-blue-100 dark:group-hover:bg-blue-950/60 transition-colors">
                      <Icon
                        size={16}
                        className="text-blue-600 dark:text-blue-400"
                      />
                    </div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-0.5">
                      {label}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Report link */}
          <div className="text-center">
            <button
              onClick={handleReport}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              <LifeBuoy size={12} />
              Think this is a mistake? Report it
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="h-16 flex items-center justify-center px-6">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          © 2026 SkillGapAI · Analyze · Learn · Grow
        </p>
      </footer>
    </div>
  );
}