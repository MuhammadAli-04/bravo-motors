import Link from "next/link";
import { repo } from "@/lib/data";
import { locations } from "@/lib/locations";
import { PageHead, pageWrap } from "@/components/site/Page";
import { Visit } from "@/components/home/Visit";
import { IconCheck } from "@/components/ui/icons";

export const metadata = { title: "Visit us", description: "Addresses, opening hours and directions to Bravo Motors." };

const BEFORE = [
  { title: "Check the car is still here", body: <>Cars can sell quickly. <Link href="/contact" className="link">Message us</Link> or call before a long trip and we'll keep it ready.</> },
  { title: "Bring your driving licence", body: <>You'll need it for a test drive.</> },
  { title: "Part exchanging?", body: <>Bring the V5C logbook, the service book and both keys. <Link href="/sell" className="link">Get a valuation first</Link> if you'd like a figure before you come.</> },
];

export default async function VisitPage() {
  const settings = await repo.getSettings();
  return (
    <div className={pageWrap}>
      <PageHead title="Visit us" intro={`Come and see us in ${locations(settings.dealer).map((l) => l.name).join(" or ")}.`} />
      <div className="mt-8"><Visit dealer={settings.dealer} /></div>
      <section aria-labelledby="before-h" className="mt-16">
        <h2 id="before-h" className="heading text-[clamp(1.5rem,2.6vw,2rem)]">Before you come</h2>
        <ul className="mt-6 grid gap-6 md:grid-cols-3">
          {BEFORE.map((b) => (
            <li key={b.title} className="flex gap-3">
              <IconCheck size={20} className="mt-0.5 shrink-0 text-brand" />
              <div><p className="font-semibold">{b.title}</p><p className="mt-1 text-ink-2">{b.body}</p></div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
