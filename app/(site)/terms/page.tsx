import Link from "next/link";
import type { ReactNode } from "react";
import { repo } from "@/lib/data";
import { formatMoney } from "@/lib/format";
import { PageHead, pageWrap } from "@/components/site/Page";
import { siteConfig } from "@/site.config";

/*
 * DRAFT terms of sale for a used car dealer in England and Wales, written to the Consumer Rights
 * Act 2015 and the Consumer Contracts (Information, Cancellation and Additional Charges) Regulations
 * 2013. Have a solicitor review them before going live. Company details come from siteConfig.legal;
 * every [bracket] there must be filled in. Points marked "[confirm …]" are business decisions.
 */

export const metadata = { title: "Terms and conditions", description: `Terms of sale and website use for ${siteConfig.name}.` };

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24">
      <h2 id={`${id}-h`} className="heading-sm text-[1.375rem] text-ink">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

export default async function Terms() {
  const { dealer } = await repo.getSettings();
  const L = siteConfig.legal;
  const name = siteConfig.name;
  const deposit = formatMoney(siteConfig.reserve.depositAmount);
  const finance = siteConfig.finance.enabled;

  const sections: { id: string; title: string; body: ReactNode }[] = [
    {
      id: "about", title: "About us",
      body: <>
        <p>{name} is the trading name of {L.companyName}, a company registered in England and Wales with company number {L.companyNumber}. Our registered office is {L.registeredOffice}. Our VAT number is {L.vatNumber}.</p>
        <p>You can reach us on {dealer.phone.replace("+44 ", "0")}, by email at {dealer.email}, or at our premises: {dealer.addressLines.join(", ")}.</p>
        <p>These terms apply when you buy a car from us, sell or part exchange a car to us, or use this website. Please read them before you buy. If you are buying as a business, see <a href="#business" className="link">Business customers</a>.</p>
      </>,
    },
    {
      id: "descriptions", title: "The cars we sell",
      body: <>
        <p>Every car we sell is used. We describe each one honestly, including its age, mileage, condition and any faults we know of, and we show real photographs of the car itself.</p>
        <p>Before a car goes on sale we check it for outstanding finance, insurance write-off records and mileage discrepancies. If we can&apos;t verify a car&apos;s mileage, we say so in its description.</p>
        <p>We take care that the details on this website are right, but mistakes can happen. Please check anything that matters to you (for example the specification, service history or number of keys) before you buy. The details confirmed in your order or invoice are the ones that form part of our contract.</p>
      </>,
    },
    {
      id: "prices", title: "Prices and VAT",
      body: <>
        <p>All prices are in pounds sterling. For most cars the price shown includes VAT where it applies. Cars marked &ldquo;Plus VAT&rdquo; are VAT-qualifying, and VAT at the current rate is added to the price shown.</p>
        <p>If we have shown the wrong price for a car by mistake, we will tell you before the sale is completed. You can then buy at the correct price or not go ahead.</p>
        <p>Road tax is not included: you must tax the car before you drive it away.</p>
      </>,
    },
    {
      id: "reserving", title: "Reserving a car",
      body: <>
        <p>You can reserve a car with a deposit of {deposit}. We then hold the car for you and take it off sale for {siteConfig.reserve.holdHours} hours, or longer if we agree it in writing. The deposit is taken off the price when you buy.</p>
        <p>We refund your deposit in full if the car is not as described, if we can&apos;t complete the sale, or if you reserved it at a distance and cancel within your cancellation period (see <a href="#distance" className="link">Buying without visiting</a>).</p>
        <p>If you decide not to buy for any other reason, we may keep only enough of the deposit to cover the reasonable costs we have actually incurred in holding the car for you, never more than the deposit itself. [confirm the costs you will keep, if any]</p>
      </>,
    },
    {
      id: "paying", title: "Paying",
      body: <>
        <p>We accept bank transfer and debit card. [confirm whether you accept credit cards, and any fee] We don&apos;t accept cash payments over [£ amount].</p>
        <p>The car becomes yours once we have received payment in full and the money has cleared. Until then it remains ours, and we can&apos;t hand over the keys.</p>
        <p>We will never ask you to change the bank details you pay into by email or message. If you receive a request like that, call us on {dealer.phone.replace("+44 ", "0")} before paying.</p>
      </>,
    },
    {
      id: "collection", title: "Collection and delivery",
      body: <>
        <p>You can collect the car from our premises at an agreed time. We will give you the keys we have for it, the V5C logbook details for registering you as the keeper, and the service history and MOT records we hold.</p>
        <p>If we agree to deliver the car, we will confirm the date, address and any charge in writing. The car is our responsibility until it is delivered to you.</p>
      </>,
    },
    {
      id: "rights", title: "Your rights under the Consumer Rights Act 2015",
      body: <>
        <p>As a consumer, you have legal rights when you buy a car from us. Nothing in these terms takes them away. The car must be:</p>
        <ul className="list-disc space-y-1.5 ps-5">
          <li><strong className="font-semibold text-ink">of satisfactory quality</strong>, judged against what a reasonable person would expect from a car of its age, mileage and price;</li>
          <li><strong className="font-semibold text-ink">fit for purpose</strong>, including any particular purpose you told us about before buying;</li>
          <li><strong className="font-semibold text-ink">as described</strong>, matching the description on this website and in your order.</li>
        </ul>
        <p>If the car does not meet these standards:</p>
        <ul className="list-disc space-y-1.5 ps-5">
          <li><strong className="font-semibold text-ink">Within 30 days</strong> of taking ownership and delivery, you can reject it and get a full refund (the short-term right to reject).</li>
          <li><strong className="font-semibold text-ink">After 30 days</strong>, or within them if you prefer, you can ask us to repair or replace it. If a repair or replacement isn&apos;t possible or doesn&apos;t fix the fault, you can ask for a price reduction or reject the car for a refund (the final right to reject). Because a car is a motor vehicle, the refund may be reduced to reflect the use you have had of it.</li>
          <li><strong className="font-semibold text-ink">Within 6 months</strong>, a fault is presumed to have been there when you bought the car unless we can show otherwise. After 6 months you may need to show that it was.</li>
        </ul>
        <p>These rights do not cover normal wear and tear, damage caused after you bought the car, or faults we pointed out to you before you bought it. For more detail, see <a href="https://www.citizensadvice.org.uk/consumer/cars/" className="link" target="_blank" rel="noopener">Citizens Advice</a>.</p>
      </>,
    },
    {
      id: "distance", title: "Buying without visiting",
      body: <>
        <p>If you agree to buy a car entirely at a distance (online, by phone or by message) without coming to our premises, the Consumer Contracts Regulations 2013 give you the right to cancel within 14 days of the day you receive the car, without giving a reason.</p>
        <p>To cancel, tell us clearly in writing, for example by email to {dealer.email}. We will refund what you paid, including standard delivery charges, within 14 days of getting the car back. You are responsible for returning the car in the condition you received it. We may reduce the refund if its value has gone down because it was used beyond what was needed to inspect it, for example through added mileage. [confirm who pays to return the car]</p>
        <p>This right does not apply if you agreed the purchase at our premises, for example after a viewing or test drive.</p>
      </>,
    },
    {
      id: "warranty", title: "Warranty",
      body: <>
        <p>Where a car comes with a warranty, we will tell you its length, what it covers and who provides it in writing before you buy. A warranty is in addition to your legal rights and never replaces them.</p>
      </>,
    },
    {
      id: "part-exchange", title: "Selling or part exchanging your car",
      body: <>
        <p>When you sell or part exchange a car to us, you confirm that you own it or have the right to sell it, that its recorded mileage is genuine as far as you know, and that you have told us about any outstanding finance, accident damage or insurance write-off.</p>
        <p>Valuations given online, by phone or by message are based on the details you give us. We confirm the final figure after seeing the car. If the car is materially different from what you described, we may change the figure or withdraw the offer.</p>
        <p>If there is finance outstanding, we settle it with the lender directly and take the settlement amount off what we pay you or off the value of your part exchange.</p>
      </>,
    },
    ...(finance ? [{
      id: "finance", title: "Finance",
      body: <>
        <p>{L.companyName} is a credit broker, not a lender. We are authorised and regulated by the Financial Conduct Authority, firm reference number {L.fcaNumber}. We may receive commission from the lenders we introduce you to; we will tell you about it before you apply.</p>
        <p>Finance is subject to status and the lender&apos;s own terms. Figures shown on this website are examples only and are not an offer of credit.</p>
      </>,
    }] : []),
    {
      id: "complaints", title: "Complaints",
      body: <>
        <p>If something isn&apos;t right, please tell us first so we can put it right: call {dealer.phone.replace("+44 ", "0")}, email {dealer.email}, or <Link href="/contact" className="link">send a message</Link>. We aim to reply within [number] working days.</p>
        <p>If we can&apos;t agree, you can refer your complaint to an alternative dispute resolution provider. [name your ADR provider, for example The Motor Ombudsman if you are accredited]{finance ? " Complaints about finance can be referred to the Financial Ombudsman Service." : ""} You can also take your claim to court.</p>
      </>,
    },
    {
      id: "website", title: "Using this website",
      body: <>
        <p>Showing a car on this website is not an offer to sell it at that price. A contract is made only when we confirm your purchase in writing or at our premises.</p>
        <p>You may use this website for your own personal use. Please don&apos;t copy our photographs or descriptions for other purposes. How we handle your personal information is explained in our <Link href="/privacy" className="link">privacy notice</Link> (ICO registration {L.icoNumber}).</p>
      </>,
    },
    {
      id: "liability", title: "Our responsibility to you",
      body: <>
        <p>If we break these terms, we are responsible for loss or damage you suffer that is a foreseeable result of our breach. We are not responsible for losses that were not foreseeable when the contract was made.</p>
        <p>Nothing in these terms limits our liability for death or personal injury caused by our negligence, for fraud or fraudulent misrepresentation, or for breaching your legal rights as a consumer.</p>
      </>,
    },
    {
      id: "business", title: "Business customers",
      body: <>
        <p>If you buy as a business, the consumer rights above (including the cancellation right) do not apply. The car is sold as described, and our liability is limited to the price you paid, except where the law does not allow it to be limited. [have your solicitor confirm this wording]</p>
      </>,
    },
    {
      id: "law", title: "The law that applies",
      body: <>
        <p>These terms are governed by the law of England and Wales. You can bring legal proceedings in the courts of England and Wales; if you live in Scotland or Northern Ireland, you can also bring them in your local courts.</p>
        <p>We may update these terms from time to time. The version that applies to your purchase is the one shown on the day you buy.</p>
      </>,
    },
  ];

  return (
    <div className={pageWrap}>
      <PageHead title="Terms and conditions" intro={<>Last updated {L.termsUpdated}. Plain English terms for buying from us, selling to us and using this website.</>} />
      <div className="mt-10 grid gap-10 lg:grid-cols-[15rem_1fr] lg:gap-16">
        <nav aria-label="Contents" className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.06em] text-muted">Contents</p>
          <ol className="mt-3 space-y-1.5 text-[0.9375rem]">
            {sections.map((s, i) => (
              <li key={s.id}><a href={`#${s.id}`} className="text-ink-2 hover:text-ink hover:underline"><span className="num me-1.5 text-muted">{i + 1}.</span>{s.title}</a></li>
            ))}
          </ol>
        </nav>
        <div className="max-w-[68ch] space-y-10 leading-relaxed text-ink-2">
          {sections.map((s, i) => <Section key={s.id} id={s.id} title={`${i + 1}. ${s.title}`}>{s.body}</Section>)}
        </div>
      </div>
    </div>
  );
}
