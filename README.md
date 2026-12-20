# Argyle Fencing Contractors — website

Live: https://argyle-fencing.vercel.app (Vercel project `argyle-fencing`).
Pushes to `main` deploy to production automatically.

## Editing
- Pages are plain HTML files (e.g. `index.html`, `services/fencing.html`,
  `shop.html`). Edit text directly and push.
- Styles: `assets/site.css` (recovered compiled stylesheet).
- Behaviour: `assets/site.js` (mobile menu, enquiry forms, basket, checkout).
- Photos: `photos/`, brand assets: `brand/`.
- Email endpoints: `api/enquiry.js`, `api/order.js` (Resend; env vars in Vercel).

## Recovery note (20 Dec 2026)
The original Next.js source was in the suspended GitHub account
`charliebrock2004/brian-argyle` and Vercel git deployments expose no source
tree, so this repo was reconstructed from the live production deployment
`dpl_GJP1n7xZNarUZ8YLmwsahsKys72e`: all page content, photos, brand assets and
the compiled stylesheet were recovered exactly; form/basket/checkout
behaviour was reimplemented in vanilla JS with Resend email endpoints using
the existing Vercel env vars. The old `/admin` order dashboard, database and
Stripe webhook were not reconstructed (their env vars remain in Vercel).
Shop listings are the same example listings as the live site (price on
request, cash order request by email).
