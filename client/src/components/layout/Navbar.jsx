import React from 'react';
import { Menu } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export default function Navbar({ onMenuClick }) {
  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-8 shrink-0">
      {/* Hamburger — only visible on mobile/tablet */}
      <button
        onClick={onMenuClick}
        className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        aria-label="Open sidebar"
      >
        <Menu size={20} />
      </button>

      {/* Spacer for desktop (keeps alignment) */}
      <div className="hidden lg:block"></div>

      <div className="flex items-center gap-4">
        <ThemeToggle />
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-slate-600 dark:text-slate-300 text-sm font-medium">
            Alex Carter
          </span>
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">
            A
          </div>
        </div>
      </div>
    </header>
  );
}