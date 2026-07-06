import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { Stars } from '../components/Stars';

interface MyReview {
  id: string;
  business: { name: string; slug: string; city: string } | null;
  title: string;
  body: string;
  overall: number;
  isAnonymous: boolean;
  status: 'published' | 'under_review' | 'removed';
  createdAt: string;
}

const STATUS_BADGE: Record<string, { text: string; cls: string }> = {
  published: { text: 'Published', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  under_review: { text: 'Hidden — under moderation', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  removed: { text: 'Removed by moderators', cls: 'bg-red-50 text-red-700 border-red-200' },
};

export default function MyReviews() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<MyReview[]>([]);

  useEffect(() => {
    if (!loading && !user) navigate('/login?next=/me');
  }, [loading, user, navigate]);

  useEffect(() => {
    if (user) {
      api<{ items: MyReview[] }>('/api/reviews/mine').then((d) => setItems(d.items));
    }
  }, [user]);

  async function remove(id: string) {
    if (!confirm('Delete this review permanently?')) return;
    await api(`/api/reviews/${id}`, { method: 'DELETE' });
    setItems((it) => it.filter((r) => r.id !== id));
  }

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">My reviews</h1>
      <div className="space-y-3">
        {items.map((r) => {
          const badge = STATUS_BADGE[r.status];
          return (
            <div key={r.id} className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  {r.business ? (
                    <Link to={`/business/${r.business.slug}`} className="font-semibold text-emerald-700 hover:underline">
                      {r.business.name} · {r.business.city}
                    </Link>
                  ) : (
                    <span className="font-semibold text-slate-400">Business removed</span>
                  )}
                  <p className="text-sm mt-1 font-medium">{r.title}</p>
                </div>
                <Stars value={r.overall} />
              </div>
              <p className="text-sm text-slate-600 mt-1 line-clamp-2">{r.body}</p>
              <div className="mt-2 flex items-center gap-3 text-xs">
                <span className={`border rounded px-1.5 py-0.5 ${badge.cls}`}>{badge.text}</span>
                {r.isAnonymous && <span className="text-slate-400">Anonymous</span>}
                <button onClick={() => remove(r.id)} className="text-red-500 hover:underline ml-auto">
                  Delete
                </button>
              </div>
            </div>
          );
        })}
        {items.length === 0 && <p className="text-slate-500 text-sm">You haven't written any reviews yet.</p>}
      </div>
    </div>
  );
}
