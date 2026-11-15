"use client";
import { useActionState } from "react";
import { importCsv } from "@/app/admin/actions";

export function CsvImport() {
  const [state, action, pending] = useActionState(importCsv, null);
  return (
    <form action={action}>
      <p className="text-[0.9375rem] text-ink-2">Columns: make, model, variant, year, mileage, price, fuel, gearbox, body, colour, reg. Imported cars arrive as drafts so you can add photos first.</p>
      <input type="file" name="file" accept=".csv,text/csv" required className="mt-3 block w-full text-[0.875rem] file:me-3 file:h-10 file:rounded-lg file:border-0 file:bg-ink file:px-3 file:font-semibold file:text-white" />
      <button className="btn btn-primary mt-3" disabled={pending}>{pending ? "Importing…" : "Import"}</button>
      {state && "ok" in state && <p role="status" className="mt-3 text-[0.9375rem]">Imported {state.ok} car{state.ok === 1 ? "" : "s"} as drafts.{state.errors?.length ? ` ${state.errors.join("; ")}` : ""}</p>}
      {state && "error" in state && <p role="alert" className="mt-3 text-danger">{state.error}</p>}
    </form>
  );
}
