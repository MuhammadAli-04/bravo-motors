"use client";
import { useEffect, useRef, useState } from "react";
import { carTitle, plateNo } from "@/lib/format";
import { IconClose } from "@/components/ui/icons";
import { Field, LeadForm } from "./LeadForm";
import type { EnquiryCar, EnquiryKind } from "./events";

const COPY: Record<EnquiryKind, { title: string; submit: string; done: string }> = {
  enquiry: { title: "Ask about this car", submit: "Send enquiry", done: "Sent. We reply to every enquiry the same working day, usually within the hour." },
  test_drive: { title: "Book a test drive", submit: "Request test drive", done: "Request received. We'll confirm the slot by phone or WhatsApp." },
  reserve: { title: "Reserve this car", submit: "Request reservation", done: "Request received. We'll call to take the deposit and hold the car for you." },
  notify: { title: "Tell me when a match arrives", submit: "Notify me", done: "Done. We'll message you when a car matching this search comes in." },
  similar: { title: "Tell me about similar cars", submit: "Send", done: "Thanks. We'll be in touch when something similar comes in." },
};

export function EnquiryDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<{ car: EnquiryCar | null; kind: EnquiryKind; extra?: Record<string, unknown>; n: number }>({ car: null, kind: "enquiry", n: 0 });

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent).detail;
      setState((s) => ({ car: d.car, kind: d.kind, extra: d.extra, n: s.n + 1 }));
      ref.current?.showModal();
    };
    window.addEventListener("bravo:enquire", on);
    return () => window.removeEventListener("bravo:enquire", on);
  }, []);

  const { car, kind, extra } = state;
  const c = COPY[kind];
  const title = car ? c.title : kind === "enquiry" ? "Send us a message" : c.title;

  return (
    <dialog
      ref={ref}
      aria-labelledby="enq-title"
      className="m-0 ms-auto h-dvh max-h-none w-full max-w-[30rem] border-s border-line bg-ground p-0 text-paper backdrop:bg-ground/70 backdrop:backdrop-blur-[2px] max-sm:mt-auto max-sm:h-auto max-sm:max-h-[92dvh] max-sm:border-s-0 max-sm:border-t"
      onClick={(e) => e.target === ref.current && ref.current?.close()}
    >
      <div className="flex h-full flex-col" data-lenis-prevent>
        <div className="flex items-start justify-between gap-4 border-b border-line p-5">
          <div>
            <h2 id="enq-title" className="display-narrow text-2xl">{title}</h2>
            {car && (
              <p className="num mt-1.5 text-[0.9375rem] text-paper-2">
                {carTitle(car)} {car.variant} <span className="text-muted">· Plate {plateNo(car.stock_no)}</span>
              </p>
            )}
          </div>
          <button type="button" onClick={() => ref.current?.close()} className="-m-2 grid size-11 shrink-0 place-items-center" aria-label="Close">
            <IconClose />
          </button>
        </div>
        <div className="overflow-y-auto p-5">
          <LeadForm key={state.n} kind={kind} carId={car?.id} meta={extra} submitLabel={c.submit} done={c.done}>
            <div className="grid gap-4">
              <Field label="Name" name="name" required autoComplete="name" />
              <Field label="Mobile" name="phone" type="tel" inputMode="tel" required autoComplete="tel" hint="We'll reply by WhatsApp or a call, whichever you prefer." />
              <Field label="Email" name="email" type="email" inputMode="email" autoComplete="email" />
              {kind === "test_drive" && (
                <Field label="Preferred day and time" name="meta.slot" required placeholder="e.g. Saturday morning" defaultValue={String(extra?.slot ?? "")} />
              )}
              <Field
                label="Message"
                name="message"
                as="textarea"
                defaultValue={kind === "enquiry" && car ? `Is the ${car.year} ${car.make} ${car.model} still available?` : ""}
              />
              <fieldset className="flex flex-wrap gap-x-5 gap-y-2 text-[0.9375rem]">
                <legend className="mb-2 text-[0.875rem] font-medium text-paper-2">Reply by</legend>
                {["WhatsApp", "Phone call", "Email"].map((v, i) => (
                  <label key={v} className="flex items-center gap-2"><input type="radio" name="meta.replyBy" value={v} defaultChecked={i === 0} className="check rounded-full" />{v}</label>
                ))}
              </fieldset>
            </div>
          </LeadForm>
          {kind === "reserve" && (
            <p className="mt-6 border-t border-line pt-4 text-[0.8125rem] text-muted">
              Online deposits are switched off in this demo. We take a refundable holding deposit by phone and hold the car for 48 hours.
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}
