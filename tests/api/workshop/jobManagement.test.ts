import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fetchMyBookingGroups,
  updateJobCardServiceStatus,
} from '@/api/workshop/jobManagement';

const mockGet = vi.fn();
const mockPatch = vi.fn();

vi.mock('@/api/apiClient', () => ({
  apiClient: {
    get: (...args: unknown[]) => mockGet(...args),
    patch: (...args: unknown[]) => mockPatch(...args),
  },
}));

describe('workshop job management API helpers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches booking groups without status when status is all or missing', async () => {
    mockGet
      .mockResolvedValueOnce({
        data: { data: { booking_groups: [], total: 0, total_pages: 1 } },
      })
      .mockResolvedValueOnce({
        data: { data: { booking_groups: [], total: 0, total_pages: 1 } },
      });

    await expect(fetchMyBookingGroups({ page: 1, pageSize: 10, bookingStatus: 'all' })).resolves.toEqual({
      bookingGroups: [],
      total: 0,
      totalPages: 1,
    });
    await expect(fetchMyBookingGroups({ page: 2, pageSize: 5 })).resolves.toEqual({
      bookingGroups: [],
      total: 0,
      totalPages: 1,
    });

    expect(mockGet).toHaveBeenNthCalledWith(1, '/bookings/my-booking-groups?page=1&page_size=10');
    expect(mockGet).toHaveBeenNthCalledWith(2, '/bookings/my-booking-groups?page=2&page_size=5');
  });

  it('updates job card service status through the API', async () => {
    mockPatch.mockResolvedValueOnce({ data: { ok: true } });

    await expect(updateJobCardServiceStatus('service-1', 'completed')).resolves.toEqual({ ok: true });

    expect(mockPatch).toHaveBeenCalledWith('/bookings/job-card-services/service-1/status', {
      status: 'completed',
    });
  });
});
