import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config';
import { connectDb } from './db';
import { errorHandler } from './middleware/error';
import authRoutes from './routes/auth';
import businessRoutes from './routes/businesses';
import reviewRoutes from './routes/reviews';
import adminRoutes from './routes/admin';
import geocodeRoutes from './routes/geocode';

const app = express();

app.set('trust proxy', 1); // behind Render's proxy
app.use(helmet());
app.use(
  cors({
    origin: (origin, cb) => {
      // Allow no-origin (curl, health checks) and configured origins
      if (!origin || config.clientOrigins.includes(origin)) return cb(null, true);
      cb(new Error('Not allowed by CORS'));
    },
  })
);
app.use(express.json({ limit: '200kb' }));

app.use('/api', rateLimit({ windowMs: 15 * 60_000, limit: 300 }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60_000, limit: 30 }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/businesses', businessRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/geocode', geocodeRoutes);

app.use(errorHandler);

connectDb()
  .then(() => {
    app.listen(config.port, () => console.log(`API listening on :${config.port}`));
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB', err);
    process.exit(1);
  });
