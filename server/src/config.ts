import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/fairshift',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-do-not-use-in-prod',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim()),
  contactEmail: process.env.CONTACT_EMAIL || 'contact@example.com',
  isProd: process.env.NODE_ENV === 'production',
};

if (config.isProd && config.jwtSecret === 'dev-secret-do-not-use-in-prod') {
  throw new Error('JWT_SECRET must be set in production');
}
