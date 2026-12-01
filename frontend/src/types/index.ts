export type UserRole = 'customer' | 'admin';

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface User {
  id: number;
  email: string;
  username: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface Service {
  id: number;
  name: string;
  description: string | null;
  price: string;
  duration_minutes: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: number;
  customer_id: number;
  service_id: number;
  booking_date: string;
  status: BookingStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  service?: Service;
  customer?: User;
}

export interface PaginatedServices {
  items: Service[];
  total: number;
  page: number;
  page_size: number;
}


export interface PaginatedBookings {
  items: Booking[];
  total: number;
  page: number;
  page_size: number;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}
