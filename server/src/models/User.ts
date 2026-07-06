import { Schema, model, Document, Types } from 'mongoose';

export interface IUser extends Document<Types.ObjectId> {
  email: string;
  passwordHash: string;
  displayName: string;
  role: 'user' | 'admin';
  acceptedTermsAt: Date;
  createdAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    displayName: { type: String, required: true, trim: true, maxlength: 50 },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    acceptedTermsAt: { type: Date, required: true },
  },
  { timestamps: true }
);

export const User = model<IUser>('User', userSchema);
