import { useEffect, useState, FormEvent } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import type { Business } from '../types';

export default function Claim() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [business, setBusiness] = useState<Business | null>(null);
  const [contactEmail, setContactEmail] = useState('');
  const [position, setPosition] = useState('');
  const [evidence, setEvidence] = useState('');
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ business: Business }>(`/api/businesses/${slug}`).then((d) => setBusiness(d.business));
  }, [slug]);

  useEffect(() => {
    if (!loading && !user) navigate(`/login?next=/business/${slug}/claim`);
  }, [loading, user, navigate, slug]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const d = await api<{ message: string }>(`/api/businesses/${slug}/claim`, {
        method: 'POST',
        body: { contactEmail, position, evidence },
      });
      setDone(d.message);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to submit claim');
    } finally {
      setBusy(false);
    }
  }

  if (!business) return <p className="p-16 text-center text-slate-500">Loading…</p>;

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-1">Claim {business.name}</h1>
      <p className="text-sm text-slate-500 mb-6">
        {business.city}, {business.country}
      </p>

      {done ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-5 text-emerald-800">
          <p className="font-medium">{done}</p>
          <Link to={`/business/${slug}`} className="underline text-sm mt-2 inline-block">
            Back to profile
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-slate-100 border border-slate-200 rounded-md p-3 text-sm text-slate-600 mb-6">
            Claiming lets you respond formally: your reports of inaccurate or defamatory reviews are
            prioritised and hide the review while we investigate. We verify every claim manually —
            use an email at the business's own domain if you have one, it speeds things up.
          </div>
          <form onSubmit={submit} className="space-y-4 bg-white border border-slate-200 rounded-lg p-5">
            <label className="block text-sm">
              Business contact email
              <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} required
                placeholder="you@yourbusiness.com"
                className="mt-1 w-full border border-slate-300 rounded-md p-2" />
            </label>
            <label className="block text-sm">
              Your position
              <input value={position} onChange={(e) => setPosition(e.target.value)} required minLength={2} maxLength={80}
                placeholder="e.g. Owner, General Manager"
                className="mt-1 w-full border border-slate-300 rounded-md p-2" />
            </label>
            <label className="block text-sm">
              How can we verify you? (min. 20 characters)
              <textarea value={evidence} onChange={(e) => setEvidence(e.target.value)} required minLength={20} maxLength={2000} rows={4}
                placeholder="e.g. ABN, link to official site listing you, or ask us to email the address published on your website."
                className="mt-1 w-full border border-slate-300 rounded-md p-2" />
            </label>
            {err && <p className="text-sm text-red-600">{err}</p>}
            <button disabled={busy}
              className="bg-emerald-600 text-white px-5 py-2.5 rounded-md font-medium hover:bg-emerald-700 disabled:opacity-50">
              {busy ? 'Submitting…' : 'Submit claim'}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
