import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  ArrowLeft, CheckCircle2, AlertTriangle, Bookmark, BookmarkCheck, 
  Code, Download, Plus, Briefcase, ChevronRight 
} from 'lucide-react';
import ScoreGauge from '../components/results/ScoreGauge';
import SkillGapChart from '../components/results/SkillGapChart';
import RoadmapTimeline from '../components/results/RoadmapTimeline';
import { priorityColors } from '../utils/mockData';
import useSavedPlans from '../hooks/useSavedPlans';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

export default function Results() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { toggle, findByKey } = useSavedPlans();

  const realData = location.state?.analysisData;

  // --- WHAT-IF SIMULATOR STATE ---
  const [simulatedSkills, setSimulatedSkills] = useState([]);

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

  const atsScore = realData.atsScore;
  const matchScore = realData.matchScore;
  const skillsFound = realData.skillsFound || [];
  
  // Map string array to chart objects
  const skillGaps = (realData.skillGaps || []).map(skill => ({
    skill: skill,
    weight: 85,
    priority: 'High' 
  }));
  
  const roadmap = realData.roadmap || [];

  // --- WHAT-IF CALCULATIONS ---
  const currentAtsScore = Math.min(100, atsScore + (simulatedSkills.length * 3));
  const currentMatchScore = Math.min(100, matchScore + (simulatedSkills.length * 4));

  const handleSimulateSkill = (skill) => {
    if (!simulatedSkills.includes(skill)) {
      setSimulatedSkills([...simulatedSkills, skill]);
      toast.success(`Simulated learning ${skill}! ATS score increased.`);
    } else {
      setSimulatedSkills(simulatedSkills.filter(s => s !== skill));
    }
  };

  // --- DOWNLOAD PDF ---
  const handleDownloadPDF = async () => {
    try {
      toast.info('Generating PDF report...');
      const response = await api.get(`/pdf/${realData._id}`, { responseType: 'blob' });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `SkillGapAI_Report_${realData.matchedRole}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to download report. Make sure you are logged in.');
    }
  };

  // --- SAVE TO PLANS ---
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

          <div className="flex items-center gap-3">
            <button
              onClick={handleDownloadPDF}
              className="flex items-center gap-2 px-5 py-3 rounded-lg text-base font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Download size={18} /> Download PDF
            </button>

            <button
              onClick={handleToggleSave}
              className={`flex items-center gap-2 px-5 py-3 rounded-lg text-base font-medium border transition-colors ${
                isSaved ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {isSaved ? <><BookmarkCheck size={18} /> Saved</> : <><Bookmark size={18} /> Save</>}
            </button>
          </div>
        </div>
      </div>

      {/* Score Overview with Top 3 Recommendations */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm mb-6 transition-all duration-500">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-base">Score Overview</h2>
          {simulatedSkills.length > 0 && (
            <span className="text-sm font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full animate-pulse">
              +{simulatedSkills.length * 3}% Boost Simulated
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
          <ScoreGauge value={currentAtsScore} label="ATS Integrity" color="#3b82f6" />
          <ScoreGauge value={currentMatchScore} label="Skill Match Score" color="#10b981" />
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800 pt-6">
          <p className="text-sm font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4">
            Top Career Matches
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(realData.top_recommendations || [{ role: realData.matchedRole, score: realData.matchScore }]).map((rec, index) => {
              const isTopMatch = index === 0;
              return (
                <div 
                  key={index} 
                  onClick={() => {
                    toast.info(`Viewing details for ${rec.role}`);
                  }}
                  className={`relative p-4 rounded-xl border transition-all cursor-pointer group ${
                    isTopMatch 
                      ? 'bg-blue-50/50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-900/50 shadow-md' 
                      : 'bg-white border-slate-200 dark:bg-slate-800/50 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700'
                  }`}
                >
                  {isTopMatch && (
                    <div className="absolute -top-3 left-4 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                      Best Match
                    </div>
                  )}
                  
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      isTopMatch 
                        ? 'bg-blue-100 dark:bg-blue-900/50' 
                        : 'bg-slate-100 dark:bg-slate-800 group-hover:bg-blue-50 dark:group-hover:bg-blue-950'
                    }`}>
                      <Briefcase size={18} className={isTopMatch ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 group-hover:text-blue-500'} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-tight truncate">
                        {rec.role}
                      </h3>
                      
                      <div className="flex items-center gap-2 mt-2">
                        <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${isTopMatch ? 'bg-blue-600' : 'bg-slate-400 group-hover:bg-blue-400'}`} 
                            style={{ width: `${rec.score}%` }}
                          ></div>
                        </div>
                        <span className={`text-xs font-bold ${isTopMatch ? 'text-blue-700 dark:text-blue-400' : 'text-slate-500'}`}>
                          {rec.score}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* FULL GITHUB ANALYTICS CARD */}
      {realData.githubStats && (
        <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 shadow-sm mb-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <img src={realData.githubStats.avatarUrl} alt="GitHub Avatar" className="w-14 h-14 rounded-full border-2 border-slate-700" />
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
                  <a key={i} href={repo.url} target="_blank" rel="noreferrer" className="flex items-center justify-between bg-slate-800 hover:bg-slate-700 transition px-4 py-3 rounded-lg text-sm border border-slate-700">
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
        
        {/* SKILL GAPS WITH WHAT-IF SIMULATOR */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={20} className="text-amber-500" />
              <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-base">Skill Gaps to Close</h2>
            </div>
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">Click to simulate</span>
          </div>
          
          {skillGaps.length > 0 ? (
             <div className="flex flex-col gap-2 mt-4">
               {skillGaps.map((gap, index) => {
                 const isSimulated = simulatedSkills.includes(gap.skill);
                 return (
                   <div 
                     key={index}
                     onClick={() => handleSimulateSkill(gap.skill)}
                     className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group ${
                       isSimulated 
                         ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900/50' 
                         : 'bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-md'
                     }`}
                   >
                     <div className="flex items-center gap-3">
                       {isSimulated ? (
                         <CheckCircle2 size={18} className="text-emerald-500" />
                       ) : (
                         <div className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-600 flex items-center justify-center group-hover:border-blue-500 transition-colors">
                           <Plus size={12} className="text-slate-400 group-hover:text-blue-500" />
                         </div>
                       )}
                       <span className={`text-sm font-medium ${isSimulated ? 'text-emerald-700 dark:text-emerald-400 line-through' : 'text-slate-700 dark:text-slate-300'}`}>
                         {gap.skill}
                       </span>
                     </div>
                     {!isSimulated && (
                       <span className="text-xs font-semibold text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">Learn →</span>
                     )}
                   </div>
                 )
               })}
             </div>
          ) : (
             <p className="text-slate-500 py-10 text-center">No skill gaps found! You are a perfect match.</p>
          )}
        </div>

        {/* Skills Found */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 size={20} className="text-emerald-500" />
            <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-base">Skills Found</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {skillsFound.map((skill) => (
              <span key={skill} className="text-sm font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-md border border-emerald-100 dark:border-emerald-900/50 flex items-center gap-1.5">
                {skill}
                {realData.githubVerified?.includes(skill) && (
                  <Code size={14} className="text-slate-800 dark:text-slate-400" />
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Roadmap */}
      <div className="mt-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-base mb-6">Your Learning Roadmap</h2>
        {roadmap.length > 0 ? (
           <RoadmapTimeline roadmap={roadmap} />
        ) : (
           <p className="text-slate-500">Roadmap data not generated. Focus on the skill gaps above!</p>
        )}
      </div>
    </div>
  );
}