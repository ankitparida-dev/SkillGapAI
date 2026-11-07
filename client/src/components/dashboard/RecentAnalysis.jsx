import { useState, useEffect } from 'react';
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
      } catch (error) {
        console.error('Failed to load recent analysis', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRecent();
  }, []);

  return (
    <section className="min-w-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Clock size={18} className="text-slate-500 shrink-0" />
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm sm:text-base">Recent analysis</h3>
        </div>
        <button onClick={() => navigate('/saved')} className="text-sm font-medium text-lime-300 hover:text-lime-200 flex items-center gap-1 shrink-0">
          View all <ChevronRight size={16} />
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-6"><Loader2 className="animate-spin text-slate-400" /></div>
      ) : analyses.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-4">No recent analyses. Upload a resume!</p>
      ) : (
        <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800/80">
          {analyses.map((item) => (
            <div 
              key={item._id} 
              onClick={() => navigate('/results', { state: { analysisData: item } })}
              className="flex items-center justify-between gap-3 group hover:bg-slate-50 dark:hover:bg-slate-800/60 -mx-2 px-2 py-3 rounded-lg transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                  <FileText size={17} className="text-slate-500 dark:text-lime-300" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">{item.matchedRole}</p>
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
    </section>
  );
}