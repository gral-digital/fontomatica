import { NextRequest } from 'next/server';
import { generateObject, APICallError } from 'ai';
import {
  createGateway,
  GatewayAuthenticationError,
  GatewayRateLimitError,
} from '@ai-sdk/gateway';
import {
  SuggestRequestSchema,
  PairingsResponseSchema,
  SYSTEM_PROMPT,
  resolvePairing,
  DEFAULT_MODEL,
  type ResolvedPairing,
} from '@/lib/ai';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError(400, 'Invalid JSON body.');
  }

  const parsed = SuggestRequestSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(400, 'Invalid request: ' + parsed.error.issues.map((i) => i.message).join(', '));
  }

  const { keywords, apiKey, model } = parsed.data;

  const provider = createGateway({ apiKey });

  try {
    const { object } = await generateObject({
      model: provider(model || DEFAULT_MODEL),
      schema: PairingsResponseSchema,
      system: SYSTEM_PROMPT,
      prompt: `Brand keywords: ${keywords}\n\nReturn 4-6 distinct font pairings.`,
      temperature: 0.8,
    });

    const resolved = object.pairings
      .map(resolvePairing)
      .filter((p): p is ResolvedPairing => p !== null);

    if (resolved.length === 0) {
      return jsonError(502, 'Model returned only invalid pairings. Try again.');
    }

    return Response.json({ pairings: resolved });
  } catch (err) {
    if (matchesError(err, GatewayAuthenticationError.isInstance) || isAuthErrorMessage(err)) {
      return jsonError(
        401,
        'Invalid AI Gateway API key. Get one at https://vercel.com/dashboard/ai-gateway.',
      );
    }
    if (matchesError(err, GatewayRateLimitError.isInstance)) {
      return jsonError(429, 'Rate limited. Wait a moment and try again.');
    }
    if (APICallError.isInstance(err)) {
      const status = err.statusCode ?? 502;
      if (status === 401 || status === 403) return jsonError(401, 'Invalid AI Gateway API key.');
      if (status === 429) return jsonError(429, 'Rate limited. Try again shortly.');
      if (status === 402) return jsonError(402, 'Out of AI Gateway credits.');
      return jsonError(status, err.message || 'Upstream model error.');
    }
    return jsonError(500, err instanceof Error ? err.message : 'Unknown error.');
  }
}

function matchesError(err: unknown, predicate: (e: unknown) => boolean): boolean {
  let current: unknown = err;
  for (let i = 0; i < 5 && current; i++) {
    if (predicate(current)) return true;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}

function isAuthErrorMessage(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  return /unauthenticated-ai-gateway|AI Gateway authentication failed|Unauthenticated request to AI Gateway/i.test(
    err.message,
  );
}

function jsonError(status: number, message: string) {
  return Response.json({ error: message }, { status });
}
