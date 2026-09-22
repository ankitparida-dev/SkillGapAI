import React, { useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  Target,
  BookOpen,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import logo from '../assets/logo.png';
import useAuth, { DEFAULT_USER } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

const features = [
  {
    Icon: Target,
    title: 'Match with Job Roles',
    description: 'See the exact skills employers want.',
  },
  {
    Icon: BookOpen,
    title: 'Personalized Roadmaps',
    description: 'A step-by-step plan to close your gaps.',
  },
  {
    Icon: TrendingUp,
    title: 'Track Your Growth',
    description: 'Watch your ATS score climb week over week.',
  },
];

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const redirectTo = location.state?.from || '/';

  // If already logged in, bounce to the intended page
  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Basic validation
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    // Simulate a network call
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    setLoading(false);

    login({ email: email.trim() });
    toast.success(`Welcome back, ${email.split('@')[0]}!`);
    navigate(redirectTo, { replace: true });
  };

  const handleQuickLogin = () => {
    login(DEFAULT_USER);
    toast.success('Signed in as Alex Carter');
    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      {/* ============ LEFT PANEL (Brand) ============ */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white p-12 flex-col justify-between">
        {/* Decorative glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3">
          <img
            src={logo}
            alt="SkillGapAI"
            className="w-11 h-11 object-contain rounded-lg bg-white/10 p-1"
          />
          <span className="font-bold text-xl tracking-tight">
            SkillGap
            <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
              AI
            </span>
          </span>
        </div>

        {/* Hero */}
        <div className="relative z-10 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 mb-6 backdrop-blur-sm">
            <Sparkles size={14} className="text-emerald-400" />
            <span className="text-xs font-medium">Powered by AI</span>
          </div>

          <h1 className="text-4xl font-bold leading-tight mb-4">
            Your Career,
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Smarter.
            </span>
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed mb-8">
            Upload your resume, pick a target role, and get a personalized
            roadmap to close your skill gaps.
          </p>

          {/* Features */}
          <div className="space-y-4">
            {features.map(({ Icon, title, description }) => (
              <div key={title} className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
                  <Icon size={16} className="text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="text-xs text-slate-400">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-xs text-slate-500">
          © 2026 SkillGapAI · Analyze · Learn · Grow
        </div>
      </div>

      {/* ============ RIGHT PANEL (Form) ============ */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          {/* Mobile brand */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8 justify-center">
            <img
              src={logo}
              alt="SkillGapAI"
              className="w-10 h-10 object-contain rounded-lg"
            />
            <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-slate-100">
              SkillGap
              <span className="bg-gradient-to-r from-blue-500 to-emerald-500 bg-clip-text text-transparent">
                AI
              </span>
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Welcome back
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">
            Sign in to continue to your dashboard.
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">
                Email
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <a
                  href="#"
                  className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Forgot?
                </a>
              </div>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition"
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <p className="text-xs text-red-500 dark:text-red-400">{error}</p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium text-sm py-2.5 rounded-lg transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
            <span className="text-xs text-slate-400 dark:text-slate-500">or</span>
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
          </div>

          {/* Quick login */}
          <button
            onClick={handleQuickLogin}
            className="w-full flex items-center justify-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-800 text-slate-700 dark:text-slate-200 font-medium text-sm py-2.5 rounded-lg transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
              AC
            </div>
            Continue as Alex Carter
          </button>

          {/* Sign up link */}
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center mt-8">
            Don't have an account?{' '}
            <a
              href="#"
              className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              Create one
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}