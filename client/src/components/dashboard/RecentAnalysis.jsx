import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, FileText, ChevronRight, Loader2 } from 'lucide-react';
import api from '../../services/api';

export default function RecentAnalysis() {
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const res = await api.get('/analyze/history');
        // Only show the top 3 most recent
        setAnalyses(res.data.slice(0, 3));
      } catch (err) {
        console.error("Failed to load recent analysis");
      } finally {
        setLoading(false);
      }
    };
    fetchRecent();
  }, []);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Clock size={20} className="text-slate-500" />
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-base">Your Recent Analysis</h3>
        </div>
        <button onClick={() => navigate('/saved')} className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1">
          View All <ChevronRight size={16} />
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-6"><Loader2 className="animate-spin text-slate-400" /></div>
      ) : analyses.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-4">No recent analyses. Upload a resume!</p>
      ) : (
        <div className="flex flex-col gap-3">
          {analyses.map((item) => (
            <div 
              key={item._id} 
              onClick={() => navigate('/results', { state: { analysisData: item } })}
              className="flex items-center justify-between group hover:bg-slate-50 dark:hover:bg-slate-800/60 -mx-2 px-2 py-2 rounded-lg transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center shrink-0">
                  <FileText size={18} className="text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-base font-medium text-slate-800 dark:text-slate-100 truncate max-w-[120px]">{item.matchedRole}</p>
                  <p className="text-sm text-slate-400 dark:text-slate-500">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}