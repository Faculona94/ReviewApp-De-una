import { Types } from 'mongoose';
import { Review } from '../models/Review';
import { Business } from '../models/Business';

/** Recompute cached rating stats for a business from its published reviews. */
export async function recomputeBusinessStats(businessId: Types.ObjectId | string) {
  const [agg] = await Review.aggregate([
    { $match: { businessId: new Types.ObjectId(businessId), status: 'published' } },
    {
      $group: {
        _id: null,
        reviewCount: { $sum: 1 },
        avgOverall: { $avg: '$overall' },
        avgPay: { $avg: '$ratings.pay' },
        avgTreatment: { $avg: '$ratings.treatment' },
        avgManagement: { $avg: '$ratings.management' },
        avgConditions: { $avg: '$ratings.conditions' },
        visaYes: { $sum: { $cond: [{ $eq: ['$visaExtension', 'yes'] }, 1, 0] } },
        visaNo: { $sum: { $cond: [{ $eq: ['$visaExtension', 'no'] }, 1, 0] } },
      },
    },
  ]);

  const round = (n: number) => Math.round(n * 10) / 10;
  const stats = agg
    ? {
        reviewCount: agg.reviewCount,
        avgOverall: round(agg.avgOverall),
        avgPay: round(agg.avgPay),
        avgTreatment: round(agg.avgTreatment),
        avgManagement: round(agg.avgManagement),
        avgConditions: round(agg.avgConditions),
        visaYes: agg.visaYes,
        visaNo: agg.visaNo,
      }
    : {
        reviewCount: 0,
        avgOverall: 0,
        avgPay: 0,
        avgTreatment: 0,
        avgManagement: 0,
        avgConditions: 0,
        visaYes: 0,
        visaNo: 0,
      };

  await Business.findByIdAndUpdate(businessId, { $set: { stats } });
}

const DIACRITICS = new RegExp('[\\u0300-\\u036f]', 'g');

export function slugify(name: string, city: string): string {
  const base = `${name} ${city}`
    .toLowerCase()
    .normalize('NFD')
    .replace(DIACRITICS, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${base}-${Math.random().toString(36).slice(2, 6)}`;
}
