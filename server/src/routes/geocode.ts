import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { config } from '../config';
import { HttpError } from '../middleware/error';

const router = Router();

// Nominatim usage policy: max 1 req/sec, identify the app.
const geocodeLimiter = rateLimit({ windowMs: 60_000, limit: 20 });

router.get('/', geocodeLimiter, async (req, res, next) => {
  try {
    const q = (req.query.q as string || '').trim();
    if (q.length < 3) throw new HttpError(400, 'Query too short');
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=${encodeURIComponent(q)}`;
    const resp = await fetch(url, {
      headers: { 'User-Agent': `FairShift/1.0 (${config.contactEmail})` },
    });
    if (!resp.ok) throw new HttpError(502, 'Geocoding service unavailable');
    const data = (await resp.json()) as Array<{
      display_name: string;
      lat: string;
      lon: string;
    }>;
    res.json({
      items: data.map((d) => ({
        label: d.display_name,
        lat: parseFloat(d.lat),
        lng: parseFloat(d.lon),
      })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
