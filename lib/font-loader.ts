"use client";

import { buildGoogleFontsHref } from "./fonts-catalog";

const loaded = new Set<string>();

export function loadFonts(items: { family: string; weight: number }[]) {
  if (typeof document === "undefined" || items.length === 0) return;

  const key = items
    .map((i) => `${i.family}@${i.weight}`)
    .sort()
    .join("|");
  if (loaded.has(key)) return;
  loaded.add(key);

  const href = buildGoogleFontsHref(items);
  if (!href) return;

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  link.dataset.fontomatica = "1";
  document.head.appendChild(link);
}
