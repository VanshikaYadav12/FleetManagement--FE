import { apiClient } from '@/api/apiClient';

export interface ServiceType {
  id: string;
  name: string;
  description: string;
  estimated_duration_hours: number;
  service_cost: number;
  category: string;
  is_active: boolean;
  is_predefined?: boolean;
  created_at?: string;
  updated_at?: string;
}

interface ServiceTypesApiData {
  service_types?: ServiceType[];
  total?: number;
  total_pages?: number;
}

interface ServiceTypesApiResponse {
  data?: ServiceTypesApiData;
}

interface ServiceTypeApiResponse {
  data?: ServiceType;
}

export interface ServiceTypesResult {
  serviceTypes: ServiceType[];
  total: number;
  totalPages: number;
}

export interface GetServiceTypesParams {
  page: number;
  pageSize: number;
  statusFilter: string;
}

export interface ServiceTypePayload {
  name: string;
  description: string;
  estimated_duration_hours: number;
  service_cost: number;
  category: string;
  is_active: boolean;
}

export const fetchServiceTypes = async ({
  page,
  pageSize,
  statusFilter,
}: GetServiceTypesParams): Promise<ServiceTypesResult> => {
  let apiUrl = `/service-types/?page=${page}&page_size=${pageSize}`;
  if (statusFilter === 'active') {
    apiUrl += '&is_active=true';
  } else if (statusFilter === 'inactive') {
    apiUrl += '&is_active=false';
  }

  const response = await apiClient.get<ServiceTypesApiResponse>(apiUrl);
  const data = response.data?.data;

  return {
    serviceTypes: Array.isArray(data?.service_types) ? data.service_types : [],
    total: data?.total ?? 0,
    totalPages: data?.total_pages ?? 1,
  };
};

export const fetchServiceTypeById = async (serviceId: string): Promise<ServiceType | null> => {
  const response = await apiClient.get<ServiceTypeApiResponse>(`/service-types/${serviceId}`);
  return response.data?.data ?? null;
};

export const createServiceType = async (payload: ServiceTypePayload) => {
  const response = await apiClient.post('/service-types/', payload);
  return response.data;
};

export const updateServiceType = async (
  serviceId: string,
  payload: Partial<ServiceTypePayload>,
) => {
  const response = await apiClient.put(`/service-types/${serviceId}`, payload);
  return response.data;
};

export const deleteServiceType = async (serviceId: string) => {
  const response = await apiClient.delete(`/service-types/${serviceId}`);
  return response.data;
};
