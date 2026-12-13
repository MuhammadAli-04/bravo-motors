"use client";
import Link from "next/link";
import { useState } from "react";
import { IconPause, IconPlay } from "@/components/ui/icons";

/** The makes on the forecourt right now, running sideways. Pauses on hover, on focus and with its button. */
export function MakeTicker({ makes }: { makes: { name: string; count: number; href: string }[] }) {
  const [paused, setPaused] = useState(false);
  if (makes.length < 3) return null;
  // Repeat the list until one copy is wider than any screen, then run two copies for a seamless loop.
  const reps = Math.max(1, Math.ceil(10 / makes.length));
  const row = Array.from({ length: reps }, () => makes).flat();
  const Item = ({ m, hidden }: { m: (typeof makes)[number]; hidden?: boolean }) => (
    <li className="shrink-0">
      <Link href={m.href} tabIndex={hidden ? -1 : undefined} aria-hidden={hidden || undefined}
        className="group flex items-baseline gap-2 px-6 font-[family-name:var(--font-heading)] text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold tracking-[-0.03em] text-muted transition-colors duration-300 hover:text-ink md:px-9">
        {m.name}<span className="num text-[0.8125rem] font-semibold tracking-normal text-muted transition-colors group-hover:text-brand">{m.count}</span>
      </Link>
    </li>
  );
  return (
    <section aria-label="Makes in stock" className="ticker relative flex items-center" data-paused={paused}>
      <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
        <ul className="ticker-track flex w-max py-2">
          {row.map((m, k) => <Item key={`a${k}`} m={m} hidden={k >= makes.length} />)}
          {row.map((m, k) => <Item key={`b${k}`} m={m} hidden />)}
        </ul>
      </div>
      <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused} aria-label={paused ? "Play the makes ticker" : "Pause the makes ticker"}
        className="btn btn-icon me-3 size-9 min-h-9 shrink-0 text-ink-2 md:me-6">
        {paused ? <IconPlay size={16} /> : <IconPause size={16} />}
      </button>
    </section>
  );
}
