import { Schema, model, Document, Types } from 'mongoose';

export const BUSINESS_CATEGORIES = [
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
export type BusinessCategory = (typeof BUSINESS_CATEGORIES)[number];

export interface IBusiness extends Document<Types.ObjectId> {
  name: string;
  slug: string;
  category: BusinessCategory;
  description?: string;
  address: string;
  city: string;
  country: string;
  website?: string;
  location: { type: 'Point'; coordinates: [number, number] }; // [lng, lat]
  claim: {
    status: 'unclaimed' | 'pending' | 'claimed';
    userId?: Types.ObjectId;
    decidedAt?: Date;
  };
  stats: {
    reviewCount: number;
    avgOverall: number;
    avgPay: number;
    avgTreatment: number;
    avgManagement: number;
    avgConditions: number;
    visaYes: number;
    visaNo: number;
  };
  createdBy: Types.ObjectId;
  createdAt: Date;
}

const businessSchema = new Schema<IBusiness>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true },
    category: { type: String, enum: BUSINESS_CATEGORIES, required: true },
    description: { type: String, maxlength: 1000 },
    address: { type: String, required: true, maxlength: 200 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    country: { type: String, required: true, trim: true, maxlength: 80 },
    website: { type: String, maxlength: 200 },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    claim: {
      status: { type: String, enum: ['unclaimed', 'pending', 'claimed'], default: 'unclaimed' },
      userId: { type: Schema.Types.ObjectId, ref: 'User' },
      decidedAt: Date,
    },
    stats: {
      reviewCount: { type: Number, default: 0 },
      avgOverall: { type: Number, default: 0 },
      avgPay: { type: Number, default: 0 },
      avgTreatment: { type: Number, default: 0 },
      avgManagement: { type: Number, default: 0 },
      avgConditions: { type: Number, default: 0 },
      visaYes: { type: Number, default: 0 },
      visaNo: { type: Number, default: 0 },
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

businessSchema.index({ location: '2dsphere' });
businessSchema.index({ name: 'text', city: 'text' });
businessSchema.index({ city: 1, category: 1 });

export const Business = model<IBusiness>('Business', businessSchema);
