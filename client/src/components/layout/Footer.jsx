import React from 'react';
import { Link } from 'react-router-dom';
import { Code, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Brand Column */}
          <div className="col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-slate-100">
                SkillGap
                <span className="bg-gradient-to-r from-blue-500 to-emerald-500 bg-clip-text text-transparent">
                  AI
                </span>
              </span>
            </Link>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm">
              AI-powered career guidance. Analyze your resume, identify skill gaps, and land your dream job.
            </p>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-4">Product</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/resume-analysis" className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Resume Analysis</Link></li>
              <li><Link to="/role-explorer" className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Role Explorer</Link></li>
              <li><Link to="/roadmap" className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Learning Roadmap</Link></li>
              <li><Link to="/saved" className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Saved Plans</Link></li>
            </ul>
          </div>

          {/* Connect Column */}
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-4">Connect</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a 
                  href="https://github.com" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
                >
                  <Code size={16} /> GitHub
                </a>
              </li>
              <li>
                <a 
                  href="mailto:hello@skillgapai.com" 
                  className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
                >
                  <Mail size={16} /> Email Us
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-200 dark:border-slate-800 mt-12 pt-8 flex flex-col sm:flex-row justify-center items-center">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} SkillGapAI. All rights reserved.
          </p>
        </div>
        
      </div>
    </footer>
  );
}