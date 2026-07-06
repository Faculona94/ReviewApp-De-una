/**
 * Seed script: creates an admin, demo users, businesses and reviews.
 * Run: npm run seed  (uses MONGODB_URI from .env)
 * WARNING: wipes existing data.
 */
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { config } from './config';
import { User } from './models/User';
import { Business } from './models/Business';
import { Review } from './models/Review';
import { Report } from './models/Report';
import { ClaimRequest } from './models/ClaimRequest';
import { recomputeBusinessStats, slugify } from './utils/ratings';

async function main() {
  await mongoose.connect(config.mongoUri);
  console.log('Connected. Wiping collections...');
  await Promise.all([
    User.deleteMany({}),
    Business.deleteMany({}),
    Review.deleteMany({}),
    Report.deleteMany({}),
    ClaimRequest.deleteMany({}),
  ]);

  const hash = await bcrypt.hash('password123', 10);
  const now = new Date();
  const [admin, ...users] = await User.create([
    { email: 'admin@fairshift.app', passwordHash: hash, displayName: 'Admin', role: 'admin', acceptedTermsAt: now },
    { email: 'sofia@example.com', passwordHash: hash, displayName: 'Sofia R.', acceptedTermsAt: now },
    { email: 'liam@example.com', passwordHash: hash, displayName: 'Liam K.', acceptedTermsAt: now },
    { email: 'martina@example.com', passwordHash: hash, displayName: 'Martina G.', acceptedTermsAt: now },
    { email: 'tom@example.com', passwordHash: hash, displayName: 'Tom W.', acceptedTermsAt: now },
  ]);
  console.log(`Admin: admin@fairshift.app / password123 (id ${admin._id})`);

  const bizData = [
    { name: 'Wake Up! Bondi Beach', category: 'hostel', city: 'Sydney', country: 'Australia', address: '35-37 Hall St, Bondi Beach NSW', lat: -33.8896, lng: 151.2731 },
    { name: 'The Corner Cafe', category: 'cafe', city: 'Sydney', country: 'Australia', address: '288 Crown St, Surry Hills NSW', lat: -33.8832, lng: 151.2126 },
    { name: 'Bundy Fruit Farms', category: 'farm', city: 'Bundaberg', country: 'Australia', address: '112 Farm Rd, Bundaberg QLD', lat: -24.8661, lng: 152.3489 },
    { name: 'Gilligans Backpackers', category: 'hostel', city: 'Cairns', country: 'Australia', address: '57-89 Grafton St, Cairns QLD', lat: -16.9203, lng: 145.7710 },
    { name: 'Byron Bay Beach Bar', category: 'bar', city: 'Byron Bay', country: 'Australia', address: '1 Bay St, Byron Bay NSW', lat: -28.6419, lng: 153.6105 },
    { name: 'Melbourne Central Bistro', category: 'restaurant', city: 'Melbourne', country: 'Australia', address: '211 La Trobe St, Melbourne VIC', lat: -37.8102, lng: 144.9628 },
    { name: 'Queenstown Adventure Lodge', category: 'hostel', city: 'Queenstown', country: 'New Zealand', address: '48 Shotover St, Queenstown', lat: -45.0312, lng: 168.6626 },
    { name: 'Kiwi Orchard Co', category: 'farm', city: 'Te Puke', country: 'New Zealand', address: '90 Orchard Ln, Te Puke', lat: -37.7870, lng: 176.3300 },
  ] as const;

  const businesses = [];
  for (const b of bizData) {
    businesses.push(
      await Business.create({
        name: b.name,
        slug: slugify(b.name, b.city),
        category: b.category,
        address: b.address,
        city: b.city,
        country: b.country,
        location: { type: 'Point', coordinates: [b.lng, b.lat] },
        createdBy: admin._id,
      })
    );
  }

  const samples = [
    {
      biz: 0, user: 0, type: 'casual', anon: false,
      ratings: { pay: 4, treatment: 5, management: 4, conditions: 4 }, visa: 'not_applicable',
      title: 'Great team, fair hours', period: 'Jan - Apr 2026',
      body: 'Worked reception for three months. Shifts were assigned fairly, breaks respected and overtime was always paid. Management actually listens when you raise an issue, which was refreshing after other places I worked at.',
    },
    {
      biz: 0, user: 1, type: 'trial', anon: true, trialPaid: false,
      ratings: { pay: 2, treatment: 3, management: 2, conditions: 3 }, visa: 'not_applicable',
      title: 'Unpaid trial, be aware', period: 'Feb 2026',
      body: 'In my experience the trial shift was four hours and unpaid, which I only found out at the end of the day. Staff were friendly but I felt the expectations for the trial were not communicated clearly beforehand.',
    },
    {
      biz: 2, user: 2, type: 'seasonal', anon: false,
      ratings: { pay: 5, treatment: 4, management: 4, conditions: 3 }, visa: 'yes',
      title: 'Counts for 88 days, piece rates were fair', period: 'Oct - Dec 2025',
      body: 'Did my regional work here. Payslips were correct every week and they signed off my 88 days without issues. Physically demanding work in the heat, so bring good gear, but the hourly rate matched the award.',
    },
    {
      biz: 2, user: 3, type: 'seasonal', anon: true,
      ratings: { pay: 3, treatment: 3, management: 2, conditions: 2 }, visa: 'yes',
      title: 'Mixed experience picking', period: 'Nov 2025',
      body: 'The visa paperwork side was handled correctly, which I appreciated. However in my experience the accommodation offered was overpriced for what it was, and communication about daily start times was inconsistent.',
    },
    {
      biz: 3, user: 1, type: 'part_time', anon: false,
      ratings: { pay: 4, treatment: 5, management: 5, conditions: 4 }, visa: 'not_applicable',
      title: 'Best hostel job I have had', period: 'Jul - Sep 2025',
      body: 'Worked the bar and events. Free accommodation deal was honoured exactly as agreed, tips were shared transparently and the managers treated staff with respect. Would happily work here again next season.',
    },
    {
      biz: 4, user: 0, type: 'casual', anon: true,
      ratings: { pay: 2, treatment: 2, management: 2, conditions: 3 }, visa: 'not_applicable',
      title: 'Late payments during my time there', period: 'Dec 2025 - Jan 2026',
      body: 'In my experience wages arrived one to two weeks late on several occasions during the summer season. The atmosphere with coworkers was good, but I found chasing my own pay stressful and would want others to know before starting.',
    },
    {
      biz: 5, user: 2, type: 'full_time', anon: false,
      ratings: { pay: 4, treatment: 4, management: 3, conditions: 4 }, visa: 'not_applicable',
      title: 'Solid kitchen, busy service', period: '2025',
      body: 'Proper contracts, superannuation paid, and the head chef runs a demanding but respectful kitchen. Rosters sometimes came out late which made planning hard, but overall a fair employer by city standards.',
    },
    {
      biz: 6, user: 3, type: 'volunteer_exchange', anon: false,
      ratings: { pay: 3, treatment: 5, management: 4, conditions: 4 }, visa: 'not_applicable',
      title: 'Work for accommodation, fair deal', period: 'May 2026',
      body: 'Cleaned dorms in exchange for a bed. Hours asked matched what was agreed (about 20 per week) and staff treated volunteers as part of the team. Just know that work-for-bed means no wages, so budget accordingly.',
    },
  ] as const;

  const allUsers = users;
  for (const s of samples) {
    const overall =
      Math.round(((s.ratings.pay + s.ratings.treatment + s.ratings.management + s.ratings.conditions) / 4) * 10) / 10;
    await Review.create({
      businessId: businesses[s.biz]._id,
      userId: allUsers[s.user]._id,
      employmentType: s.type,
      workedPeriod: s.period,
      ratings: s.ratings,
      overall,
      visaExtension: s.visa,
      trialPaid: 'trialPaid' in s ? (s as { trialPaid?: boolean }).trialPaid : undefined,
      title: s.title,
      body: s.body,
      isAnonymous: s.anon,
      acceptedGuidelinesAt: now,
    });
  }

  for (const b of businesses) await recomputeBusinessStats(b._id);

  console.log(`Seeded ${businesses.length} businesses, ${samples.length} reviews.`);
  console.log('Demo users: sofia@example.com etc. / password123');
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
