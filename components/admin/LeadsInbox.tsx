"use client";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { setLeadStatus } from "@/app/admin/actions";
import { relativeDays, whatsappLink } from "@/lib/format";
import type { Lead, LeadStatus } from "@/lib/types";
import { IconMail, IconPhone, IconWhatsApp } from "@/components/ui/icons";

const KIND: Record<Lead["kind"], string> = { enquiry: "Enquiry", test_drive: "Test drive", part_exchange: "Part exchange", notify: "Notify me", reserve: "Reserve", sell: "Sell my car", newsletter: "Newsletter", finance: "Finance", similar: "Similar cars" };
const STATUSES: LeadStatus[] = ["new", "contacted", "closed"];

export function LeadsInbox({ leads }: { leads: Lead[] }) {
  const [opt, apply] = useOptimistic(leads, (s: Lead[], p: { id: string; status: LeadStatus }) => s.map((l) => (l.id === p.id ? { ...l, status: p.status } : l)));
  const [, start] = useTransition();
  const [tab, setTab] = useState<LeadStatus | "all">("new");
  const list = opt.filter((l) => tab === "all" || l.status === tab);
  const set = (id: string, status: LeadStatus) => start(async () => { apply({ id, status }); await setLeadStatus(id, status); });
  return (
    <>
      <div role="tablist" className="flex gap-1.5">
        {(["new", "contacted", "closed", "all"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            aria-pressed={tab === t} className="pill num min-h-9 px-3.5 capitalize">
            {t} <span className="opacity-60">{t === "all" ? opt.length : opt.filter((l) => l.status === t).length}</span>
          </button>
        ))}
      </div>
      <ul className="mt-4 grid gap-3">
        {list.map((l) => {
          const first = l.name?.replace(/^Demo:\s*/, "").split(" ")[0] ?? "";
          const reply = `Hi ${first}, it's Bravo Motors${l.car_title ? ` about the ${l.car_title}` : ""}. `;
          const m = l.meta as Record<string, string | number | boolean>;
          return (
            <li key={l.id} className={`rounded-2xl border bg-white p-4 ${l.status === "new" ? "border-brand/40 shadow-[0_0_0_3px_var(--color-brand-soft)]" : "border-line"}`}>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="rounded-lg bg-surface px-1.5 py-0.5 text-[0.75rem] font-bold uppercase tracking-[0.06em]">{KIND[l.kind]}</span>
                <span className="font-semibold">{l.name ?? "No name"}</span>
                <span className="num ms-auto text-[0.8125rem] text-ink-2">{relativeDays(l.created_at)}</span>
              </div>
              {l.car_title && <p className="mt-1.5 text-[0.9375rem]"><Link href={`/cars/${l.car_slug}`} target="_blank" className="underline underline-offset-4">{l.car_title}</Link></p>}
              {l.message && <p className="mt-1.5 text-[0.9375rem] text-ink-2">“{l.message}”</p>}
              <p className="num mt-1.5 text-[0.8125rem] text-ink-2">
                {[m.slot && `Slot: ${m.slot}`, m.registration && `Reg: ${m.registration}`, m.mileage && `Mileage: ${m.mileage}`, m.history && `Service history: ${m.history}`, m.replyBy && `Prefers ${m.replyBy}`, m.label && `Search: ${m.label}`, l.phone, l.email].filter(Boolean).join(" · ")}
              </p>
              {l.photos && l.photos.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2" aria-label={`${l.photos.length} photos from the customer`}>
                  {l.photos.map((u, i) => (
                    <li key={u}>
                      <a href={u} target="_blank" rel="noopener" className="block overflow-hidden rounded-lg ring-1 ring-line hover:ring-ink">
                        {/* eslint-disable-next-line @next/next/no-img-element -- short-lived signed URLs, not for the image optimiser */}
                        <img src={u} alt={`Photo ${i + 1} from ${l.name ?? "the customer"}`} className="size-20 object-cover" loading="lazy" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {l.phone && <a href={whatsappLink(l.phone.replace(/^0/, "44"), reply)} target="_blank" rel="noopener" onClick={() => l.status === "new" && set(l.id, "contacted")} className="btn btn-primary h-10 min-h-10 text-[0.875rem]"><IconWhatsApp size={17} /> WhatsApp</a>}
                {l.phone && <a href={`tel:${l.phone.replace(/\s/g, "")}`} className="btn btn-secondary h-10 min-h-10 text-[0.875rem]"><IconPhone size={17} /> Call</a>}
                {l.email && <a href={`mailto:${l.email}?subject=${encodeURIComponent(l.car_title ?? "Bravo Motors")}&body=${encodeURIComponent(reply)}`} onClick={() => l.status === "new" && set(l.id, "contacted")} className="btn btn-secondary h-10 min-h-10 text-[0.875rem]"><IconMail size={17} /> Email</a>}
                <label className="ms-auto flex items-center gap-2 text-[0.8125rem] text-ink-2">
                  Status
                  <select value={l.status} onChange={(e) => set(l.id, e.target.value as LeadStatus)} className="field h-10 min-h-10 w-auto py-0 text-[0.875rem] capitalize">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
              </div>
            </li>
          );
        })}
        {!list.length && <li className="py-10 text-center text-ink-2">Nothing here.</li>}
      </ul>
    </>
  );
}
