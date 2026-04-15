# Contributing to Fontomatica

Thanks for your interest in contributing. This document covers how to run the project locally, how the code is organized, and what we expect in a pull request.

## Running locally

```bash
git clone https://github.com/YOUR_USERNAME/fontomatica.git
cd fontomatica
pnpm install
pnpm dev
```

Open http://localhost:3000 and paste your [Vercel AI Gateway](https://vercel.com/dashboard/ai-gateway) key in the UI. The key is stored in `localStorage` and sent with each request.

## Project structure

```
app/                 Next.js App Router routes and layouts
  api/               Route handlers (AI Gateway proxy endpoints)
components/          React components, including shadcn/ui primitives
lib/                 Shared utilities
  fonts-catalog.ts   Curated catalog of Google Fonts with mood tags
public/              Static assets
```

The font catalog in `lib/fonts-catalog.ts` is the heart of the app. The LLM is constrained to picking from this list, so adding well-tagged fonts is one of the highest-impact ways to contribute.

## Adding fonts to the catalog

Each entry in `lib/fonts-catalog.ts` has the following shape:

- `family` — the exact Google Fonts family name, e.g. `"IBM Plex Sans"`. This must match the name on fonts.google.com so the loader works.
- `category` — one of `serif`, `sans-serif`, `display`, `monospace`, `handwriting`.
- `moods` — 2 to 5 short mood or era tags, e.g. `["editorial", "warm", "classical"]`. Keep tags lowercase and reuse existing tags where you can.
- `weights` — array of available weight numbers, e.g. `[400, 500, 700]`. Only list weights that are actually available on Google Fonts.
- `pairsAs` — which roles this font works well in: any subset of `["heading", "body", "display", "mono"]`. A font can pair as more than one role.

Before adding a font:

1. Confirm it is available on Google Fonts.
2. Check that the `family` string matches exactly (case and spacing).
3. Test it locally with at least one keyword input that should surface it.

## Testing locally

There is no automated E2E suite yet. Before sending a PR, manually test with at least three different keyword inputs that exercise different parts of the catalog (for example: `medieval + futuristic`, `calm editorial warm`, `playful technical`). Confirm the live previews render correctly.

## Code style

- TypeScript, strict mode. Fix type errors rather than casting around them.
- Tailwind CSS v4 for styling. Prefer utility classes over custom CSS.
- shadcn/ui for UI primitives. Compose rather than forking components.
- Keep server and client code clearly separated. API routes go under `app/api/`.

## Pull request checklist

Before opening a PR:

- [ ] `pnpm exec tsc --noEmit` passes with no errors
- [ ] `pnpm lint` passes
- [ ] Tested locally with at least 3 different keyword inputs
- [ ] New font entries (if any) have accurate `family`, `category`, `moods`, `weights`, and `pairsAs`
- [ ] No secrets or API keys committed

Thanks for contributing.
