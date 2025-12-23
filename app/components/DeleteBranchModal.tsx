'use client';

import { useState } from 'react';
import CommonModal from './CommonModal';

interface Branch {
  id: number;
  organization_id: string;
  name: string;
  address: string;
  sub_district: string;
  district: string;
  division: string;
  active: boolean;
  branch_logo_url: string;
}

interface DeleteBranchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (branchId: number) => Promise<void>;
  branch: Branch | null;
  isDeleting?: boolean;
}

export default function DeleteBranchModal({
  isOpen,
  onClose,
  onConfirm,
  branch,
  isDeleting = false
}: DeleteBranchModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    if (!branch) return;
    
    setIsLoading(true);
    try {
      await onConfirm(branch.id);
      onClose();
    } catch (error) {
      console.error('Error deleting branch:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!branch) return null;

  return (
    <CommonModal
      isOpen={isOpen}
      onClose={onClose}
      title="Delete Branch"
      size="md"
      closeOnOverlayClick={!isLoading}
      footer={
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Deleting...
              </>
            ) : (
              'Delete Branch'
            )}
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Warning Icon */}
        <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
          <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>

        {/* Warning Message */}
        <div className="text-center">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Are you sure you want to delete this branch?
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            This action cannot be undone. This will permanently delete the branch and all associated data.
          </p>
        </div>

        {/* Branch Details */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Branch Details:</h4>
          <div className="space-y-1 text-sm text-gray-600">
            <p><span className="font-medium">Name:</span> {branch.name}</p>
            <p><span className="font-medium">Address:</span> {branch.address}</p>
            <p><span className="font-medium">District:</span> {branch.district}</p>
            <p><span className="font-medium">Division:</span> {branch.division}</p>
            <p><span className="font-medium">Status:</span> 
              <span className={`ml-1 inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                branch.active 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {branch.active ? 'Active' : 'Inactive'}
              </span>
            </p>
          </div>
        </div>
      </div>
    </CommonModal>
  );
}
