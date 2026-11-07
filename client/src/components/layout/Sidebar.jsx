import { NavLink } from 'react-router-dom';
import {
  Home as HomeIcon,
  FileText,
  Compass,
  BookOpen,
  Bookmark,
  X,
} from 'lucide-react';
import logo from '../../assets/logo.png';
import SidebarPromoCard from './SidebarPromoCard';

const navItems = [
  { icon: HomeIcon, label: 'Home', to: '/' },
  { icon: FileText, label: 'Resume Analysis', to: '/resume-analysis' },
  { icon: Compass, label: 'Role Explorer', to: '/role-explorer' },
  { icon: BookOpen, label: 'Learning Roadmap', to: '/roadmap' },
  { icon: Bookmark, label: 'Saved Plans', to: '/saved' },
];

export default function Sidebar({ onClose }) {
  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col px-3 py-5 h-full">
      {/* Logo + Brand */}
      <div className="flex items-center justify-between mb-10 px-2">
        <div className="flex items-center gap-3">
          <img
            src={logo}
            alt="SkillGapAI Logo"
            className="w-10 h-10 object-contain rounded-xl"
          />
          <span className="font-semibold text-xl tracking-tight text-slate-900 dark:text-slate-100">
            SkillGap
            <span className="text-lime-400">AI</span>
          </span>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Nav */}
      <p className="px-3 mb-2 text-[10px] font-semibold tracking-[0.18em] text-slate-400 dark:text-slate-500 uppercase">Workspace</p>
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
                  ? 'text-lime-300 bg-lime-400/10 border border-lime-300/10'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 border border-transparent'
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