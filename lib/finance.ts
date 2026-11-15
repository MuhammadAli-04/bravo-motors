import { siteConfig } from "@/site.config";

export interface FinanceInput {
  price: number;
  deposit: number;
  termMonths: number;
  apr: number;
}

export interface FinanceResult {
  monthly: number;
  borrowed: number;
  totalPayable: number;
  interest: number;
}

/** Hire-purchase style repayment. An illustration, never a quote. */
export function calcFinance({ price, deposit, termMonths, apr }: FinanceInput): FinanceResult {
  const borrowed = Math.max(0, price - deposit);
  if (borrowed === 0 || termMonths <= 0) return { monthly: 0, borrowed: 0, totalPayable: deposit, interest: 0 };
  const r = Math.pow(1 + apr / 100, 1 / 12) - 1;
  const monthly = r === 0 ? borrowed / termMonths : (borrowed * r) / (1 - Math.pow(1 + r, -termMonths));
  const total = monthly * termMonths + deposit;
  return { monthly, borrowed, totalPayable: total, interest: total - price };
}

/** The "from £x a month" estimate shown on cards, using the config defaults. */
export function monthlyEstimate(price: number, apr: number = siteConfig.finance.defaultApr) {
  return calcFinance({
    price,
    deposit: Math.round((price * siteConfig.finance.defaultDepositPct) / 100),
    termMonths: siteConfig.finance.defaultTermMonths,
    apr,
  }).monthly;
}

export const typicalPrice = (cars: { price: number }[]) => {
  const p = cars.map((c) => c.price).sort((a, b) => a - b);
  return p.length ? Math.round(p[Math.floor(p.length / 2)] / 500) * 500 : 15000;
};
