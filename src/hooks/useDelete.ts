import { useState } from 'react';
import { apiClient } from '@/api/apiClient';
import { toast } from 'react-hot-toast';

interface UseDeleteOptions {
  endpoint: string;
  onSuccess?: (deletedId: string) => void;
  successMessage?: string;
  errorMessage?: string;
}

export function useDelete({ endpoint, onSuccess, successMessage, errorMessage }: UseDeleteOptions) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDeleteClick = (id: string) => {
    setDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await apiClient.delete(`${endpoint}/${deleteId}`);
      toast.success(successMessage || 'Deleted successfully');
      onSuccess?.(deleteId);
    } catch (error: unknown) {
      console.error("Delete failed:", error);
      const err = error as { response?: { data?: { detail?: string; message?: string } } };
      const apiErrorMsg = err.response?.data?.detail || err.response?.data?.message;
      toast.error(apiErrorMsg || errorMessage || 'Failed to delete');
    } finally {
      setIsDeleting(false);
      setDeleteId(null);
    }
  };

  const handleCancelDelete = () => {
    setDeleteId(null);
  };

  return {
    deleteId,
    isDeleting,
    handleDeleteClick,
    handleConfirmDelete,
    handleCancelDelete,
  };
}
