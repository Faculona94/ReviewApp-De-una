# FairShift

Glassdoor-style reviews for backpacker, casual and hospitality jobs. Workers review workplaces
(pay fairness, treatment, management, conditions, visa-extension eligibility); businesses can
claim their profile and dispute reviews; everything is browsable on a map.

## Stack

- **Client:** React 18 + TypeScript + Vite + Tailwind CSS v4 + Leaflet (OpenStreetMap)
- **Server:** Node + Express + TypeScript + Mongoose (MongoDB) + Zod + JWT
- **Cost:** $0 — Vercel free (client) + Render free (API) + MongoDB Atlas free (DB) + OSM tiles

## Local development

Requirements: Node 18+, a MongoDB (local or an Atlas free cluster).

```bash
# API
cd server
cp .env.example .env        # edit MONGODB_URI if needed
npm install
npm run seed                # demo data + admin user (WIPES the db)
npm run dev                 # http://localhost:4000

# Client (another terminal)
cd client
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

Seeded logins (password `password123`): `admin@fairshift.app` (admin/moderation),
`sofia@example.com` (regular user).

## Features

- Email/password auth (JWT)
- Search workplaces by name/city/category; add missing workplaces (with map pin + free geocoding)
- Reviews with 4 category ratings, employment type, paid/unpaid trial flag, and
  "counts for visa extension" (88-days style) signal
- Anonymous posting (name hidden publicly, account linked internally for moderation)
- Report/dispute flow: any user can report; a **claimed** business's report hides the review
  immediately pending moderation; 3+ reports auto-hide
- Business claiming with manual verification (free for now — swap in Stripe later)
- Admin panel: decide reports (uphold/dismiss) and claims (approve/reject)
- Interactive map with pins loading by viewport
- Legal pages: Terms, Privacy, Review Guidelines (defamation-risk mitigations baked in)

## Defamation-risk mitigations built in

1. Terms make authors solely responsible + indemnity; platform framed as host of user opinions.
2. Mandatory Review Guidelines acceptance on every review (timestamp stored).
3. Guidelines ban crime accusations, naming private individuals, second-hand stories.
4. Content filter blocks emails/phones/links in reviews.
5. Notice-and-takedown: owner disputes hide reviews while investigated; audit trail kept.
6. Anonymity is display-only; authorship retained internally for legal compliance.
7. Disclaimers on business pages and footer ("opinions, not verified facts").

> The legal texts are templates, not legal advice — have a local lawyer review them before launch,
> especially for your operating jurisdiction (e.g. Australia's defamation law has specific
> notice-and-takedown expectations).

## Deploy (free)

See [DEPLOY.md](./DEPLOY.md).
