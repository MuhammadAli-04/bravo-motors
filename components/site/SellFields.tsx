"use client";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { IconCamera, IconClose } from "@/components/ui/icons";

const MAX_PHOTOS = 10;
const MAX_MB = 10;

type Photo = { id: string; file: File; url: string };

/**
 * Photo picker for the sell form. UI only for now: photos are previewed in the
 * browser and are not uploaded or sent with the form yet (the input has no name).
 */
export function PhotoPicker() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const urls = useRef<string[]>([]);

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  function add(list: FileList | null) {
    if (!list) return;
    const images = Array.from(list).filter((f) => f.type.startsWith("image/"));
    const fits = images.filter((f) => f.size <= MAX_MB * 1024 * 1024);
    const room = MAX_PHOTOS - photos.length;
    const taken = fits.slice(0, Math.max(0, room));
    const next = taken.map((file) => {
      const url = URL.createObjectURL(file);
      urls.current.push(url);
      return { id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`, file, url };
    });
    setPhotos((p) => [...p, ...next]);
    const skipped = list.length - taken.length;
    setNote(
      skipped > 0
        ? images.length < list.length
          ? "Only image files can be added."
          : fits.length < images.length
            ? `Photos must be under ${MAX_MB} MB each.`
            : `You can add up to ${MAX_PHOTOS} photos.`
        : null,
    );
    if (input.current) input.current.value = "";
  }

  function remove(id: string) {
    setPhotos((p) => {
      const gone = p.find((x) => x.id === id);
      if (gone) URL.revokeObjectURL(gone.url);
      return p.filter((x) => x.id !== id);
    });
    setNote(null);
  }

  const onDrop = (e: DragEvent) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); };
  const full = photos.length >= MAX_PHOTOS;

  return (
    <div className="flex flex-col gap-1.5">
      <span id="f-photos-label" className="text-[0.875rem] font-medium text-ink">
        Photos<span className="font-normal text-muted"> (optional)</span>
      </span>
      <label
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={`flex min-h-28 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[var(--radius-control)] border-2 border-dashed px-4 py-5 text-center transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${over ? "border-brand bg-brand-soft" : "border-line-strong bg-surface hover:border-brand"} ${full ? "pointer-events-none opacity-50" : ""}`}
      >
        <input ref={input} type="file" accept="image/*" multiple disabled={full} aria-labelledby="f-photos-label" aria-describedby="f-photos-hint" className="sr-only" onChange={(e) => add(e.currentTarget.files)} />
        <span className="grid size-10 place-items-center rounded-full bg-bg text-brand shadow-[0_1px_2px_rgb(14_17_22/0.12)]"><IconCamera size={20} /></span>
        <span className="font-semibold text-ink">{full ? "Photo limit reached" : photos.length ? "Add more photos" : "Add photos"}</span>
        <span className="text-[0.8125rem] text-muted">Drag them here or tap to choose</span>
      </label>
      <p id="f-photos-hint" className="text-[0.8125rem] text-muted">
        Up to {MAX_PHOTOS}. All four sides, the dashboard with the engine running, and any damage.
      </p>
      {note && <p role="status" className="text-[0.8125rem] text-danger">{note}</p>}
      {photos.length > 0 && (
        <ul className="mt-1 grid grid-cols-3 gap-2 sm:grid-cols-5" aria-label={`${photos.length} photo${photos.length === 1 ? "" : "s"} added`}>
          {photos.map((p, i) => (
            <li key={p.id} className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-control)] bg-surface ring-1 ring-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={`Photo ${i + 1}: ${p.file.name}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => remove(p.id)}
                aria-label={`Remove photo ${i + 1}`}
                className="absolute end-1 top-1 grid size-7 place-items-center rounded-full bg-bg/95 text-ink shadow-[0_1px_3px_rgb(14_17_22/0.25)] hover:bg-bg"
              >
                <IconClose size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Service history as a simple on/off. Sends "Yes" or "No" as meta.history. */
export function HistorySwitch({ name = "meta.history" }: { name?: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[0.875rem] font-medium text-ink">Service history</span>
      <label className="field flex cursor-pointer items-center justify-between gap-3">
        <span className={on ? "text-ink" : "text-muted"}>{on ? "Yes" : "No"}</span>
        <input type="checkbox" role="switch" aria-label="Service history" className="peer sr-only" checked={on} onChange={() => setOn((v) => !v)} />
        <span aria-hidden className="relative h-6 w-11 shrink-0 rounded-full bg-surface-2 transition-colors after:absolute after:start-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-[0_1px_2px_rgb(14_17_22/0.3)] after:transition-transform peer-checked:bg-brand peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand rtl:peer-checked:after:-translate-x-5" />
      </label>
      <input type="hidden" name={name} value={on ? "Yes" : "No"} />
    </div>
  );
}
