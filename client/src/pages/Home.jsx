import React from 'react';
import UploadCard from '../components/upload/UploadCard';
import RecentAnalysis from '../components/dashboard/RecentAnalysis';
import PopularRoles from '../components/dashboard/PopularRoles';
import ProgressCard from '../components/dashboard/ProgressCard';
import SkillGapInfoCard from '../components/dashboard/SkillGapInfoCard';

export default function Home() {
  return (
    <>
      {/* Header row */}
      <div className="mb-6 lg:mb-8">
        <p className="text-xs font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase mb-2">
          Welcome back, Alex
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-1">
          Your Career, Smarter.
        </h1>
        <h2 className="text-3xl sm:text-4xl font-bold text-blue-600 dark:text-blue-400 mb-4">
          Powered by AI.
        </h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-sm sm:text-base">
          Upload your resume, choose a target role, and get a complete
          analysis — including your skills, gaps, learning roadmap, and more.
        </p>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <UploadCard />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <RecentAnalysis />
            <PopularRoles />
            <ProgressCard />
          </div>
        </div>

        <div className="lg:col-span-1">
          <SkillGapInfoCard />
        </div>
      </div>
    </>
  );
}