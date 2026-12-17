# PS360 Consulting — ps360.in

Marketing site for PS360 Consulting, a customer experience & customer success
consulting firm. Built with Next.js (App Router, static export), TypeScript,
and Tailwind CSS; deployed on Netlify; optimized for SEO and lead generation.

## Stack

- **Next.js 16** (App Router, `output: "export"` static export)
- **TypeScript** + **Tailwind CSS v4**
- **Netlify** hosting + **Netlify Forms** for lead capture
- **gray-matter + marked** for the file-based markdown blog
- **lucide-react** for icons
- **GA4** analytics (ID configured in `src/lib/site-config.ts`)

## Weekly content publishing

The blog is file-based: drop a markdown file into `content/blog/`, push, and
Netlify deploys it — the post automatically appears on `/blog`, in
`sitemap.xml`, and in the RSS feed at `/feed.xml`. **See
[CONTENT-PLAYBOOK.md](./CONTENT-PLAYBOOK.md)** for the post template, writing
guidelines, and a ready-to-assign 12-week topic calendar.

## SEO features

- Per-page metadata (titles, descriptions, canonicals, Open Graph/Twitter)
- Generated `sitemap.xml`, `robots.txt`, and RSS feed covering every page
- JSON-LD structured data: `ProfessionalService`, `Service`, `BlogPosting`,
  `FAQPage`, `BreadcrumbList`
- Generated Open Graph image and favicons
- Every route statically prerendered

## Lead-generation features

- **Post-Sales Health Diagnostic** (`/diagnostic`) — an interactive 15-question
  assessment that scores five post-sales pillars, captures the prospect's top
  2–3 pain points, and submits everything (score, band, pillar breakdown,
  pain points, contact details) via Netlify Forms (form `diagnostic`)
- **Contact form** (on `/contact` and every service page) via Netlify Forms,
  with client-side validation and a honeypot field — submissions appear in
  the Netlify dashboard (Forms → `contact`); enable email notifications
  there
- **"Notify me when we publish" signup** in the footer (Netlify form
  `newsletter`) — collects addresses into the Netlify Forms dashboard only.
  Nothing is sent automatically: no welcome email, no scheduled send, no
  unsubscribe flow, and the copy is deliberately worded to promise only
  what that supports. Before doing any actual sending, connect a real
  email provider (Mailchimp, ConvertKit, Beehiiv, or a Resend audience)
  so opt-in and unsubscribe are handled properly.
- **Click-to-call / WhatsApp** floating buttons — hidden until real numbers
  are added in `src/lib/site-config.ts`
- Case studies and consultation CTAs throughout

## Diagnostic email flow

`netlify/functions/submission-created.mjs` runs on every verified form
submission. For the `diagnostic` form it sends two emails through Resend:

1. **To the prospect** — their full results: score, band summary, pillar
   breakdown, and the pain points they flagged (replying reaches
   `hello@ps360.in`)
2. **To PS360** — a lead alert with all of the above plus company/stage,
   with reply-to set to the lead's address

Setup (Netlify → Site configuration → Environment variables):

- `RESEND_API_KEY` — required. Also verify the `ps360.in` domain in Resend
  (Domains → Add domain), otherwise Resend refuses to send to arbitrary
  recipients
- `RESEND_FROM` — optional, defaults to `PS360 Consulting <hello@ps360.in>`
- `LEAD_NOTIFICATION_EMAIL` — optional, defaults to `hello@ps360.in`

If `RESEND_API_KEY` is unset the function no-ops safely — submissions are
always stored in the Netlify Forms dashboard regardless. The `contact` and
`newsletter` forms are not handled by the function; enable Netlify's
built-in form notifications for those.

## Spam protection

All three forms (`contact`, `newsletter`, `diagnostic`) carry a honeypot
field and, once keys are configured, a **reCAPTCHA 2 checkbox** verified by
Netlify.

Because the forms submit through `fetch` rather than a native browser POST,
the widget is rendered by `src/lib/recaptcha.tsx` and the resulting token is
sent as `g-recaptcha-response` in the request body. Netlify verifies it
server-side and rejects the submission if it is missing or invalid.

Setup — create a **reCAPTCHA v2 "I'm not a robot" checkbox** key pair at
<https://www.google.com/recaptcha/admin> (add `ps360.in` and any deploy
preview domains), then set three variables in
**Netlify → Site configuration → Environment variables**:

- `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` — the site key, read at build time to
  render the widget
- `SITE_RECAPTCHA_KEY` — the same site key, read by Netlify
- `SITE_RECAPTCHA_SECRET` — the secret key, used by Netlify to verify tokens

All three are needed together, and a redeploy is required for the build-time
one to take effect. **If `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` is unset the
captcha is switched off everywhere**: no widget renders, no
`data-netlify-recaptcha` attribute reaches the deployed HTML, and the forms
behave exactly as they did before, protected by the honeypot alone. That
means the keys can be added or removed without breaking lead capture.

The footer newsletter signup appears on every page, so its widget only loads
once someone focuses the email field.

### A note on Netlify's spam filter

Separately from the captcha, Netlify runs every submission through Akismet.
Anything it flags lands in **Forms → Spam** instead of Verified, and a
flagged submission sends **no notification email** and does **not** trigger
`submission-created`. Throwaway test submissions ("test", repeated identical
messages from one IP) are routinely flagged this way, so a test that appears
to vanish is usually sitting in the Spam tab rather than evidence of a
broken form.

## Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to ./out
npm run lint
```

Note: form submissions only work on Netlify (the dev server has no Forms
backend, so local submissions will show the error state).

## Deployment (Netlify)

`netlify.toml` is already configured (`npm run build`, publish `out/`).
Connect the repo in Netlify and set environment variables:

- `NEXT_PUBLIC_SITE_URL` — `https://ps360.in`
- `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `SITE_RECAPTCHA_KEY`,
  `SITE_RECAPTCHA_SECRET` — see [Spam protection](#spam-protection)
- `RESEND_API_KEY` — see [Diagnostic email flow](#diagnostic-email-flow)

After the first deploy, check **Netlify → Forms** and confirm the `contact`
and `newsletter` forms were detected, then add email notifications to
`hello@ps360.in`.

## Configuration

Business details (name, email, LinkedIn, GA4 ID, nav, headline
stats) live in `src/lib/site-config.ts`. Services, case studies, FAQs, and
testimonials live in `src/lib/*-data.ts`. Testimonials and case studies are
anonymized placeholders — swap in named quotes/results once client approval
to publish is in place (marked with `TODO`).
