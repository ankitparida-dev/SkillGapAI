import React from 'react';
import UploadCard from '../components/upload/UploadCard';

export default function ResumeAnalysis() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
        Resume Analysis
      </h1>
      <p className="text-slate-500 dark:text-slate-400 mb-8">
        Upload a new resume or review past analyses.
      </p>

      <div className="max-w-3xl">
        <UploadCard />
      </div>
    </div>
  );
}