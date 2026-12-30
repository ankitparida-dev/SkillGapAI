import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BookOpen, RotateCcw, Sparkles, Target, PlayCircle, Loader2, CheckCircle2
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import ModelScopeDrawer from '../components/ModelScopeDrawer';
import { sanitizeAnalysis } from '../utils/skillSignal';

// 🚨 Use localStorage to remember progress per role
const STORAGE_KEY = 'roadmap-progress-per-role';

export default function LearningRoadmap() {
  const navigate = useNavigate();
  const toast = useToast();

  const [latestAnalysis, setLatestAnalysis] = useState(null);
  const [roleCatalog, setRoleCatalog] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  
  // 🚨 State: { "Frontend Developer": [0, 2], "Data Analyst": [1] }
  const [progressData, setProgressData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progressData));
  }, [progressData]);

  useEffect(() => {
    const fetchLatest = async () => {
      let hasAnalysis = false;
      try {
        const res = await api.get('/analyze/history');
        if (res.data && res.data.length > 0) {
          setLatestAnalysis(sanitizeAnalysis(res.data[0]));
          hasAnalysis = true;
        }
      } catch (error) {
        console.error("Failed to load roadmap data", error);
      }
      try {
        const response = await api.get('/roles');
        const roles = response.data.map((role, index) => ({
          ...role,
          id: role.id || role.role_id || `role-${index}`,
          role: role.role || role.base_devtype,
        }));
        setRoleCatalog(roles);
        if (!hasAnalysis) setSelectedRoleId(roles[0]?.id || '');
      } catch (error) {
        console.error('Failed to load role catalog', error);
      }
      setLoading(false);
    };
    fetchLatest();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading your personalized roadmaps...</p>
      </div>
    );
  }

  const topRecs = latestAnalysis?.topRecommendations || (latestAnalysis ? [
    { role: latestAnalysis.matchedRole, roadmap: latestAnalysis.roadmap || [] }
  ] : []);
  const selectedCatalogRole = roleCatalog.find((role) => role.id === selectedRoleId);
  const activeRole = selectedRoleId
    ? selectedCatalogRole
    : topRecs[activeTab] || topRecs[0] || roleCatalog[0] || null;
  const activeRoadmap = activeRole?.roadmap || [];

  // 🚨 Get progress for the CURRENT role only
  const roleKey = activeRole?.id || activeRole?.role_id || activeRole?.role || 'default';
  const currentCompleted = progressData[roleKey] || progressData[activeRole?.role] || [];

  if (!activeRole) {
    return (
      <div className="text-center mt-20 max-w-lg mx-auto">
        <BookOpen size={32} className="text-blue-600 dark:text-blue-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">No Roadmaps Yet</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-8">Upload a resume or try again when the role catalog is available.</p>
        <button onClick={() => navigate('/resume-analysis')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-xl transition-all shadow-md">
          Upload Resume
        </button>
      </div>
    );
  }

  const handleToggleWeek = (index) => {
    setProgressData(prev => {
      const current = prev[roleKey] || [];
      const newCompleted = current.includes(index) 
        ? current.filter(i => i !== index) 
        : [...current, index];
      return { ...prev, [roleKey]: newCompleted };
    });
  };

  const handleReset = () => {
    setProgressData(prev => ({ ...prev, [roleKey]: [] }));
    toast.info(`Progress reset for ${activeRole.role}.`);
  };

  return (
    <div className="max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <BookOpen size={24} className="text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Learning Roadmap</h1>
            <p className="text-slate-500 dark:text-slate-400">Your step-by-step plan to close skill gaps and land the job.</p>
          </div>
        </div>
        <ModelScopeDrawer />
      </div>

      {!latestAnalysis && (
        <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-200">
          Choose a role below to explore its roadmap, or upload a resume for personalized recommendations.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Target size={20} className="text-blue-500" /> Select Target Role
            </h2>
            <div className="flex flex-col gap-3">
              {topRecs.map((rec, index) => (
                <button
                  key={`recommendation-${index}`}
                  onClick={() => {
                    setSelectedRoleId('');
                    setActiveTab(index);
                  }}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between ${
                    !selectedRoleId && activeTab === index
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-slate-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 bg-white dark:bg-slate-800/50'
                  }`}
                >
                  <div>
                    <p className="font-bold text-slate-700 dark:text-slate-300">{rec.role}</p>
                    <p className="text-xs text-slate-500 mt-1">{rec.score ?? 0}% Match</p>
                  </div>
                  {!selectedRoleId && activeTab === index && (
                    <PlayCircle size={18} className="text-blue-600 dark:text-blue-400" />
                  )}
                </button>
              ))}
              <label htmlFor="roadmap-role-select" className="text-sm font-semibold text-slate-600 dark:text-slate-300 mt-2">
                Browse role catalog
              </label>
              <select
                id="roadmap-role-select"
                value={selectedRoleId}
                onChange={(event) => setSelectedRoleId(event.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
              >
                <option value="">Personalized recommendation</option>
                {roleCatalog.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.role}{role.isDynamic ? ' — Added from JD' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
             <h3 className="font-bold text-slate-900 dark:text-white mb-4">Progress for {activeRole.role}</h3>
             
             {/* 🚨 Progress Bar reflects CURRENT role */}
             <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 mb-2">
               <div 
                 className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                 style={{ width: `${(currentCompleted.length / Math.max(1, activeRoadmap.length)) * 100}%` }}
               ></div>
             </div>
             <p className="text-sm text-slate-500 dark:text-slate-400 text-right mb-4">
               {currentCompleted.length} / {activeRoadmap.length} Weeks Completed
             </p>

             <button 
                onClick={handleReset}
                className="w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 font-bold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
             >
                <RotateCcw size={16} /> Reset Progress
             </button>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm h-full">
            <div className="flex items-center justify-between mb-8 border-b border-slate-100 dark:border-slate-800 pb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{activeRole.role}</h2>
                <p className="text-sm text-slate-500">Click a week to mark it complete</p>
              </div>
            </div>

            {activeRoadmap.length > 0 ? (
              <div className="flex flex-col gap-4">
                {activeRoadmap.map((step, index) => {
                  const isCompleted = currentCompleted.includes(index);
                  return (
                    <div 
                      key={index} 
                      onClick={() => handleToggleWeek(index)}
                      className={`flex items-start gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                        isCompleted 
                          ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800' 
                          : 'bg-white border-slate-100 dark:bg-slate-800 dark:border-slate-700 hover:border-blue-400'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 ${
                        isCompleted ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                      }`}>
                        {isCompleted ? <CheckCircle2 size={18} /> : <span className="text-sm font-bold">{index + 1}</span>}
                      </div>
                      <div>
                        <p className={`font-bold ${isCompleted ? 'text-emerald-800 dark:text-emerald-400 line-through' : 'text-slate-800 dark:text-slate-100'}`}>
                          Week {step.week || index + 1}: {step.topic}
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                          {step.skill ? `Focus: ${step.skill}` : 'General Learning'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                <Sparkles size={32} className="text-slate-400 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No specific roadmap generated for this role.</p>
                <p className="text-sm text-slate-400 mt-1">Try uploading a resume with more skills.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}