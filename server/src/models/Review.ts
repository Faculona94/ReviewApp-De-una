import { Schema, model, Document, Types } from 'mongoose';

export const EMPLOYMENT_TYPES = [
  'trial',
  'casual',
  'part_time',
  'full_time',
  'seasonal',
  'volunteer_exchange',
] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export interface IReview extends Document<Types.ObjectId> {
  businessId: Types.ObjectId;
  userId: Types.ObjectId;
  employmentType: EmploymentType;
  workedPeriod?: string;
  ratings: { pay: number; treatment: number; management: number; conditions: number };
  overall: number;
  visaExtension: 'yes' | 'no' | 'unsure' | 'not_applicable';
  trialPaid?: boolean;
  title: string;
  body: string;
  isAnonymous: boolean;
  status: 'published' | 'under_review' | 'removed';
  reportsCount: number;
  acceptedGuidelinesAt: Date;
  createdAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    employmentType: { type: String, enum: EMPLOYMENT_TYPES, required: true },
    workedPeriod: { type: String, maxlength: 60 },
    ratings: {
      pay: { type: Number, min: 1, max: 5, required: true },
      treatment: { type: Number, min: 1, max: 5, required: true },
      management: { type: Number, min: 1, max: 5, required: true },
      conditions: { type: Number, min: 1, max: 5, required: true },
    },
    overall: { type: Number, min: 1, max: 5, required: true },
    visaExtension: {
      type: String,
      enum: ['yes', 'no', 'unsure', 'not_applicable'],
      default: 'not_applicable',
    },
    trialPaid: { type: Boolean },
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 100 },
    body: { type: String, required: true, trim: true, minlength: 40, maxlength: 3000 },
    isAnonymous: { type: Boolean, default: false },
    status: { type: String, enum: ['published', 'under_review', 'removed'], default: 'published' },
    reportsCount: { type: Number, default: 0 },
    acceptedGuidelinesAt: { type: Date, required: true },
  },
  { timestamps: true }
);

// One review per user per business
reviewSchema.index({ businessId: 1, userId: 1 }, { unique: true });
reviewSchema.index({ businessId: 1, status: 1, createdAt: -1 });

export const Review = model<IReview>('Review', reviewSchema);
