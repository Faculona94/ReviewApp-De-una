import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { api } from '../api';
import type { MapPin } from '../types';

// Fix default marker icons under bundlers
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({ iconUrl, iconRetinaUrl, shadowUrl });

function PinsLoader({ onPins }: { onPins: (pins: MapPin[]) => void }) {
  const map = useMap();

  useEffect(() => {
    load(); // initial
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function load() {
    const b = map.getBounds();
    try {
      const d = await api<{ items: MapPin[] }>(
        `/api/businesses/map?west=${b.getWest()}&south=${b.getSouth()}&east=${b.getEast()}&north=${b.getNorth()}`
      );
      onPins(d.items);
    } catch {
      /* network hiccup: keep old pins */
    }
  }

  useMapEvents({ moveend: load });
  return null;
}

export default function MapView({
  center = [-27, 145],
  zoom = 4,
  height = 'h-[70vh]',
}: {
  center?: [number, number];
  zoom?: number;
  height?: string;
}) {
  const [pins, setPins] = useState<MapPin[]>([]);

  return (
    <div className={`${height} rounded-lg overflow-hidden border border-slate-200 relative z-0`}>
      <MapContainer center={center} zoom={zoom} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <PinsLoader onPins={setPins} />
        {pins.map((p) => (
          <Marker key={p.id} position={[p.lat, p.lng]}>
            <Popup>
              <div className="text-sm">
                <Link to={`/business/${p.slug}`} className="font-semibold text-emerald-700 underline">
                  {p.name}
                </Link>
                <p className="capitalize text-slate-500">{p.category}</p>
                <p>
                  {p.reviewCount > 0
                    ? `★ ${p.avgOverall.toFixed(1)} (${p.reviewCount} reviews)`
                    : 'No reviews yet'}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
