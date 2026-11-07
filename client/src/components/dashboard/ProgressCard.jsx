import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, Flag, Loader2 } from 'lucide-react';
import api from '../../services/api';

export default function ProgressCard() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [targetRole, setTargetRole] = useState('your target role');
  const [loading, setLoading] = useState(true);

  // Fetch the user's latest analysis to calculate real progress
  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const res = await api.get('/analyze/history');
        
        if (res.data && res.data.length > 0) {
          const latest = res.data[0]; // Get the most recent analysis
          
          const found = latest.skillsFound?.length || 0;
          const gaps = latest.skillGaps?.length || 0;
          const total = found + gaps;
          
          // Calculate percentage (e.g., 10 found / 15 total = 66%)
          if (total > 0) {
            setProgress(Math.round((found / total) * 100));
          } else {
            setProgress(latest.matchScore || 50);
          }
          setTargetRole(latest.matchedRole || 'your target role');
        }
      } catch (error) {
        console.error("Failed to load progress", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProgress();
  }, []);

  // Calculate the height of the mountain fill based on progress
  // If progress is 100%, the mountain is fully green. If 0%, it's dark.
  const mountainFill = 32 - (progress / 100) * 32; 

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm relative overflow-hidden min-h-[220px] flex flex-col justify-between group hover:border-blue-300 dark:hover:border-blue-800 transition-colors">
      
      {/* Top Content */}
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center">
            <TrendingUp size={18} className="text-emerald-600 dark:text-emerald-400" />
          </div>
        </div>

        <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-2">
          {loading ? 'Calculating...' : `You're ${progress}% Ready`}
        </h3>
        
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-[220px]">
          {loading 
            ? 'Analyzing your latest resume to track your career progress.' 
            : `Based on your latest analysis for ${targetRole}. Keep building your skills!`}
        </p>

        {/* Dynamic Progress Bar */}
        {!loading && (
          <div className="mt-4 w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 max-w-[220px]">
            <div 
              className="bg-gradient-to-r from-blue-500 to-emerald-500 h-2 rounded-full transition-all duration-1000 ease-out" 
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      {/* Decorative Mountain Background (Now Dynamic) */}
      <div className="absolute bottom-0 right-0 w-full h-32 pointer-events-none">
        <svg
          viewBox="0 0 200 100"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          {/* Base Mountain Shape (Always visible but dark) */}
          <path
            d="M0 100 L80 30 L130 70 L200 20 L200 100 Z"
            fill="currentColor"
            className="text-slate-100 dark:text-slate-800"
          />
          <path
            d="M40 100 L100 50 L160 85 L200 60 L200 100 Z"
            fill="currentColor"
            className="text-slate-200 dark:text-slate-700/50"
          />

          {/* Dynamic Green Fill based on Progress */}
          <defs>
            <clipPath id="progress-clip">
              {/* The height of this rectangle grows as progress increases */}
              <rect x="0" y={mountainFill} width="200" height={100 - mountainFill} />
            </clipPath>
          </defs>

          <g clipPath="url(#progress-clip)">
            <path
              d="M0 100 L80 30 L130 70 L200 20 L200 100 Z"
              fill="currentColor"
              className="text-emerald-200/50 dark:text-emerald-900/40"
            />
            <path
              d="M40 100 L100 50 L160 85 L200 60 L200 100 Z"
              fill="currentColor"
              className="text-emerald-400/60 dark:text-emerald-700/60"
            />
          </g>
        </svg>

        {/* Flag at peak (Moves dynamically or stays at peak) */}
        <div className="absolute top-[18%] right-[18%] transform -translate-y-1/2 transition-transform duration-1000" style={{ transform: `translateY(${mountainFill > 32 ? 0 : (mountainFill - 32) * 0.5}px)` }}>
          <Flag size={20} className={progress >= 90 ? "text-emerald-500 fill-emerald-500" : "text-slate-400 fill-slate-400"} />
        </div>
      </div>

      {/* Click action to go to Roadmap */}
      {!loading && (
        <button 
          onClick={() => navigate('/roadmap')}
          className="absolute inset-0 z-20 w-full h-full opacity-0 cursor-pointer"
          aria-label="View Learning Roadmap"
        />
      )}
    </div>
  );
}