import { apiClient } from '@/api/apiClient';

export interface Service {
  id: string;
  service_name: string;
  service_type_id: string;
  status: string;
}

export interface Vehicle {
  id: string;
  [key: string]: any;
}

export interface JobCard {
  id: string;
  booking_id: string;
  assigned_to: any;
  services: Service[];
  [key: string]: any;
}

export interface Booking {
  id: string;
  booking_date: string;
  booking_time: string;
  booking_status: string;
  created_at: string;
  updated_at: string;
  admin_confirmed: boolean;
  job_cards: JobCard[];
  vehicle?: Vehicle | null;
  vehicles: Vehicle[];
}

export interface Client {
  id: string;
  name?: string;
  email?: string;
  [key: string]: any;
}

export interface Workshop {
  id: string;
  name: string;
}

export interface BookingGroup {
  id: string;
  created_at: string;
  updated_at: string;
  bookings: Booking[];
  client: Client | null;
  workshop: Workshop;
}

interface BookingGroupsApiData {
  booking_groups?: BookingGroup[];
  total?: number;
  total_pages?: number;
}

interface BookingGroupsApiResponse {
  data?: BookingGroupsApiData;
}

export interface BookingGroupsResult {
  bookingGroups: BookingGroup[];
  total: number;
  totalPages: number;
}

export interface GetBookingGroupsParams {
  page: number;
  pageSize: number;
  bookingStatus?: string;
}

export const fetchMyBookingGroups = async ({
  page,
  pageSize,
  bookingStatus,
}: GetBookingGroupsParams): Promise<BookingGroupsResult> => {
  let apiUrl = `/bookings/my-booking-groups?page=${page}&page_size=${pageSize}`;
  if (bookingStatus && bookingStatus !== 'all') {
    apiUrl += `&booking_status=${bookingStatus}`;
  }

  const response = await apiClient.get<BookingGroupsApiResponse>(apiUrl);
  const data = response.data?.data;

  return {
    bookingGroups: Array.isArray(data?.booking_groups) ? data.booking_groups : [],
    total: data?.total ?? 0,
    totalPages: data?.total_pages ?? 1,
  };
};

export const updateJobCardServiceStatus = async (
  serviceId: string,
  status: string,
) => {
  const response = await apiClient.patch(
    `/bookings/job-card-services/${serviceId}/status`,
    { status },
  );

  return response.data;
};
