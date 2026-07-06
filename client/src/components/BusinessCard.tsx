import { Link } from 'react-router-dom';
import type { Business } from '../types';
import { Stars } from './Stars';

export default function BusinessCard({ business }: { business: Business }) {
  return (
    <Link
      to={`/business/${business.slug}`}
      className="block bg-white rounded-lg border border-slate-200 p-4 hover:border-emerald-400 hover:shadow-sm transition"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{business.name}</h3>
          <p className="text-sm text-slate-500 capitalize">
            {business.category} · {business.city}, {business.country}
          </p>
        </div>
        <div className="text-right shrink-0">
          <Stars value={business.stats.avgOverall} />
          <p className="text-xs text-slate-500">
            {business.stats.reviewCount} review{business.stats.reviewCount === 1 ? '' : 's'}
          </p>
        </div>
      </div>
      {business.claim.status === 'claimed' && (
        <span className="inline-block mt-2 text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 rounded px-1.5 py-0.5">
          ✓ Claimed by owner
        </span>
      )}
    </Link>
  );
}
