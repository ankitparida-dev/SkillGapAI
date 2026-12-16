import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Building2, X, Clock, CheckCircle2, XCircle, Trophy } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const COLUMNS = [
  { id: 'Applied', title: 'Applied', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
  { id: 'Interviewing', title: 'Interviewing', icon: CheckCircle2, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
  { id: 'Interview Offer', title: 'Interview Offer', icon: CheckCircle2, color: 'text-violet-600', bg: 'bg-violet-50', border: 'border-violet-200' },
  { id: 'Job Offer', title: 'Job Offer', icon: Trophy, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' },
  { id: 'Rejected', title: 'Rejected', icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
];

const ROUNDS = ['None', 'Online Assessment (OA)', 'Technical Round 1', 'Technical Round 2', 'System Design', 'HR Round', 'Final Round'];

const normalizeApplication = (app) => (
  app.status === 'Offer' ? { ...app, status: 'Job Offer' } : app
);

export default function ApplicationTracker() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newApp, setNewApp] = useState({ company: '', role: '' });
  const toast = useToast();

  const fetchApps = async () => {
    try {
      const res = await api.get('/applications');
      setApps(res.data.map(normalizeApplication));
    } catch (error) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApps(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...newApp, status: 'Applied' };
      const res = await api.post('/applications', payload);
      setApps([res.data, ...apps]);
      setShowModal(false);
      setNewApp({ company: '', role: '' });
      toast.success('Application added to Applied!');
    } catch (error) {
      toast.error('Failed to add application');
    }
  };

  const handleUpdate = async (id, field, value) => {
    try {
      const updatedApps = apps.map(app => 
        app._id === id ? { ...app, [field]: value } : app
      );
      setApps(updatedApps);

      const targetApp = updatedApps.find(a => a._id === id);
      
      await api.patch(`/applications/${id}`, { 
        status: targetApp.status, 
        interviewRound: targetApp.interviewRound || 'None',
        rejectionRound: targetApp.rejectionRound || 'None'
      });
      
      toast.success(`Updated successfully`);
    } catch (error) {
      toast.error('Failed to update');
      fetchApps();
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm('Delete this application?')) return;
    try {
      await api.delete(`/applications/${id}`);
      setApps(apps.filter(app => app._id !== id));
      toast.success('Deleted');
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  if (loading) return <div className="p-10 text-center text-slate-500">Loading your applications...</div>;

  return (
    <div className="max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">Application Tracker</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage your job search journey, interview rounds, and outcomes.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
        >
          <Plus size={20} /> Add Application
        </button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {COLUMNS.map(col => {
          const colApps = apps.filter(app => app.status === col.id);
          const Icon = col.icon;
          
          return (
            <div key={col.id} className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-4 flex flex-col min-h-[70vh] border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg ${col.bg} dark:bg-slate-800 flex items-center justify-center`}>
                    <Icon size={16} className={col.color} />
                  </div>
                  <h3 className="font-bold text-slate-800 dark:text-slate-200">{col.title}</h3>
                </div>
                <span className="bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                  {colApps.length}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {colApps.map(app => (
                  <div key={app._id} className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 group relative hover:shadow-md transition-shadow">
                    <button onClick={() => handleDelete(app._id)} className="absolute top-3 right-3 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 size={16} />
                    </button>
                    
                    <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-1 pr-6">{app.role}</h4>
                    <div className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 mb-4">
                      <Building2 size={14} /> {app.company}
                    </div>

                    {/* Status Dropdown */}
                    <div className="mb-3">
                      <label className="text-[10px] uppercase font-bold text-slate-400 mb-1 block">Status</label>
                      <select 
                        value={app.status}
                        onChange={(e) => handleUpdate(app._id, 'status', e.target.value)}
                        className="w-full text-xs font-semibold p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer focus:ring-2 focus:ring-blue-500/30"
                      >
                        {COLUMNS.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                      </select>
                    </div>

                    {/* Interview Round Dropdown */}
                    {app.status === 'Interviewing' && (
                      <div className="animate-fade-in">
                        <label className="text-[10px] uppercase font-bold text-amber-500 mb-1 block">Current Round</label>
                        <select 
                          value={app.interviewRound || 'None'}
                          onChange={(e) => handleUpdate(app._id, 'interviewRound', e.target.value)}
                          className="w-full text-xs font-semibold p-2 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 cursor-pointer"
                        >
                          {ROUNDS.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </div>
                    )}

                    {/* Rejection Round Dropdown */}
                    {app.status === 'Rejected' && (
                      <div className="animate-fade-in">
                        <label className="text-[10px] uppercase font-bold text-red-500 mb-1 block">Rejected At</label>
                        <select 
                          value={app.rejectionRound || 'None'}
                          onChange={(e) => handleUpdate(app._id, 'rejectionRound', e.target.value)}
                          className="w-full text-xs font-semibold p-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 cursor-pointer"
                        >
                          {ROUNDS.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </div>
                    )}

                  </div>
                ))}
                {colApps.length === 0 && (
                  <div className="h-full flex items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-4 text-center">
                    <p className="text-xs text-slate-400">No applications</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Add Application</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-1 block">Company</label>
                <input required value={newApp.company} onChange={e => setNewApp({...newApp, company: e.target.value})} className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" placeholder="e.g. Juspay" />
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-1 block">Role</label>
                <input required value={newApp.role} onChange={e => setNewApp({...newApp, role: e.target.value})} className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" placeholder="e.g. SDE" />
              </div>
              <button type="submit" className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl mt-2 hover:bg-blue-700">Save Application</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}