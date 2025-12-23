'use client';

import { useState, useEffect } from 'react';
import CommonModal from './CommonModal';
import { api } from '@/apis/api';
import { showSuccessToast, showErrorToast } from './ToastContainer';

interface Branch {
  id: number;
  organization_id: string;
  name: string;
  address: string;
  sub_district: string;
  district: string;
  division: string;
  active: boolean;
  branch_logo_url?: string | null;
}

interface EditBranchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (data: any) => void; // Optional callback for parent component
  branch: Branch | null;
}

export default function EditBranchModal({
  isOpen,
  onClose,
  onSubmit,
  branch,
}: EditBranchModalProps) {
  const [formData, setFormData] = useState({
    organization_id: '',
    name: '',
    address: '',
    sub_district: '',
    district: '',
    division: '',
    active: true,
  });

  const [errors, setErrors] = useState({
    name: false,
    address: false,
    sub_district: false,
    district: false,
    division: false,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [organizationName, setOrganizationName] = useState('');

  // 🔹 NEW: logo state
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);

  // Populate form data when branch changes or modal opens
  useEffect(() => {
    if (isOpen && branch) {
      const orgName = localStorage.getItem('selectedOrgName') || 'Current Organization';
      setOrganizationName(orgName);

      setFormData({
        organization_id: branch.organization_id,
        name: branch.name,
        address: branch.address,
        sub_district: branch.sub_district,
        district: branch.district,
        division: branch.division,
        active: branch.active,
      });

      setErrors({
        name: false,
        address: false,
        sub_district: false,
        district: false,
        division: false,
      });

      setLogoFile(null);
      setRemoveLogo(false);
      setLogoPreview(branch.branch_logo_url || null);

      console.log('✅ Edit modal opened with branch data:', branch);
    }
  }, [isOpen, branch]);

  useEffect(() => {
    return () => {
      if (logoPreview && logoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(logoPreview);
      }
    };
  }, [logoPreview]);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    if (field !== 'active' && typeof value === 'string' && value.trim()) {
      setErrors(prev => ({
        ...prev,
        [field]: false,
      }));
    }
  };

  // 🔹 NEW: file input handler
  const handleLogoChange = (e: any) => {
    const file: File | null = e.target.files?.[0] || null;
    setLogoFile(file);
    setRemoveLogo(false);

    if (logoPreview && logoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(logoPreview);
    }

    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setLogoPreview(previewUrl);
    } else {
      if (branch?.branch_logo_url) {
        setLogoPreview(branch.branch_logo_url);
      } else {
        setLogoPreview(null);
      }
    }
  };

  const handleRemoveLogoClick = () => {
    if (logoPreview && logoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(logoPreview);
    }
    setLogoFile(null);
    setLogoPreview(null);
    setRemoveLogo(true);
  };

  const validateForm = () => {
    const newErrors = {
      name: !formData.name.trim(),
      address: !formData.address.trim(),
      sub_district: !formData.sub_district.trim(),
      district: !formData.district.trim(),
      division: !formData.division.trim(),
    };

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error);
  };

  const isFormValid =
    formData.name.trim() &&
    formData.address.trim() &&
    formData.sub_district.trim() &&
    formData.district.trim() &&
    formData.division.trim();

  const handleSubmit = async (e?: React.FormEvent) => {
    console.log('🚀 handleSubmit called for edit');
    if (e) {
      e.preventDefault();
    }

    if (!branch) {
      console.error('No branch data available for editing');
      return;
    }

    console.log('📝 Form data:', formData);
    console.log('✅ Form valid:', isFormValid);

    if (!validateForm()) {
      console.log('❌ Form validation failed');
      return;
    }

    console.log('🔄 Starting API call...');
    setIsLoading(true);

    try {
      // 1️⃣ Update base branch fields (no logo here)
      const payload = { ...formData };
      const updatedBranch: any = await api.put(`/api/emr/branches/${branch.id}`, payload);
      console.log('✅ API response (branch updated):', updatedBranch);

      const orgId: string =
        updatedBranch?.organization_id || formData.organization_id || branch.organization_id;

      // 2️⃣ Logo actions
      try {
        if (removeLogo) {
          await api.delete(`/api/emr/branches/${branch.id}/logo`, {
            params: { organization_id: orgId },
          });
          console.log('🗑️ Branch logo deleted');
        } else if (logoFile) {
          const fd = new FormData();
          fd.append('file', logoFile);

          await api.post(`/api/emr/branches/${branch.id}/logo`, fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
            params: { organization_id: orgId },
          });
          console.log('🖼️ Branch logo updated');
        }
      } catch (logoErr) {
        console.error('Error updating branch logo:', logoErr);
        showErrorToast('Branch updated, but logo update failed. Please try again.');
      }

      // parent callback
      if (onSubmit) {
        onSubmit(updatedBranch);
      }

      showSuccessToast('Branch updated successfully!');
      onClose();
    } catch (error) {
      console.error('Error updating branch:', error);
      showErrorToast('Failed to update branch. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    // Reset form when closing
    setFormData({
      organization_id: '',
      name: '',
      address: '',
      sub_district: '',
      district: '',
      division: '',
      active: true,
    });
    setErrors({
      name: false,
      address: false,
      sub_district: false,
      district: false,
      division: false,
    });

    if (logoPreview && logoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(logoPreview);
    }
    setLogoFile(null);
    setLogoPreview(null);
    setRemoveLogo(false);

    onClose();
  };

  const modalFooter = (
    <div className="flex flex-col sm:flex-row justify-end gap-3">
      <button
        type="button"
        onClick={handleClose}
        disabled={isLoading}
        className="w-full sm:w-auto px-4 py-2 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
        style={{
          color: '#374151',
          backgroundColor: '#f3f4f6',
          border: '1px solid #d1d5db',
          opacity: isLoading ? 0.6 : 1,
          cursor: isLoading ? 'not-allowed' : 'pointer',
        }}
        onMouseEnter={e => {
          if (!isLoading) {
            e.currentTarget.style.backgroundColor = '#e5e7eb';
          }
        }}
        onMouseLeave={e => {
          if (!isLoading) {
            e.currentTarget.style.backgroundColor = '#f3f4f6';
          }
        }}
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={() => {
          console.log('🔘 Update button clicked');
          handleSubmit();
        }}
        disabled={!isFormValid || isLoading}
        className="w-full sm:w-auto px-4 py-2 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors"
        style={{
          color: !isFormValid || isLoading ? '#6b7280' : 'white',
          backgroundColor: !isFormValid || isLoading ? '#d1d5db' : '#3b82f6',
          cursor: !isFormValid || isLoading ? 'not-allowed' : 'pointer',
        }}
        onMouseEnter={e => {
          if (isFormValid && !isLoading) {
            e.currentTarget.style.backgroundColor = '#2563eb';
          }
        }}
        onMouseLeave={e => {
          if (!isLoading && isFormValid) {
            e.currentTarget.style.backgroundColor = '#3b82f6';
          }
        }}
      >
        {isLoading ? 'Updating...' : 'Update'}
      </button>
    </div>
  );

  return (
    <CommonModal
      isOpen={isOpen}
      onClose={handleClose}
      title={`Edit Branch${organizationName ? ` - ${organizationName}` : ''}`}
      size="lg"
      footer={modalFooter}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Branch Name */}
        <div>
          <label
            className="block text-sm font-medium mb-1"
            style={{ color: errors.name ? '#dc2626' : '#374151' }}
          >
            Branch Name <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={e => handleInputChange('name', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base text-gray-700 placeholder-gray-300 ${
              errors.name ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter branch name"
          />
          {errors.name && (
            <p className="mt-1 text-sm" style={{ color: '#dc2626' }}>
              This field is required
            </p>
          )}
        </div>

        {/* Address */}
        <div>
          <label
            className="block text-sm font-medium mb-1"
            style={{ color: errors.address ? '#dc2626' : '#374151' }}
          >
            Address <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <textarea
            value={formData.address}
            onChange={e => handleInputChange('address', e.target.value)}
            rows={3}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm sm:text-base text-gray-700 placeholder-gray-300 ${
              errors.address ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter branch address"
          />
          {errors.address && (
            <p className="mt-1 text-sm" style={{ color: '#dc2626' }}>
              This field is required
            </p>
          )}
        </div>

        {/* Location Fields - Two columns on larger screens */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Sub District */}
          <div>
            <label
              className="block text-sm font-medium mb-1"
              style={{ color: errors.sub_district ? '#dc2626' : '#374151' }}
            >
              Sub District <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              value={formData.sub_district}
              onChange={e => handleInputChange('sub_district', e.target.value)}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base text-gray-700 placeholder-gray-300 ${
                errors.sub_district ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter sub district"
            />
            {errors.sub_district && (
              <p className="mt-1 text-sm" style={{ color: '#dc2626' }}>
                This field is required
              </p>
            )}
          </div>

          {/* District */}
          <div>
            <label
              className="block text-sm font-medium mb-1"
              style={{ color: errors.district ? '#dc2626' : '#374151' }}
            >
              District <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              value={formData.district}
              onChange={e => handleInputChange('district', e.target.value)}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base text-gray-700 placeholder-gray-300 ${
                errors.district ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter district"
            />
            {errors.district && (
              <p className="mt-1 text-sm" style={{ color: '#dc2626' }}>
                This field is required
              </p>
            )}
          </div>
        </div>

        {/* Division */}
        <div>
          <label
            className="block text-sm font-medium mb-1"
            style={{ color: errors.division ? '#dc2626' : '#374151' }}
          >
            Division <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            type="text"
            value={formData.division}
            onChange={e => handleInputChange('division', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base text-gray-700 placeholder-gray-300 ${
              errors.division ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter division"
          />
          {errors.division && (
            <p className="mt-1 text-sm" style={{ color: '#dc2626' }}>
              This field is required
            </p>
          )}
        </div>

        {/* 🔹 NEW: Branch Logo controls */}
        <div className="space-y-2">
          <label className="block text-sm font-medium mb-1" style={{ color: '#374151' }}>
            Branch Logo (optional)
          </label>

          {logoPreview && (
            <div className="flex items-center gap-4">
              <img
                src={logoPreview}
                alt="Branch logo preview"
                className="h-12 w-12 object-contain border rounded"
              />
              <button
                type="button"
                onClick={handleRemoveLogoClick}
                className="text-xs px-3 py-1 rounded border border-red-300 text-red-600 hover:bg-red-50"
              >
                Remove logo
              </button>
            </div>
          )}

          <input
            type="file"
            accept="image/*"
            onChange={handleLogoChange}
            className="w-full text-sm text-gray-700"
          />
          {logoFile && (
            <p className="mt-1 text-xs text-gray-500">
              Selected: <span className="font-medium">{logoFile.name}</span>
            </p>
          )}
          <p className="mt-1 text-xs text-gray-400">
            Upload PNG/JPEG up to 10 MB. Uploading a new file will replace the current logo.
          </p>
        </div>

        {/* Active Status */}
        <div className="flex items-center">
          <input
            type="checkbox"
            id="active"
            checked={formData.active}
            onChange={e => handleInputChange('active', e.target.checked)}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label
            htmlFor="active"
            className="ml-2 block text-sm font-medium"
            style={{ color: '#374151' }}
          >
            Active Branch
          </label>
        </div>
      </form>
    </CommonModal>
  );
}