export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface Booking {
  id: string;
  date: string;
  time: string;
  numberOfGuests: number;
  status: BookingStatus;
  totalAmount: number;
  isPaid: boolean;
  specialRequests?: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  restaurant?: {
    id: string;
    name: string;
    address: string;
    phoneNumber: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface BookingStats {
  total: number;
  pending: number;
  confirmed: number;
  cancelled: number;
  completed: number;
  totalRevenue: number;
}

export interface CreateBookingInput {
  restaurantId: string;
  date: string;
  time: string;
  numberOfGuests: number;
  specialRequests?: string;
  totalAmount: number;
}

export interface UpdateBookingInput {
  date?: string;
  time?: string;
  numberOfGuests?: number;
  specialRequests?: string;
  totalAmount?: number;
} 