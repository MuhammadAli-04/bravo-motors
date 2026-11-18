import { FinanceCalculator } from "@/components/cars/DetailParts";
import { PageHead, pageWrap } from "@/components/site/Page";
import { notFound } from "next/navigation";
import { repo } from "@/lib/data";
import { siteConfig } from "@/site.config";
export const metadata = { title: "Finance calculator", description: "Work out an estimated monthly payment on any car." };
type Props = { searchParams: Promise<Record<string, string | undefined>> };
export default async function Finance({ searchParams }: Props) {
  if (!siteConfig.finance.enabled) notFound();
  const sp = await searchParams;
  const settings = await repo.getSettings();
  const n = (v?: string) => (v && !Number.isNaN(Number(v)) ? Number(v) : undefined);
  const price = n(sp.price) ?? 15000;
  return (
    <div className={pageWrap}>
      <PageHead title="Finance calculator" intro="Set the price, deposit, term and rate. Every figure here is an estimate. A lender gives the real one after a credit check." />
      <div className="mt-8 rounded-[20px] border border-line p-5 md:p-7"><FinanceCalculator price={price} initial={{ price, deposit: n(sp.deposit), term: n(sp.term) }} representative={settings.finance.representativeExample} /></div>
    </div>
  );
}
