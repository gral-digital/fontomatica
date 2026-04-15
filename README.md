<p align="center">
  <img src="./public/logo.png#gh-dark-mode-only" alt="Fontomatica" width="420" />
  <img src="./public/logo-dark.png#gh-light-mode-only" alt="Fontomatica" width="420" />
</p>

<p align="center">
  <strong>Type your brand. Get fonts that fit.</strong>
</p>

<p align="center">
  Fontomatica is a font-pairing recommender. Describe your brand — moods, contradictions, anything — and it returns curated Google Fonts pairings with live previews, editable sample text, and copyable CSS.
</p>

<p align="center">
  <a href="https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/fontomatica">
    <img src="https://vercel.com/button" alt="Deploy with Vercel" />
  </a>
</p>

---

## How it works

1. You type brand keywords like `medieval + futuristic` or `luxury wellness`.
2. The app sends them to an LLM through [Vercel AI Gateway](https://vercel.com/docs/ai-gateway), along with a curated catalog of ~200 Google Fonts tagged by mood.
3. The model picks 4–6 pairings from the catalog. The server validates every font name and role before returning anything — no hallucinated fonts.
4. Each pairing is rendered live in the browser with the actual Google Font loaded on demand, a one-line rationale, editable sample text, and a copy-CSS button.

## Bring Your Own Key

Fontomatica is BYOK. There is no shared backend key. You grab a free Vercel AI Gateway key at [vercel.com/dashboard/ai-gateway](https://vercel.com/dashboard/ai-gateway) (Vercel includes /month of free credits on every team), paste it into the app, and it is stored only in your browser's `localStorage`. The key travels with your request to the server and is never persisted.

If you fork and host this yourself, you are not paying for anyone else's tokens. Users bring their own.

## Local development

```bash
git clone https://github.com/YOUR_USERNAME/fontomatica
cd fontomatica
pnpm install
pnpm dev
```

Open [localhost:3000](http://localhost:3000), click **Add key**, paste your Vercel AI Gateway key, and start pairing.

## Tech stack

- Next.js 16 (App Router, Turbopack)
- React 19
- AI SDK v6 + `@ai-sdk/gateway`
- Tailwind CSS v4 + shadcn/ui
- TypeScript strict

## Project structure

```
app/
  api/suggest/route.ts    POST /api/suggest — BYOK gateway call
  page.tsx                 home screen
lib/
  fonts-catalog.ts         curated catalog (~200 families, mood-tagged)
  ai.ts                    Zod schemas, system prompt, pairing resolver
  font-loader.ts           dynamic Google Fonts <link> injector
  key-storage.ts           localStorage-backed key hook
components/
  key-dialog.tsx           BYOK key entry dialog
  pairing-card.tsx         live preview + copy CSS
  ui/                      shadcn primitives
```

## Contributing

Pull requests welcome — especially new fonts for the catalog. See [CONTRIBUTING.md](./CONTRIBUTING.md) for the entry shape and PR checklist.

## License

[MIT](./LICENSE)
