<p align="center">
  <img src="public/images/logo.png" alt="Saif Canada Auto" width="220" />
</p>

# Saif Canada Auto — Automotive Dealership Platform

Production-ready, AI-indexable automotive dealership website and protected admin panel built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Firebase** (`Firestore`, `Firebase Auth`, `Firebase Storage`) for **Saif Canada Auto (Saif Canada Auto Sales Ltd.)** in Surrey, BC.

## Dealership Profile & BC Compliance
- **Business Name:** Saif Canada Auto (Saif Canada Auto Sales Ltd.)
- **Canonical URL:** `https://saifcanadaauto.com`
- **Address:** 12361 Industrial Rd, Surrey, BC V3V 3S4, Canada
- **Phone:** +1 (778) 892-2660
- **Hours:** Monday–Friday 9:00 AM – 6:00 PM | Saturday: Closed | Sunday: By Appointment
- **Service Areas:** Surrey, Delta, Langley, Richmond, Burnaby, Vancouver, and the Lower Mainland, BC
- **BC VSA Compliance:** Configurable `DEALER_LICENSE_NUMBER` (`NEXT_PUBLIC_DEALER_LICENSE_NUMBER`) rendered in the global footer, Vehicle Detail Pages, JSON-LD, `/llms.txt`, and `/api/inventory.json`, alongside BC pricing disclosures and CarFax report slots.

## AI & Search Discovery Architecture
- **100% SSR HTML-First Delivery:** `/`, `/inventory`, and `/inventory/[slug]` render complete vehicle specifications, pricing, VIN, description, and dealership metadata directly in the server HTML payload.
- **Dynamic JSON-LD Schema:**
  - Global `AutoDealer` schema in `src/app/layout.tsx`
  - Live Firestore-backed `Schema.org/Vehicle` + `Offer` + `Brand` + `QuantitativeValue` (`KMT`) + `AutoDealer` seller on every VDP
  - `BreadcrumbList` & `ItemList` schemas across inventory routes
- **Permanent SEO Slugs:** `/inventory/[year]-[make]-[model]-[trim]-[stock]` with automatic `301` redirect support if a slug is regenerated.
- **Live Crawler Routes & Feeds:**
  - `/robots.txt` — explicitly allows `Googlebot`, `Bingbot`, `GPTBot`, `OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`; disallows `/admin` and `/api/admin/*`
  - `/sitemap.xml` — dynamic XML sitemap of core routes and active Firestore VDPs
  - `/llms.txt` — live Markdown summary of dealership NAP, hours, compliance, and current `InStock` inventory
  - `/api/inventory.json` — clean public JSON feed of active inventory

## Local Development with Firebase Emulator Suite

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the Firebase Local Emulator Suite (Auth, Firestore, Storage):
   ```bash
   npm run emulators
   ```
3. In a second terminal, seed the local emulator with an admin user and sample vehicles:
   ```bash
   FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 npm run seed:emulator
   ```
4. Start Next.js:
   ```bash
   npm run dev
   ```
5. Sign in to `/admin` using the seeded emulator admin credentials:
   - **Email:** `admin@saifcanadaauto.com`
   - **Password:** `SaifAdmin2026!`
6. Run the automated live verification gate:
   ```bash
   npm run verify:live
   ```

## Deploying to Vercel (`https://saifcanadaauto.com`)

1. Push this repository to GitHub (or deploy directly with `vercel login && vercel --prod`).
2. Add the required environment variables in **Vercel -> Project -> Settings -> Environment Variables** (see `.env.local.example`), setting:
   - `NEXT_PUBLIC_SITE_URL=https://saifcanadaauto.com`
   - `NEXT_PUBLIC_USE_FIREBASE_EMULATORS=false`
   - Your production Firebase Web SDK + Admin SDK credentials, BC VSA `NEXT_PUBLIC_DEALER_LICENSE_NUMBER`, and `ADMIN_ALLOWED_EMAILS`
   - Do **not** set `FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST`, or `FIREBASE_STORAGE_EMULATOR_HOST` in Vercel.
3. Attach `saifcanadaauto.com` (and redirect `www.saifcanadaauto.com` -> `saifcanadaauto.com`) under **Vercel -> Project -> Settings -> Domains**, and add `saifcanadaauto.com` to **Firebase Console -> Authentication -> Settings -> Authorized domains**.
4. Deploy Firestore & Storage rules to your production Firebase project:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
