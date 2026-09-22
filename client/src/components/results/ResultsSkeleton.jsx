import React from 'react';
import Skeleton from '../ui/Skeleton';

export default function ResultsSkeleton() {
  return (
    <div>
      {/* Header */}
      <div className="mb-6 lg:mb-8">
        <Skeleton className="h-3 w-24 mb-3" />
        <Skeleton className="h-9 w-72 mb-2" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      {/* Banner */}
      <Skeleton className="h-12 w-full rounded-xl mb-6" />

      {/* Score card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm mb-6">
        <Skeleton className="h-4 w-32 mb-6" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="flex flex-col items-center">
            <Skeleton circle className="w-40 h-40 mb-3" />
            <Skeleton className="h-3 w-28" />
          </div>
          <div className="flex flex-col items-center">
            <Skeleton circle className="w-40 h-40 mb-3" />
            <Skeleton className="h-3 w-28" />
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-5/6 mb-2" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>

      {/* Two-column */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar chart card */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <Skeleton className="h-4 w-40 mb-6" />
          <div className="flex flex-col gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-3 w-24" />
                <Skeleton
                  className="h-4 flex-1"
                  style={{ maxWidth: `${60 + i * 8}%` }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Skills found */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <Skeleton className="h-4 w-32 mb-4" />
          <div className="flex flex-wrap gap-2">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-6 w-20" />
            ))}
          </div>
        </div>
      </div>

      {/* Roadmap */}
      <div className="mt-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <Skeleton className="h-4 w-52 mb-6" />
        <div className="flex flex-col gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex gap-4">
              <Skeleton circle className="w-8 h-8 shrink-0" />
              <div className="flex-1">
                <Skeleton className="h-4 w-56 mb-3" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-5 w-32" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}