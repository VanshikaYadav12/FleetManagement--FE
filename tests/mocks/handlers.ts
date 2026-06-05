import { http } from 'msw';

// Mock API handlers for testing
export const handlers = [
  // Auth endpoints - match any domain for auth endpoints
  http.post('*/auth/login', async ({ request }) => {
    const { email, password } = await request.json() as any;
    
    if (email === 'admin@test.com' && password === 'password') {
      return Response.json({
        data: {
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          role: 'admin',
          user: { id: 1, email: 'admin@test.com', role: 'admin' }
        }
      });
    }
    
    if (email === 'client@test.com' && password === 'password') {
      return Response.json({
        data: {
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          role: 'client',
          user: { id: 2, email: 'client@test.com', role: 'client' }
        }
      });
    }
    
    if (email === 'workshop@test.com' && password === 'password') {
      return Response.json({
        data: {
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          role: 'workshop',
          user: { id: 3, email: 'workshop@test.com', role: 'workshop' }
        }
      });
    }
    
    return new Response(
      JSON.stringify({ message: 'Invalid credentials' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }),

  http.post('*/auth/refresh-token', () => {
    return Response.json({
      access_token: 'new-mock-access-token',
      refresh_token: 'new-mock-refresh-token'
    });
  }),

  // OTP endpoints
  http.post('*/auth/otp/send', async () => {
    // Mock successful OTP send for any phone number
    return Response.json({
      success: true,
      message: 'OTP sent successfully'
    });
  }),

  http.post('*/auth/otp/verify', async ({ request }) => {
    const { otp_code } = await request.json() as any;
    
    // Mock successful OTP verification for 6-digit OTP
    if (otp_code && otp_code.length === 6) {
      return Response.json({
        data: {
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          role: 'client',
          user: { id: 2, email: 'client@test.com', role: 'client' }
        }
      });
    }
    
    return new Response(
      JSON.stringify({ message: 'Invalid OTP' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }),

  // Admin endpoints - match any domain
  http.get('*/admin/dashboard', () => {
    return Response.json({
      stats: {
        totalClients: 150,
        totalVehicles: 320,
        totalWorkshops: 25,
        activeBookings: 45
      },
      recentActivity: [
        { id: 1, type: 'booking', description: 'New booking created', timestamp: '2024-01-15T10:30:00Z' },
        { id: 2, type: 'client', description: 'New client registered', timestamp: '2024-01-15T09:15:00Z' }
      ]
    });
  }),

  http.get('*/admin/clients', () => {
    return Response.json({
      clients: [
        { id: 1, name: 'John Doe', email: 'john@example.com', phone: '123-456-7890', vehicles: 2 },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com', phone: '098-765-4321', vehicles: 1 }
      ],
      pagination: { page: 1, limit: 10, total: 2 }
    });
  }),

  http.get('*/admin/vehicles', () => {
    return Response.json({
      vehicles: [
        { id: 1, make: 'Toyota', model: 'Camry', year: 2022, vin: '1HGBH41JXMN109186', client: 'John Doe' },
        { id: 2, make: 'Honda', model: 'Civic', year: 2021, vin: '2HGFC2F59MH123456', client: 'Jane Smith' }
      ],
      pagination: { page: 1, limit: 10, total: 2 }
    });
  }),

  http.get('*/admin/workshops', () => {
    return Response.json({
      workshops: [
        { id: 1, name: 'AutoFix Garage', address: '123 Main St', phone: '555-0123', active: true },
        { id: 2, name: 'Quick Service Center', address: '456 Oak Ave', phone: '555-0456', active: false }
      ],
      pagination: { page: 1, limit: 10, total: 2 }
    });
  }),

  // Client endpoints
  http.get('*/client/dashboard', () => {
    return Response.json({
      stats: {
        totalVehicles: 2,
        activeBookings: 1,
        completedServices: 5,
        upcomingServices: 2
      },
      recentBookings: [
        { id: 1, vehicle: 'Toyota Camry', service: 'Oil Change', date: '2024-01-20', status: 'scheduled' }
      ]
    });
  }),

  http.get('*/client/vehicles', () => {
    return Response.json({
      vehicles: [
        { id: 1, make: 'Toyota', model: 'Camry', year: 2022, vin: '1HGBH41JXMN109186', mileage: 15000 },
        { id: 2, make: 'Honda', model: 'Civic', year: 2021, vin: '2HGFC2F59MH123456', mileage: 25000 }
      ]
    });
  }),

  http.get('*/client/service-history', () => {
    return Response.json({
      services: [
        { id: 1, vehicle: 'Toyota Camry', service: 'Oil Change', date: '2024-01-10', cost: 50, status: 'completed' },
        { id: 2, vehicle: 'Honda Civic', service: 'Brake Inspection', date: '2024-01-05', cost: 100, status: 'completed' }
      ]
    });
  }),

  http.get('*/client/bookings', () => {
    return Response.json({
      bookings: [
        { id: 1, vehicle: 'Toyota Camry', service: 'Tire Rotation', date: '2024-01-20', status: 'scheduled' },
        { id: 2, vehicle: 'Honda Civic', service: 'Battery Check', date: '2024-01-25', status: 'pending' }
      ]
    });
  }),

  // Workshop endpoints
  http.get('*/workshop/dashboard', () => {
    return Response.json({
      stats: {
        activeJobs: 8,
        completedToday: 12,
        pendingJobs: 5,
        revenue: 2500
      },
      recentJobs: [
        { id: 1, vehicle: 'Toyota Camry', service: 'Oil Change', client: 'John Doe', status: 'in-progress' }
      ]
    });
  }),

  http.get('*/workshop/jobs', () => {
    return Response.json({
      jobs: [
        { id: 1, vehicle: 'Toyota Camry', service: 'Oil Change', client: 'John Doe', status: 'in-progress', priority: 'normal' },
        { id: 2, vehicle: 'Honda Civic', service: 'Brake Repair', client: 'Jane Smith', status: 'pending', priority: 'high' }
      ]
    });
  }),

  http.get('*/workshop/services', () => {
    return Response.json({
      services: [
        { id: 1, name: 'Oil Change', duration: 30, price: 50, active: true },
        { id: 2, name: 'Brake Inspection', duration: 60, price: 100, active: true },
        { id: 3, name: 'Tire Rotation', duration: 45, price: 75, active: false }
      ]
    });
  }),

  // Booking endpoints
  http.get('*/bookings/my-booking-groups', ({ request }) => {
    const url = new URL(request.url);
    const page = url.searchParams.get('page') || '1';
    const pageSize = url.searchParams.get('page_size') || '10';
    const bookingStatus = url.searchParams.get('booking_status') || 'pending';

    return Response.json({
      data: {
        booking_groups: [
          {
            id: 'bg-1',
            created_at: '2024-01-15T10:30:00Z',
            updated_at: '2024-01-15T10:30:00Z',
            bookings: [
              {
                id: 'b-1',
                booking_status: bookingStatus,
                client: {
                  id: 'c-1',
                  name: 'John Doe',
                  email: 'john@example.com'
                },
                vehicles: [
                  {
                    id: 'v-1',
                    brand: 'Toyota',
                    model: 'Camry',
                    registration_number: 'ABC123'
                  }
                ],
                job_cards: [
                  {
                    id: 'jc-1',
                    services: [
                      {
                        id: 's-1',
                        service_name: 'Oil Change',
                        service_type_id: 'st-1',
                        status: 'pending'
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ],
        pagination: {
          page: parseInt(page),
          page_size: parseInt(pageSize),
          total: 1,
          total_pages: 1
        }
      }
    });
  }),

  // Service types endpoints
  http.get('*/service-types/', () => {
    return Response.json({
      data: {
        service_types: [
          {
            id: 'st-1',
            name: 'Oil Change',
            description: 'Regular oil and filter change',
            duration: 30,
            price: 50,
            is_active: true
          },
          {
            id: 'st-2',
            name: 'Brake Inspection',
            description: 'Complete brake system inspection',
            duration: 60,
            price: 100,
            is_active: true
          }
        ],
        pagination: {
          page: 1,
          page_size: 10,
          total: 2,
          total_pages: 1
        }
      }
    });
  }),

  // Error handlers
  http.get('/api/error', () => {
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }),
];
