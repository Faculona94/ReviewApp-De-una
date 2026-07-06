import { Router } from 'express';
import { Report } from '../models/Report';
import { Review } from '../models/Review';
import { ClaimRequest } from '../models/ClaimRequest';
import { Business } from '../models/Business';
import { requireAdmin } from '../middleware/auth';
import { HttpError } from '../middleware/error';
import { recomputeBusinessStats } from '../utils/ratings';

const router = Router();
router.use(requireAdmin);

/** Pending reports with review + business context */
router.get('/reports', async (_req, res, next) => {
  try {
    const reports = await Report.find({ status: 'pending' })
      .sort({ createdAt: 1 })
      .populate('reviewId')
      .populate('businessId', 'name slug city')
      .populate('reporterId', 'displayName email');
    res.json({ items: reports });
  } catch (err) {
    next(err);
  }
});

/** Decide a report: uphold (remove review) or dismiss (restore review) */
router.patch('/reports/:id', async (req, res, next) => {
  try {
    const { decision } = req.body as { decision?: 'uphold' | 'dismiss' };
    if (decision !== 'uphold' && decision !== 'dismiss') {
      throw new HttpError(400, 'decision must be "uphold" or "dismiss"');
    }
    const report = await Report.findById(req.params.id);
    if (!report || report.status !== 'pending') throw new HttpError(404, 'Report not found');

    const review = await Review.findById(report.reviewId);
    report.status = decision === 'uphold' ? 'upheld' : 'dismissed';
    report.decidedAt = new Date();
    await report.save();

    if (review) {
      if (decision === 'uphold') {
        review.status = 'removed';
      } else {
        const otherPending = await Report.countDocuments({
          reviewId: review._id,
          status: 'pending',
        });
        if (otherPending === 0 && review.status === 'under_review') {
          review.status = 'published';
        }
      }
      await review.save();
      await recomputeBusinessStats(review.businessId);
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

/** Pending business claims */
router.get('/claims', async (_req, res, next) => {
  try {
    const claims = await ClaimRequest.find({ status: 'pending' })
      .sort({ createdAt: 1 })
      .populate('businessId', 'name slug city address')
      .populate('userId', 'displayName email');
    res.json({ items: claims });
  } catch (err) {
    next(err);
  }
});

/** Decide a claim */
router.patch('/claims/:id', async (req, res, next) => {
  try {
    const { decision } = req.body as { decision?: 'approve' | 'reject' };
    if (decision !== 'approve' && decision !== 'reject') {
      throw new HttpError(400, 'decision must be "approve" or "reject"');
    }
    const claim = await ClaimRequest.findById(req.params.id);
    if (!claim || claim.status !== 'pending') throw new HttpError(404, 'Claim not found');

    claim.status = decision === 'approve' ? 'approved' : 'rejected';
    claim.decidedAt = new Date();
    await claim.save();

    const business = await Business.findById(claim.businessId);
    if (business) {
      if (decision === 'approve') {
        business.claim = { status: 'claimed', userId: claim.userId, decidedAt: new Date() };
      } else {
        const otherPending = await ClaimRequest.countDocuments({
          businessId: business._id,
          status: 'pending',
        });
        if (otherPending === 0 && business.claim.status === 'pending') {
          business.claim.status = 'unclaimed';
        }
      }
      await business.save();
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
