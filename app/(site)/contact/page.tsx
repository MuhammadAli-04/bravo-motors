import Link from "next/link";
import { repo } from "@/lib/data";
import { locations } from "@/lib/locations";
import { hoursRows } from "@/lib/hours";
import { PageHead, pageWrap } from "@/components/site/Page";
import { ContactForm, ContactMethods } from "@/components/site/ContactBlock";

export const metadata = { title: "Contact us", description: "Call, email or send us a message about a car, a part exchange or anything else." };

export default async function ContactPage() {
  const { dealer } = await repo.getSettings();
  return (
    <div className={pageWrap}>
      <PageHead title="Contact us" intro="Ask about a car, a part exchange or anything else. We usually reply the same day." />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.25fr] lg:gap-10">
        <div className="flex flex-col gap-8">
          <ContactMethods dealer={dealer} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <div>
              <h2 className="font-semibold">Addresses</h2>
              {locations(dealer).map((l) => (
                <address key={l.name} className="mt-2 not-italic leading-relaxed text-ink-2 [&+address]:mt-4">
                  {l.addressLines.map((x) => <span key={x} className="block">{x}</span>)}
                </address>
              ))}
              <Link href="/visit" className="link mt-2 inline-block text-[0.9375rem]">Directions and maps</Link>
            </div>
            <div>
              <h2 className="font-semibold">Opening hours</h2>
              <table className="num mt-2 w-full max-w-xs text-[0.9375rem] text-ink-2">
                <caption className="sr-only">Opening hours</caption>
                <tbody>
                  {hoursRows(dealer.hours).map((r) => (
                    <tr key={r.day}><th scope="row" className="py-0.5 pe-4 text-start font-normal">{r.day}</th><td className="py-0.5 text-end">{r.hours}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="rounded-[20px] border border-line p-5 md:p-7">
          <h2 className="heading-sm text-[1.375rem]">Send a message</h2>
          <div className="mt-5"><ContactForm /></div>
        </div>
      </div>
    </div>
  );
}
