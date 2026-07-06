import MapView from '../components/MapView';

export default function MapPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-1">Workplaces map</h1>
      <p className="text-sm text-slate-500 mb-4">
        Pan and zoom to load workplaces in the area. Click a pin to open its profile.
      </p>
      <MapView />
    </div>
  );
}
