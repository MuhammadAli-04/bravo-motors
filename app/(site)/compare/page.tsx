import { CompareView } from "@/components/cars/CompareView";
import { PageHead, pageWrap } from "@/components/site/Page";
export const metadata = { title: "Compare cars", robots: { index: false } };
export default function Compare() {
  return <div className={pageWrap}><PageHead title="Compare" intro="Up to three cars side by side." /><CompareView /></div>;
}
