export type SportType =
  | 'Society'
  | 'Futsal'
  | 'Beach Tennis'
  | 'Vôlei'
  | 'Basquete';

export type AmenityType =
  | 'Coberta'
  | 'Estacionamento'
  | 'Iluminação LED'
  | 'Vestiário'
  | 'Churrasqueira';

export interface Court {
  id: string;
  name: string;
  sport: SportType;
  surface: string;
  pricePerHour: number;
  covered: boolean;
  status?: 'active' | 'maintenance';
}

export interface Arena {
  id: string;
  name: string;
  neighborhood: string;
  distanceKm: number;
  rating: number;
  reviewsCount: number;
  description: string;
  highlightBadge?: string;
  images: string[];
  sports: SportType[];
  amenities: AmenityType[];
  coordinates: {
    lat: number;
    lng: number;
  };
  mapPosition: {
    x: number;
    y: number;
  };
  courts: Court[];
}

export type BookingStatus = 'confirmed' | 'cancelled';
export type BookingOrigin = 'app' | 'manual';

export interface Booking {
  id: string;
  arenaId: string;
  courtId: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  playerName: string;
  playerPhone: string;
  status: BookingStatus;
  price: number;
  origin: BookingOrigin;
}

export interface BlockedSlot {
  arenaId: string;
  courtId: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  reason?: string;
}

export type UpdateCourtPatch = Partial<Omit<Court, 'id'>>;

export interface CreateBookingInput {
  arenaId: string;
  courtId: string;
  date: string;
  timeSlot: string;
  playerName: string;
  playerPhone: string;
  price: number;
  origin?: BookingOrigin;
}

export type AddCourtInput = Omit<Court, 'id'>;
