import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home as HomeIcon,
  FileText,
  Compass,
  BookOpen,
  Bookmark,
  Briefcase,
  Shield, // 🚨 NEW: Admin Icon
  X,
} from 'lucide-react';
import logo from '../../assets/logo.png';
import SidebarPromoCard from './SidebarPromoCard';
import useAuth from '../../hooks/useAuth'; // 🚨 NEW: Import Auth Hook

export default function Sidebar({ onClose }) {
  const { user } = useAuth(); // Get the logged-in user

  // Build the nav items array
  const navItems = [
    { icon: HomeIcon, label: 'Home', to: '/' },
    { icon: FileText, label: 'Resume Analysis', to: '/resume-analysis' },
    { icon: Compass, label: 'Role Explorer', to: '/role-explorer' },
    { icon: BookOpen, label: 'Learning Roadmap', to: '/roadmap' },
    { icon: Bookmark, label: 'Saved Plans', to: '/saved' },
    { icon: Briefcase, label: 'Application Tracker', to: '/applications' },
  ];

  // 🚨 NEW: Conditionally add the Admin link if the user is an admin
  if (user && user.role === 'admin') {
    navItems.push({ icon: Shield, label: 'Admin Panel', to: '/admin' });
  }

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col p-4 h-full">
      {/* Logo */}
      <div className="flex items-center justify-between mb-8 px-2">
        <div className="flex items-center gap-2.5">
          <img src={logo} alt="SkillGapAI Logo" className="w-10 h-10 object-contain rounded-lg" />
          <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-slate-100">
            SkillGap<span className="bg-gradient-to-r from-blue-500 to-emerald-500 bg-clip-text text-transparent">AI</span>
          </span>
        </div>
        {onClose && (
          <button onClick={onClose} className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <X size={20} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 overflow-y-auto flex-1">
        {navItems.map(({ icon: Icon, label, to }) => (
          <NavLink
            key={label}
            to={to}
            end={to === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-lg font-medium text-base transition-colors ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
              }`
            }
          >
            <Icon size={20} /> {label}
          </NavLink>
        ))}
      </nav>

      <SidebarPromoCard />
    </aside>
  );
}