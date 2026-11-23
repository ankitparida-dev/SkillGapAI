import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BookOpen, RotateCcw, Upload, Sparkles, Target, PlayCircle, Loader2 
} from 'lucide-react';
import RoadmapTimeline from '../components/results/RoadmapTimeline';
import ProgressBar from '../components/roadmap/ProgressBar';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

export default function LearningRoadmap() {
  const navigate = useNavigate();
  const toast = useToast();

  const [latestAnalysis, setLatestAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);

  // Fetch the user's most recent analysis to get the Top 3 roadmaps
  useEffect(() => {
    const fetchLatest = async () => {
      try {
        const res = await api.get('/analyze/history');
        if (res.data && res.data.length > 0) {
          setLatestAnalysis(res.data[0]); // Get the most recent one
        }
      } catch (error) {
        console.error("Failed to load roadmap data", error);
      } finally {
        setLoading(false);
      }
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

  if (!latestAnalysis) {
    return (
      <div className="text-center mt-20 max-w-lg mx-auto">
        <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <BookOpen size={32} className="text-blue-600 dark:text-blue-400" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">No Roadmaps Yet</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-8">Upload your resume first to get your personalized Top 3 career roadmaps.</p>
        <button onClick={() => navigate('/resume-analysis')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-xl transition-all shadow-md">
          Upload Resume
        </button>
      </div>
    );
  }

  // Get the Top 3 recommendations
  const topRecs = latestAnalysis.topRecommendations || [
    { role: latestAnalysis.matchedRole, roadmap: latestAnalysis.roadmap || [] }
  ];

  // Ensure we have at least one roadmap to show
  const activeRole = topRecs[activeTab] || topRecs[0];
  const activeRoadmap = activeRole?.roadmap || [];

  return (
    <div className="max-w-6xl mx-auto pb-12">
      
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <BookOpen size={24} className="text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Learning Roadmap</h1>
            <p className="text-slate-500 dark:text-slate-400">Your step-by-step plan to close skill gaps and land the job.</p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column - Role Selector & Progress */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          
          {/* Top 3 Roles Selector */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Target size={20} className="text-blue-500" /> Select Target Role
            </h2>
            <div className="flex flex-col gap-3">
              {topRecs.map((rec, index) => (
                <button
                  key={index}
                  onClick={() => setActiveTab(index)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between ${
                    activeTab === index 
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20' 
                      : 'border-slate-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 bg-white dark:bg-slate-800/50'
                  }`}
                >
                  <div>
                    <p className={`font-bold ${activeTab === index ? 'text-blue-700 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}`}>
                      {rec.role}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{rec.score}% Match</p>
                  </div>
                  {activeTab === index && (
                    <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center">
                      <PlayCircle size={14} className="text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* General Progress Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
             <h3 className="font-bold text-slate-900 dark:text-white mb-4">Overall Progress</h3>
             <ProgressBar completed={0} total={activeRoadmap.length} />
             <button 
                onClick={() => navigate('/resume-analysis')}
                className="mt-6 w-full py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
             >
                <Upload size={18} /> New Analysis
             </button>
          </div>

        </div>

        {/* Right Column - The Active Roadmap Timeline */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm h-full">
            <div className="flex items-center justify-between mb-8 border-b border-slate-100 dark:border-slate-800 pb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{activeRole.role}</h2>
                <p className="text-sm text-slate-500">4-Week Personalized Upskilling Plan</p>
              </div>
              <button className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors">
                <RotateCcw size={16} /> Reset
              </button>
            </div>

            {activeRoadmap.length > 0 ? (
              <RoadmapTimeline roadmap={activeRoadmap} />
            ) : (
              <div className="text-center py-20 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                <Sparkles size={32} className="text-slate-400 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No specific roadmap generated for this role.</p>
                <p className="text-sm text-slate-400 mt-1">Try uploading a resume with more skills to generate a roadmap.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}