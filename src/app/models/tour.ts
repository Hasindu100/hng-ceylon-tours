
import { Timestamp } from '@angular/fire/firestore';

export interface Tour {
  id?: string;

  // Basic information
  title: string;
  slug: string;
  shortDescription: string;
  content: string;
  tourType: TourType;
  locations: string[];
  tourImages: string[];

  // Pricing
  price: number;
  originalPrice?: number | null;
  currency: string;
  priceUnit: string;

  // Duration
  days: number;
  nights: number;
  hours: number;

  // Tour information
  minGuests: number;
  maxGuests: number;
  isPrivateTour: boolean;
  pickupAvailable: boolean;

  // Tour details
  highlight: string[];
  inclusions: string[];
  exclusions: string[];
  itinerary: TourItinerary[];

  // Ratings and statistics
  rating: number;
  reviewCount: number;
  bookingCount: number;
  views: number;

  // Status
  isActive: boolean;
  isFeatured: boolean;

  // SEO
  seo: TourSeo;

  // Timestamps
  createdAt?: Date | Timestamp;
  updatedAt?: Date | Timestamp;
}

export interface TourType {
  tourTypeId: string;
  tourType: string;
}

export interface TourItinerary {
  day: number;
  title: string;
  description: string;
  activities: string[];
}

export interface TourSeo {
  title: string;
  description: string;
  keywords: string[];
}
export interface LocationVM {
    pickupLocation: string,
    destination: string,
    pickupLonLang: [number, number],
    destinationLonLang: [number, number],
    pickupDate: Date,
    pickupTime: Date,
    noOfGuests: number,
    vehicleTypeId: number,
    vehicleTypeName: string
}

export interface CountryOption {
  name: string;      // "Sri Lanka"
  iso2: string;      // "LK"
  dialCode: string;  // "+94" (single preferred dial code)
  dialCodes: string[]; // all possible dial codes, e.g., ["+1 809","+1 829","+1 849"] for DO
  flagPng?: string;  // optional flag
}
export interface CountryOption2 {
  name: string;      // "Sri Lanka"
  id: string;      // "LK"
  dialCode: string;  // "+94" (single preferred dial code)
  flagPng?: string;  // optional flag
  iso2?: string;      // "LK"
}