import { useEffect, useState, FormEvent } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import type { Business } from '../types';
import { EMPLOYMENT_TYPES, RATING_LABELS } from '../types';
import { StarInput } from '../components/Stars';

export default function WriteReview() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [business, setBusiness] = useState<Business | null>(null);

  const [employmentType, setEmploymentType] = useState('casual');
  const [workedPeriod, setWorkedPeriod] = useState('');
  const [ratings, setRatings] = useState({ pay: 0, treatment: 0, management: 0, conditions: 0 });
  const [visaExtension, setVisaExtension] = useState('not_applicable');
  const [trialPaid, setTrialPaid] = useState<string>('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [acceptGuidelines, setAcceptGuidelines] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api<{ business: Business }>(`/api/businesses/${slug}`).then((d) => setBusiness(d.business));
  }, [slug]);

  useEffect(() => {
    if (!loading && !user) navigate(`/login?next=/business/${slug}/review`);
  }, [loading, user, navigate, slug]);

  const ratingsComplete = Object.values(ratings).every((v) => v >= 1);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!ratingsComplete) {
      setErr('Please rate all four categories.');
      return;
    }
    setSubmitting(true);
    try {
      await api(`/api/businesses/${slug}/reviews`, {
        method: 'POST',
        body: {
          employmentType,
          workedPeriod: workedPeriod || undefined,
          ratings,
          visaExtension,
          trialPaid: employmentType === 'trial' && trialPaid !== '' ? trialPaid === 'yes' : undefined,
          title,
          body,
          isAnonymous,
          acceptGuidelines,
        },
      });
      navigate(`/business/${slug}`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  }

  if (!business) return <p className="p-16 text-center text-slate-500">Loading…</p>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold">Review {business.name}</h1>
      <p className="text-sm text-slate-500 mb-6">
        {business.city}, {business.country}
      </p>

      <div className="bg-amber-50 border border-amber-200 rounded-md p-3 text-sm text-amber-900 mb-6">
        <strong>Keep it honest and first-hand.</strong> Describe your own experience with facts and
        opinions clearly framed as such ("In my experience…"). Don't accuse anyone of crimes, don't
        name private individuals, and don't include private information. Reviews that break the{' '}
        <Link to="/guidelines" target="_blank" className="underline">
          Review Guidelines
        </Link>{' '}
        are removed.
      </div>

      <form onSubmit={submit} className="space-y-5 bg-white border border-slate-200 rounded-lg p-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block text-sm">
            Your role there
            <select
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value)}
              className="mt-1 w-full border border-slate-300 rounded-md p-2 bg-white"
            >
              {Object.entries(EMPLOYMENT_TYPES).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            When (optional)
            <input
              value={workedPeriod}
              onChange={(e) => setWorkedPeriod(e.target.value)}
              placeholder="e.g. Jan – Mar 2026"
              className="mt-1 w-full border border-slate-300 rounded-md p-2"
              maxLength={60}
            />
          </label>
        </div>

        {employmentType === 'trial' && (
          <label className="block text-sm">
            Was the trial paid?
            <select
              value={trialPaid}
              onChange={(e) => setTrialPaid(e.target.value)}
              className="mt-1 w-full border border-slate-300 rounded-md p-2 bg-white"
            >
              <option value="">Prefer not to say</option>
              <option value="yes">Yes, paid</option>
              <option value="no">No, unpaid</option>
            </select>
          </label>
        )}

        <div>
          <p className="text-sm font-medium mb-1">Rate your experience</p>
          {Object.entries(RATING_LABELS).map(([key, label]) => (
            <StarInput
              key={key}
              label={label}
              value={ratings[key as keyof typeof ratings]}
              onChange={(v) => setRatings((r) => ({ ...r, [key]: v }))}
            />
          ))}
        </div>

        <label className="block text-sm">
          Did the work count toward a visa extension (e.g. 88 days regional work)?
          <select
            value={visaExtension}
            onChange={(e) => setVisaExtension(e.target.value)}
            className="mt-1 w-full border border-slate-300 rounded-md p-2 bg-white"
          >
            <option value="not_applicable">Not applicable to me</option>
            <option value="yes">Yes, it counted</option>
            <option value="no">No, it didn't count</option>
            <option value="unsure">Not sure</option>
          </select>
        </label>

        <label className="block text-sm">
          Title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={5}
            maxLength={100}
            placeholder="Sum up your experience"
            className="mt-1 w-full border border-slate-300 rounded-md p-2"
          />
        </label>

        <label className="block text-sm">
          Your review
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
            minLength={40}
            maxLength={3000}
            rows={6}
            placeholder="What was it like to work here? Pay, treatment, hours, accommodation deals, visa paperwork… (min. 40 characters)"
            className="mt-1 w-full border border-slate-300 rounded-md p-2"
          />
          <span className="text-xs text-slate-400">{body.length}/3000</span>
        </label>

        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            Post anonymously <span className="text-slate-500">(recommended — your name is never shown; we keep your account linked internally for moderation)</span>
          </span>
        </label>

        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={acceptGuidelines}
            onChange={(e) => setAcceptGuidelines(e.target.checked)}
            required
            className="mt-0.5"
          />
          <span>
            I confirm this review reflects my genuine, first-hand experience and follows the{' '}
            <Link to="/guidelines" target="_blank" className="text-emerald-700 underline">
              Review Guidelines
            </Link>
            . I understand I am responsible for what I write.
          </span>
        </label>

        {err && <p className="text-sm text-red-600">{err}</p>}

        <button
          disabled={submitting || !acceptGuidelines}
          className="bg-emerald-600 text-white px-5 py-2.5 rounded-md font-medium hover:bg-emerald-700 disabled:opacity-50"
        >
          {submitting ? 'Submitting…' : 'Publish review'}
        </button>
      </form>
    </div>
  );
}
