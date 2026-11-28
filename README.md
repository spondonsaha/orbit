# Orbit Craft

Premium, editorial real-estate marketing site for Dhaka, Bangladesh. Built with Next.js 15 (App
Router), React 19, TypeScript (strict), Tailwind CSS, Prisma/PostgreSQL, Auth.js-style signed JWT
sessions, Zod + React Hook Form, Nodemailer, Framer Motion, Vitest and Playwright.

## Local setup

Requirements: Node 20.9+ and PostgreSQL 15+.

```bash
cp .env.example .env
npm install
npm run db:generate
npm run db:migrate      # or: npm run db:deploy in CI/production
npm run db:seed
npm run dev
```

Open `http://localhost:3000`. Admin: `http://localhost:3000/admin/login` using `ADMIN_EMAIL` and
`ADMIN_PASSWORD` from `.env`.

Useful commands:

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | TypeScript strict check |
| `npm run lint` | ESLint (zero warnings allowed) |
| `npm run format:check` | Prettier check |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright booking smoke test (needs a running, seeded app) |
| `npm run analyze` | Build with `@next/bundle-analyzer` |
| `npm run db:seed` | Idempotent seed of projects, hourly slots and admin user |

The build deliberately falls back to the bundled project copy when PostgreSQL is not reachable, so
`npm run build` also works without a database. In production, run `npm run db:deploy` and `npm run
db:seed` before/after deploy; admin edits call `revalidateTag("projects")` and `revalidatePath` so
pages and the sitemap refresh immediately.

## Environment variables

See `.env.example` for the full list. Important groups:

- **Core:** `DATABASE_URL` (Neon pooled connection for the app), `DIRECT_URL` (Neon direct connection
  for Prisma migrations), `SITE_URL` (set to the real HTTPS origin).
- **Local fallbacks:** `ENABLE_LOCAL_FALLBACKS` defaults to false. Keep it false on Vercel; the
  read-only serverless filesystem must not be used as an appointment store. Enable it only for local
  `next start` verification without PostgreSQL.
- **Admin:** `AUTH_SECRET` (long random value), `ADMIN_EMAIL`, `ADMIN_PASSWORD`. Rotate the seeded
  password with `SEED_RESET_ADMIN=true npm run db:seed` once, then unset the flag.
- **Email:** `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`,
  `ADMIN_NOTIFICATION_EMAIL`. If SMTP is unset, requests are still stored and admin notified in logs
  only — configure SMTP before launch.
- **Local SEO / NAP:** `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_CONTACT_EMAIL`,
  `NEXT_PUBLIC_CONTACT_ADDRESS`, `NEXT_PUBLIC_GOOGLE_BUSINESS_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`,
  `NEXT_PUBLIC_MESSENGER_URL`.
- **Optional:** `NEXT_PUBLIC_HERO_VIDEO_URL` (CDP video URL), `NEXT_PUBLIC_ENABLE_MAP=true` plus
  `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_GTM_ID`, `LOG_LEVEL`.

Never expose `DATABASE_URL`, `AUTH_SECRET`, SMTP credentials or admin credentials to the client.

## Deployment

### Vercel + Neon

1. Create a Neon project. Copy both connection strings from the Neon dashboard:
   - `DATABASE_URL`: the **pooled** string (host includes `-pooler`), used by Vercel at runtime. Add
     `?sslmode=require` if Neon does not include it.
   - `DIRECT_URL`: the **direct** string (host does not include `-pooler`), used by Prisma migrations.
2. Push this repository to GitHub and import it into Vercel with the Next.js preset.
3. Add all variables from `.env.example` in Vercel. At minimum set `DATABASE_URL`, `DIRECT_URL`,
   `SITE_URL`, `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, SMTP settings, and the real
   NAP/chat values. Leave `ENABLE_LOCAL_FALLBACKS` unset or `false`.
4. Run migrations and seed once against Neon from a trusted machine:

   ```bash
   vercel env pull .env.production.local
   npm run db:deploy
   npm run db:seed
   ```

   `db:deploy` uses `DIRECT_URL`; the running app uses `DATABASE_URL`. Alternatively run the same two
   commands locally after exporting both Neon URLs.
5. Deploy. ISR is set to 3600 seconds; admin edits revalidate immediately. Public pages use the
   bundled project copy only when Neon is temporarily unreachable; appointment writes require Neon
   on Vercel so requests are never written to an ephemeral filesystem.

### Docker

```bash
cp .env.example .env   # set DATABASE_URL host to postgres for local compose, or rely on compose override
docker compose up --build
```

`docker-compose.yml` starts PostgreSQL 15, applies migrations, seeds idempotently, then serves the
standalone Next.js build on port 3000.

## Swapping assets

- **Logo:** replace `public/images/orbit-craft-logo.jpeg` (the supplied logo is already in place).
- **Hero poster/video:** replace `public/images/hero-poster.avif` and
  `public/video/orbit-craft-hero.mp4`, or set `NEXT_PUBLIC_HERO_VIDEO_URL`. The loaded MP4 is an 8s,
  720px wide, muted H.264 loop served with immutable caching; the poster is the LCP element, so keep
  it compressed and correctly cropped. Video is skipped on small screens, reduced-motion and
  Save-Data connections.
- **Project imagery:** replace the JPEGs in `public/images/projects/`. Slugs and copy live in
  `lib/site-data.ts` and are seeded into PostgreSQL; edit them in `/admin/projects` afterwards.
- **Photo gallery:** `img1.jpg`–`img4.jpg` and the Pexels JPEG in `public/images/` are rendered by
  `components/sections/PhotoGallery.tsx` on the home and about pages.
- **Favicons/icons:** replace `app/icon.png`, `app/apple-icon.png` and files in `public/icons/`.
- **SMTP:** fill in the SMTP variables; the form still validates and stores requests without them.

## SEO launch checklist

- Verify the production origin in Google Search Console and set `SITE_URL` to it.
- Submit `https://your-domain/sitemap.xml`; confirm `robots.txt` allows CSS/JS and blocks only
  `/admin` and `/api`.
- Test structured data with the Rich Results Test (Organization, RealEstateAgent, Residence,
  BreadcrumbList, ContactPage).
- Replace placeholder NAP details and connect the Google Business Profile URL.
- Check each page has one `<h1>`, unique title (50–60 chars), description (140–160 chars) and a
  self-referencing canonical, including `/projects` and `/appointment`.
- Run Lighthouse on mobile: LCP < 2.5s, INP < 200ms, CLS < 0.1, 95+ in all categories.
- Confirm analytics only loads after explicit consent.

## Assumptions

- Real client NAP, developer names for non-Rupkotha projects and final photography were not supplied;
  placeholders are used and are configurable/editable in admin or env.
- `Orbit Craft` is used as the developer for Green Park, Royal Crown and Capital Tower until the real
  developer is confirmed. Rupkotha uses the supplied "Sako Landmark Ltd." line.
- Slot capacity defaults to three requests per hour; adjust in `/admin/schedule`.
- Appointment confirmation is manual: submitting creates a `PENDING` request; staff confirm by phone.
- Auth uses a signed HS256 JWT in an httpOnly cookie instead of the NextAuth beta, as permitted.
- Rate limiting is in-memory per instance (5/hour/IP). For multi-instance deployments, replace the
  store with a shared Redis/DB implementation.
- imagery is conceptual; the required disclaimer appears in the footer.
