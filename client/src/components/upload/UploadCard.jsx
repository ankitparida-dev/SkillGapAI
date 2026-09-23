import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  Search,
  Settings,
  ArrowRight,
  X,
  FileText,
} from 'lucide-react';
import Stepper from './Stepper';
import { useToast } from '../../context/ToastContext';

const MAX_FILE_SIZE = 200 * 1024 * 1024; // 200 MB

export default function UploadCard() {
  const navigate = useNavigate();
  const toast = useToast();
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [targetRole, setTargetRole] = useState('');

  const onDrop = useCallback(
    (acceptedFiles, rejectedFiles) => {
      setError('');

      if (rejectedFiles.length > 0) {
        const rejection = rejectedFiles[0];
        let msg = 'Invalid file. Please upload a PDF.';
        if (rejection.errors[0]?.code === 'file-too-large') {
          msg = 'File is too large. Maximum size is 200 MB.';
        } else if (rejection.errors[0]?.code === 'file-invalid-type') {
          msg = 'Only PDF files are allowed.';
        }
        setError(msg);
        toast.error(msg);
        return;
      }

      if (acceptedFiles.length > 0) {
        setFile(acceptedFiles[0]);
        toast.success(`${acceptedFiles[0].name} ready to analyze`);
      }
    },
    [toast]
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxSize: MAX_FILE_SIZE,
    multiple: false,
    noClick: true,
    noKeyboard: true,
  });

  const removeFile = (e) => {
    e.stopPropagation();
    setFile(null);
    setError('');
    toast.info('File removed');
  };

  const handleAnalyze = () => {
    if (!file) {
      setError('Please upload a resume first.');
      toast.warning('Upload a resume to continue');
      return;
    }

    toast.info('Analyzing your resume...');
    navigate('/results', {
      state: {
        fileName: file.name,
        fileSize: file.size,
        targetRole: targetRole.trim() || 'Frontend Developer',
      },
    });
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
      <Stepper currentStep={1} />

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer ${
          isDragActive
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30'
            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 hover:border-blue-400 hover:bg-blue-50/40 dark:hover:bg-blue-950/20'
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
              {isDragActive
                ? 'Drop your resume here'
                : 'Drag & drop your resume here'}
            </p>
            <p className="text-slate-400 dark:text-slate-500 text-base mb-5">
              or
            </p>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                open();
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-base px-6 py-3 rounded-lg transition-colors"
            >
              Choose File
            </button>

            <p className="text-slate-400 dark:text-slate-500 text-sm mt-4">
              PDF (max. 200MB)
            </p>
          </>
        ) : (
          <div className="flex items-center justify-between bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-lg bg-red-50 dark:bg-red-950/40 flex items-center justify-center">
                <FileText className="w-5 h-5 text-red-500 dark:text-red-400" />
              </div>
              <div className="text-left">
                <p className="text-base font-medium text-slate-800 dark:text-slate-100 truncate max-w-xs">
                  {file.name}
                </p>
                <p className="text-sm text-slate-400 dark:text-slate-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={removeFile}
              className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
              aria-label="Remove file"
            >
              <X size={20} />
            </button>
          </div>
        )}
      </div>

      {error && (
        <p className="text-red-500 dark:text-red-400 text-base mt-3">{error}</p>
      )}

      {/* Target Role Input */}
      <div className="mt-6">
        <label className="text-base font-medium text-slate-700 dark:text-slate-300 mb-2 block">
          Target Role{' '}
          <span className="text-slate-400 dark:text-slate-500 font-normal">
            (Optional)
          </span>
        </label>
        <div className="relative">
          <Search
            size={20}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
          />
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g. Frontend Developer, Data Analyst, Product Manager..."
            className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-base text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-6">
        <button
          type="button"
          className="flex items-center gap-2 px-4 py-2.5 text-base font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <Settings size={18} />
          Advanced Options
        </button>

        <button
          type="button"
          onClick={handleAnalyze}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-base px-6 py-3 rounded-lg transition-colors shadow-sm"
        >
          Analyze Resume
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}