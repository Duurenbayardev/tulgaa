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
  subcategory: string;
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
    content?: string;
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

export interface ServiceItem {
  title: string;
  description: string;
  expandedDescription: string;
  icon: string;
}

export interface SiteSettings {
  phone: string;
  email: string;
  address: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  workingHours: string;
  heroTourIds: number[];
  services: ServiceItem[];
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  bankIban: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  phone: "+976 9911 2233",
  email: "info@tulgatour.mn",
  address: "Сүхбаатар дүүрэг, 1-р хороо, Улаанбаатар, Монгол",
  facebook: "https://facebook.com/tulgatour",
  instagram: "https://instagram.com/tulgatour",
  tiktok: "",
  workingHours: "Даваа-Баасан: 09:00 - 18:00",
  heroTourIds: [],
  services: [
    { title: "Тансаг зочид буудал", description: "Гэр, зочид буудал, амралтын газрууд", expandedDescription: "Бид таны аяллын үеэр тухтай, цэвэрхэн зочид буудал, амралтын газруудыг сонгон байршуулдаг.", icon: "🏕️" },
    { title: "Хувийн аялал", description: "Мэргэжлийн хөтөч, жолоочтой аялал", expandedDescription: "Таны хүсэлтээр мэргэжлийн хөтөч, жолоочтой хувийн аяллыг зохион байгуулдаг.", icon: "🚙" },
    { title: "Соёлын арга хэмжээ", description: "Наадам, ёс заншлын тусгай үзүүлбэр", expandedDescription: "Монголын уламжлалт соёл, ёс заншилтай танилцах тусгай хөтөлбөрүүд.", icon: "🎭" },
    { title: "Агаарын аялал", description: "Говь, Алтайн нуруугаар нисэх", expandedDescription: "Монголын үзэсгэлэнт байгалийг агаараас үзэх нислэгт аялал.", icon: "✈️" },
  ],
  bankName: "Хаан банк",
  bankAccountName: "Аяллын гүүр ХХК",
  bankAccountNumber: "5027647688",
  bankIban: "14000500 5027647688",
};
