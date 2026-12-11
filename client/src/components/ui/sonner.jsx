import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

// Global event bus for lightweight sonner-compatible toasts
const listeners = new Set();

const emitChange = () => {
  listeners.forEach((listener) => listener([...toasts]));
};

let toasts = [];

export const toast = (message, options = {}) => {
  const id = Date.now().toString() + Math.random().toString(36).slice(2, 6);
  const newToast = { id, message, type: options.type || 'default', ...options };
  toasts = [newToast, ...toasts].slice(0, 5);
  emitChange();

  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emitChange();
  }, options.duration || 3500);

  return id;
};

toast.success = (message, options = {}) =>
  toast(message, { ...options, type: 'success' });
toast.error = (message, options = {}) =>
  toast(message, { ...options, type: 'error' });
toast.info = (message, options = {}) =>
  toast(message, { ...options, type: 'info' });

export const Toaster = ({ position = 'top-right' }) => {
  const [activeToasts, setActiveToasts] = useState([]);

  useEffect(() => {
    const handler = (newToasts) => setActiveToasts(newToasts);
    listeners.add(handler);
    return () => listeners.delete(handler);
  }, []);

  const positionClasses = {
    'top-right': 'top-4 right-4 items-end',
    'top-left': 'top-4 left-4 items-start',
    'bottom-right': 'bottom-4 right-4 items-end',
    'bottom-left': 'bottom-4 left-4 items-start',
  };

  return (
    <div
      className={cn(
        'fixed z-50 flex flex-col gap-2 pointer-events-none p-4 max-w-sm w-full',
        positionClasses[position] || positionClasses['top-right']
      )}
    >
      {activeToasts.map((t) => {
        const isSuccess = t.type === 'success';
        const isError = t.type === 'error';

        return (
          <div
            key={t.id}
            className={cn(
              'pointer-events-auto flex items-center justify-between gap-3 w-full rounded-lg border p-3.5 shadow-md transition-all duration-200 animate-in fade-in slide-in-from-top-2',
              isSuccess
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : isError
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-white border-slate-200 text-slate-900'
            )}
          >
            <div className="flex items-center gap-2.5 text-sm font-medium">
              {isSuccess && (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white text-xs">
                  ✓
                </span>
              )}
              {isError && (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-600 text-white text-xs">
                  ✕
                </span>
              )}
              <span>{t.message}</span>
            </div>
            <button
              onClick={() => {
                toasts = toasts.filter((item) => item.id !== t.id);
                emitChange();
              }}
              className="text-xs opacity-60 hover:opacity-100 cursor-pointer"
            >
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
};
