import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import type { Business, Review } from '../types';
import { RATING_LABELS } from '../types';
import { Stars, RatingBar } from '../components/Stars';
import ReviewCard from '../components/ReviewCard';
import MapView from '../components/MapView';

export default function BusinessPage() {
  const { slug } = useParams();
  const [business, setBusiness] = useState<Business | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api<{ business: Business }>(`/api/businesses/${slug}`)
      .then((d) => setBusiness(d.business))
      .catch(() => setNotFound(true));
  }, [slug]);

  useEffect(() => {
    api<{ items: Review[]; pages: number }>(`/api/businesses/${slug}/reviews?page=${page}`)
      .then((d) => {
        setReviews(d.items);
        setPages(d.pages);
      })
      .catch(() => {});
  }, [slug, page]);

  if (notFound) return <p className="p-16 text-center text-slate-500">Business not found.</p>;
  if (!business) return <p className="p-16 text-center text-slate-500">Loading…</p>;

  const s = business.stats;
  const [lng, lat] = business.location.coordinates;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-white rounded-lg border border-slate-200 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{business.name}</h1>
            <p className="text-slate-500 capitalize">
              {business.category} · {business.address}, {business.city}, {business.country}
            </p>
            {business.website && (
              <a
                href={business.website}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-emerald-700 underline"
              >
                Website
              </a>
            )}
            {business.claim.status === 'claimed' && (
              <span className="block mt-2 w-fit text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 rounded px-1.5 py-0.5">
                ✓ Claimed by owner
              </span>
            )}
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{s.avgOverall ? s.avgOverall.toFixed(1) : '—'}</div>
            <Stars value={s.avgOverall} />
            <p className="text-xs text-slate-500">{s.reviewCount} review(s)</p>
          </div>
        </div>

        <div className="mt-5 space-y-2">
          <RatingBar label={RATING_LABELS.pay} value={s.avgPay} />
          <RatingBar label={RATING_LABELS.treatment} value={s.avgTreatment} />
          <RatingBar label={RATING_LABELS.management} value={s.avgManagement} />
          <RatingBar label={RATING_LABELS.conditions} value={s.avgConditions} />
        </div>

        {(s.visaYes > 0 || s.visaNo > 0) && (
          <p className="mt-4 text-sm text-slate-600">
            Visa extension:{' '}
            <span className="text-emerald-700 font-medium">{s.visaYes} said it counted</span>
            {' · '}
            <span className="text-red-600 font-medium">{s.visaNo} said it didn't</span>
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to={`/business/${business.slug}/review`}
            className="bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 text-sm font-medium"
          >
            Write a review
          </Link>
          {business.claim.status !== 'claimed' && (
            <Link
              to={`/business/${business.slug}/claim`}
              className="border border-slate-300 px-4 py-2 rounded-md text-sm hover:border-emerald-500"
            >
              Own this business? Claim it
            </Link>
          )}
        </div>
      </div>

      <MapView center={[lat, lng]} zoom={14} height="h-64" />

      <section>
        <h2 className="text-xl font-semibold mb-3">Reviews</h2>
        <p className="text-xs text-slate-400 mb-3">
          Reviews are individual opinions based on personal experience and are not verified by
          FairShift.
        </p>
        <div className="space-y-3">
          {reviews.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>
        {reviews.length === 0 && (
          <p className="text-slate-500 text-sm">No reviews yet. Be the first to share your experience.</p>
        )}
        {pages > 1 && (
          <div className="flex gap-2 mt-4">
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`px-3 py-1 rounded border ${
                  p === page ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-slate-300'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
