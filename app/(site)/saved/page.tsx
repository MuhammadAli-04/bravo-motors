import { Suspense } from "react";
import { SavedView } from "@/components/cars/SavedView";
import { PageHead, pageWrap } from "@/components/site/Page";
export const metadata = { title: "Saved cars", robots: { index: false } };
export default function Saved() {
  return <div className={pageWrap}><PageHead title="Saved cars" /><div className="mt-6"><Suspense><SavedView /></Suspense></div></div>;
}
