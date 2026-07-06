export interface User {
  id: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
}

export const CATEGORIES = [
  'hostel',
  'hotel',
  'cafe',
  'restaurant',
  'bar',
  'farm',
  'retail',
  'cleaning',
  'construction',
  'other',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const EMPLOYMENT_TYPES: Record<string, string> = {
  trial: 'Trial shift',
  casual: 'Casual',
  part_time: 'Part-time',
  full_time: 'Full-time',
  seasonal: 'Seasonal / farm work',
  volunteer_exchange: 'Work for accommodation',
};

export const RATING_LABELS: Record<string, string> = {
  pay: 'Fair pay, paid on time',
  treatment: 'Respect & treatment',
  management: 'Management & organisation',
  conditions: 'Working conditions & safety',
};

export interface BusinessStats {
  reviewCount: number;
  avgOverall: number;
  avgPay: number;
  avgTreatment: number;
  avgManagement: number;
  avgConditions: number;
  visaYes: number;
  visaNo: number;
}

export interface Business {
  _id: string;
  name: string;
  slug: string;
  category: Category;
  description?: string;
  address: string;
  city: string;
  country: string;
  website?: string;
  location: { type: 'Point'; coordinates: [number, number] };
  claim: { status: 'unclaimed' | 'pending' | 'claimed' };
  stats: BusinessStats;
}

export interface Review {
  id: string;
  author: string;
  isAnonymous: boolean;
  employmentType: string;
  workedPeriod?: string;
  ratings: { pay: number; treatment: number; management: number; conditions: number };
  overall: number;
  visaExtension: 'yes' | 'no' | 'unsure' | 'not_applicable';
  trialPaid?: boolean;
  title: string;
  body: string;
  createdAt: string;
  isMine: boolean;
}

export interface MapPin {
  id: string;
  slug: string;
  name: string;
  category: Category;
  lat: number;
  lng: number;
  avgOverall: number;
  reviewCount: number;
}
