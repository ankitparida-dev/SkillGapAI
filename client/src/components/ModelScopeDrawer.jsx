import { useState } from 'react';
import { Info, X } from 'lucide-react';
import metrics from '../../../ml_engine/artifacts/metrics.json';

const formatPercent = (value) => `${(value * 100).toFixed(1)}%`;

export default function ModelScopeDrawer() {
  const [open, setOpen] = useState(false);
  const roleFamily = metrics.training.role_family;
  const hireBand = metrics.training.hire_band;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        aria-haspopup="dialog"
      >
        <Info size={16} /> Model Scope
      </button>
      {open && (
        <div
          className="fixed inset-0 z-[60] flex justify-end bg-slate-950/50 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="model-scope-title"
            className="h-full w-full max-w-lg overflow-y-auto bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-2">
                  How to read these results
                </p>
                <h2 id="model-scope-title" className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  Model Scope
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close model scope"
              >
                <X size={20} />
              </button>
            </div>

            <section className="mb-7">
              <h3 className="font-bold text-slate-900 dark:text-white mb-3">Training data</h3>
              <dl className="grid grid-cols-2 gap-3">
                {[
                  ['Training profiles', metrics.dataset.training_profiles],
                  ['Catalog profiles', metrics.dataset.role_catalog_profiles],
                  ['Role families', metrics.dataset.role_families],
                  ['Skill catalog entries', metrics.dataset.skill_catalog_records],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4">
                    <dt className="text-xs text-slate-500 dark:text-slate-400">{label}</dt>
                    <dd className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                      {Number(value).toLocaleString()}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {metrics.dataset.source}. The respondent sample size is a sum across overlapping
                role profiles, not a unique-person count.
              </p>
            </section>

            <section className="mb-7">
              <h3 className="font-bold text-slate-900 dark:text-white mb-3">Evaluation</h3>
              <div className="space-y-3">
                {[
                  ['Role family', roleFamily],
                  ['Experience band', hireBand],
                ].map(([label, result]) => (
                  <div key={label} className="rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{label}</p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      Holdout accuracy: {formatPercent(result.holdout.accuracy)}
                      {' · '}Stratified {result.stratified_kfold.folds}-fold CV:
                      {' '}{formatPercent(result.stratified_kfold.accuracy_mean)}
                      {' ± '}{formatPercent(result.stratified_kfold.accuracy_std)}
                      {' · '}Majority baseline: {formatPercent(result.majority_class_baseline)}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h3 className="font-bold text-slate-900 dark:text-white mb-3">Limitations</h3>
              <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                <li>{metrics.dataset.label_note}</li>
                <li>{metrics.matching.score_note}</li>
                <li>Editor and chat-assistant names are filtered from skill gaps and roadmap steps.</li>
                <li>Low-confidence predictions and any experience-band model that fails to beat its majority baseline are flagged for review.</li>
              </ul>
            </section>
          </aside>
        </div>
      )}
    </>
  );
}
