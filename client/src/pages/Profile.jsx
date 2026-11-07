import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Shield, ArrowLeft } from 'lucide-react';
import useAuth from '../hooks/useAuth';

export default function Profile() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="max-w-2xl mx-auto mt-10">
      <button onClick={() => navigate('/')} className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 mb-6">
        <ArrowLeft size={16} /> Back to Dashboard
      </button>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
        <div className="flex items-center gap-6 mb-8">
          <div className="w-24 h-24 rounded-full bg-blue-600 text-white flex items-center justify-center text-4xl font-bold">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{user?.name || 'Guest User'}</h1>
            <p className="text-slate-500">SkillGapAI Member</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <User className="text-slate-400" size={20} />
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase">Full Name</p>
              <p className="text-slate-800 dark:text-slate-200 font-medium">{user?.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <Mail className="text-slate-400" size={20} />
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase">Email Address</p>
              <p className="text-slate-800 dark:text-slate-200 font-medium">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <Shield className="text-slate-400" size={20} />
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase">Account Status</p>
              <p className="text-emerald-600 dark:text-emerald-400 font-medium">Verified & Active</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}