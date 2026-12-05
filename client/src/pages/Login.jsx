import React, { useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Sparkles, User, Loader2, ArrowLeft, Key } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import logo from '../assets/logo.png';
import api from '../services/api';
import useAuth from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { login, isAuthenticated } = useAuth();

  // Main modes: 'login', 'register', 'forgot'
  const [mode, setMode] = useState('login');

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Forgot password state
  const [resetStep, setResetStep] = useState(1);
  const [resetToken, setResetToken] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const redirectTo = location.state?.from || '/';

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const completeAuthSuccess = (data, customGreeting) => {
    localStorage.setItem('token', data.token);
    // Pass the ENTIRE user object (including role)
    login(data.user);
    const firstName = data.user?.name?.split(' ')[0] || 'there';
    toast.success(customGreeting || `Welcome back, ${firstName}!`);
    navigate(redirectTo, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) return setError('Please fill in all fields.');
    if (mode === 'register' && !name.trim()) return setError('Please enter your name.');

    setLoading(true);
    try {
      if (mode === 'register') {
        await api.post('/auth/register', { name, email, password });
        toast.success('Account created! Please log in.');
        setMode('login');
      } else {
        const response = await api.post('/auth/login', { email, password });
        completeAuthSuccess(response.data);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  // --- GOOGLE OAUTH HANDLERS ---
  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    if (!credentialResponse?.credential) {
      return setError('Google sign-in did not return a credential.');
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/google', {
        credential: credentialResponse.credential,
      });
      completeAuthSuccess(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Google authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    setError('Google sign-in was cancelled or failed.');
  };

  // --- FORGOT PASSWORD HANDLERS ---
  const handleForgotRequest = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setResetToken(res.data.resetToken);
      toast.success('Reset token generated!');
      setResetStep(2);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate reset token.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token: resetToken, newPassword });
      toast.success('Password reset successfully! Please log in.');
      setMode('login');
      setResetStep(1);
      setPassword('');
      setNewPassword('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-600/30 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-500/20 blur-[120px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-5xl flex rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl my-8 mx-4">

        {/* Left Side - Brand */}
        <div className="hidden lg:flex w-1/2 flex-col justify-between p-12 bg-slate-900/80 border-r border-white/5">
          <div className="flex items-center gap-3">
            <img src={logo} alt="SkillGapAI" className="w-10 h-10 object-contain rounded-lg bg-white/10 p-1" />
            <span className="font-bold text-2xl tracking-tight text-white">
              SkillGap<span className="text-emerald-400">AI</span>
            </span>
          </div>
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 mb-6 text-blue-400">
              <Sparkles size={14} />
              <span className="text-xs font-semibold tracking-wide uppercase">AI-Powered Career Analysis</span>
            </div>
            <h1 className="text-4xl font-bold text-white leading-tight mb-4">
              Discover your true <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">Market Value.</span>
            </h1>
            <p className="text-slate-400 text-base leading-relaxed max-w-md">
              Upload your resume, link your GitHub, and let our Python ML engine identify exactly what skills you need to land your dream job.
            </p>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <span>© 2026 SkillGapAI</span>
          </div>
        </div>

        {/* Right Side - Forms */}
        <div className="w-full lg:w-1/2 p-8 sm:p-12 relative flex flex-col justify-center bg-slate-900/40">

          <button
            type="button"
            onClick={() => { setMode('login'); navigate('/'); }}
            className="absolute top-8 left-8 text-slate-400 hover:text-white flex items-center gap-2 text-sm font-medium transition-colors"
          >
            <ArrowLeft size={16} /> Back
          </button>

          <div className="max-w-sm w-full mx-auto mt-8">
            <div className="lg:hidden flex items-center gap-2 mb-8">
              <img src={logo} alt="SkillGapAI" className="w-10 h-10 rounded-lg" />
              <span className="font-bold text-2xl text-white">SkillGap<span className="text-emerald-400">AI</span></span>
            </div>

            {/* TITLE */}
            <h2 className="text-3xl font-bold text-white mb-2">
              {mode === 'login' && 'Welcome back'}
              {mode === 'register' && 'Create an account'}
              {mode === 'forgot' && resetStep === 1 && 'Reset Password'}
              {mode === 'forgot' && resetStep === 2 && 'New Password'}
            </h2>
            <p className="text-slate-400 text-sm mb-8">
              {mode === 'login' && 'Enter your details to access your dashboard.'}
              {mode === 'register' && 'Start your journey to a better career today.'}
              {mode === 'forgot' && resetStep === 1 && 'Enter your email to receive a reset token.'}
              {mode === 'forgot' && resetStep === 2 && 'Enter your new password below.'}
            </p>

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-5">
                {error}
              </div>
            )}

            {/* ================= LOGIN / REGISTER FORM ================= */}
            {mode !== 'forgot' && (
              <div>
                <form onSubmit={handleSubmit} className="space-y-5">
                  {mode === 'register' && (
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-1.5 block">Full Name</label>
                      <div className="relative">
                        <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Ankit Parida"
                          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-700 bg-slate-800/50 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="text-sm font-medium text-slate-300 mb-1.5 block">Email Address</label>
                    <div className="relative">
                      <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ankit@example.com"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-700 bg-slate-800/50 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-sm font-medium text-slate-300">Password</label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => { setMode('forgot'); setResetStep(1); setError(''); }}
                          className="text-xs text-blue-400 hover:text-blue-300"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-700 bg-slate-800/50 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium text-base py-3 rounded-xl transition-all shadow-lg shadow-blue-600/20"
                  >
                    {loading ? (
                      <><Loader2 size={18} className="animate-spin" /> Processing...</>
                    ) : (
                      <>{mode === 'login' ? 'Sign In' : 'Sign Up'} <ArrowRight size={18} /></>
                    )}
                  </button>
                </form>

                {/* Divider + Google Sign-In */}
                <div className="my-6 flex items-center gap-3">
                  <div className="h-px flex-1 bg-slate-800" />
                  <span className="text-xs uppercase tracking-wider text-slate-500">or</span>
                  <div className="h-px flex-1 bg-slate-800" />
                </div>

                <div className="flex justify-center">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    theme="filled_black"
                    shape="pill"
                    text={mode === 'register' ? 'signup_with' : 'signin_with'}
                    width="320"
                  />
                </div>
              </div>
            )}

            {/* ================= FORGOT PASSWORD FORM ================= */}
            {mode === 'forgot' && (
              <div>
                {resetStep === 1 ? (
                  <form onSubmit={handleForgotRequest} className="space-y-5">
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-1.5 block">Email Address</label>
                      <div className="relative">
                        <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="ankit@example.com"
                          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-700 bg-slate-800/50 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium text-base py-3 rounded-xl transition-all shadow-lg shadow-blue-600/20"
                    >
                      {loading ? (
                        <><Loader2 size={18} className="animate-spin" /> Generating...</>
                      ) : (
                        <>Get Reset Token <Key size={18} /></>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handlePasswordReset} className="space-y-5">
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 text-xs mb-4">
                      Demo Mode: In a real app, this token would be emailed to you.
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-1.5 block">New Password</label>
                      <div className="relative">
                        <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-700 bg-slate-800/50 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium text-base py-3 rounded-xl transition-all shadow-lg shadow-emerald-600/20"
                    >
                      {loading ? (
                        <><Loader2 size={18} className="animate-spin" /> Saving...</>
                      ) : (
                        <>Save New Password <ArrowRight size={18} /></>
                      )}
                    </button>
                  </form>
                )}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="w-full text-center text-sm text-slate-400 hover:text-white mt-6"
                >
                  Back to Login
                </button>
              </div>
            )}

            {/* Toggle between Login / Register */}
            {mode !== 'forgot' && (
              <p className="text-sm text-slate-400 text-center mt-8">
                {mode === 'register' ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button
                  type="button"
                  onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
                  className="font-semibold text-blue-400 hover:text-blue-300"
                >
                  {mode === 'register' ? 'Sign In' : 'Create one'}
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}