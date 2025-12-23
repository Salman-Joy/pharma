'use client';

import { useState, useEffect } from "react";
import DataTable from "@/app/components/DataTable";
import Pagination from "@/app/components/Pagination";
import AddBranchModal from "@/app/components/AddBranchModal";
import EditBranchModal from "@/app/components/EditBranchModal";
import DeleteBranchModal from "@/app/components/DeleteBranchModal";
import { api } from "@/apis/api";
import { showSuccessToast } from "@/app/components/ToastContainer";
import { useAuth } from "@/hooks/useAuth";
import { getBranches, deleteBranch, createBranch, updateBranch } from "@/apis/branch"; // Adjusted imports

interface Branch {
  id: number;
  organization_id: string;
  name: string;
  address: string;
  sub_district: string;
  district: string;
  division: string;
  active: boolean;
  branch_logo_url?: string;
}

interface BranchResponse {
  branches: Branch[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

export default function BranchPage() {
  const { selectedOrganizationId } = useAuth();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [branchToEdit, setBranchToEdit] = useState<Branch | null>(null);
  const [branchToDelete, setBranchToDelete] = useState<Branch | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  // Fetch branches from API
  useEffect(() => {
    const fetchBranches = async () => {
      if (!selectedOrganizationId) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await getBranches(selectedOrganizationId, currentPage, 10);

        setBranches(response.data || []);
        setTotalCount(response.data.length); // Assuming total count is calculated from the response
        setTotalPages(Math.ceil(response.data.length / 10)); // Update pagination calculation
      } catch (err) {
        console.error("Error fetching branches:", err);
        setError("Failed to fetch branches. Please try again.");
        setBranches([]);
        setTotalCount(0);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    };

    fetchBranches();
  }, [selectedOrganizationId, currentPage]);

  const columns = [
    {
      key: "name",
      label: "Branch Name",
      width: "w-1/5",
    },
    {
      key: "address",
      label: "Address",
      width: "w-1/4",
    },
    {
      key: "district",
      label: "District",
      width: "w-1/6",
    },
    {
      key: "division",
      label: "Division",
      width: "w-1/6",
    },
    {
      key: "active",
      label: "Status",
      width: "w-1/6",
      render: (value: boolean) => (
        <span
          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
            value ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
          }`}
        >
          {value ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      width: "w-1/6",
      render: (value: any, row: Record<string, any>) => (
        <div className="flex space-x-2">
          <button
            onClick={() => handleEdit(row)}
            className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition-colors"
            title="Edit Branch"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
          </button>
          <button
            onClick={() => handleDelete(row)}
            className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 transition-colors"
            title="Delete Branch"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      ),
    },
  ];

  const handleEdit = (row: Branch) => {
    setBranchToEdit(row);
    setShowEditModal(true);
  };

  const handleDelete = (row: Branch) => {
    setBranchToDelete(row);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async (branchId: number) => {
    if (!selectedOrganizationId) {
      console.error("No organization selected");
      return;
    }

    setIsDeleting(true);
    try {
      await deleteBranch(branchId, selectedOrganizationId);

      // Get the branch name before removing it for the success message
      const deletedBranch = branches.find((branch) => branch.id === branchId);
      const branchName = deletedBranch?.name || "Branch";

      // Remove the deleted branch from the local state
      setBranches((prevBranches) =>
        prevBranches.filter((branch) => branch.id !== branchId)
      );
      setTotalCount((prevCount) => prevCount - 1);

      // If we're on the last page and it becomes empty, go to previous page
      if (branches.length === 1 && currentPage > 1) {
        setCurrentPage((prevPage) => prevPage - 1);
      }

      // Show success toast
      showSuccessToast(`${branchName} has been deleted successfully!`);

      console.log("Branch deleted successfully");
    } catch (err) {
      console.error("Error deleting branch:", err);
      throw err; // Re-throw to handle in the modal
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEditModalClose = () => {
    setShowEditModal(false);
    setBranchToEdit(null);
  };

  const handleBranchUpdate = (updatedBranch: any) => {
    console.log("Branch updated:", updatedBranch);
    // Refresh the data after updating a branch
    handleRefresh();
    setShowEditModal(false);
  };

  const handleDeleteModalClose = () => {
    setShowDeleteModal(false);
    setBranchToDelete(null);
  };

  const handleAddBranch = () => {
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
  };

  const handleBranchSubmit = (newBranch: any) => {
    console.log("New branch created:", newBranch);
    // Refresh the data after adding a new branch
    handleRefresh();
    setShowAddModal(false);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleRefresh = () => {
    if (selectedOrganizationId) {
      setCurrentPage(1);
      // The useEffect will automatically refetch when currentPage changes
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 animate-pulse"
            >
              <div className="h-16 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 animate-pulse">
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Branch Management</h1>
        <p className="text-gray-600">
          Manage your medical branches and locations
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-red-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
              <div className="mt-4">
                <button
                  onClick={handleRefresh}
                  className="bg-red-100 px-3 py-2 rounded-md text-sm font-medium text-red-800 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* No Organization Selected */}
      {!selectedOrganizationId && !loading && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-yellow-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                No Organization Selected
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>Please select an organization to view branches.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Total Count Card */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                Total Branches
              </p>
              <p className="text-2xl font-semibold text-gray-900">
                {totalCount}
              </p>
            </div>
          </div>
        </div>

        {/* Add New Branch Card */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg
                  className="w-6 h-6 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Add New Branch
                </p>
                <p className="text-sm text-gray-500">
                  Create a new branch location
                </p>
              </div>
            </div>
            <button
              onClick={handleAddBranch}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Add Branch
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900">Branch List</h2>
          <button
            onClick={handleRefresh}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            <span>Refresh</span>
          </button>
        </div>
        <div className="p-6">
          <DataTable
            columns={columns}
            data={branches}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      </div>

      {/* Pagination */}
      <div className="flex justify-center">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Modals */}
      <AddBranchModal
        isOpen={showAddModal}
        onClose={handleCloseModal}
        onSubmit={handleBranchSubmit}
      />

      <EditBranchModal
        isOpen={showEditModal}
        onClose={handleEditModalClose}
        onSubmit={handleBranchUpdate}
        branch={branchToEdit}
      />

      <DeleteBranchModal
        isOpen={showDeleteModal}
        onClose={handleDeleteModalClose}
        onConfirm={handleDeleteConfirm}
        branch={branchToDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}