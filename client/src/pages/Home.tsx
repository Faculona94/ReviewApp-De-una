import { useEffect, useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { Business } from '../types';
import BusinessCard from '../components/BusinessCard';

export default function Home() {
  const [q, setQ] = useState('');
  const [featured, setFeatured] = useState<Business[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    api<{ items: Business[] }>('/api/businesses?page=1')
      .then((d) => setFeatured(d.items.slice(0, 6)))
      .catch(() => {});
  }, []);

  function submit(e: FormEvent) {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <div>
      <section className="bg-emerald-700 text-white">
        <div className="max-w-5xl mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold">Know before you work</h1>
          <p className="mt-3 text-emerald-100 max-w-xl mx-auto">
            Real reviews of hostels, farms, cafes and casual jobs — written by backpackers and
            hospitality workers. Fair pay, treatment, and whether it counts for your visa.
          </p>
          <form onSubmit={submit} className="mt-6 flex max-w-lg mx-auto">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search a workplace or city…"
              className="flex-1 rounded-l-md px-4 py-3 text-slate-800 bg-white focus:outline-none"
            />
            <button className="bg-amber-400 text-slate-900 font-semibold px-5 rounded-r-md hover:bg-amber-300">
              Search
            </button>
          </form>
          <p className="mt-4 text-sm text-emerald-200">
            <Link to="/map" className="underline">
              Or explore the map →
            </Link>
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Most reviewed workplaces</h2>
          <Link to="/add-business" className="text-sm text-emerald-700 underline">
            Can't find yours? Add it
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {featured.map((b) => (
            <BusinessCard key={b._id} business={b} />
          ))}
        </div>
        {featured.length === 0 && (
          <p className="text-slate-500 text-sm">No workplaces yet — be the first to add one.</p>
        )}
      </section>
    </div>
  );
}
