"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { deleteCar, saveCar, uploadPhotos } from "@/app/admin/actions";
import { AVAILABILITY, BODIES, DRIVETRAINS, FUELS, LABELS, TRANSMISSIONS, type Car, type CarImage, type Tag } from "@/lib/types";
import { IconArrow, IconArrowLeft, IconCheck, IconClose, IconPlus } from "@/components/ui/icons";

const STEPS = ["Basics", "Specs", "Price and tags", "Photos", "Description"] as const;
const DRAFT_KEY = "bravo:admin:draft";

function F({ label, name, children, error, hint, wide }: { label: string; name: string; children?: React.ReactNode; error?: string; hint?: string; wide?: boolean }) {
  return (
    <div className={`grid gap-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <label htmlFor={`c-${name}`} className="text-[0.875rem] font-medium">{label}</label>
      {children}
      {hint && <p className="text-[0.8125rem] text-ink-2">{hint}</p>}
      {error && <p className="text-[0.8125rem] font-medium text-danger">{error}</p>}
    </div>
  );
}

export function CarForm({ car, tags }: { car: Car | null; tags: Tag[] }) {
  const [state, action, saving] = useActionState(saveCar, null);
  const [step, setStep] = useState(0);
  const [images, setImages] = useState<CarImage[]>(car?.images ?? []);
  const [uploading, startUpload] = useTransition();
  const [lookup, setLookup] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const drag = useRef<number | null>(null);
  const errs = (state && "fields" in state ? state.fields : {}) as Record<string, string>;

  // Autosave drafts of a new car to this device.
  useEffect(() => {
    if (car) return;
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as Record<string, string> | null;
      if (d && form.current) {
        for (const [k, v] of Object.entries(d)) {
          const el = form.current.elements.namedItem(k) as HTMLInputElement | null;
          if (!el || k === "images") continue;
          if (el.type === "checkbox") el.checked = v === "on"; else el.value = v;
        }
        if (d.images) setImages(JSON.parse(d.images));
        setRestored(true);
      }
    } catch {}
  }, [car]);
  const autosave = () => {
    if (car || !form.current) return;
    const fd = new FormData(form.current);
    if (!fd.get("make") && !fd.get("model") && !fd.get("price") && images.length === 0) return;
    const o: Record<string, string> = {};
    fd.forEach((v, k) => { if (typeof v === "string") o[k] = v; });
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(o)); } catch {}
  };
  useEffect(() => {
    if (state && "ok" in state && state.ok) {
      try { localStorage.removeItem(DRAFT_KEY); } catch {}
      if (!car) router.replace(`/admin/cars/${state.id}?saved=1`);
    }
  }, [state, car, router]);
  useEffect(autosave, [images]); // eslint-disable-line react-hooks/exhaustive-deps

  const errorStep = Object.keys(errs).length ? (["make", "model", "year", "mileage", "reg"].some((k) => errs[k]) ? 0 : errs.price ? 2 : 1) : null;
  useEffect(() => { if (errorStep != null) setStep(errorStep); }, [errorStep]);

  const onFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const fd = new FormData();
    fd.set("slug", car?.slug ?? `draft-${Date.now()}`);
    Array.from(files).forEach((f) => fd.append("files", f));
    startUpload(async () => { const added = await uploadPhotos(fd); setImages((im) => [...im, ...added]); });
  };
  const move = (from: number, to: number) => setImages((im) => { const n = [...im]; const [x] = n.splice(from, 1); n.splice(Math.max(0, Math.min(n.length, to)), 0, x); return n; });

  const v = (k: keyof Car) => (car ? (car[k] as string | number | null) ?? "" : "");
  const dateV = (iso: string | null | undefined) => (iso ? iso.slice(0, 10) : "");
  const sel = (name: string, opts: readonly string[], labels: Record<string, string>, def: string) => (
    <select id={`c-${name}`} name={name} defaultValue={(car?.[name as keyof Car] as string) ?? def} className="field">
      {opts.map((o) => <option key={o} value={o}>{labels[o]}</option>)}
    </select>
  );
  const pane = (i: number) => `grid gap-4 sm:grid-cols-2 ${step === i ? "" : "hidden"}`;

  return (
    <form ref={form} action={action} onChange={autosave} className="pb-28 md:pb-0">
      {car && <input type="hidden" name="id" value={car.id} />}
      <input type="hidden" name="images" value={JSON.stringify(images)} />

      {restored && !car && (
        <p className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-white px-3 py-2 text-[0.875rem]">
          Restored your unsaved draft.
          <button type="button" className="font-semibold underline" onClick={() => { localStorage.removeItem(DRAFT_KEY); location.reload(); }}>Start fresh</button>
        </p>
      )}
      {state && "ok" in state && state.ok && car && <p role="status" className="mb-4 flex items-center gap-2 border border-ok bg-white px-3 py-2 text-[0.9375rem] font-medium text-success"><IconCheck size={18} /> Saved. The site is updated.</p>}
      {state && "error" in state && <p role="alert" className="mb-4 border border-danger bg-white px-3 py-2 text-[0.9375rem] text-danger">{state.error}</p>}

      <ol className="-mx-4 flex gap-1 overflow-x-auto border-b border-line px-4 no-scrollbar" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li key={s} className="shrink-0">
            <button type="button" onClick={() => setStep(i)} aria-current={step === i ? "step" : undefined}
              className={`relative h-12 px-3 text-[0.9375rem] font-semibold ${step === i ? "text-ink" : "text-ink-2"}`}>
              <span className="num me-1.5 text-[0.75rem] opacity-60">{i + 1}</span>{s}
              {step === i && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-brand" />}
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-6">
        <div className={pane(0)}>
          <F label="Registration" name="reg" error={errs.reg} hint="Lookup fills make, model, year and engine once a data provider is connected.">
            <div className="flex gap-2">
              <input id="c-reg" name="reg" defaultValue={v("reg")} className="field uppercase" autoCapitalize="characters" placeholder="AB12 CDE" />
              <button type="button" className="btn btn-secondary shrink-0" onClick={() => setLookup("Registration lookup isn't connected in this demo. Add VEHICLE_LOOKUP_API_KEY and a provider in lib/lookup.ts.")}>Look up</button>
            </div>
            {lookup && <p className="text-[0.8125rem] text-ink-2">{lookup}</p>}
          </F>
          <F label="VIN" name="vin" hint="Only the last 6 characters are shown publicly."><input id="c-vin" name="vin" defaultValue={v("vin")} className="field uppercase" /></F>
          <F label="Make" name="make" error={errs.make}><input id="c-make" name="make" required defaultValue={v("make")} className="field" list="makes" /></F>
          <F label="Model" name="model" error={errs.model}><input id="c-model" name="model" required defaultValue={v("model")} className="field" /></F>
          <F label="Variant / trim" name="variant" wide><input id="c-variant" name="variant" defaultValue={v("variant")} className="field" placeholder="e.g. 320d M Sport" /></F>
          <F label="Year" name="year" error={errs.year}><input id="c-year" name="year" inputMode="numeric" required defaultValue={v("year")} className="field num" /></F>
          <F label="Mileage" name="mileage" error={errs.mileage}><input id="c-mileage" name="mileage" inputMode="numeric" required defaultValue={v("mileage")} className="field num" /></F>
          <F label="Status" name="status">{sel("status", AVAILABILITY, LABELS.availability, "available")}</F>
          <label className="flex min-h-12 items-center gap-3 self-end text-[0.9375rem] font-medium"><input type="checkbox" name="published" defaultChecked={car?.published ?? true} className="check" /> Show on the website</label>
        </div>

        <div className={pane(1)}>
          <F label="Fuel" name="fuel">{sel("fuel", FUELS, LABELS.fuel, "petrol")}</F>
          <F label="Gearbox" name="transmission">{sel("transmission", TRANSMISSIONS, LABELS.transmission, "manual")}</F>
          <F label="Body" name="body">{sel("body", BODIES, LABELS.body, "hatchback")}</F>
          <F label="Drivetrain" name="drivetrain">{sel("drivetrain", DRIVETRAINS, LABELS.drivetrain, "fwd")}</F>
          <F label="Engine (as shown)" name="engine_label"><input id="c-engine_label" name="engine_label" defaultValue={v("engine_label")} className="field" placeholder="2.0 diesel" /></F>
          <F label="Engine size (cc)" name="engine_cc"><input id="c-engine_cc" name="engine_cc" inputMode="numeric" defaultValue={v("engine_cc")} className="field num" /></F>
          <F label="Power (bhp)" name="power_bhp"><input id="c-power_bhp" name="power_bhp" inputMode="numeric" defaultValue={v("power_bhp")} className="field num" /></F>
          <F label="Colour" name="colour"><input id="c-colour" name="colour" defaultValue={v("colour")} className="field" /></F>
          <F label="Seats" name="seats"><input id="c-seats" name="seats" inputMode="numeric" defaultValue={v("seats") || 5} className="field num" /></F>
          <F label="Doors" name="doors"><input id="c-doors" name="doors" inputMode="numeric" defaultValue={v("doors") || 5} className="field num" /></F>
          <F label="Previous owners" name="owners"><input id="c-owners" name="owners" inputMode="numeric" defaultValue={v("owners")} className="field num" /></F>
          <F label="MOT until" name="mot_until"><input id="c-mot_until" name="mot_until" type="date" defaultValue={dateV(car?.mot_until)} className="field" /></F>
          <F label="First registered" name="registration_date"><input id="c-registration_date" name="registration_date" type="date" defaultValue={dateV(car?.registration_date)} className="field" /></F>
          <label className="flex min-h-12 items-center gap-3 self-end text-[0.9375rem] font-medium"><input type="checkbox" name="ulez" defaultChecked={car?.ulez ?? false} className="check" /> ULEZ compliant</label>
        </div>

        <div className={pane(2)}>
          <F label="Price (£)" name="price" error={errs.price} hint="The price buyers pay today."><input id="c-price" name="price" inputMode="numeric" required defaultValue={v("price")} className="field num text-lg font-bold" /></F>
          <F label="Was price (£)" name="was_price" hint="Fill in to show a discount: struck through with “Save £X”. Lowering the price without this sets a Price drop automatically."><input id="c-was_price" name="was_price" inputMode="numeric" defaultValue={v("was_price")} className="field num" /></F>
          <F label="Discount starts" name="discount_starts_at" hint="Optional. The discount switches on by itself."><input id="c-discount_starts_at" name="discount_starts_at" type="date" defaultValue={dateV(car?.discount_starts_at)} className="field" /></F>
          <F label="Discount ends" name="discount_ends_at" hint="Optional. It switches off by itself."><input id="c-discount_ends_at" name="discount_ends_at" type="date" defaultValue={dateV(car?.discount_ends_at)} className="field" /></F>
          <fieldset className="sm:col-span-2">
            <legend className="text-[0.875rem] font-medium">Badges</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              <label className="flex min-h-12 items-center gap-3 rounded-xl border border-line bg-white px-3"><input type="checkbox" name="featured" defaultChecked={car?.featured} className="check" /> Featured on home page</label>
              <label className="flex min-h-12 items-center gap-3 rounded-xl border border-line bg-white px-3"><input type="checkbox" name="pinned_new" defaultChecked={car?.pinned_new} className="check" /> Keep “New in” badge</label>
              <label className="flex min-h-12 items-center gap-3 rounded-xl border border-line bg-white px-3"><input type="checkbox" name="vat_qualifying" defaultChecked={car?.vat_qualifying} className="check" /> VAT qualifying</label>
            </div>
          </fieldset>
          <fieldset className="sm:col-span-2">
            <legend className="text-[0.875rem] font-medium">Tags</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {tags.map((t) => (
                <label key={t.slug} className="flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3 text-[0.9375rem]">
                  <input type="checkbox" name="tags" value={t.slug} defaultChecked={car?.tags.includes(t.slug)} className="check" /> {t.label}
                </label>
              ))}
            </div>
            <input name="new_tags" className="field mt-2" placeholder="Add new tags, separated by commas (e.g. Towbar, Panoramic roof)" />
          </fieldset>
        </div>

        <div className={step === 3 ? "" : "hidden"}>
          <label className={`flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line-strong bg-white p-6 text-center hover:border-ink-2 ${uploading ? "opacity-60" : ""}`}
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}>
            <IconPlus size={26} />
            <span className="font-semibold">{uploading ? "Uploading and resizing…" : "Add photos"}</span>
            <span className="text-[0.8125rem] text-ink-2">Take them on your phone or pick from the camera roll. They are resized and compressed for you.</span>
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => onFiles(e.target.files)} disabled={uploading} />
          </label>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((im, i) => (
              <li key={im.id} draggable onDragStart={() => (drag.current = i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag.current != null) move(drag.current, i); drag.current = null; }}
                className="rounded-xl border border-line bg-white p-2">
                <div className="relative aspect-[3/2] cursor-grab overflow-hidden bg-surface">
                  <Image src={im.url} alt="" fill sizes="300px" className="object-cover" />
                  {i === 0 && <span className="absolute start-1.5 top-1.5 rounded-full bg-brand px-2 py-0.5 text-[0.6875rem] font-semibold text-white">Cover</span>}
                </div>
                <input value={im.alt} onChange={(e) => setImages((x) => x.map((y, k) => (k === i ? { ...y, alt: e.target.value } : y)))} placeholder="Describe the photo (for screen readers)" aria-label={`Alt text for photo ${i + 1}`} className="field mt-2 min-h-10 py-1.5 text-[0.875rem]" />
                <div className="mt-2 flex gap-1">
                  <button type="button" className="btn btn-secondary h-9 min-h-9 px-2" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Move earlier"><IconArrowLeft size={16} /></button>
                  <button type="button" className="btn btn-secondary h-9 min-h-9 px-2" onClick={() => move(i, i + 1)} disabled={i === images.length - 1} aria-label="Move later"><IconArrow size={16} /></button>
                  {i > 0 && <button type="button" className="btn btn-secondary h-9 min-h-9 px-2 text-[0.8125rem]" onClick={() => move(i, 0)}>Set as cover</button>}
                  <button type="button" className="ms-auto grid h-9 w-9 place-items-center text-danger" onClick={() => setImages((x) => x.filter((_, k) => k !== i))} aria-label="Remove photo"><IconClose size={16} /></button>
                </div>
              </li>
            ))}
          </ul>
          {!images.length && <p className="mt-3 text-[0.875rem] text-ink-2">No photos yet. The first photo is the cover on the website.</p>}
        </div>

        <div className={pane(4)}>
          <F label="Dealer comments" name="description" wide hint="Plain and specific: owners, history, condition, any marks."><textarea id="c-description" name="description" rows={6} defaultValue={v("description")} className="field" /></F>
          <F label="Equipment (one per line)" name="features" wide><textarea id="c-features" name="features" rows={6} defaultValue={car?.features.join("\n") ?? ""} className="field" /></F>
          <F label="Service history" name="service_history" wide><input id="c-service_history" name="service_history" defaultValue={v("service_history")} className="field" /></F>
          <F label="Walkaround video link" name="video_url" wide error={errs.video_url}><input id="c-video_url" name="video_url" type="url" defaultValue={v("video_url")} className="field" placeholder="https://youtube.com/…" /></F>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-16 z-20 flex gap-2 border-t border-line bg-bg/97 px-4 py-2.5 backdrop-blur-md md:static md:mt-8 md:border-0 md:bg-transparent md:p-0">
        {step > 0 && <button type="button" className="btn btn-secondary" onClick={() => setStep((s) => s - 1)}><IconArrowLeft size={18} /> Back</button>}
        {step < STEPS.length - 1 && <button type="button" className="btn btn-secondary" onClick={() => setStep((s) => s + 1)}>Next <IconArrow size={18} /></button>}
        <button className="btn btn-primary ms-auto h-12 min-w-32" disabled={saving || uploading}>{saving ? "Saving…" : car ? "Save changes" : "Add car"}</button>
      </div>

      {car && (
        <div className="mt-12 flex flex-wrap gap-3 border-t border-line pt-6">
          <Link href={`/cars/${car.slug}`} target="_blank" className="btn btn-secondary">View on site</Link>
          <Link href={`/api/social/${car.id}`} target="_blank" className="btn btn-secondary">Social post image</Link>
          <Link href={`/api/social/${car.id}?kind=sold`} target="_blank" className="btn btn-secondary">“Just sold” image</Link>
          <button type="button" className="btn btn-secondary ms-auto text-danger" onClick={() => { if (confirm("Delete this car? This can't be undone.")) void deleteCar(car.id); }}>Delete car</button>
        </div>
      )}
      <datalist id="makes">{["Audi", "BMW", "Ford", "Honda", "Hyundai", "Jaguar", "Kia", "Land Rover", "Mercedes-Benz", "MG", "MINI", "Nissan", "Porsche", "Skoda", "Tesla", "Toyota", "Vauxhall", "Volkswagen", "Volvo"].map((m) => <option key={m} value={m} />)}</datalist>
    </form>
  );
}
