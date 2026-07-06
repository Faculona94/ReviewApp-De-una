import { Schema, model, Document, Types } from 'mongoose';

export const REPORT_REASONS = [
  'defamation',
  'fake_or_spam',
  'offensive',
  'private_info',
  'conflict_of_interest',
  'other',
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export interface IReport extends Document<Types.ObjectId> {
  reviewId: Types.ObjectId;
  businessId: Types.ObjectId;
  reporterId: Types.ObjectId;
  isBusinessOwner: boolean;
  reason: ReportReason;
  details: string;
  status: 'pending' | 'upheld' | 'dismissed';
  decidedAt?: Date;
  createdAt: Date;
}

const reportSchema = new Schema<IReport>(
  {
    reviewId: { type: Schema.Types.ObjectId, ref: 'Review', required: true },
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    reporterId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    isBusinessOwner: { type: Boolean, default: false },
    reason: { type: String, enum: REPORT_REASONS, required: true },
    details: { type: String, required: true, minlength: 20, maxlength: 2000 },
    status: { type: String, enum: ['pending', 'upheld', 'dismissed'], default: 'pending' },
    decidedAt: Date,
  },
  { timestamps: true }
);

reportSchema.index({ reviewId: 1, reporterId: 1 }, { unique: true });
reportSchema.index({ status: 1, createdAt: -1 });

export const Report = model<IReport>('Report', reportSchema);
