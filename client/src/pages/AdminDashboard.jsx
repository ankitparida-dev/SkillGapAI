import React, { useState, useEffect } from 'react';
import { Users, FileText, Briefcase, TrendingUp, Shield } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/stats');
        setData(res.data);
      } catch (error) {
        toast.error('Access Denied. Admin only.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [toast]);

  if (loading) return <div className="p-10 text-center">Loading Admin Data...</div>;
  if (!data) return <div className="p-10 text-center text-red-500">Unauthorized Access</div>;

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
          <Shield className="text-blue-600" size={32} /> Admin Dashboard
        </h1>
        <p className="text-slate-500">Platform overview and system metrics.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <Users size={28} className="text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase">Total Users</p>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">{data.stats.totalUsers}</h2>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
            <FileText size={28} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase">Resumes Analyzed</p>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">{data.stats.totalAnalyses}</h2>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
            <Briefcase size={28} className="text-purple-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase">Applications Tracked</p>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">{data.stats.totalApps}</h2>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users Table */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Recent Signups</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-800">
                <tr>
                  <th className="px-4 py-3 rounded-l-lg">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3 rounded-r-lg">Role</th>
                </tr>
              </thead>
              <tbody>
                {data.recentUsers.map((user, i) => (
                  <tr key={i} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{user.name}</td>
                    <td className="px-4 py-3 text-slate-500">{user.email}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-md text-xs font-bold ${user.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                        {user.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Roles (Aggregation) */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-blue-500" /> Most Matched Roles
          </h2>
          <div className="space-y-4">
            {data.topRoles.map((role, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-300">{role._id}</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-600 rounded-full" 
                      style={{ width: `${(role.count / data.stats.totalAnalyses) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-bold text-slate-500">{role.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}