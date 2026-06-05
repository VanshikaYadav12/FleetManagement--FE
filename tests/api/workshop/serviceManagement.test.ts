import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  createServiceType,
  deleteServiceType,
  fetchServiceTypeById,
  fetchServiceTypes,
  updateServiceType,
} from '@/api/workshop/serviceManagement';

const mockGet = vi.fn();
const mockPost = vi.fn();
const mockPut = vi.fn();
const mockDelete = vi.fn();

vi.mock('@/api/apiClient', () => ({
  apiClient: {
    get: (...args: unknown[]) => mockGet(...args),
    post: (...args: unknown[]) => mockPost(...args),
    put: (...args: unknown[]) => mockPut(...args),
    delete: (...args: unknown[]) => mockDelete(...args),
  },
}));

const serviceType = {
  id: 'service-type-1',
  name: 'Oil Change',
  description: 'Engine oil replacement',
  estimated_duration_hours: 2,
  service_cost: 1500,
  category: 'maintenance',
  is_active: true,
};

describe('workshop service management API helpers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches inactive service types and parses totals', async () => {
    mockGet.mockResolvedValueOnce({
      data: {
        data: {
          service_types: [serviceType],
          total: 1,
          total_pages: 1,
        },
      },
    });

    const result = await fetchServiceTypes({ page: 2, pageSize: 5, statusFilter: 'inactive' });

    expect(mockGet).toHaveBeenCalledWith('/service-types/?page=2&page_size=5&is_active=false');
    expect(result).toEqual({
      serviceTypes: [serviceType],
      total: 1,
      totalPages: 1,
    });
  });

  it('falls back when list and detail payloads are missing', async () => {
    mockGet
      .mockResolvedValueOnce({ data: { data: { service_types: null } } })
      .mockResolvedValueOnce({ data: {} });

    await expect(fetchServiceTypes({ page: 1, pageSize: 10, statusFilter: 'all' })).resolves.toEqual({
      serviceTypes: [],
      total: 0,
      totalPages: 1,
    });
    await expect(fetchServiceTypeById('missing')).resolves.toBeNull();
  });

  it('passes create, update, and delete payloads through to apiClient', async () => {
    mockPost.mockResolvedValueOnce({ data: { ok: true } });
    mockPut.mockResolvedValueOnce({ data: { ok: true } });
    mockDelete.mockResolvedValueOnce({ data: { ok: true } });

    await expect(createServiceType(serviceType)).resolves.toEqual({ ok: true });
    await expect(updateServiceType('service-type-1', { is_active: false })).resolves.toEqual({ ok: true });
    await expect(deleteServiceType('service-type-1')).resolves.toEqual({ ok: true });

    expect(mockPost).toHaveBeenCalledWith('/service-types/', serviceType);
    expect(mockPut).toHaveBeenCalledWith('/service-types/service-type-1', { is_active: false });
    expect(mockDelete).toHaveBeenCalledWith('/service-types/service-type-1');
  });
});
