import { Router } from 'express';
import { Review } from '../models/Review';
import { Report } from '../models/Report';
import { Business } from '../models/Business';
import { requireAuth } from '../middleware/auth';
import { reportSchema } from '../utils/validate';
import { HttpError } from '../middleware/error';
import { recomputeBusinessStats } from '../utils/ratings';

const router = Router();

/** My reviews (author sees status of each) */
router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const reviews = await Review.find({ userId: req.user!.id })
      .sort({ createdAt: -1 })
      .populate('businessId', 'name slug city');
    res.json({
      items: reviews.map((r) => ({
        id: r._id,
        business: r.businessId,
        title: r.title,
        body: r.body,
        overall: r.overall,
        isAnonymous: r.isAnonymous,
        status: r.status,
        createdAt: r.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

/** Delete own review */
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) throw new HttpError(404, 'Review not found');
    if (review.userId.toString() !== req.user!.id && req.user!.role !== 'admin') {
      throw new HttpError(403, 'Not your review');
    }
    await review.deleteOne();
    await recomputeBusinessStats(review.businessId);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

/**
 * Report a review (any signed-in user, including claimed business owners).
 * Defamation-risk mitigation:
 *  - a report from the claimed owner of the business puts the review under
 *    moderation immediately (hidden from public until an admin decides);
 *  - 3+ reports from anyone also hides it pending moderation.
 */
router.post('/:id/report', requireAuth, async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review || review.status === 'removed') throw new HttpError(404, 'Review not found');

    const data = reportSchema.parse(req.body);
    const business = await Business.findById(review.businessId).select('claim');
    const isBusinessOwner =
      business?.claim.status === 'claimed' &&
      business.claim.userId?.toString() === req.user!.id;

    const existing = await Report.findOne({ reviewId: review._id, reporterId: req.user!.id });
    if (existing) throw new HttpError(409, 'You already reported this review');

    await Report.create({
      reviewId: review._id,
      businessId: review.businessId,
      reporterId: req.user!.id,
      isBusinessOwner,
      reason: data.reason,
      details: data.details,
    });

    review.reportsCount += 1;
    if (review.status === 'published' && (isBusinessOwner || review.reportsCount >= 3)) {
      review.status = 'under_review';
    }
    await review.save();
    if (review.status === 'under_review') {
      await recomputeBusinessStats(review.businessId);
    }

    res.status(201).json({
      ok: true,
      message: isBusinessOwner
        ? 'Report received. The review is hidden while our team investigates.'
        : 'Report received. Our team will take a look.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
