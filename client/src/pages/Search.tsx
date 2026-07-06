import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../api';
import type { Business } from '../types';
import { CATEGORIES } from '../types';
import BusinessCard from '../components/BusinessCard';

export default function Search() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const page = parseInt(params.get('page') || '1', 10);

  const [items, setItems] = useState<Business[]>([]);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (q) qs.set('q', q);
    if (category) qs.set('category', category);
    qs.set('page', String(page));
    api<{ items: Business[]; pages: number; total: number }>(`/api/businesses?${qs}`)
      .then((d) => {
        setItems(d.items);
        setPages(d.pages);
        setTotal(d.total);
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [q, category, page]);

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setParams(next);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-wrap gap-2 items-center mb-6">
        <input
          defaultValue={q}
          onKeyDown={(e) => {
            if (e.key === 'Enter') update('q', (e.target as HTMLInputElement).value);
          }}
          placeholder="Search name or city… (press Enter)"
          className="flex-1 min-w-52 border border-slate-300 rounded-md px-3 py-2 bg-white"
        />
        <select
          value={category}
          onChange={(e) => update('category', e.target.value)}
          className="border border-slate-300 rounded-md px-3 py-2 bg-white capitalize"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c} className="capitalize">
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-slate-500">Searching…</p>
      ) : (
        <>
          <p className="text-sm text-slate-500 mb-3">{total} result(s)</p>
          <div className="grid sm:grid-cols-2 gap-3">
            {items.map((b) => (
              <BusinessCard key={b._id} business={b} />
            ))}
          </div>
          {items.length === 0 && (
            <p className="text-slate-500">
              Nothing found.{' '}
              <Link to="/add-business" className="text-emerald-700 underline">
                Add this workplace
              </Link>{' '}
              so others can review it.
            </p>
          )}
          {pages > 1 && (
            <div className="flex gap-2 mt-6">
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    const next = new URLSearchParams(params);
                    next.set('page', String(p));
                    setParams(next);
                  }}
                  className={`px-3 py-1 rounded border ${
                    p === page
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
