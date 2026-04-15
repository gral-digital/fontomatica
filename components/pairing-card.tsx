"use client";

import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { loadFonts } from "@/lib/font-loader";
import { toast } from "sonner";
import { Copy, Check } from "lucide-react";
import type { ResolvedPairing } from "@/lib/ai";

const DEFAULT_HEADING = "The quick brown fox";
const DEFAULT_BODY =
  "Typography establishes voice before a single word is read. The right pairing carries tone, rhythm, and authority — wrong ones quietly undermine everything else.";

type Props = {
  pairing: ResolvedPairing;
  index: number;
};

export function PairingCard({ pairing, index }: Props) {
  const [headingText, setHeadingText] = useState(DEFAULT_HEADING);
  const [bodyText, setBodyText] = useState(DEFAULT_BODY);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadFonts([pairing.heading, pairing.body]);
  }, [pairing.heading, pairing.body]);

  const css = useMemo(() => buildCss(pairing), [pairing]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(css);
      setCopied(true);
      toast.success("CSS copied.");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy. Select and copy manually.");
    }
  }

  return (
    <Card className="overflow-hidden p-0">
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-5 py-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-mono">#{String(index + 1).padStart(2, "0")}</span>
          <Badge variant="outline" className="font-mono text-[10px]">
            {pairing.heading.family} / {pairing.body.family}
          </Badge>
        </div>
        <Button size="sm" variant="ghost" onClick={handleCopy} className="h-7 gap-1.5 text-xs">
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          Copy CSS
        </Button>
      </div>

      <div className="space-y-4 px-6 pt-6 pb-2">
        <div
          contentEditable
          suppressContentEditableWarning
          spellCheck={false}
          onBlur={(e) => setHeadingText(e.currentTarget.textContent || "")}
          className="outline-none focus-visible:ring-1 focus-visible:ring-ring rounded-sm leading-tight tracking-tight"
          style={{
            fontFamily: cssFamily(pairing.heading.family),
            fontWeight: pairing.heading.weight,
            fontSize: "clamp(2rem, 4.5vw, 3.25rem)",
          }}
        >
          {headingText}
        </div>
        <div
          contentEditable
          suppressContentEditableWarning
          spellCheck={false}
          onBlur={(e) => setBodyText(e.currentTarget.textContent || "")}
          className="outline-none focus-visible:ring-1 focus-visible:ring-ring rounded-sm text-base leading-relaxed text-muted-foreground"
          style={{
            fontFamily: cssFamily(pairing.body.family),
            fontWeight: pairing.body.weight,
          }}
        >
          {bodyText}
        </div>
      </div>

      <div className="border-t border-border/60 px-6 py-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          {pairing.rationale}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground/80 font-mono">
          <span>
            heading: {pairing.heading.family} {pairing.heading.weight}
          </span>
          <span>
            body: {pairing.body.family} {pairing.body.weight}
          </span>
        </div>
      </div>
    </Card>
  );
}

function cssFamily(family: string) {
  return `"${family}", system-ui, sans-serif`;
}

function buildCss(p: ResolvedPairing): string {
  return `/* Fontomatica pairing */
@import url("https://fonts.googleapis.com/css2?family=${encodeFamily(p.heading.family)}:wght@${p.heading.weight}&family=${encodeFamily(p.body.family)}:wght@${p.body.weight}&display=swap");

:root {
  --font-heading: "${p.heading.family}", system-ui, sans-serif;
  --font-body: "${p.body.family}", system-ui, sans-serif;
}

h1, h2, h3, h4 {
  font-family: var(--font-heading);
  font-weight: ${p.heading.weight};
}

body {
  font-family: var(--font-body);
  font-weight: ${p.body.weight};
}
`;
}

function encodeFamily(family: string) {
  return family.replace(/ /g, "+");
}
