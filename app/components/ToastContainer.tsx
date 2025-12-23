'use client';

import { useState, useCallback } from 'react';
import SuccessToast from './SuccessToast';
import ErrorToast from './ErrorToast';

interface Toast {
  id: string;
  type: 'success' | 'error';
  message: string;
  duration?: number;
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { ...toast, id }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  // Expose addToast function globally
  if (typeof window !== 'undefined') {
    (window as any).showToast = addToast;
  }

  return (
    <div className="fixed top-4 right-4 z-[10000] space-y-2">
      {toasts.map((toast, index) => (
        <div
          key={toast.id}
          className="transform transition-all duration-300 ease-in-out"
          style={{
            transform: `translateY(${index * 10}px)`,
            zIndex: 10000 - index
          }}
        >
          {toast.type === 'success' ? (
            <SuccessToast
              message={toast.message}
              isVisible={true}
              onClose={() => removeToast(toast.id)}
              duration={toast.duration}
            />
          ) : (
            <ErrorToast
              message={toast.message}
              isVisible={true}
              onClose={() => removeToast(toast.id)}
              duration={toast.duration}
            />
          )}
        </div>
      ))}
    </div>
  );
}

// Helper functions for easy usage
export const showSuccessToast = (message: string, duration?: number) => {
  if (typeof window !== 'undefined' && (window as any).showToast) {
    (window as any).showToast({ type: 'success', message, duration });
  }
};

export const showErrorToast = (message: string, duration?: number) => {
  if (typeof window !== 'undefined' && (window as any).showToast) {
    (window as any).showToast({ type: 'error', message, duration });
  }
};
