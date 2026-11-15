"use client";
import { useCallback, useSyncExternalStore } from "react";

/** Tiny localStorage-backed stores for saved cars, compare list and last search. */
type Listener = () => void;
const listeners = new Map<string, Set<Listener>>();
const cache = new Map<string, unknown>();

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  if (cache.has(key)) return cache.get(key) as T;
  let v = fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) v = JSON.parse(raw) as T;
  } catch {
    /* storage blocked */
  }
  cache.set(key, v);
  return v;
}

function write<T>(key: string, v: T) {
  cache.set(key, v);
  try {
    window.localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* storage blocked: keep in memory */
  }
  listeners.get(key)?.forEach((l) => l());
}

function subscribe(key: string, l: Listener) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key)!.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === key) {
      cache.delete(key);
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.get(key)!.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY: string[] = [];

function useList(key: string) {
  const list = useSyncExternalStore(
    (l) => subscribe(key, l),
    () => read<string[]>(key, EMPTY),
    () => EMPTY,
  );
  return list;
}

export const SAVED_KEY = "bravo:saved";
export const COMPARE_KEY = "bravo:compare";
export const LAST_SEARCH_KEY = "bravo:last-search";
export const COMPARE_MAX = 3;

export function useSaved() {
  const ids = useList(SAVED_KEY);
  const toggle = useCallback((id: string) => {
    const cur = read<string[]>(SAVED_KEY, EMPTY);
    const on = !cur.includes(id);
    write(SAVED_KEY, on ? [id, ...cur] : cur.filter((x) => x !== id));
    void fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, kind: on ? "save" : "unsave" }), keepalive: true }).catch(() => {});
    return on;
  }, []);
  const set = useCallback((next: string[]) => write(SAVED_KEY, next), []);
  return { ids, has: (id: string) => ids.includes(id), toggle, set };
}

export function useCompare() {
  const ids = useList(COMPARE_KEY);
  const toggle = useCallback((id: string) => {
    const cur = read<string[]>(COMPARE_KEY, EMPTY);
    if (cur.includes(id)) return write(COMPARE_KEY, cur.filter((x) => x !== id)), true;
    if (cur.length >= COMPARE_MAX) return false;
    write(COMPARE_KEY, [...cur, id]);
    return true;
  }, []);
  const clear = useCallback(() => write(COMPARE_KEY, EMPTY), []);
  return { ids, has: (id: string) => ids.includes(id), toggle, clear, full: ids.length >= COMPARE_MAX };
}

export interface LastSearch { query: string; label: string; at: number; count: number }
const NO_SEARCH: LastSearch | null = null;

export function useLastSearch() {
  const v = useSyncExternalStore(
    (l) => subscribe(LAST_SEARCH_KEY, l),
    () => read<LastSearch | null>(LAST_SEARCH_KEY, NO_SEARCH),
    () => NO_SEARCH,
  );
  const save = useCallback((s: LastSearch | null) => write(LAST_SEARCH_KEY, s), []);
  return [v, save] as const;
}

export function useHydrated() {
  return useSyncExternalStore(() => () => {}, () => true, () => false);
}
