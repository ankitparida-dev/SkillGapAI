import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Building2, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const COLUMNS = ['Applied', 'Interviewing', 'Offer', 'Rejected'];
const ROUNDS = ['None', 'Round 1', 'Round 2', 'Round 3', 'HR Round', 'Final Round'];

export default function ApplicationTracker() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newApp, setNewApp] = useState({ company: '', role: '' });
  const toast = useToast();

  const fetchApps = async () => {
    try {
      const res = await api.get('/applications');
      setApps(res.data);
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
      // Force status to 'Applied' for new applications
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
      // Optimistically update UI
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
      fetchApps(); // Revert on fail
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
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md"
        >
          <Plus size={20} /> Add Application
        </button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {COLUMNS.map(col => {
          const colApps = apps.filter(app => app.status === col);
          return (
            <div key={col} className="bg-slate-100 dark:bg-slate-800/50 rounded-2xl p-4 flex flex-col min-h-[70vh]">
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-bold ${
                  col === 'Rejected' ? 'text-red-600 dark:text-red-400' : 
                  col === 'Offer' ? 'text-emerald-600 dark:text-emerald-400' : 
                  'text-slate-700 dark:text-slate-200'
                }`}>{col}</h3>
                <span className="bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold px-2 py-1 rounded-full">{colApps.length}</span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {colApps.map(app => (
                  <div key={app._id} className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 group relative">
                    <button onClick={() => handleDelete(app._id)} className="absolute top-3 right-3 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 size={16} />
                    </button>
                    
                    <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-1 pr-6">{app.role}</h4>
                    <div className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 mb-4">
                      <Building2 size={14} /> {app.company}
                    </div>

                    {/* Status Dropdown */}
                    <div className="mb-2">
                      <label className="text-[10px] uppercase font-bold text-slate-400 mb-1 block">Status</label>
                      <select 
                        value={app.status}
                        onChange={(e) => handleUpdate(app._id, 'status', e.target.value)}
                        className="w-full text-xs font-semibold p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                      >
                        {COLUMNS.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>

                    {/* Interview Round Dropdown */}
                    {app.status === 'Interviewing' && (
                      <div>
                        <label className="text-[10px] uppercase font-bold text-slate-400 mb-1 block">Current Round</label>
                        <select 
                          value={app.interviewRound || 'None'}
                          onChange={(e) => handleUpdate(app._id, 'interviewRound', e.target.value)}
                          className="w-full text-xs font-semibold p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 cursor-pointer"
                        >
                          {ROUNDS.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </div>
                    )}

                    {/* Rejection Round Dropdown */}
                    {app.status === 'Rejected' && (
                      <div>
                        <label className="text-[10px] uppercase font-bold text-red-400 mb-1 block">Rejected At</label>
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
                <input required value={newApp.company} onChange={e => setNewApp({...newApp, company: e.target.value})} className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" placeholder="e.g. Juspay" />
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-1 block">Role</label>
                <input required value={newApp.role} onChange={e => setNewApp({...newApp, role: e.target.value})} className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" placeholder="e.g. Frontend Engineer" />
              </div>
              <button type="submit" className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl mt-2 hover:bg-blue-700">Save Application</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}