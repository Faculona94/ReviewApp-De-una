import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { api } from '../api';
import { useAuth } from '../auth';
import { CATEGORIES } from '../types';

function ClickPin({ pos, onSet }: { pos: [number, number] | null; onSet: (p: [number, number]) => void }) {
  useMapEvents({ click: (e) => onSet([e.latlng.lat, e.latlng.lng]) });
  return pos ? <Marker position={pos} /> : null;
}

export default function AddBusiness() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('hostel');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Australia');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [pos, setPos] = useState<[number, number] | null>(null);
  const [geoBusy, setGeoBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!loading && !user) {
    navigate('/login?next=/add-business');
    return null;
  }

  async function locate() {
    setGeoBusy(true);
    setErr(null);
    try {
      const q = [address, city, country].filter(Boolean).join(', ');
      const d = await api<{ items: { label: string; lat: number; lng: number }[] }>(
        `/api/geocode?q=${encodeURIComponent(q)}`
      );
      if (d.items.length === 0) {
        setErr('Address not found — click the map to place the pin manually.');
      } else {
        setPos([d.items[0].lat, d.items[0].lng]);
      }
    } catch {
      setErr('Geocoding failed — click the map to place the pin manually.');
    } finally {
      setGeoBusy(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!pos) {
      setErr('Set the location: use "Find on map" or click the map to drop a pin.');
      return;
    }
    setBusy(true);
    try {
      const d = await api<{ business: { slug: string } }>('/api/businesses', {
        method: 'POST',
        body: {
          name,
          category,
          address,
          city,
          country,
          website: website || undefined,
          description: description || undefined,
          lat: pos[0],
          lng: pos[1],
        },
      });
      navigate(`/business/${d.business.slug}`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to create');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-1">Add a workplace</h1>
      <p className="text-sm text-slate-500 mb-6">
        Add the business so you and others can review it. Only public business information here — the
        review comes after.
      </p>

      <form onSubmit={submit} className="space-y-4 bg-white border border-slate-200 rounded-lg p-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block text-sm sm:col-span-2">
            Business name
            <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={120}
              className="mt-1 w-full border border-slate-300 rounded-md p-2" />
          </label>
          <label className="block text-sm">
            Category
            <select value={category} onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full border border-slate-300 rounded-md p-2 bg-white capitalize">
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Website (optional)
            <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://…"
              className="mt-1 w-full border border-slate-300 rounded-md p-2" />
          </label>
          <label className="block text-sm sm:col-span-2">
            Street address
            <input value={address} onChange={(e) => setAddress(e.target.value)} required minLength={5} maxLength={200}
              className="mt-1 w-full border border-slate-300 rounded-md p-2" />
          </label>
          <label className="block text-sm">
            City
            <input value={city} onChange={(e) => setCity(e.target.value)} required minLength={2} maxLength={80}
              className="mt-1 w-full border border-slate-300 rounded-md p-2" />
          </label>
          <label className="block text-sm">
            Country
            <input value={country} onChange={(e) => setCountry(e.target.value)} required minLength={2} maxLength={80}
              className="mt-1 w-full border border-slate-300 rounded-md p-2" />
          </label>
        </div>

        <label className="block text-sm">
          Short description (optional)
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} rows={2}
            className="mt-1 w-full border border-slate-300 rounded-md p-2" />
        </label>

        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium">Location on the map</p>
            <button type="button" onClick={locate} disabled={geoBusy || !address || !city}
              className="text-sm border border-slate-300 rounded px-3 py-1 hover:border-emerald-500 disabled:opacity-50">
              {geoBusy ? 'Searching…' : 'Find on map'}
            </button>
          </div>
          <div className="h-64 rounded-md overflow-hidden border border-slate-200 relative z-0">
            <MapContainer center={pos || [-27, 145]} zoom={pos ? 15 : 4} className="h-full w-full" key={pos ? pos.join(',') : 'default'}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <ClickPin pos={pos} onSet={setPos} />
            </MapContainer>
          </div>
          <p className="text-xs text-slate-400 mt-1">Click the map to adjust the pin manually.</p>
        </div>

        {err && <p className="text-sm text-red-600">{err}</p>}

        <button disabled={busy}
          className="bg-emerald-600 text-white px-5 py-2.5 rounded-md font-medium hover:bg-emerald-700 disabled:opacity-50">
          {busy ? 'Creating…' : 'Add workplace'}
        </button>
      </form>
    </div>
  );
}
