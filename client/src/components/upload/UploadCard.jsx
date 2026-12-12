import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { 
  UploadCloud, Search, Settings, ArrowRight, X, FileText, Loader2, Code, Target, FileSearch, Sparkles
} from 'lucide-react';
import Stepper from './Stepper';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export default function UploadCard() {
  const navigate = useNavigate();
  const toast = useToast();
  
  const [file, setFile] = useState(null);
  const [jdFile, setJdFile] = useState(null);
  const [targetRole, setTargetRole] = useState('');
  const [githubUsername, setGithubUsername] = useState('');
  const [error, setError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError('');
    if (rejectedFiles.length > 0) {
      let msg = 'Invalid file. Please upload a PDF.';
      if (rejectedFiles[0].errors[0]?.code === 'file-too-large') msg = 'File is too large. Max 10 MB.';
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
    if (!jdFile && !targetRole.trim()) {
      setError('Please either upload a Job Description PDF or type a Target Role.');
      return;
    }

    setIsAnalyzing(true);
    setError('');
    toast.info('Analyzing your resume... This may take a moment.', 3000);

    try {
      const formData = new FormData();
      formData.append('resume', file);
      if (jdFile) formData.append('jdFile', jdFile);
      if (targetRole.trim()) formData.append('targetRole', targetRole.trim());
      if (githubUsername) formData.append('githubUsername', githubUsername);

      const response = await api.post('/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Analysis complete!');
      navigate('/results', { state: { analysisData: response.data } });

    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to analyze resume.';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 🚨 NEW: Demo Sample Button
  const handleLoadSample = () => {
    setTargetRole('Full Stack Developer');
    toast.info('Sample role loaded. Upload a resume to test.');
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
      <Stepper currentStep={1} />

      {/* Resume Dropzone */}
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
              Choose Resume
            </button>
            <p className="text-slate-400 dark:text-slate-500 text-sm mt-4">PDF (max. 10MB)</p>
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
        <div>
          <label className="text-base font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1">
            Target Role <span className="text-slate-400 font-normal">(Required if no JD)</span>
          </label>
          <div className="relative">
            <Target size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text" value={targetRole} onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Frontend Developer"
              className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-base focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
          {/* Sample Button */}
          <button onClick={handleLoadSample} className="mt-2 flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700">
            <Sparkles size={12} /> Try Sample Role
          </button>
        </div>

        <div>
          <label className="text-base font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
            GitHub Profile or Username <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <div className="relative">
            <Code size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text" value={githubUsername} onChange={(e) => setGithubUsername(e.target.value)}
              placeholder="https://github.com/username or username"
              className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-base focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
        </div>
      </div>

      {/* Job Description Upload */}
      <div className="mt-6 border-t border-slate-200 dark:border-slate-800 pt-6">
        <label className="text-base font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
          <FileSearch size={18} className="text-blue-500" />
          Upload Job Description <span className="text-slate-400 font-normal">(Optional PDF)</span>
        </label>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
          If you upload a JD, the target role will be auto-detected.
        </p>
        <input 
          type="file" 
          accept=".pdf"
          onChange={(e) => setJdFile(e.target.files[0])}
          className="block w-full text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 dark:file:bg-blue-900/30 file:text-blue-700 dark:file:text-blue-400 hover:file:bg-blue-100 transition-colors"
        />
        {jdFile && <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-medium">✅ {jdFile.name} attached</p>}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between mt-8">
        <button
          type="button"
          onClick={() => setShowAdvanced(true)}
          className="flex items-center gap-2 px-4 py-2.5 text-base font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <Settings size={18} /> Advanced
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
              These settings allow you to fine-tune your analysis. (Coming soon).
            </p>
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