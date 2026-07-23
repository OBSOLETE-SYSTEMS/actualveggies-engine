# Actual Veggies — Content Engine

A single-file content-strategy engine built by **OBSOLETE** for **Actual Veggies**
(frozen whole-vegetable burgers, super fries + tots, and veggie dino nuggets).

Live week: **July 20–26, 2026**.

## What's here
- `index.html` — the whole engine (React 18 UMD + Babel Standalone, no build step).
- `api/studio.js` — The Strategist (streaming chat), Claude.
- `api/panel.js` — the Buyer Panel (4-persona focus group), Claude.

## Deploy (Vercel)
1. Import this **public** repo into Vercel (Hobby blocks private-repo deploys).
2. Set one Environment Variable: **`ANTHROPIC_API_KEY`**.
   - Optional overrides: `STUDIO_MODEL`, `PANEL_MODEL` (default `claude-sonnet-5`).
3. Deploy, then attach the subdomain (e.g. `actualveggies.obsoleteai.co`) via
   Squarespace DNS → Vercel (CNAME to the Vercel target).

The Studio + Buyer Panel run the moment the key is set; until then the engine
falls back to a modeled read automatically, so the page always works.

## Rules
- Keep this repo **clean** — `index.html` + `api/` only. No strategy docs, no keys.
- Keys live in Vercel env vars, never in the repo (this repo is public).
