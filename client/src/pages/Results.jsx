import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  ArrowLeft, CheckCircle2, AlertTriangle, Bookmark, BookmarkCheck, 
  Code, Download, Plus, Target, PlayCircle, Briefcase, X
} from 'lucide-react';
import ScoreGauge from '../components/results/ScoreGauge';
import RoadmapTimeline from '../components/results/RoadmapTimeline';
import useSavedPlans from '../hooks/useSavedPlans';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

export default function Results() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { toggle, findByKey } = useSavedPlans();

  const realData = location.state?.analysisData;
  const githubUsername = realData?.githubUsername;
  const githubStats = realData?.githubStats;
  const githubSkills = realData?.githubVerified || [];
  
  const [simulatedSkills, setSimulatedSkills] = useState([]);
  const [activeRoadmapTab, setActiveRoadmapTab] = useState(0);
  const [showTrackModal, setShowTrackModal] = useState(false);
  const [trackRole, setTrackRole] = useState('');
  const [trackCompany, setTrackCompany] = useState('');

  if (!realData) {
    return (
      <div className="text-center mt-20">
        <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">No analysis data found</h2>
        <button onClick={() => navigate('/')} className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition">
          Go back and upload a resume
        </button>
      </div>
    );
  }

  const atsScore = realData.atsScore;
  const matchScore = realData.matchScore;
  const skillsFound = realData.skillsFound || [];
  
  let displayRecs = realData.topRecommendations || realData.top_recommendations || [
    { role: realData.matchedRole, score: matchScore, role_gaps: realData.skillGaps, roadmap: realData.roadmap }
  ];
  
  const fallbackRoles = ["Full Stack Developer", "Frontend Developer", "Data Analyst"];
  let fIdx = 0;
  while (displayRecs.length < 3) {
    let r = fallbackRoles[fIdx % fallbackRoles.length];
    if (!displayRecs.some(x => x.role === r)) {
      displayRecs.push({ 
        role: r, 
        score: Math.max(10, matchScore - (displayRecs.length * 10)), 
        role_gaps: ["General Skills"], 
        roadmap: [] 
      });
    }
    fIdx++;
  }

  const activeRoleGaps = displayRecs[activeRoadmapTab]?.role_gaps || realData.skillGaps || [];
  const currentAtsScore = Math.min(100, atsScore + (simulatedSkills.length * 3));
  const currentMatchScore = Math.min(100, matchScore + (simulatedSkills.length * 4));

  const handleSimulateSkill = (skill) => {
    if (!simulatedSkills.includes(skill)) {
      setSimulatedSkills([...simulatedSkills, skill]);
      toast.success(`Simulated learning ${skill}!`);
    } else {
      setSimulatedSkills(simulatedSkills.filter(s => s !== skill));
    }
  };

  const handleTrackApplication = (role) => {
    setTrackRole(role);
    setTrackCompany('');
    setShowTrackModal(true);
  };

  const submitTrackApplication = async (e) => {
    e.preventDefault();
    if (!trackCompany.trim()) return toast.warning('Please enter a company name');
    try {
      await api.post('/applications', { company: trackCompany, role: trackRole });
      toast.success(`Tracked ${trackRole} at ${trackCompany}!`);
      setShowTrackModal(false);
    } catch (error) {
      toast.error('Failed to add to tracker');
    }
  };

  const handleDownloadPDF = async () => {
    try {
      toast.info('Generating PDF report...');
      const response = await api.get(`/pdf/${realData._id}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `SkillGapAI_Report.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded!');
    } catch (error) {
      toast.error('Failed to download report.');
    }
  };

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

  const activeRoadmap = displayRecs[activeRoadmapTab]?.roadmap || [];

  return (
    <div className="max-w-6xl mx-auto pb-12">
      
      {/* Header */}
      <div className="mb-8">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 mb-4 transition-colors">
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">Analysis Results</h1>
            <p className="text-slate-500 dark:text-slate-400">Here is your personalized career trajectory based on AI analysis.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={handleDownloadPDF} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:-translate-y-0.5 transition-all shadow-sm">
              <Download size={16} /> PDF Report
            </button>
            <button onClick={handleToggleSave} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold border transition-all shadow-sm ${isSaved ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:-translate-y-0.5'}`}>
              {isSaved ? <><BookmarkCheck size={16} /> Saved</> : <><Bookmark size={16} /> Save Plan</>}
            </button>
          </div>
        </div>
      </div>

      {/* 🚨 NON-TECHNICAL ROLE BANNER */}
      {realData.outOfDomain && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 mb-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-800/50 flex items-center justify-center shrink-0">
            <AlertTriangle size={20} className="text-red-600 dark:text-red-400" />
          </div>
          <div>
            <h3 className="font-bold text-red-800 dark:text-red-200">Non-Technical Role Detected</h3>
            <p className="text-sm text-red-700 dark:text-red-300 mt-1">
              "<strong>{realData.matched_role}</strong>" is a non-technical role. SkillGapAI is optimized for software engineering and data careers, so the skill-gap analysis may not be accurate for this role.
            </p>
          </div>
        </div>
      )}

      {/* 🚨 CUSTOM ROLE BANNER */}
      {!realData.inDataset && !realData.outOfDomain && realData.matched_role && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 mb-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-800/50 flex items-center justify-center shrink-0">
            <AlertTriangle size={20} className="text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <h3 className="font-bold text-amber-800 dark:text-amber-200">Custom / Out-of-Catalog Role Detected</h3>
            <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
              "<strong>{realData.matched_role}</strong>" is not directly listed in the 182-role dataset. 
              Skill gaps were computed from the JD skills, and <strong>{realData.closestCatalogRole}</strong> is shown as the closest catalog reference.
            </p>
          </div>
        </div>
      )}

      {/* Top Metrics (Gauges) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 relative">
        {simulatedSkills.length > 0 && (
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-emerald-500 text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-lg z-10 animate-pulse">
            🚀 Simulated Boost: +{simulatedSkills.length * 3}%
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm flex flex-col items-center justify-center relative overflow-hidden transition-all duration-500">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 dark:bg-blue-500/10 rounded-bl-full pointer-events-none"></div>
          <ScoreGauge value={currentAtsScore} label="ATS Compatibility" color="#3b82f6" />
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm flex flex-col items-center justify-center relative overflow-hidden transition-all duration-500">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-bl-full pointer-events-none"></div>
          <ScoreGauge value={currentMatchScore} label="Market Match Score" color="#10b981" />
        </div>
      </div>

      {/* GitHub Profile */}
      {githubUsername && (
        <section className="mb-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <Code size={22} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">GitHub Profile Insights</h2>
              <a
                href={`https://github.com/${encodeURIComponent(githubUsername)}`}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                @{githubUsername}
              </a>
            </div>
          </div>

          {githubStats ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
                {[
                  ['Public repositories', githubStats.publicRepos ?? 0],
                  ['Followers', githubStats.followers ?? 0],
                  ['Stars', githubStats.totalStars ?? 0],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4">
                    <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
                  </div>
                ))}
              </div>

              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Languages detected</h3>
              {githubSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2 mb-5">
                  {githubSkills.map(skill => (
                    <span key={skill} className="rounded-lg bg-blue-50 dark:bg-blue-900/30 px-3 py-1.5 text-sm font-medium text-blue-700 dark:text-blue-300">
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">No programming languages were detected in public repositories.</p>
              )}

              {githubStats.topRepos?.length > 0 && (
                <>
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Top repositories</h3>
                  <div className="space-y-2">
                    {githubStats.topRepos.map(repo => (
                      <a
                        key={repo.url}
                        href={repo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 p-3 text-sm hover:border-blue-400 dark:hover:border-blue-500"
                      >
                        <span className="font-medium text-slate-800 dark:text-slate-100">{repo.name}</span>
                        <span className="shrink-0 text-slate-500 dark:text-slate-400">{repo.stars} stars</span>
                      </a>
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <p className="text-sm text-amber-700 dark:text-amber-300">
              GitHub profile data could not be loaded. Check that the profile link is correct and public, then try the analysis again.
            </p>
          )}
        </section>
      )}

      {/* Top 3 Roles UI */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Target size={22} className="text-blue-500" /> Top Career Matches
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {displayRecs.map((rec, index) => (
            <div 
              key={index} 
              onClick={() => setActiveRoadmapTab(index)}
              className={`relative p-6 rounded-2xl border-2 transition-all cursor-pointer group ${
                activeRoadmapTab === index 
                  ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-500/20 text-white transform md:-translate-y-1' 
                  : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700'
              }`}
            >
              <div className={`absolute -top-4 -left-4 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg border-4 border-slate-50 dark:border-slate-950 ${
                index === 0 ? 'bg-amber-400 text-amber-900' : 
                index === 1 ? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200' : 
                'bg-orange-200 text-orange-900'
              }`}>
                {index + 1}
              </div>

              <h3 className={`text-lg font-bold mb-1 truncate ${activeRoadmapTab === index ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                {rec.role}
              </h3>
              
              <div className="mt-4 mb-4">
                <div className="flex justify-between text-sm font-semibold mb-1">
                  <span className={activeRoadmapTab === index ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}>Match</span>
                  <span className={activeRoadmapTab === index ? 'text-white' : 'text-slate-900 dark:text-white'}>{rec.score}%</span>
                </div>
                <div className={`w-full h-2 rounded-full overflow-hidden ${activeRoadmapTab === index ? 'bg-blue-800' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  <div 
                    className={`h-full rounded-full ${activeRoadmapTab === index ? 'bg-white' : 'bg-blue-500'}`} 
                    style={{ width: `${rec.score}%` }}
                  ></div>
                </div>
              </div>

              <button 
                onClick={(e) => { e.stopPropagation(); handleTrackApplication(rec.role); }}
                className={`w-full text-xs font-bold py-2 rounded-lg transition-colors flex items-center justify-center gap-1 ${
                  activeRoadmapTab === index 
                    ? 'bg-white/20 text-white hover:bg-white/30' 
                    : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <Briefcase size={12} /> Track Application
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Skill Gaps & Found */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle size={20} className="text-amber-500" /> Skill Gaps
            </h2>
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-3 py-1.5 rounded-lg animate-pulse">
              👆 Click to simulate
            </span>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeRoleGaps.map((gap, index) => {
              const isSimulated = simulatedSkills.includes(gap);
              return (
                <div key={index} onClick={() => handleSimulateSkill(gap)} className={`flex items-center justify-between p-3.5 rounded-xl border-2 transition-all cursor-pointer ${isSimulated ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800' : 'bg-white border-slate-100 dark:bg-slate-800 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md'}`}>
                  <div className="flex items-center gap-3">
                    {isSimulated ? <CheckCircle2 size={18} className="text-emerald-500" /> : <div className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-600 flex items-center justify-center"><Plus size={12} className="text-slate-400" /></div>}
                    <span className={`text-sm font-semibold ${isSimulated ? 'text-emerald-700 dark:text-emerald-400 line-through' : 'text-slate-700 dark:text-slate-200'}`}>{gap}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2"><CheckCircle2 size={20} className="text-emerald-500" /> Skills Found</h2>
          <div className="flex flex-wrap gap-2">
            {skillsFound.map(skill => (
              <span key={skill} className="text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl flex items-center gap-2">
                {skill} {realData.githubVerified?.includes(skill) && <Code size={14} className="text-blue-500" />}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Premium Roadmap Section */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <PlayCircle size={24} className="text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Learning Roadmap</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Step-by-step guide to land the <strong>{displayRecs[activeRoadmapTab]?.role}</strong> role.</p>
          </div>
        </div>
        
        <div className="flex gap-2 mb-8 border-b border-slate-200 dark:border-slate-800 pb-4 overflow-x-auto">
          {displayRecs.map((rec, index) => (
            <button
              key={index}
              onClick={() => setActiveRoadmapTab(index)}
              className={`px-5 py-2.5 text-sm font-bold rounded-xl transition-all whitespace-nowrap ${
                activeRoadmapTab === index 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {rec.role}
            </button>
          ))}
        </div>

        <div className="mt-4">
          {activeRoadmap.length > 0 ? (
            <RoadmapTimeline roadmap={activeRoadmap} />
          ) : (
            <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
              <p className="text-slate-500 dark:text-slate-400 font-medium">No specific roadmap generated for this role yet.</p>
              <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Simulate learning a skill to generate a roadmap.</p>
            </div>
          )}
        </div>
      </div>

      {/* Track Application Modal */}
      {showTrackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-md shadow-xl border border-slate-200 dark:border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Track Application</h3>
              <button onClick={() => setShowTrackModal(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <p className="text-sm text-slate-500 mb-6">
              You are tracking the role: <strong className="text-blue-600">{trackRole}</strong>
            </p>
            
            <form onSubmit={submitTrackApplication}>
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Company Name</label>
              <input 
                type="text" 
                value={trackCompany} 
                onChange={(e) => setTrackCompany(e.target.value)}
                placeholder="e.g. Juspay"
                className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                autoFocus
              />
              
              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowTrackModal(false)} 
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors"
                >
                  Save Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}