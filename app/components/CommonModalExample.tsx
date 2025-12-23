'use client';

import { useState } from 'react';
import CommonModal from './CommonModal';

// Example usage of CommonModal component
export default function CommonModalExample() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleClose = () => {
    setIsModalOpen(false);
  };

  const handleOpen = () => {
    setIsModalOpen(true);
  };

  return (
    <div className="p-4">
      <button
        onClick={handleOpen}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Open Modal
      </button>

      {/* Basic Modal */}
      <CommonModal
        isOpen={isModalOpen}
        onClose={handleClose}
        title="Basic Modal"
        size="md"
      >
        <p>This is a basic modal content.</p>
      </CommonModal>

      {/* Modal with Footer */}
      <CommonModal
        isOpen={isModalOpen}
        onClose={handleClose}
        title="Modal with Footer"
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Cancel
            </button>
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Save
            </button>
          </div>
        }
      >
        <p>This modal has a custom footer with buttons.</p>
      </CommonModal>

      {/* Large Modal with Scrollable Content */}
      <CommonModal
        isOpen={isModalOpen}
        onClose={handleClose}
        title="Large Modal with Scrollable Content"
        size="xl"
        closeOnOverlayClick={false}
        footer={
          <div className="flex justify-end gap-2">
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Close
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <p>This is a large modal with scrollable content. The header and footer are fixed, only the body scrolls.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 20 }, (_, i) => (
              <div key={i} className="p-4 border rounded bg-gray-50">
                <h4 className="font-semibold">Content Block {i + 1}</h4>
                <p className="text-sm text-gray-600">
                  This is content block number {i + 1}. When there are many blocks, 
                  the body will scroll while header and footer remain fixed.
                </p>
              </div>
            ))}
          </div>
        </div>
      </CommonModal>

      {/* Modal without Header */}
      <CommonModal
        isOpen={isModalOpen}
        onClose={handleClose}
        title=""
        showHeader={false}
        size="sm"
      >
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2">Custom Header</h3>
          <p>This modal has no default header.</p>
        </div>
      </CommonModal>
    </div>
  );
}
