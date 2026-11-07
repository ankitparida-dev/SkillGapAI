import React from 'react';

const steps = [
  { id: 1, label: 'Upload Resume' },
  { id: 2, label: 'Select Role' },
  { id: 3, label: 'Get Insights' },
];

export default function Stepper({ currentStep = 1 }) {
  return (
    <div className="flex items-center justify-center gap-3 mb-8 flex-wrap">
      {steps.map((step, index) => {
        const isActive = step.id === currentStep;
        const isCompleted = step.id < currentStep;

        return (
          <React.Fragment key={step.id}>
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : isCompleted
                    ? 'bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                }`}
              >
                {step.id}
              </div>
              <span
                className={`text-base font-medium ${
                  isActive
                    ? 'text-slate-900 dark:text-slate-100'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {step.label}
              </span>
            </div>

            {index < steps.length - 1 && (
              <div className="w-10 h-px bg-slate-200 dark:bg-slate-700"></div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}