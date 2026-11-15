"use client";
import type { CarLite } from "@/lib/filters";

export type EnquiryCar = Pick<CarLite, "id" | "slug" | "year" | "make" | "model" | "variant" | "stock_no" | "status">;
export type EnquiryKind = "enquiry" | "test_drive" | "reserve" | "notify" | "similar";

export function openEnquiry(car: EnquiryCar | null, kind: EnquiryKind = "enquiry", extra?: Record<string, unknown>) {
  const { id, slug, year, make, model, variant, stock_no, status } = car ?? ({} as EnquiryCar);
  window.dispatchEvent(new CustomEvent("bravo:enquire", { detail: { car: car ? { id, slug, year, make, model, variant, stock_no, status } : null, kind, extra } }));
}

export function openPalette() {
  window.dispatchEvent(new CustomEvent("bravo:palette"));
}
