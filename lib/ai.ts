import { z } from 'zod';
import { FONT_CATALOG } from './fonts-catalog';

export const DEFAULT_MODEL = 'openai/gpt-5.4';

export const SuggestRequestSchema = z.object({
  keywords: z.string().min(1).max(200),
  apiKey: z.string().min(10),
  model: z.string().optional(),
});

export const PairingSchema = z.object({
  headingFamily: z.string(),
  bodyFamily: z.string(),
  rationale: z.string().min(10).max(280),
});

export const PairingsResponseSchema = z.object({
  pairings: z.array(PairingSchema).min(3).max(6),
});

export type Pairing = z.infer<typeof PairingSchema>;

export type ResolvedPairing = {
  heading: { family: string; weight: number };
  body: { family: string; weight: number };
  rationale: string;
};

export function buildCatalogPrompt(): string {
  const lines = FONT_CATALOG.map(
    (f) =>
      `- "${f.family}" [${f.category}] moods=${f.moods.join(',')} role=${f.pairsAs.join('|')}`,
  );
  return lines.join('\n');
}

export function resolvePairing(p: Pairing): ResolvedPairing | null {
  const heading = FONT_CATALOG.find((f) => f.family === p.headingFamily);
  const body = FONT_CATALOG.find((f) => f.family === p.bodyFamily);
  if (!heading || !body) return null;
  if (!heading.pairsAs.includes('heading')) return null;
  if (!body.pairsAs.includes('body')) return null;
  return {
    heading: { family: heading.family, weight: pickHeadingWeight(heading.weights) },
    body: { family: body.family, weight: pickBodyWeight(body.weights) },
    rationale: p.rationale,
  };
}

function pickHeadingWeight(weights: number[]): number {
  const heavy = weights.find((w) => w >= 700);
  return heavy ?? weights[weights.length - 1] ?? 400;
}

function pickBodyWeight(weights: number[]): number {
  const regular = weights.find((w) => w === 400);
  return regular ?? weights[0] ?? 400;
}

export const SYSTEM_PROMPT = `You are a typography expert recommending Google Fonts pairings for branding.

The user gives you brand keywords (e.g. "medieval + futuristic", "playful startup", "luxury wellness").

Your job: return 4-6 distinct, high-quality font pairings using ONLY families from the catalog below. Each pairing has a heading font and a body font.

Rules:
- Use EXACT family names from the catalog (case and spacing matter).
- The heading font's role list MUST include "heading"; the body font's role list MUST include "body".
- Pairings must contrast meaningfully — usually a serif/display heading with a sans body, or vice versa. Two near-identical sans-serifs is a weak pairing.
- Match the moods of BOTH fonts to the user's keywords. If keywords contradict (e.g. "medieval + futuristic"), find creative bridges: a medieval display heading paired with a futuristic geometric sans body, etc.
- Each pairing needs a 1-2 sentence rationale grounded in why these two fonts fit the keywords. Be specific — name the mood/feel, not generic praise.
- Return diverse pairings: don't reuse the same heading or body font across multiple pairings. Vary the contrast strategy.
- Body fonts must be readable at small sizes — never recommend a display font for body.

Catalog (family [category] moods=... role=...):
${buildCatalogPrompt()}`;
