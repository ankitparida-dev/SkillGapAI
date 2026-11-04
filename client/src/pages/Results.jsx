import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertTriangle, Bookmark, BookmarkCheck, Code } from 'lucide-react';
import ScoreGauge from '../components/results/ScoreGauge';
import SkillGapChart from '../components/results/SkillGapChart';
import RoadmapTimeline from '../components/results/RoadmapTimeline';
import { priorityColors } from '../utils/mockData';
import useSavedPlans from '../hooks/useSavedPlans';
import { useToast } from '../context/ToastContext';

export default function Results() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { toggle, findByKey } = useSavedPlans();

  // Get real data from UploadCard
  const realData = location.state?.analysisData;

  if (!realData) {
    return (
      <div className="text-center mt-20">
        <h2 className="text-2xl font-bold mb-4">No analysis data found</h2>
        <button onClick={() => navigate('/')} className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition">
          Go back and upload a resume
        </button>
      </div>
    );
  }

  // Map backend JSON to frontend variables
  const atsScore = realData.atsScore;
  const matchScore = realData.matchScore;
  const summary = `Based on your resume, your best career match is ${realData.matchedRole}.`;
  const skillsFound = realData.skillsFound || [];
  
  // Map string array to chart objects
  const skillGaps = (realData.skillGaps || []).map(skill => ({
    skill: skill,
    weight: 85,
    priority: 'High' 
  }));
  
  const roadmap = realData.roadmap || [];

  const isSaved = Boolean(findByKey(realData._id || realData.matchedRole));

  const handleToggleSave = () => {
    const result = toggle({
      id: realData._id || Date.now().toString(),
      key: realData._id || realData.matchedRole,
      role: realData.matchedRole,
      savedAt: new Date().toISOString(),
      atsScore,
      matchScore,
      status: 'Completed',
    });

    if (result.action === 'added') toast.success('Saved to Plans');
    else toast.info('Removed from saved plans');
  };

  return (
    <div>
      <div className="mb-6 lg:mb-8">
        <button onClick={() => navigate('/')} className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 mb-3">
          <ArrowLeft size={16} /> Back to Home
        </button>

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-slate-100 mb-2">Analysis Results</h1>
            <p className="text-slate-500 dark:text-slate-400 text-base">Here's how your resume stacks up against the market.</p>
          </div>

          <button
            onClick={handleToggleSave}
            className={`self-start flex items-center gap-2 px-5 py-3 rounded-lg text-base font-medium border transition-colors ${
              isSaved ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {isSaved ? <><BookmarkCheck size={18} /> Saved</> : <><Bookmark size={18} /> Save to Plans</>}
          </button>
        </div>
      </div>

      {/* Score Overview */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm mb-6">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-base mb-6">Score Overview</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <ScoreGauge value={atsScore} label="ATS Integrity" color="#3b82f6" />
          <ScoreGauge value={matchScore} label="Skill Match Score" color="#10b981" />
        </div>
        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">{summary}</p>
        </div>
      </div>

      {/* FULL GITHUB ANALYTICS CARD */}
      {realData.githubStats && (
        <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 shadow-sm mb-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <img 
                src={realData.githubStats.avatarUrl} 
                alt="GitHub Avatar" 
                className="w-14 h-14 rounded-full border-2 border-slate-700" 
              />
              <div>
                <h2 className="font-bold text-xl flex items-center gap-2">
                  @{realData.githubUsername} <Code size={18} className="text-slate-400" />
                </h2>
                <p className="text-sm text-slate-400">Verified Developer Profile</p>
              </div>
            </div>
            <div className="bg-green-500/20 text-green-400 text-xs font-bold px-3 py-1.5 rounded-full border border-green-500/30">
              ✓ Verified
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-slate-800 rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-white">{realData.githubStats.publicRepos}</p>
              <p className="text-xs text-slate-400 uppercase tracking-wider mt-1">Repositories</p>
            </div>
            <div className="bg-slate-800 rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-yellow-400">★ {realData.githubStats.totalStars}</p>
              <p className="text-xs text-slate-400 uppercase tracking-wider mt-1">Total Stars</p>
            </div>
            <div className="bg-slate-800 rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-blue-400">{realData.githubStats.followers}</p>
              <p className="text-xs text-slate-400 uppercase tracking-wider mt-1">Followers</p>
            </div>
          </div>

          {realData.githubStats.topRepos?.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-slate-300 mb-3">Top Repositories</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {realData.githubStats.topRepos.map((repo, i) => (
                  <a 
                    key={i} href={repo.url} target="_blank" rel="noreferrer"
                    className="flex items-center justify-between bg-slate-800 hover:bg-slate-700 transition px-4 py-3 rounded-lg text-sm border border-slate-700"
                  >
                    <span className="font-medium text-blue-400 truncate">{repo.name}</span>
                    <span className="text-yellow-400 text-xs shrink-0 ml-2">★ {repo.stars}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Two-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={20} className="text-amber-500" />
            <h2 className="font-semibold text-slate-800 text-base">Skill Gaps to Close</h2>
          </div>
          
          {skillGaps.length > 0 ? (
             <SkillGapChart data={skillGaps} />
          ) : (
             <p className="text-slate-500 py-10 text-center">No skill gaps found! You are a perfect match.</p>
          )}

          <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-slate-100">
            {Object.entries(priorityColors).map(([level, colors]) => (
              <div key={level} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colors.bar }} />
                <span className="text-sm text-slate-500">{level} priority</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 size={20} className="text-emerald-500" />
            <h2 className="font-semibold text-slate-800 text-base">Skills Found</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {skillsFound.map((skill) => (
              <span key={skill} className="text-sm font-medium text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-md border border-emerald-100 flex items-center gap-1.5">
                {skill}
                {/* Code Verification Badge (Replaced Github icon) */}
                {realData.githubVerified?.includes(skill) && (
                  <Code size={14} className="text-slate-800" />
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Roadmap */}
      <div className="mt-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="font-semibold text-slate-800 text-base mb-6">Your Learning Roadmap</h2>
        {roadmap.length > 0 ? (
           <RoadmapTimeline roadmap={roadmap} />
        ) : (
           <p className="text-slate-500">Roadmap data not generated. Focus on the skill gaps above!</p>
        )}
      </div>
    </div>
  );
}