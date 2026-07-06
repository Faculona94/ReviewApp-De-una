import { z } from 'zod';
import { BUSINESS_CATEGORIES } from '../models/Business';
import { EMPLOYMENT_TYPES } from '../models/Review';
import { REPORT_REASONS } from '../models/Report';

export const registerSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(8).max(100),
  displayName: z.string().min(2).max(50),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the Terms of Service' }),
  }),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const createBusinessSchema = z.object({
  name: z.string().min(2).max(120),
  category: z.enum(BUSINESS_CATEGORIES),
  description: z.string().max(1000).optional(),
  address: z.string().min(5).max(200),
  city: z.string().min(2).max(80),
  country: z.string().min(2).max(80),
  website: z.string().url().max(200).optional().or(z.literal('')),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

const rating = z.number().int().min(1).max(5);

export const createReviewSchema = z.object({
  employmentType: z.enum(EMPLOYMENT_TYPES),
  workedPeriod: z.string().max(60).optional(),
  ratings: z.object({
    pay: rating,
    treatment: rating,
    management: rating,
    conditions: rating,
  }),
  visaExtension: z.enum(['yes', 'no', 'unsure', 'not_applicable']).default('not_applicable'),
  trialPaid: z.boolean().optional(),
  title: z.string().min(5).max(100),
  body: z.string().min(40).max(3000),
  isAnonymous: z.boolean().default(false),
  acceptGuidelines: z.literal(true, {
    errorMap: () => ({
      message: 'You must confirm your review follows the Review Guidelines',
    }),
  }),
});

export const reportSchema = z.object({
  reason: z.enum(REPORT_REASONS),
  details: z.string().min(20).max(2000),
});

export const claimSchema = z.object({
  contactEmail: z.string().email().max(120),
  position: z.string().min(2).max(80),
  evidence: z.string().min(20).max(2000),
});
