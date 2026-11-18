import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { 
  UploadCloud, Search, Settings, ArrowRight, X, FileText, Loader2, Code, Target
} from 'lucide-react';
import Stepper from './Stepper';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const MAX_FILE_SIZE = 200 * 1024 * 1024;

export default function UploadCard() {
  const navigate = useNavigate();
  const toast = useToast();
  
  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState('');
  const [githubUsername, setGithubUsername] = useState('');
  const [error, setError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError('');
    if (rejectedFiles.length > 0) {
      let msg = 'Invalid file. Please upload a PDF.';
      if (rejectedFiles[0].errors[0]?.code === 'file-too-large') msg = 'File is too large. Max 200 MB.';
      if (rejectedFiles[0].errors[0]?.code === 'file-invalid-type') msg = 'Only PDF files are allowed.';
      setError(msg);
      toast.error(msg);
      return;
    }
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      toast.success(`${acceptedFiles[0].name} ready to analyze`);
    }
  }, [toast]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop, accept: { 'application/pdf': ['.pdf'] }, maxSize: MAX_FILE_SIZE, multiple: false, noClick: true, noKeyboard: true,
  });

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please upload a resume first.');
      return;
    }
    if (!targetRole.trim()) {
      setError('Please enter a Target Role to get an accurate match.');
      toast.warning('Target Role is required');
      return;
    }

    setIsAnalyzing(true);
    setError('');
    toast.info('Analyzing your resume... This may take a moment.', 3000);

    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('targetRole', targetRole.trim()); // Always send target role
      if (githubUsername) formData.append('githubUsername', githubUsername);

      const response = await api.post('/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Analysis complete!');
      navigate('/results', { state: { analysisData: response.data } });

    } catch (err) {
      console.error("Upload Error Details:", err.response || err);
      const msg = err.response?.data?.error || 'Failed to analyze resume. Check backend terminal for details.';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
      <Stepper currentStep={1} />

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer ${
          isDragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 hover:border-blue-400'
        }`}
      >
        <input {...getInputProps()} />

        {!file ? (
          <>
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center">
                <UploadCloud className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <p className="text-slate-700 dark:text-slate-200 text-lg font-medium mb-1">
              {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume here'}
            </p>
            <p className="text-slate-400 dark:text-slate-500 text-base mb-5">or</p>
            <button type="button" onClick={(e) => { e.stopPropagation(); open(); }} className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-base px-6 py-3 rounded-lg transition-colors">
              Choose File
            </button>
            <p className="text-slate-400 dark:text-slate-500 text-sm mt-4">PDF (max. 200MB)</p>
          </>
        ) : (
          <div className="flex items-center justify-between bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-lg bg-red-50 dark:bg-red-950/40 flex items-center justify-center">
                <FileText className="w-5 h-5 text-red-500 dark:text-red-400" />
              </div>
              <div className="text-left">
                <p className="text-base font-medium text-slate-800 dark:text-slate-100 truncate max-w-xs">{file.name}</p>
                <p className="text-sm text-slate-400 dark:text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            </div>
            <button type="button" onClick={(e) => { e.stopPropagation(); setFile(null); }} className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400">
              <X size={20} />
            </button>
          </div>
        )}
      </div>

      {error && <p className="text-red-500 dark:text-red-400 text-base mt-3 p-3 bg-red-50 dark:bg-red-950/30 rounded-lg">{error}</p>}

      {/* Inputs Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        
        {/* Target Role Input (REQUIRED NOW) */}
        <div>
          <label className="text-base font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1">
            Target Role <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Target size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text" 
              value={targetRole} 
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Frontend Developer"
              className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-base focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
        </div>

        {/* GitHub Username Input */}
        <div>
          <label className="text-base font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
            GitHub Username <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <div className="relative">
            <Code size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text" value={githubUsername} onChange={(e) => setGithubUsername(e.target.value)}
              placeholder="e.g. ankitparida-dev"
              className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-base focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between mt-6">
        <button
          type="button"
          onClick={() => setShowAdvanced(true)}
          className="flex items-center gap-2 px-4 py-2.5 text-base font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <Settings size={18} /> Advanced Options
        </button>

        <button
          type="button"
          onClick={handleAnalyze}
          disabled={isAnalyzing}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium text-base px-6 py-3 rounded-lg transition-colors shadow-sm"
        >
          {isAnalyzing ? <><Loader2 size={18} className="animate-spin" /> Analyzing...</> : <>Analyze Resume <ArrowRight size={18} /></>}
        </button>
      </div>

      {/* Advanced Options Modal */}
      {showAdvanced && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-md shadow-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Advanced Options</h3>
              <button onClick={() => setShowAdvanced(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              These settings allow you to fine-tune your analysis. (Coming soon in the next update).
            </p>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Strict ATS Matching</span>
                <input type="checkbox" className="w-4 h-4 text-blue-600 rounded" defaultChecked />
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Include Soft Skills</span>
                <input type="checkbox" className="w-4 h-4 text-blue-600 rounded" />
              </div>
            </div>
            <button
              onClick={() => setShowAdvanced(false)}
              className="mt-6 w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Save Preferences
            </button>
          </div>
        </div>
      )}
    </div>
  );
}