import { Router } from 'express';
import { Business } from '../models/Business';
import { Review } from '../models/Review';
import { ClaimRequest } from '../models/ClaimRequest';
import { requireAuth, optionalAuth } from '../middleware/auth';
import { createBusinessSchema, createReviewSchema, claimSchema } from '../utils/validate';
import { HttpError } from '../middleware/error';
import { checkReviewContent } from '../utils/contentFilter';
import { recomputeBusinessStats, slugify } from '../utils/ratings';

const router = Router();

const PUBLIC_FIELDS =
  'name slug category description address city country website location claim.status stats createdAt';

/** Search / list businesses */
router.get('/', async (req, res, next) => {
  try {
    const { q, city, category } = req.query as Record<string, string | undefined>;
    const page = Math.max(1, parseInt((req.query.page as string) || '1', 10));
    const limit = 20;

    const filter: Record<string, unknown> = {};
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: rx }, { city: rx }];
    }
    if (city) filter.city = new RegExp(`^${city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    if (category) filter.category = category;

    const [items, total] = await Promise.all([
      Business.find(filter)
        .select(PUBLIC_FIELDS)
        .sort({ 'stats.reviewCount': -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Business.countDocuments(filter),
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
});

/** Pins for the map, by bounding box */
router.get('/map', async (req, res, next) => {
  try {
    const west = parseFloat(req.query.west as string);
    const south = parseFloat(req.query.south as string);
    const east = parseFloat(req.query.east as string);
    const north = parseFloat(req.query.north as string);
    if ([west, south, east, north].some(Number.isNaN)) {
      throw new HttpError(400, 'west, south, east, north query params required');
    }
    const items = await Business.find({
      location: {
        $geoWithin: {
          $box: [
            [west, south],
            [east, north],
          ],
        },
      },
    })
      .select('name slug category location stats.avgOverall stats.reviewCount')
      .limit(300);
    res.json({
      items: items.map((b) => ({
        id: b._id,
        slug: b.slug,
        name: b.name,
        category: b.category,
        lat: b.location.coordinates[1],
        lng: b.location.coordinates[0],
        avgOverall: b.stats.avgOverall,
        reviewCount: b.stats.reviewCount,
      })),
    });
  } catch (err) {
    next(err);
  }
});

/** Business profile by slug */
router.get('/:slug', async (req, res, next) => {
  try {
    const business = await Business.findOne({ slug: req.params.slug }).select(PUBLIC_FIELDS);
    if (!business) throw new HttpError(404, 'Business not found');
    res.json({ business });
  } catch (err) {
    next(err);
  }
});

/** Reviews of a business (public: published only) */
router.get('/:slug/reviews', optionalAuth, async (req, res, next) => {
  try {
    const business = await Business.findOne({ slug: req.params.slug }).select('_id');
    if (!business) throw new HttpError(404, 'Business not found');
    const page = Math.max(1, parseInt((req.query.page as string) || '1', 10));
    const limit = 10;
    const [reviews, total] = await Promise.all([
      Review.find({ businessId: business._id, status: 'published' })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('userId', 'displayName'),
      Review.countDocuments({ businessId: business._id, status: 'published' }),
    ]);

    const items = reviews.map((r) => {
      const author = r.isAnonymous
        ? null
        : (r.userId as unknown as { displayName?: string })?.displayName || null;
      return {
        id: r._id,
        author: author ?? 'Anonymous worker',
        isAnonymous: r.isAnonymous,
        employmentType: r.employmentType,
        workedPeriod: r.workedPeriod,
        ratings: r.ratings,
        overall: r.overall,
        visaExtension: r.visaExtension,
        trialPaid: r.trialPaid,
        title: r.title,
        body: r.body,
        createdAt: r.createdAt,
        isMine: req.user ? r.userId?._id?.toString() === req.user.id : false,
      };
    });
    res.json({ items, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
});

/** Create a business listing */
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const data = createBusinessSchema.parse(req.body);
    const business = await Business.create({
      name: data.name,
      slug: slugify(data.name, data.city),
      category: data.category,
      description: data.description,
      address: data.address,
      city: data.city,
      country: data.country,
      website: data.website || undefined,
      location: { type: 'Point', coordinates: [data.lng, data.lat] },
      createdBy: req.user!.id,
    });
    res.status(201).json({ business: { slug: business.slug, id: business._id } });
  } catch (err) {
    next(err);
  }
});

/** Submit a review */
router.post('/:slug/reviews', requireAuth, async (req, res, next) => {
  try {
    const business = await Business.findOne({ slug: req.params.slug }).select('_id claim');
    if (!business) throw new HttpError(404, 'Business not found');

    // Conflict of interest: the claimed owner cannot review their own business
    if (business.claim.status === 'claimed' && business.claim.userId?.toString() === req.user!.id) {
      throw new HttpError(403, 'You cannot review a business you manage');
    }

    const data = createReviewSchema.parse(req.body);
    const contentIssue = checkReviewContent(`${data.title} ${data.body}`);
    if (contentIssue) throw new HttpError(400, contentIssue);

    const existing = await Review.findOne({ businessId: business._id, userId: req.user!.id });
    if (existing) throw new HttpError(409, 'You have already reviewed this business');

    const overall =
      Math.round(
        ((data.ratings.pay +
          data.ratings.treatment +
          data.ratings.management +
          data.ratings.conditions) /
          4) *
          10
      ) / 10;

    const review = await Review.create({
      businessId: business._id,
      userId: req.user!.id,
      employmentType: data.employmentType,
      workedPeriod: data.workedPeriod,
      ratings: data.ratings,
      overall,
      visaExtension: data.visaExtension,
      trialPaid: data.trialPaid,
      title: data.title,
      body: data.body,
      isAnonymous: data.isAnonymous,
      acceptedGuidelinesAt: new Date(),
    });
    await recomputeBusinessStats(business._id);
    res.status(201).json({ review: { id: review._id } });
  } catch (err) {
    next(err);
  }
});

/** Request to claim a business */
router.post('/:slug/claim', requireAuth, async (req, res, next) => {
  try {
    const business = await Business.findOne({ slug: req.params.slug });
    if (!business) throw new HttpError(404, 'Business not found');
    if (business.claim.status === 'claimed') throw new HttpError(409, 'Business already claimed');

    const data = claimSchema.parse(req.body);
    const pending = await ClaimRequest.findOne({
      businessId: business._id,
      userId: req.user!.id,
      status: 'pending',
    });
    if (pending) throw new HttpError(409, 'You already have a pending claim for this business');

    await ClaimRequest.create({
      businessId: business._id,
      userId: req.user!.id,
      contactEmail: data.contactEmail,
      position: data.position,
      evidence: data.evidence,
    });
    business.claim.status = 'pending';
    await business.save();
    res.status(201).json({ ok: true, message: 'Claim submitted. Our team will verify and contact you.' });
  } catch (err) {
    next(err);
  }
});

export default router;
