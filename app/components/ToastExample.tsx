'use client';

import { showSuccessToast, showErrorToast } from './ToastContainer';

export default function ToastExample() {
  const handleSuccessToast = () => {
    showSuccessToast('This is a success message!');
  };

  const handleErrorToast = () => {
    showErrorToast('This is an error message!');
  };

  const handleCustomDurationToast = () => {
    showSuccessToast('This toast will stay for 10 seconds!', 10000);
  };

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-bold">Toast Notification Examples</h2>
      
      <div className="space-x-4">
        <button
          onClick={handleSuccessToast}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          Show Success Toast
        </button>
        
        <button
          onClick={handleErrorToast}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
        >
          Show Error Toast
        </button>
        
        <button
          onClick={handleCustomDurationToast}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Show Custom Duration Toast
        </button>
      </div>
    </div>
  );
}
