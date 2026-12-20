import { cache } from "react";
import { repo } from "./active";
import { isInMainListing } from "@/lib/status";
import { toLite, type CarLite } from "@/lib/filters";
import type { Car } from "@/lib/types";

/** One read per page render, however many components ask. Public pages only: admin reads go to `repo` so they never see a stale copy. */
export const allCars = cache(() => repo.listCars());
export const siteSettings = cache(() => repo.getSettings());
export const getCar = cache((slug: string) => repo.getCarBySlug(slug));

export async function getListing(): Promise<{ cars: CarLite[]; archived: CarLite[] }> {
  const [cars, settings] = await Promise.all([allCars(), siteSettings()]);
  const now = Date.now();
  const main = cars.filter((c) => isInMainListing(c, settings.soldVisibleDays, now)).map(toLite);
  const archived = cars.filter((c) => c.status === "sold").map(toLite);
  return { cars: main, archived };
}

export async function getStats() {
  const [cars, settings] = await Promise.all([allCars(), siteSettings()]);
  const inStock = cars.filter((c) => c.status !== "sold").length;
  const sold = cars.filter((c) => c.status === "sold").length;
  const reviews = settings.reviews;
  const rating = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : null;
  const years = settings.dealer.foundedYear ? new Date().getFullYear() - settings.dealer.foundedYear : null;
  return { inStock, sold, rating, reviewCount: reviews.length, years };
}

export async function getSimilar(car: Car, n = 6): Promise<CarLite[]> {
  const cars = await allCars();
  return cars
    .filter((c) => c.id !== car.id && c.status !== "sold")
    .map((c) => ({ c, s: (c.body === car.body ? 3 : 0) + (c.make === car.make ? 2 : 0) + (c.fuel === car.fuel ? 1 : 0) - Math.abs(c.price - car.price) / 5000 }))
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map(({ c }) => toLite(c));
}
