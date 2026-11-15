"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { CarLite } from "@/lib/filters";

const Ctx = createContext<CarLite[]>([]);
export const SiteData = ({ cars, children }: { cars: CarLite[]; children: ReactNode }) => <Ctx.Provider value={cars}>{children}</Ctx.Provider>;
export const useAllCars = () => useContext(Ctx);
