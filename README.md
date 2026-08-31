# stefano-portfolio

A scroll-driven portfolio for Stefano, web designer and developer. Three
languages, a WebGL hero, and a real backend.

The visual direction is recorded in [DESIGN.md](DESIGN.md) and the product
context in [PRODUCT.md](PRODUCT.md). Read those before changing anything
visual: they carry decisions that are expensive to rediscover, including
several that were reversed after being measured.

## Stack

Next.js 16 (App Router) · TypeScript strict · Tailwind v4 · GSAP + ScrollTrigger
· Lenis · React Three Fiber · Drizzle + Neon Postgres · Zod · Resend · Upstash

## Running it

```bash
npm install
cp .env.example .env.local
npm run dev
```

The site renders without any environment variables. The parts that need them
fail gracefully rather than taking the page down:

| Variable | Needed for | Without it |
| --- | --- | --- |
| `DATABASE_URL` | contact form, projects, admin | form returns a server error |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | enquiry email | submission is stored, not emailed |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | rate limiting | in-memory limiter in dev; **the build refuses to start in production** |
| `ADMIN_SESSION_SECRET` | admin session, contact time-trap | contact form and `/admin` reject everything |
| `ADMIN_PASSWORD_HASH` | admin login | `npm run hash-password -- "your password"` |
| `IP_HASH_SALT` | salted visitor hashing | hashes are skipped |

## Scripts

```bash
npm run typecheck    # tsc --noEmit
npm run lint
npm run build
npm run db:generate  # drizzle-kit migrations
npm run db:seed      # reads content/projects.json
npm run hash-password -- "your password"
```

## Routes

`/it`, `/en`, `/al` are the three locales. Albanian is served at `/al` because
visitors recognise it, while the language tag stays `sq` throughout: `al` is a
country code, `sq` is the language. Anything emitting a language reads the map
in `lib/i18n/config.ts` rather than the URL segment.

`/[locale]/admin` lists contact submissions behind a signed cookie.
`/api/contact`, `/api/projects`, `/api/events` are the route handlers.

## What is deliberately missing

**There is no work section and no case study.** No real projects have been
supplied, and the site does not state a client, outcome, metric or date it
cannot support. They are absent rather than stubbed with plausible fiction. Add
them to `lib/sections.ts` when the content exists; `content/projects.example.json`
shows the shape and `npm run db:seed` refuses to run on invented data.

## Fonts

Archivo and Martian Mono are vendored in `app/fonts/`. See
[app/fonts/README.md](app/fonts/README.md) for attribution and licensing.
