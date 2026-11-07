import { useState, useRef, useEffect } from 'react';
import { Menu, LogOut, User, ChevronDown } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import useAuth from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';

export default function Navbar({ onMenuClick }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const toast = useToast();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    toast.info('Signed out');
    navigate('/login', { replace: true });
  };

  const handleProfileClick = () => {
    setOpen(false);
    navigate('/profile');
  };

  // Get initials for the avatar (e.g., "Ankit Parida" -> "AP")
  const getInitials = () => {
    if (!user?.name) return 'U';
    return user.name.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('');
  };

  const pageTitle = {
    '/': 'Overview',
    '/resume-analysis': 'Resume analysis',
    '/role-explorer': 'Role explorer',
    '/roadmap': 'Learning roadmap',
    '/saved': 'Saved plans',
    '/results': 'Analysis results',
    '/profile': 'Profile',
  }[pathname] || 'Workspace';

  return (
    <header className="h-[68px] bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-8 shrink-0">
      {/* Hamburger */}
      <button
        onClick={onMenuClick}
        className="lg:hidden w-10 h-10 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        aria-label="Open sidebar"
      >
        <Menu size={22} />
      </button>

      <div className="hidden lg:flex items-center gap-3 mr-auto ml-2">
        <span className="w-2 h-2 rounded-full bg-lime-400" aria-hidden="true" />
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{pageTitle}</span>
        <span className="text-slate-300 dark:text-slate-700">/</span>
        <span className="text-xs tracking-wide text-slate-400 dark:text-slate-500">CAREER WORKSPACE</span>
      </div>

      <div className="flex items-center gap-4">
        <ThemeToggle />

        {/* User dropdown */}
        <div className="relative" ref={ref}>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-2 sm:gap-3 px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <span className="hidden sm:inline text-slate-600 dark:text-slate-300 text-base font-medium">
              {user?.name || 'Guest'}
            </span>
            <div className="w-9 h-9 rounded-full bg-[#292e2b] text-lime-300 border border-white/10 flex items-center justify-center text-sm font-semibold">
              {getInitials()}
            </div>
            <ChevronDown
              size={16}
              className={`hidden sm:block text-slate-400 transition-transform ${
                open ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Dropdown */}
          {open && (
            <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg overflow-hidden z-50">
              {/* User info */}
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                <p className="text-base font-semibold text-slate-800 dark:text-slate-100 truncate">
                  {user?.name || 'Guest'}
                </p>
                <p className="text-sm text-slate-400 dark:text-slate-500 truncate">
                  {user?.email || 'Not signed in'}
                </p>
              </div>

              {/* Menu items */}
              <button
                onClick={handleProfileClick}
                className="w-full flex items-center gap-3 px-4 py-3 text-base font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <User size={18} /> Profile
              </button>

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-base font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 border-t border-slate-100 dark:border-slate-800 transition-colors"
              >
                <LogOut size={18} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}