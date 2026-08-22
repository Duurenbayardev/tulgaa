export interface Tour {
  id: number;
  destination: string;
  title: string;
  date: string;
  price: number;
  priceDisplay: string;
  childPrice: number;
  days: number;
  daysDisplay: string;
  nights: number;
  tag: string | null;
  type: string;
  month: string;
  country: string;
  description: string;
  location: string;
  rating: number;
  reviews: number;
  images: string[];
  departureDates: {
    date: string;
    seats: number;
    day: string;
  }[];
  itinerary: {
    day: string;
    title: string;
  }[];
  included: string[];
  additionalInfo: string[];
}

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

export interface Booking {
  id: string;
  bookingReference: string;
  tourId: number | null;
  tourTitle: string;
  departureDate: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  registerNumber: string;
  birthDate: string;
  passportNumber: string;
  passportExpiry: string;
  adults: number;
  children: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface SiteSettings {
  phone: string;
  email: string;
  address: string;
  facebook: string;
  instagram: string;
  twitter: string;
  workingHours: string;
  heroTourIds: number[];
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  phone: "+976 9911 2233",
  email: "info@tulgatour.mn",
  address: "Сүхбаатар дүүрэг, 1-р хороо, Улаанбаатар, Монгол",
  facebook: "https://facebook.com/tulgatour",
  instagram: "https://instagram.com/tulgatour",
  twitter: "https://twitter.com/tulgatour",
  workingHours: "Даваа-Баасан: 09:00 - 18:00",
  heroTourIds: [],
};
