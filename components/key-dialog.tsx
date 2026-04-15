"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setStoredKey, clearStoredKey, useStoredKey } from "@/lib/key-storage";
import { toast } from "sonner";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function KeyDialog({ open, onOpenChange }: Props) {
  const stored = useStoredKey();
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? stored;

  function handleOpenChange(next: boolean) {
    if (!next) setDraft(null);
    onOpenChange(next);
  }

  function handleSave() {
    const trimmed = value.trim();
    if (!trimmed) {
      toast.error("Paste your Vercel AI Gateway API key first.");
      return;
    }
    setStoredKey(trimmed);
    setDraft(null);
    toast.success("Key saved to your browser.");
    onOpenChange(false);
  }

  function handleClear() {
    clearStoredKey();
    setDraft("");
    toast.success("Key cleared.");
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Vercel AI Gateway key</DialogTitle>
          <DialogDescription>
            Fontomatica is BYOK. Your key is stored in this browser only and
            sent with each request directly from your machine. The server
            never persists it.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="api-key">API key</Label>
          <Input
            id="api-key"
            type="password"
            placeholder="vck_..."
            value={value}
            onChange={(e) => setDraft(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          <p className="text-xs text-muted-foreground">
            Get a free key at{" "}
            <a
              href="https://vercel.com/dashboard/ai-gateway"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4 hover:text-foreground"
            >
              vercel.com/dashboard/ai-gateway
            </a>
            . Vercel includes /month of free credits.
          </p>
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="ghost" onClick={handleClear}>
            Clear
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
