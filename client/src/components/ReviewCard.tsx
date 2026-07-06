import { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import type { Review } from '../types';
import { EMPLOYMENT_TYPES, RATING_LABELS } from '../types';
import { Stars } from './Stars';

const VISA_LABEL: Record<string, { text: string; cls: string }> = {
  yes: { text: 'Counts for visa extension', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  no: { text: 'Did not count for visa extension', cls: 'bg-red-50 text-red-700 border-red-200' },
  unsure: { text: 'Visa extension: unsure', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
};

const REPORT_REASONS = [
  ['defamation', 'False or defamatory statements'],
  ['fake_or_spam', 'Fake review or spam'],
  ['offensive', 'Offensive or discriminatory content'],
  ['private_info', 'Contains private information'],
  ['conflict_of_interest', 'Conflict of interest'],
  ['other', 'Other'],
] as const;

export default function ReviewCard({ review }: { review: Review }) {
  const { user } = useAuth();
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState<string>('defamation');
  const [details, setDetails] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function submitReport() {
    setErr(null);
    try {
      const d = await api<{ message: string }>(`/api/reviews/${review.id}/report`, {
        method: 'POST',
        body: { reason, details },
      });
      setMsg(d.message);
      setReporting(false);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to report');
    }
  }

  const visa = VISA_LABEL[review.visaExtension];

  return (
    <article className="bg-white rounded-lg border border-slate-200 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="font-semibold">{review.title}</h4>
          <p className="text-xs text-slate-500">
            {review.author}
            {review.isAnonymous && ' (anonymous)'} · {EMPLOYMENT_TYPES[review.employmentType]}
            {review.workedPeriod && ` · ${review.workedPeriod}`} ·{' '}
            {new Date(review.createdAt).toLocaleDateString('en-AU', {
              year: 'numeric',
              month: 'short',
            })}
          </p>
        </div>
        <Stars value={review.overall} />
      </div>

      <p className="mt-2 text-sm whitespace-pre-line">{review.body}</p>

      <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
        {visa && <span className={`border rounded px-1.5 py-0.5 ${visa.cls}`}>{visa.text}</span>}
        {review.employmentType === 'trial' && review.trialPaid !== undefined && (
          <span
            className={`border rounded px-1.5 py-0.5 ${
              review.trialPaid
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-red-50 text-red-700 border-red-200'
            }`}
          >
            {review.trialPaid ? 'Paid trial' : 'Unpaid trial'}
          </span>
        )}
        {Object.entries(review.ratings).map(([k, v]) => (
          <span key={k} className="bg-slate-100 text-slate-600 rounded px-1.5 py-0.5">
            {RATING_LABELS[k]}: {v}/5
          </span>
        ))}
      </div>

      <div className="mt-3 text-xs">
        {msg ? (
          <p className="text-emerald-700">{msg}</p>
        ) : user && !review.isMine ? (
          reporting ? (
            <div className="border border-slate-200 rounded p-3 space-y-2 bg-slate-50">
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full border border-slate-300 rounded p-1.5 bg-white"
              >
                {REPORT_REASONS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Explain the issue (min. 20 characters). If you represent this business, claim it first so your report is prioritised."
                className="w-full border border-slate-300 rounded p-1.5 bg-white"
                rows={3}
              />
              {err && <p className="text-red-600">{err}</p>}
              <div className="flex gap-2">
                <button
                  onClick={submitReport}
                  disabled={details.trim().length < 20}
                  className="bg-slate-700 text-white rounded px-2 py-1 disabled:opacity-50"
                >
                  Submit report
                </button>
                <button onClick={() => setReporting(false)} className="text-slate-500">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => setReporting(true)} className="text-slate-400 hover:text-slate-600">
              Report this review
            </button>
          )
        ) : null}
      </div>
    </article>
  );
}
