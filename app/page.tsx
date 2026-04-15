"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { KeyDialog } from "@/components/key-dialog";
import { PairingCard } from "@/components/pairing-card";
import { getStoredKey, useStoredKey } from "@/lib/key-storage";
import { toast } from "sonner";
import { KeyRound, Sparkles, Code2 } from "lucide-react";
import type { ResolvedPairing } from "@/lib/ai";

const SUGGESTIONS = [
  "medieval + futuristic",
  "playful startup",
  "luxury wellness",
  "brutalist editorial",
  "warm rustic bakery",
  "sci-fi cyberpunk",
  "elegant feminine boutique",
  "tech newsletter",
];

export default function Home() {
  const [keywords, setKeywords] = useState("");
  const [pairings, setPairings] = useState<ResolvedPairing[]>([]);
  const [keyDialogOpen, setKeyDialogOpen] = useState(false);
  const storedKey = useStoredKey();
  const hasKey = Boolean(storedKey);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    const trimmed = keywords.trim();
    if (!trimmed) {
      toast.error("Type some brand keywords first.");
      return;
    }
    const apiKey = getStoredKey();
    if (!apiKey) {
      setKeyDialogOpen(true);
      toast.info("Add your Vercel AI Gateway key to continue.");
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch("/api/suggest", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ keywords: trimmed, apiKey }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "Request failed.");
          if (res.status === 401) setKeyDialogOpen(true);
          return;
        }
        setPairings(data.pairings || []);
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Network error. Try again.",
        );
      }
    });
  }

  function handleSuggestion(s: string) {
    setKeywords(s);
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-10 sm:py-16">
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-md bg-foreground text-background font-semibold">
            F
          </div>
          <span className="font-semibold tracking-tight">Fontomatica</span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="https://github.com/fontomatica/fontomatica"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-7 items-center gap-1.5 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <Code2 className="h-3.5 w-3.5" />
            GitHub
          </a>
          <Button
            variant={hasKey ? "outline" : "default"}
            size="sm"
            onClick={() => setKeyDialogOpen(true)}
          >
            <KeyRound className="h-4 w-4" />
            {hasKey ? "Key set" : "Add key"}
          </Button>
        </div>
      </header>

      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.05]">
            Type your brand.
            <br />
            <span className="text-muted-foreground">Get fonts that fit.</span>
          </h1>
          <p className="text-muted-foreground max-w-xl leading-relaxed">
            Describe the feel you want — moods, contradictions, anything. Fontomatica
            picks Google Fonts pairings from a curated catalog and renders them live.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <Input
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="medieval + futuristic"
            className="h-12 text-base"
            autoFocus
          />
          <Button
            type="submit"
            disabled={pending}
            size="lg"
            className="h-12 px-6"
          >
            <Sparkles className="h-4 w-4" />
            {pending ? "Pairing…" : "Suggest pairings"}
          </Button>
        </form>

        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => handleSuggestion(s)}
              className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground transition hover:border-foreground/40 hover:text-foreground"
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-5">
        {pending && pairings.length === 0 && <SkeletonGrid />}
        {!pending && pairings.length === 0 && <EmptyState />}
        {pairings.map((p, i) => (
          <PairingCard
            key={`${p.heading.family}-${p.body.family}-${i}`}
            pairing={p}
            index={i}
          />
        ))}
      </section>

      <footer className="mt-8 flex flex-col items-center gap-1 text-xs text-muted-foreground">
        <span>
          Open source · MIT · BYOK via{" "}
          <a
            href="https://vercel.com/docs/ai-gateway"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Vercel AI Gateway
          </a>
        </span>
      </footer>

      <KeyDialog open={keyDialogOpen} onOpenChange={setKeyDialogOpen} />
    </main>
  );
}

function SkeletonGrid() {
  return (
    <div className="flex flex-col gap-5">
      {[0, 1, 2].map((i) => (
        <Card key={i} className="space-y-4 p-6">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </Card>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <Card className="border-dashed bg-transparent p-10 text-center text-sm text-muted-foreground">
      Pairings will appear here.
    </Card>
  );
}
