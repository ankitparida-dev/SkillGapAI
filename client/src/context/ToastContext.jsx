import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react';

const ToastContext = createContext(null);

// Variant → icon + color config
const VARIANT_CONFIG = {
  success: {
    Icon: CheckCircle2,
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    barColor: 'bg-emerald-500',
  },
  error: {
    Icon: XCircle,
    iconColor: 'text-red-600 dark:text-red-400',
    barColor: 'bg-red-500',
  },
  info: {
    Icon: Info,
    iconColor: 'text-blue-600 dark:text-blue-400',
    barColor: 'bg-blue-500',
  },
  warning: {
    Icon: AlertTriangle,
    iconColor: 'text-amber-600 dark:text-amber-400',
    barColor: 'bg-amber-500',
  },
};

function Toast({ id, variant, message, onClose }) {
  const { Icon, iconColor, barColor } = VARIANT_CONFIG[variant];

  return (
    <div
      className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg overflow-hidden animate-slide-in max-w-sm w-full"
      role="status"
    >
      {/* Colored left bar */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${barColor}`} />

      <div className="flex items-start gap-3 pl-4 pr-3 py-3">
        <Icon size={18} className={`${iconColor} shrink-0 mt-0.5`} />
        <p className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-100 leading-snug">
          {message}
        </p>
        <button
          onClick={() => onClose(id)}
          className="shrink-0 p-1 rounded-md text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Dismiss"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, variant = 'info', duration = 3000) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, variant }]);

      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }

      return id;
    },
    [removeToast]
  );

  // Convenience helpers
  const toast = {
    success: (msg, d) => showToast(msg, 'success', d),
    error: (msg, d) => showToast(msg, 'error', d),
    info: (msg, d) => showToast(msg, 'info', d),
    warning: (msg, d) => showToast(msg, 'warning', d),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}

      {/* Toast viewport */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <Toast
              id={t.id}
              variant={t.variant}
              message={t.message}
              onClose={removeToast}
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside a <ToastProvider>');
  }
  return ctx;
}