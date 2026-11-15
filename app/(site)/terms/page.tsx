import { PageHead, pageWrap } from "@/components/site/Page";
export const metadata = { title: "Terms" };
export default function Page() {
  return (
    <div className={pageWrap}>
      <PageHead title="Terms" intro="Placeholder. Replace with text from your solicitor or a reviewed template before going live." />
      <div className="mt-8 max-w-[65ch] space-y-5 text-paper-2">
        <p>[Placeholder: company details, FCA permissions and status disclosure, consumer rights for used vehicles, deposits and refunds, warranty terms.]</p>
      </div>
    </div>
  );
}
