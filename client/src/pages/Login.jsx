import { useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Sparkles, User, Loader2, ArrowLeft } from 'lucide-react';
import logo from '../assets/logo.png';
import api from '../services/api';
import useAuth from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { login, isAuthenticated } = useAuth();

  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const redirectTo = location.state?.from || '/';

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    if (isRegistering && !name.trim()) {
      setError('Please enter your name.');
      return;
    }

    setLoading(true);
    try {
      if (isRegistering) {
        await api.post('/auth/register', { name, email, password });
        toast.success('Account created! Please log in.');
        setIsRegistering(false);
      } else {
        const response = await api.post('/auth/login', { email, password });
        localStorage.setItem('token', response.data.token);
        login(response.data.user);
        toast.success(`Welcome back, ${response.data.user.name.split(' ')[0]}!`);
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0c0c] relative overflow-hidden">
      
      {/* Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-white/[0.03] blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-lime-400/[0.025] blur-[140px] pointer-events-none" />

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-5xl flex rounded-2xl overflow-hidden shadow-2xl border border-white/[0.08] bg-[#121414] my-8 mx-4">
        
        {/* Left Side - Brand & Features */}
        <div className="hidden lg:flex w-1/2 flex-col justify-between p-12 bg-[#101212] border-r border-white/[0.06]">
          <div className="flex items-center gap-3">
            <img src={logo} alt="SkillGapAI" className="w-10 h-10 object-contain rounded-lg bg-white/10 p-1" />
            <span className="font-semibold text-2xl tracking-tight text-white">
              SkillGap<span className="text-lime-300">AI</span>
            </span>
          </div>

          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-lime-300/[0.06] border border-lime-300/10 mb-6 text-lime-200">
              <Sparkles size={14} />
              <span className="text-xs font-semibold tracking-wide uppercase">AI-Powered Career Analysis</span>
            </div>
            
            <h1 className="text-4xl font-bold text-white leading-tight mb-4">
              Discover your true <br />
              <span className="text-lime-200">Market Value.</span>
            </h1>
            <p className="text-slate-400 text-base leading-relaxed max-w-md">
              Upload your resume, link your GitHub, and let our Python ML engine identify exactly what skills you need to land your dream job.
            </p>
          </div>

          <div className="flex items-center gap-4 text-sm text-slate-500">
            <span>© 2026 SkillGapAI</span>
            <span>•</span>
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <span>•</span>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full lg:w-1/2 p-8 sm:p-12 relative flex flex-col justify-center bg-[#131515]">
          
          {/* Back Button */}
          <button onClick={() => navigate('/')} className="absolute top-8 left-8 text-slate-400 hover:text-white flex items-center gap-2 text-sm font-medium transition-colors">
            <ArrowLeft size={16} /> Back
          </button>

          <div className="max-w-sm w-full mx-auto mt-8">
            {/* Mobile Logo */}
            <div className="lg:hidden flex items-center gap-2 mb-8">
              <img src={logo} alt="SkillGapAI" className="w-10 h-10 rounded-lg" />
              <span className="font-semibold text-2xl text-white">SkillGap<span className="text-lime-300">AI</span></span>
            </div>

            <h2 className="text-3xl font-bold text-white mb-2">
              {isRegistering ? 'Create an account' : 'Welcome back'}
            </h2>
            <p className="text-slate-400 text-sm mb-8">
              {isRegistering ? 'Start your journey to a better career today.' : 'Enter your details to access your dashboard.'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {isRegistering && (
                <div>
                  <label className="text-sm font-medium text-slate-300 mb-1.5 block">Full Name</label>
                  <div className="relative">
                    <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text" value={name} onChange={(e) => setName(e.target.value)}
                      placeholder="Ankit Parida"
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-white/[0.09] bg-[#1a1d1c] text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-lime-300/20 focus:border-lime-300/40 transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-slate-300 mb-1.5 block">Email Address</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="ankit@example.com"
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-white/[0.09] bg-[#1a1d1c] text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-lime-300/20 focus:border-lime-300/40 transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-sm font-medium text-slate-300">Password</label>
                  {!isRegistering && <a href="#" className="text-xs text-lime-200 hover:text-lime-100">Forgot password?</a>}
                </div>
                <div className="relative">
                  <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-white/[0.09] bg-[#1a1d1c] text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-lime-300/20 focus:border-lime-300/40 transition-all"
                  />
                </div>
              </div>

              {error && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}

              <button
                type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-[#a3b18a] hover:bg-[#b2bf9a] disabled:opacity-50 text-[#141611] font-semibold text-base py-3 rounded-lg transition-colors"
              >
                {loading ? <><Loader2 size={18} className="animate-spin" /> Processing...</> : <>{isRegistering ? 'Sign Up' : 'Sign In'} <ArrowRight size={18} /></>}
              </button>
            </form>

            <p className="text-sm text-slate-400 text-center mt-8">
              {isRegistering ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button onClick={() => { setIsRegistering(!isRegistering); setError(''); }} className="font-semibold text-lime-200 hover:text-lime-100 transition-colors">
                {isRegistering ? 'Sign In' : 'Create one'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}