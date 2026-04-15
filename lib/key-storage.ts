"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "fontomatica:gateway-key";
const EVENT = "fontomatica:key-change";

export function getStoredKey(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(STORAGE_KEY) || "";
}

export function setStoredKey(key: string): void {
  if (typeof window === "undefined") return;
  if (key.trim()) {
    window.localStorage.setItem(STORAGE_KEY, key.trim());
  } else {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  window.dispatchEvent(new Event(EVENT));
}

export function clearStoredKey(): void {
  setStoredKey("");
}

function subscribe(callback: () => void): () => void {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useStoredKey(): string {
  return useSyncExternalStore(
    subscribe,
    () => getStoredKey(),
    () => "",
  );
}
