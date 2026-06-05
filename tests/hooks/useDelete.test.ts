import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useDelete } from '@/hooks/useDelete';

// Mock toast - inline mock functions
vi.mock('react-hot-toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock apiClient - don't reference external variables
const mockDeleteFn = vi.fn();

vi.mock('@/api/apiClient', () => ({
  apiClient: {
    delete: (...args: unknown[]) => mockDeleteFn(...args),
  },
}));

describe('useDelete', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDeleteFn.mockReset();
  });

  describe('Initial State', () => {
    it('has deleteId as null initially', () => {
      const { result } = renderHook(() => useDelete({ endpoint: '/test' }));

      expect(result.current.deleteId).toBeNull();
    });

    it('has isDeleting as false initially', () => {
      const { result } = renderHook(() => useDelete({ endpoint: '/test' }));

      expect(result.current.isDeleting).toBe(false);
    });
  });

  describe('handleDeleteClick', () => {
    it('sets deleteId to the provided id', () => {
      const { result } = renderHook(() => useDelete({ endpoint: '/test' }));

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      expect(result.current.deleteId).toBe('item-123');
    });

    it('can update deleteId to a different id', () => {
      const { result } = renderHook(() => useDelete({ endpoint: '/test' }));

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      act(() => {
        result.current.handleDeleteClick('item-456');
      });

      expect(result.current.deleteId).toBe('item-456');
    });
  });

  describe('handleCancelDelete', () => {
    it('clears deleteId', () => {
      const { result } = renderHook(() => useDelete({ endpoint: '/test' }));

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      expect(result.current.deleteId).toBe('item-123');

      act(() => {
        result.current.handleCancelDelete();
      });

      expect(result.current.deleteId).toBeNull();
    });

    it('does nothing when deleteId is already null', () => {
      const { result } = renderHook(() => useDelete({ endpoint: '/test' }));

      act(() => {
        result.current.handleCancelDelete();
      });

      expect(result.current.deleteId).toBeNull();
    });
  });

  describe('handleConfirmDelete - Success Path', () => {
    it('calls DELETE endpoint with the deleteId', async () => {
      mockDeleteFn.mockResolvedValueOnce({});

      const { result } = renderHook(() => useDelete({ endpoint: '/test-endpoint' }));

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      expect(mockDeleteFn).toHaveBeenCalledWith('/test-endpoint/item-123');
    });

    it('shows success toast with default message', async () => {
      mockDeleteFn.mockResolvedValueOnce({});

      const { result } = renderHook(() => useDelete({ endpoint: '/test-endpoint' }));

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      const { toast } = await import('react-hot-toast');
      expect(toast.success).toHaveBeenCalledWith('Deleted successfully');
    });

    it('shows success toast with custom message', async () => {
      mockDeleteFn.mockResolvedValueOnce({});

      const { result } = renderHook(() =>
        useDelete({
          endpoint: '/test-endpoint',
          successMessage: 'Custom success!',
        })
      );

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      const { toast } = await import('react-hot-toast');
      expect(toast.success).toHaveBeenCalledWith('Custom success!');
    });

    it('calls onSuccess callback with deletedId', async () => {
      mockDeleteFn.mockResolvedValueOnce({});
      const onSuccess = vi.fn();

      const { result } = renderHook(() =>
        useDelete({
          endpoint: '/test-endpoint',
          onSuccess,
        })
      );

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      expect(onSuccess).toHaveBeenCalledWith('item-123');
    });

    it('resets deleteId to null after successful delete', async () => {
      mockDeleteFn.mockResolvedValueOnce({});

      const { result } = renderHook(() => useDelete({ endpoint: '/test-endpoint' }));

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      expect(result.current.deleteId).toBeNull();
    });

    it('sets isDeleting to false after successful delete', async () => {
      mockDeleteFn.mockResolvedValueOnce({});

      const { result } = renderHook(() => useDelete({ endpoint: '/test-endpoint' }));

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      await waitFor(() => {
        expect(result.current.isDeleting).toBe(false);
      });
    });

    it('sets isDeleting to true while request is in flight', async () => {
      let resolveDelete: (value: unknown) => void;
      mockDeleteFn.mockImplementationOnce(() => new Promise((resolve) => {
        resolveDelete = resolve;
      }));

      const { result } = renderHook(() => useDelete({ endpoint: '/test-endpoint' }));

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      // Start the delete but don't await
      act(() => {
        result.current.handleConfirmDelete();
      });

      // Should be true while in flight
      expect(result.current.isDeleting).toBe(true);

      // Resolve the promise
      resolveDelete!({});

      await waitFor(() => {
        expect(result.current.isDeleting).toBe(false);
      });
    });
  });

  describe('handleConfirmDelete - No-op when deleteId is null', () => {
    it('does not make API call when deleteId is null', async () => {
      const { result } = renderHook(() => useDelete({ endpoint: '/test-endpoint' }));

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      expect(mockDeleteFn).not.toHaveBeenCalled();
    });

    it('does not show success toast when deleteId is null', async () => {
      const { result } = renderHook(() => useDelete({ endpoint: '/test-endpoint' }));

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      const { toast } = await import('react-hot-toast');
      expect(toast.success).not.toHaveBeenCalled();
    });

    it('does not show error toast when deleteId is null', async () => {
      const { result } = renderHook(() => useDelete({ endpoint: '/test-endpoint' }));

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      const { toast } = await import('react-hot-toast');
      expect(toast.error).not.toHaveBeenCalled();
    });

    it('returns early without calling onSuccess', async () => {
      const onSuccess = vi.fn();

      const { result } = renderHook(() =>
        useDelete({
          endpoint: '/test-endpoint',
          onSuccess,
        })
      );

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      expect(onSuccess).not.toHaveBeenCalled();
    });
  });

  describe('handleConfirmDelete - Error Path', () => {
    it('shows error toast with response.data.detail when available', async () => {
      const error = {
        response: {
          data: { detail: 'Specific error detail' },
        },
      };
      mockDeleteFn.mockRejectedValueOnce(error);

      const { result } = renderHook(() => useDelete({ endpoint: '/test-endpoint' }));

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      const { toast } = await import('react-hot-toast');
      expect(toast.error).toHaveBeenCalledWith('Specific error detail');
    });

    it('falls back to response.data.message when detail is not available', async () => {
      const error = {
        response: {
          data: { message: 'Error message fallback' },
        },
      };
      mockDeleteFn.mockRejectedValueOnce(error);

      const { result } = renderHook(() => useDelete({ endpoint: '/test-endpoint' }));

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      const { toast } = await import('react-hot-toast');
      expect(toast.error).toHaveBeenCalledWith('Error message fallback');
    });

    it('falls back to custom errorMessage when API error has no detail or message', async () => {
      const error = {
        response: {
          data: { unknownField: 'value' },
        },
      };
      mockDeleteFn.mockRejectedValueOnce(error);

      const { result } = renderHook(() =>
        useDelete({
          endpoint: '/test-endpoint',
          errorMessage: 'Custom error message',
        })
      );

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      const { toast } = await import('react-hot-toast');
      expect(toast.error).toHaveBeenCalledWith('Custom error message');
    });

    it('falls back to default error message when no error details available', async () => {
      const error = {
        response: {
          data: {},
        },
      };
      mockDeleteFn.mockRejectedValueOnce(error);

      const { result } = renderHook(() => useDelete({ endpoint: '/test-endpoint' }));

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      const { toast } = await import('react-hot-toast');
      expect(toast.error).toHaveBeenCalledWith('Failed to delete');
    });

    it('resets deleteId to null after failed delete', async () => {
      const error = {
        response: {
          data: { message: 'Error' },
        },
      };
      mockDeleteFn.mockRejectedValueOnce(error);

      const { result } = renderHook(() => useDelete({ endpoint: '/test-endpoint' }));

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      expect(result.current.deleteId).toBeNull();
    });

    it('sets isDeleting to false after failed delete', async () => {
      const error = {
        response: {
          data: { message: 'Error' },
        },
      };
      mockDeleteFn.mockRejectedValueOnce(error);

      const { result } = renderHook(() => useDelete({ endpoint: '/test-endpoint' }));

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      await waitFor(() => {
        expect(result.current.isDeleting).toBe(false);
      });
    });

    it('logs error to console', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const error = {
        response: {
          data: { message: 'Server error' },
        },
      };
      mockDeleteFn.mockRejectedValueOnce(error);

      const { result } = renderHook(() => useDelete({ endpoint: '/test-endpoint' }));

      act(() => {
        result.current.handleDeleteClick('item-123');
      });

      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      expect(consoleSpy).toHaveBeenCalledWith('Delete failed:', error);

      consoleSpy.mockRestore();
    });
  });

  describe('Complete Flow', () => {
    it('handles full delete flow from click to success', async () => {
      mockDeleteFn.mockResolvedValueOnce({});
      const onSuccess = vi.fn();

      const { result } = renderHook(() =>
        useDelete({
          endpoint: '/items',
          onSuccess,
          successMessage: 'Item removed!',
        })
      );

      // 1. Initial state
      expect(result.current.deleteId).toBeNull();
      expect(result.current.isDeleting).toBe(false);

      // 2. User clicks delete
      act(() => {
        result.current.handleDeleteClick('item-789');
      });

      expect(result.current.deleteId).toBe('item-789');

      // 3. User confirms delete
      await act(async () => {
        await result.current.handleConfirmDelete();
      });

      // 4. Success
      const { toast } = await import('react-hot-toast');
      expect(toast.success).toHaveBeenCalledWith('Item removed!');
      expect(onSuccess).toHaveBeenCalledWith('item-789');
      expect(result.current.deleteId).toBeNull();
      expect(result.current.isDeleting).toBe(false);
    });

    it('handles full delete flow from click to cancel', async () => {
      const onSuccess = vi.fn();

      const { result } = renderHook(() =>
        useDelete({
          endpoint: '/items',
          onSuccess,
        })
      );

      // 1. Initial state
      expect(result.current.deleteId).toBeNull();

      // 2. User clicks delete
      act(() => {
        result.current.handleDeleteClick('item-789');
      });

      expect(result.current.deleteId).toBe('item-789');

      // 3. User cancels
      act(() => {
        result.current.handleCancelDelete();
      });

      // 4. Back to initial
      expect(result.current.deleteId).toBeNull();
      expect(onSuccess).not.toHaveBeenCalled();
      const { toast } = await import('react-hot-toast');
      expect(toast.success).not.toHaveBeenCalled();
    });
  });
});
