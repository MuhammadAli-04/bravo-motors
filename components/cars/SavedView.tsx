"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useHydrated, useSaved } from "@/lib/client/store";
import { useAllCars } from "@/components/site/SiteData";
import { CarCard } from "./CarCard";
import { IconCheck, IconLink } from "@/components/ui/icons";

/** Saved cars live in this browser. A share link carries the list in the URL. */
export function SavedView() {
  const hydrated = useHydrated();
  const saved = useSaved();
  const all = useAllCars();
  const sp = useSearchParams();
  const shared = sp.get("ids")?.split(",").filter(Boolean) ?? null;
  const ids = shared ?? saved.ids;
  const cars = ids.map((id) => all.find((c) => c.stock_no === Number(id) || c.id === id)).filter(Boolean) as typeof all;
  const [copied, setCopied] = useState(false);
  const shareUrl = typeof window !== "undefined" ? `${location.origin}/saved?ids=${cars.map((c) => c.stock_no).join(",")}` : "";

  if (!hydrated) return <div className="mt-10 grid gap-5 sm:grid-cols-3">{[0, 1, 2].map((k) => <div key={k} className="skeleton aspect-[3/2]" />)}</div>;
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <p className="num text-ink-2">{shared ? `A shared list of ${cars.length} car${cars.length === 1 ? "" : "s"}.` : `${cars.length} saved on this device.`}</p>
        {shared && cars.length > 0 && <button type="button" className="btn btn-secondary min-h-10 text-[0.875rem]" onClick={() => saved.set([...new Set([...cars.map((c) => c.id), ...saved.ids])])}>Add these to my saved cars</button>}
        {!shared && cars.length > 0 && (
          <button type="button" className="btn btn-secondary min-h-10 text-[0.875rem]" onClick={async () => { await navigator.clipboard.writeText(shareUrl); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>
            {copied ? <IconCheck size={17} className="text-brand" /> : <IconLink size={17} />} {copied ? "Link copied" : "Copy a link to this list"}
          </button>
        )}
      </div>
      {cars.length === 0 ? (
        <div className="mt-10 max-w-lg border border-line p-6">
          <h2 className="heading-sm text-2xl">Nothing saved yet.</h2>
          <p className="mt-2 text-ink-2">Tap the heart on any car to keep it here. Your list stays on this device; nothing is sent to us.</p>
          <Link href="/cars" className="btn btn-primary mt-5">Browse the stock</Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
          {cars.map((c) => <li key={c.id}><CarCard car={c} /></li>)}
        </ul>
      )}
    </>
  );
}
