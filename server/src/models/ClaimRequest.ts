import { Schema, model, Document, Types } from 'mongoose';

export interface IClaimRequest extends Document<Types.ObjectId> {
  businessId: Types.ObjectId;
  userId: Types.ObjectId;
  contactEmail: string;
  position: string;
  evidence: string;
  status: 'pending' | 'approved' | 'rejected';
  decidedAt?: Date;
  createdAt: Date;
}

const claimSchema = new Schema<IClaimRequest>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    contactEmail: { type: String, required: true, lowercase: true, trim: true },
    position: { type: String, required: true, maxlength: 80 },
    evidence: { type: String, required: true, minlength: 20, maxlength: 2000 },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    decidedAt: Date,
  },
  { timestamps: true }
);

claimSchema.index({ businessId: 1, status: 1 });

export const ClaimRequest = model<IClaimRequest>('ClaimRequest', claimSchema);
