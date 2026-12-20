import { CompareView } from "@/components/cars/CompareView";
import { PageHead, pageWrap } from "@/components/site/Page";
import { redirect } from "next/navigation";
import { siteConfig } from "@/site.config";
export const metadata = { title: "Compare cars", robots: { index: false } };
export default function Compare() {
  if (!siteConfig.flags.savedAndCompare) redirect("/cars");
  return <div className={pageWrap}><PageHead title="Compare" intro="Up to three cars side by side." /><CompareView /></div>;
}
