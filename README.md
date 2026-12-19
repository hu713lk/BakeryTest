# Crumb Notes

A scroll-driven portfolio for a home cook. Scrolling runs a Sunday-morning clock from 5:30 to
8:30: the street lightens and the kitchen window fills with cakes. Below it, a gallery of dishes
with a photo, the recipe used, and your advice. Static site (Vite, vanilla JS, Lenis). No backend.

"Crumb Notes" is a stand-in name, and the three dishes are marked example entries.

## Run it

    npm install
    npm run dev

## Add a dish

    npm run add

It asks for the name, photo path, recipe source, link, recipe and advice, copies the photo into
`public/dishes/` and writes the entry to `src/dishes.json`. You can also edit that file by hand:
each entry has `title`, `date`, `image`, `source`, `sourceUrl`, `recipe`, `advice`. Blank lines in
`recipe` and `advice` make new paragraphs. Resize photos to about 1200px wide first.

## Deploy to Cloudflare

**Pages from Git** (easiest): push to GitHub, then Cloudflare dashboard > Workers & Pages >
Create > Pages > Connect to Git. Build command `npm run build`, output directory `dist`.
Every `git push` after that redeploys the site.

**Direct from your machine:** `npm run build`, `npx wrangler login`, `npx wrangler deploy`.

## Rename it

Search for `Crumb Notes` and `crumbnotes.example` in `index.html`, `src/scene.js` and
`src/content.js`.
